export type InputActionType =
  | 'MOVE'
  | 'ACTION_DOWN'
  | 'ACTION_UP'
  | 'ROTATE_LEFT'
  | 'ROTATE_RIGHT'
  | 'WHEEL';

export interface InputAdapterSnapshot {
  keysDown: ReadonlySet<string>;
  moveX: -1 | 0 | 1;
  moveY: -1 | 0 | 1;
  actionActive: boolean;
  consumeRotate: () => -1 | 0 | 1;
  consumeStep: () => { dx: -1 | 0 | 1; dy: -1 | 0 | 1 };
}

export interface InputAdapterHandle {
  isKeyDown: (normalizedKey: string) => boolean;
  getDirection: () => { dx: -1 | 0 | 1; dy: -1 | 0 | 1 };
  isActionActive: () => boolean;
  consumeRotate: () => -1 | 0 | 1;
  consumeStep: () => { dx: -1 | 0 | 1; dy: -1 | 0 | 1 };
  setPointerActionDown: (down: boolean) => void;
  reset: () => void;
}

export function getDirectionalVector(keys: ReadonlySet<string>): {
  dx: -1 | 0 | 1;
  dy: -1 | 0 | 1;
} {
  let dx = 0;
  let dy = 0;
  if (keys.has('ArrowLeft') || keys.has('KeyA') || keys.has('a')) dx -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD') || keys.has('d')) dx += 1;
  if (keys.has('ArrowUp') || keys.has('KeyW') || keys.has('w')) dy -= 1;
  if (keys.has('ArrowDown') || keys.has('KeyS') || keys.has('s')) dy += 1;
  return {
    dx: (dx < 0 ? -1 : dx > 0 ? 1 : 0) as -1 | 0 | 1,
    dy: (dy < 0 ? -1 : dy > 0 ? 1 : 0) as -1 | 0 | 1,
  };
}

export function normalizeKeyboardKey(key: string, code?: string): string {
  if (key.startsWith('Arrow')) return key;
  if (key === ' ' || code === 'Space') return 'Space';
  if (key === 'Enter') return 'Enter';
  if (code && /^Key[A-Z]$/.test(code)) return code;
  return key.length === 1 ? key.toLowerCase() : key;
}

export function isActionKey(normalizedKey: string): boolean {
  return normalizedKey === 'Space' || normalizedKey === 'Enter';
}

export function isRotateKey(normalizedKey: string): -1 | 0 | 1 {
  if (normalizedKey === 'KeyQ' || normalizedKey === 'q') return -1;
  if (normalizedKey === 'KeyE' || normalizedKey === 'e' || normalizedKey === 'KeyR' || normalizedKey === 'r') {
    return 1;
  }
  return 0;
}

/**
 * Menghitung posisi logis canvas dari event pointer dengan mempertimbangkan rasio CSS scaling.
 */
export function getCanvasCoords(
  canvas: HTMLCanvasElement,
  clientX: number,
  clientY: number
): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const safeW = rect.width || canvas.width || 1;
  const safeH = rect.height || canvas.height || 1;
  return {
    x: ((clientX - rect.left) * canvas.width) / safeW,
    y: ((clientY - rect.top) * canvas.height) / safeH,
  };
}

/**
 * Kelas helper non-React untuk melacak state input keyboard & toggle mode agar modul canvas
 * dan test unit dapat memeriksa tombol panah/WASD, Enter/Space, Q/E secara konsisten.
 */
export class UnifiedInputController {
  private keysDown = new Set<string>();
  private toggleActionState = false;
  private pendingRotate: -1 | 0 | 1 = 0;
  private pendingStep: { dx: -1 | 0 | 1; dy: -1 | 0 | 1 } = { dx: 0, dy: 0 };
  private toggleHoldMode = false;

  public setToggleHoldMode(enabled: boolean): void {
    this.toggleHoldMode = enabled;
    if (!enabled) {
      this.toggleActionState = false;
    }
  }

  public reset(): void {
    this.keysDown.clear();
    this.toggleActionState = false;
    this.pendingRotate = 0;
    this.pendingStep = { dx: 0, dy: 0 };
  }

  public handleKeyDown(key: string, code?: string): {
    handled: boolean;
    step?: { dx: -1 | 0 | 1; dy: -1 | 0 | 1 };
    rotate?: -1 | 0 | 1;
    actionPressed?: boolean;
  } {
    const norm = normalizeKeyboardKey(key, code);
    const firstPress = !this.keysDown.has(norm);
    this.keysDown.add(norm);

    const rot = isRotateKey(norm);
    if (rot !== 0 && firstPress) {
      this.pendingRotate = rot;
      return { handled: true, rotate: rot };
    }

    if (isActionKey(norm) && firstPress) {
      if (this.toggleHoldMode) {
        this.toggleActionState = !this.toggleActionState;
      }
      return { handled: true, actionPressed: true };
    }

    const dir = getDirectionalVector(new Set([norm]));
    if (dir.dx !== 0 || dir.dy !== 0) {
      if (firstPress) {
        this.pendingStep = dir;
      }
      return { handled: true, step: firstPress ? dir : undefined };
    }

    return { handled: false };
  }

  public handleKeyUp(key: string, code?: string): void {
    const norm = normalizeKeyboardKey(key, code);
    this.keysDown.delete(norm);
  }

  public setPointerActionDown(down: boolean): void {
    if (this.toggleHoldMode) {
      if (down) this.toggleActionState = !this.toggleActionState;
    } else {
      this.toggleActionState = down;
    }
  }

  public isActionActive(): boolean {
    if (this.toggleHoldMode) {
      return this.toggleActionState;
    }
    return (
      this.toggleActionState ||
      this.keysDown.has('Space') ||
      this.keysDown.has('Enter')
    );
  }

  public getSnapshot(): InputAdapterSnapshot {
    const { dx, dy } = getDirectionalVector(this.keysDown);
    return {
      keysDown: this.keysDown,
      moveX: dx,
      moveY: dy,
      actionActive: this.isActionActive(),
      consumeRotate: () => {
        const val = this.pendingRotate;
        this.pendingRotate = 0;
        return val;
      },
      consumeStep: () => {
        const val = this.pendingStep;
        this.pendingStep = { dx: 0, dy: 0 };
        return val;
      },
    };
  }

  public getHandle(): InputAdapterHandle {
    return {
      isKeyDown: (normalizedKey) => this.keysDown.has(normalizedKey),
      getDirection: () => getDirectionalVector(this.keysDown),
      isActionActive: () => this.isActionActive(),
      consumeRotate: () => {
        const val = this.pendingRotate;
        this.pendingRotate = 0;
        return val;
      },
      consumeStep: () => {
        const val = this.pendingStep;
        this.pendingStep = { dx: 0, dy: 0 };
        return val;
      },
      setPointerActionDown: (down) => this.setPointerActionDown(down),
      reset: () => this.reset(),
    };
  }
}
