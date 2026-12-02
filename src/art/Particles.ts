import { PALETTE } from './palette';

export type ParticleKind =
  | 'SOLDER_SMOKE'
  | 'TIN_SPARKLE'
  | 'ELECTRIC_SPARK'
  | 'DUST_PUFF'
  | 'TEA_STEAM'
  | 'RAIN_SPLASH'
  | 'MASTERWORK_CONFETTI'
  | 'SCORCH_EMBER'
  | 'LED_FLASH';

export interface PoolParticle {
  active: boolean;
  kind: ParticleKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

/**
 * Pool partikel tetap (zero per-frame allocations di hot loop) untuk efek bengkel & mini-game.
 */
export class ParticlePool {
  readonly items: PoolParticle[];
  private cursor = 0;

  constructor(capacity = 128) {
    this.items = Array.from({ length: Math.max(8, capacity) }, () => ({
      active: false,
      kind: 'SOLDER_SMOKE',
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      gravity: 0,
      size: 2,
      life: 0,
      maxLife: 1,
      color: PALETTE.cream3,
    }));
  }

  clear(): void {
    for (let i = 0; i < this.items.length; i += 1) {
      this.items[i].active = false;
    }
  }

  getActiveCount(): number {
    let count = 0;
    for (let i = 0; i < this.items.length; i += 1) {
      if (this.items[i].active) count += 1;
    }
    return count;
  }

  spawn(
    kind: ParticleKind,
    x: number,
    y: number,
    count = 1,
    reduceMotion = false,
    rng: () => number = Math.random
  ): void {
    const effectiveCount = reduceMotion ? Math.min(2, Math.max(1, Math.floor(count / 3))) : count;

    for (let c = 0; c < effectiveCount; c += 1) {
      const slot = this.items[this.cursor];
      this.cursor = (this.cursor + 1) % this.items.length;

      slot.active = true;
      slot.kind = kind;
      slot.x = x;
      slot.y = y;
      slot.life = 0;

      if (kind === 'SOLDER_SMOKE') {
        slot.vx = (rng() - 0.5) * 14;
        slot.vy = -22 - rng() * 18;
        slot.gravity = -4;
        slot.size = 4;
        slot.maxLife = 0.65 + rng() * 0.3;
        slot.color = rng() > 0.5 ? PALETTE.metal2 : PALETTE.metal3;
      } else if (kind === 'TIN_SPARKLE') {
        const ang = rng() * Math.PI * 2;
        const spd = 25 + rng() * 45;
        slot.vx = Math.cos(ang) * spd;
        slot.vy = Math.sin(ang) * spd;
        slot.gravity = 0;
        slot.size = 3;
        slot.maxLife = 0.32 + rng() * 0.2;
        slot.color = rng() > 0.4 ? PALETTE.amber4 : PALETTE.cream4;
      } else if (kind === 'ELECTRIC_SPARK') {
        const ang = rng() * Math.PI * 2;
        const spd = 70 + rng() * 80;
        slot.vx = Math.cos(ang) * spd;
        slot.vy = Math.sin(ang) * spd;
        slot.gravity = 90;
        slot.size = 3;
        slot.maxLife = 0.28 + rng() * 0.16;
        slot.color = rng() > 0.35 ? PALETTE.coral2 : PALETTE.cyan3;
      } else if (kind === 'DUST_PUFF') {
        slot.vx = (rng() - 0.5) * 32;
        slot.vy = -10 - rng() * 16;
        slot.gravity = 8;
        slot.size = 3;
        slot.maxLife = 0.4 + rng() * 0.2;
        slot.color = PALETTE.cream2;
      } else if (kind === 'TEA_STEAM') {
        slot.vx = (rng() - 0.5) * 6;
        slot.vy = -12 - rng() * 8;
        slot.gravity = 0;
        slot.size = 2;
        slot.maxLife = 0.9 + rng() * 0.4;
        slot.color = PALETTE.cream3;
      } else if (kind === 'RAIN_SPLASH') {
        slot.vx = (rng() - 0.5) * 28;
        slot.vy = -18 - rng() * 18;
        slot.gravity = 120;
        slot.size = 2;
        slot.maxLife = 0.25 + rng() * 0.12;
        slot.color = PALETTE.cyan4;
      } else if (kind === 'MASTERWORK_CONFETTI') {
        slot.vx = (rng() - 0.5) * 65;
        slot.vy = -45 - rng() * 45;
        slot.gravity = 95;
        slot.size = 3;
        slot.maxLife = 0.8 + rng() * 0.4;
        slot.color = c % 2 === 0 ? PALETTE.amber3 : PALETTE.cyan3;
      } else if (kind === 'SCORCH_EMBER') {
        slot.vx = (rng() - 0.5) * 36;
        slot.vy = -26 - rng() * 26;
        slot.gravity = 60;
        slot.size = 3;
        slot.maxLife = 0.45 + rng() * 0.25;
        slot.color = c % 2 === 0 ? PALETTE.coral2 : PALETTE.amber2;
      } else {
        // LED_FLASH
        const ang = (Math.PI * 2 * c) / Math.max(1, effectiveCount);
        slot.vx = Math.cos(ang) * 42;
        slot.vy = Math.sin(ang) * 42;
        slot.gravity = 0;
        slot.size = 3;
        slot.maxLife = 0.35;
        slot.color = PALETTE.emerald4;
      }
    }
  }

  update(dt: number): void {
    for (let i = 0; i < this.items.length; i += 1) {
      const p = this.items[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < this.items.length; i += 1) {
      const p = this.items[i];
      if (!p.active) continue;
      const ratio = 1 - p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, ratio * 0.85));
      ctx.fillStyle = p.color;
      const drawSize =
        p.kind === 'SOLDER_SMOKE' ? Math.round(p.size + p.life * 7) : p.size;
      ctx.fillRect(Math.round(p.x - drawSize / 2), Math.round(p.y - drawSize / 2), drawSize, drawSize);
      ctx.restore();
    }
  }
}
