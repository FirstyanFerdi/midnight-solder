import { ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export type FlowTilesVariant = 'CLASSIC' | 'TwoSources' | 'LockedTile' | 'ShortCircuitRed';
export type TileShape = 'EMPTY' | 'STRAIGHT' | 'CORNER' | 'TEE' | 'CROSS' | 'SOURCE' | 'SINK' | 'SHORT_RED';

// Bitmask arah: Utara=1, Timur=2, Selatan=4, Barat=8
export const DIR_N = 1;
export const DIR_E = 2;
export const DIR_S = 4;
export const DIR_W = 8;

const BASE_MASKS: Record<TileShape, number> = {
  EMPTY: 0,
  STRAIGHT: DIR_N | DIR_S,
  CORNER: DIR_N | DIR_E,
  TEE: DIR_N | DIR_E | DIR_S,
  CROSS: DIR_N | DIR_E | DIR_S | DIR_W,
  SOURCE: DIR_N | DIR_E | DIR_S | DIR_W,
  SINK: DIR_N | DIR_E | DIR_S | DIR_W,
  SHORT_RED: 0,
};

export interface FlowTile {
  r: number;
  c: number;
  shape: TileShape;
  solutionRot: number; // 0..3
  initialRot: number; // 0..3
  locked: boolean;
  customMask?: number;
}

export interface FlowTilesInstance {
  variant: FlowTilesVariant;
  gridSize: number;
  tiles: FlowTile[][];
  sources: Array<{ r: number; c: number }>;
  sinks: Array<{ r: number; c: number }>;
  minRotations: number;
}

export function rotateMask(mask: number, stepsClockwise: number): number {
  const s = ((stepsClockwise % 4) + 4) % 4;
  let m = mask;
  for (let i = 0; i < s; i++) {
    let next = 0;
    if (m & DIR_N) next |= DIR_E;
    if (m & DIR_E) next |= DIR_S;
    if (m & DIR_S) next |= DIR_W;
    if (m & DIR_W) next |= DIR_N;
    m = next;
  }
  return m;
}

export function getTileEffectiveMask(
  shape: TileShape,
  rot: number,
  customMask?: number
): number {
  if (typeof customMask === 'number') {
    return rotateMask(customMask, rot);
  }
  return rotateMask(BASE_MASKS[shape], rot);
}

function getOppositeDir(dir: number): number {
  if (dir === DIR_N) return DIR_S;
  if (dir === DIR_S) return DIR_N;
  if (dir === DIR_E) return DIR_W;
  return DIR_E;
}

const STEP_DIRS = [
  { dr: -1, dc: 0, bit: DIR_N },
  { dr: 0, dc: 1, bit: DIR_E },
  { dr: 1, dc: 0, bit: DIR_S },
  { dr: 0, dc: -1, bit: DIR_W },
] as const;

export function minSymmetricSteps(shape: TileShape, fromRot: number, toRot: number): number {
  const targetMask = getTileEffectiveMask(shape, toRot);
  for (let delta = 0; delta < 4; delta++) {
    const cw = getTileEffectiveMask(shape, fromRot + delta);
    const ccw = getTileEffectiveMask(shape, fromRot - delta);
    if (cw === targetMask || ccw === targetMask) {
      return delta;
    }
  }
  return 0;
}

function shapeAndRotFromMask(mask: number): { shape: TileShape; solutionRot: number } {
  if (mask === 0) return { shape: 'EMPTY', solutionRot: 0 };
  const candidates: TileShape[] = ['STRAIGHT', 'CORNER', 'TEE', 'CROSS'];
  for (const sh of candidates) {
    for (let r = 0; r < 4; r++) {
      if (getTileEffectiveMask(sh, r) === mask) {
        return { shape: sh, solutionRot: r };
      }
    }
  }
  return { shape: 'CROSS', solutionRot: 0 };
}

export function evaluateFlowTilesNetwork(
  instance: Pick<FlowTilesInstance, 'gridSize' | 'tiles' | 'sources' | 'sinks'>,
  rotations: number[][]
): {
  energizedKeys: Set<string>;
  sinksPowered: number;
  totalSinks: number;
  shortedRed: boolean;
  isComplete: boolean;
} {
  const { gridSize, tiles, sources, sinks } = instance;
  const energized = new Set<string>();
  const queue: Array<{ r: number; c: number }> = [];
  let shortedRed = false;

  for (const src of sources) {
    energized.add(`${src.r},${src.c}`);
    queue.push(src);
  }

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const tile = tiles[cur.r][cur.c];
    const mask = getTileEffectiveMask(tile.shape, rotations[cur.r][cur.c], tile.customMask);

    for (const step of STEP_DIRS) {
      if ((mask & step.bit) === 0) continue;
      const nr = cur.r + step.dr;
      const nc = cur.c + step.dc;
      if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) continue;
      const nextTile = tiles[nr][nc];
      if (nextTile.shape === 'SHORT_RED') {
        shortedRed = true;
        continue;
      }
      if (nextTile.shape === 'EMPTY') continue;
      const nextMask = getTileEffectiveMask(
        nextTile.shape,
        rotations[nr][nc],
        nextTile.customMask
      );
      if ((nextMask & getOppositeDir(step.bit)) === 0) continue;

      const nk = `${nr},${nc}`;
      if (!energized.has(nk)) {
        energized.add(nk);
        queue.push({ r: nr, c: nc });
      }
    }
  }

  let sinksPowered = 0;
  for (const sk of sinks) {
    if (energized.has(`${sk.r},${sk.c}`)) sinksPowered += 1;
  }

  return {
    energizedKeys: energized,
    sinksPowered,
    totalSinks: sinks.length,
    shortedRed,
    isComplete: !shortedRed && sinksPowered === sinks.length,
  };
}

function carvePathBfs(
  gridSize: number,
  start: { r: number; c: number },
  goal: { r: number; c: number },
  blocked: ReadonlySet<string>,
  rng: () => number
): Array<{ r: number; c: number }> {
  const visited = new Set<string>([`${start.r},${start.c}`]);
  const parent = new Map<string, { r: number; c: number }>();
  const queue: Array<{ r: number; c: number }> = [start];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (cur.r === goal.r && cur.c === goal.c) {
      const path: Array<{ r: number; c: number }> = [cur];
      let k = `${cur.r},${cur.c}`;
      while (parent.has(k)) {
        const prev = parent.get(k)!;
        path.push(prev);
        k = `${prev.r},${prev.c}`;
      }
      return path.reverse();
    }

    const dirs = [...STEP_DIRS].sort(() => rng() - 0.5);
    for (const d of dirs) {
      const nr = cur.r + d.dr;
      const nc = cur.c + d.dc;
      if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) continue;
      const nk = `${nr},${nc}`;
      if (visited.has(nk) || blocked.has(nk)) continue;
      visited.add(nk);
      parent.set(nk, cur);
      queue.push({ r: nr, c: nc });
    }
  }
  return [start, goal];
}

export function generateFlowTilesInstance(
  spec: ModuleSpec,
  rng: () => number
): FlowTilesInstance {
  const v = spec.variant;
  const variant: FlowTilesVariant =
    v === 'TwoSources' || v === 'LockedTile' || v === 'ShortCircuitRed'
      ? v
      : 'CLASSIC';
  const gridSize = spec.difficulty === 1 ? 3 : spec.difficulty === 2 ? 4 : 5;

  const masks: number[][] = Array.from({ length: gridSize }, () =>
    Array.from({ length: gridSize }, () => 0)
  );

  const src1 =
    variant === 'TwoSources'
      ? { r: 0, c: 0 }
      : { r: Math.floor(rng() * gridSize), c: 0 };
  const sink1 =
    variant === 'TwoSources'
      ? { r: 0, c: gridSize - 1 }
      : { r: Math.floor(rng() * gridSize), c: gridSize - 1 };
  const sources = [src1];
  const sinks = [sink1];

  if (variant === 'TwoSources') {
    sources.push({ r: gridSize - 1, c: 0 });
    sinks.push({ r: gridSize - 1, c: gridSize - 1 });
  }

  const forbiddenForCarve = new Set<string>();
  const redCell =
    variant === 'ShortCircuitRed'
      ? { r: Math.floor(gridSize / 2), c: Math.floor(gridSize / 2) }
      : null;
  if (
    redCell &&
    !sources.some((s) => s.r === redCell.r && s.c === redCell.c) &&
    !sinks.some((s) => s.r === redCell.r && s.c === redCell.c)
  ) {
    forbiddenForCarve.add(`${redCell.r},${redCell.c}`);
  }

  const terminalSetAll = new Set([
    ...sources.map((s) => `${s.r},${s.c}`),
    ...sinks.map((s) => `${s.r},${s.c}`),
  ]);

  const paths: Array<Array<{ r: number; c: number }>> = [];
  for (let i = 0; i < sources.length; i++) {
    const s = sources[i];
    const g = sinks[i % sinks.length];
    const blockedForThisPath = new Set(forbiddenForCarve);
    for (const tk of terminalSetAll) {
      if (tk !== `${s.r},${s.c}` && tk !== `${g.r},${g.c}`) {
        blockedForThisPath.add(tk);
      }
    }
    paths.push(carvePathBfs(gridSize, s, g, blockedForThisPath, rng));
  }

  for (const path of paths) {
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i];
      const b = path[i + 1];
      const dr = b.r - a.r;
      const dc = b.c - a.c;
      const step = STEP_DIRS.find((d) => d.dr === dr && d.dc === dc);
      if (step) {
        masks[a.r][a.c] |= step.bit;
        masks[b.r][b.c] |= getOppositeDir(step.bit);
      }
    }
  }

  const sourceSet = new Set(sources.map((s) => `${s.r},${s.c}`));
  const sinkSet = new Set(sinks.map((s) => `${s.r},${s.c}`));
  const pathKeys = new Set(paths.flat().map((p) => `${p.r},${p.c}`));

  const tiles: FlowTile[][] = [];
  let lockedAssigned = 0;

  for (let r = 0; r < gridSize; r++) {
    const row: FlowTile[] = [];
    for (let c = 0; c < gridSize; c++) {
      const k = `${r},${c}`;
      if (sourceSet.has(k)) {
        row.push({
          r,
          c,
          shape: 'SOURCE',
          solutionRot: 0,
          initialRot: 0,
          locked: true,
          customMask: masks[r][c] || (DIR_N | DIR_E | DIR_S | DIR_W),
        });
        continue;
      }
      if (sinkSet.has(k)) {
        row.push({
          r,
          c,
          shape: 'SINK',
          solutionRot: 0,
          initialRot: 0,
          locked: true,
          customMask: masks[r][c] || (DIR_N | DIR_E | DIR_S | DIR_W),
        });
        continue;
      }
      if (forbiddenForCarve.has(k)) {
        row.push({ r, c, shape: 'SHORT_RED', solutionRot: 0, initialRot: 0, locked: true });
        continue;
      }

      if (!pathKeys.has(k)) {
        // Sel bersebelahan SHORT_RED dikosongkan agar tidak menyambung konslet saat terselesaikan
        const adjRed =
          redCell && Math.abs(r - redCell.r) + Math.abs(c - redCell.c) === 1;
        if (adjRed) {
          row.push({ r, c, shape: 'EMPTY', solutionRot: 0, initialRot: 0, locked: true });
          continue;
        }
        const distractorShape: TileShape = rng() < 0.5 ? 'CORNER' : 'STRAIGHT';
        const solRot = Math.floor(rng() * 4);
        const initRot = Math.floor(rng() * 4);
        row.push({
          r,
          c,
          shape: distractorShape,
          solutionRot: solRot,
          initialRot: initRot,
          locked: false,
        });
        continue;
      }

      const { shape, solutionRot } = shapeAndRotFromMask(masks[r][c]);
      // Jika straight/cross dan ada red neighbor pada ShortCircuitRed, jangan ubah menjadi short saat solve!
      const lockCandidate = variant === 'LockedTile' && lockedAssigned < 2 && rng() < 0.35;
      if (lockCandidate) lockedAssigned += 1;

      const offset = lockCandidate ? 0 : 1 + Math.floor(rng() * 3);
      row.push({
        r,
        c,
        shape,
        solutionRot,
        initialRot: (solutionRot + offset) % 4,
        locked: lockCandidate,
      });
    }
    tiles.push(row);
  }

  // Pastikan minimal 2 ubin teracak supaya tidak langsung selesai di Frame 0
  const pathTileRefs = tiles
    .flat()
    .filter((t) => pathKeys.has(`${t.r},${t.c}`) && !t.locked && t.shape !== 'CROSS');
  let scrambledCount = pathTileRefs.filter(
    (t) => minSymmetricSteps(t.shape, t.initialRot, t.solutionRot) > 0
  ).length;
  for (const t of pathTileRefs) {
    if (scrambledCount >= 2) break;
    t.initialRot = (t.solutionRot + 1) % 4;
    if (minSymmetricSteps(t.shape, t.initialRot, t.solutionRot) > 0) {
      scrambledCount += 1;
    }
  }

  // Pastikan status awal jaringan BELUM terselesaikan
  const checkRots = tiles.map((row) => row.map((t) => t.initialRot));
  if (evaluateFlowTilesNetwork({ gridSize, tiles, sources, sinks }, checkRots).isComplete) {
    for (const t of tiles.flat()) {
      if (t.shape === 'SOURCE' || t.shape === 'SINK' || t.shape === 'SHORT_RED' || t.shape === 'EMPTY') {
        continue;
      }
      if (!pathKeys.has(`${t.r},${t.c}`)) continue;
      let fixed = false;
      for (let altRot = 0; altRot < 4; altRot++) {
        checkRots[t.r][t.c] = altRot;
        const evalRes = evaluateFlowTilesNetwork(
          { gridSize, tiles, sources, sinks },
          checkRots
        );
        if (!evalRes.isComplete && !evalRes.shortedRed) {
          t.locked = false;
          t.initialRot = altRot;
          fixed = true;
          break;
        }
      }
      if (fixed) break;
      checkRots[t.r][t.c] = t.initialRot;
    }
  }

  const minRotations = tiles
    .flat()
    .filter((t) => pathKeys.has(`${t.r},${t.c}`) && !t.locked)
    .reduce((sum, t) => sum + minSymmetricSteps(t.shape, t.initialRot, t.solutionRot), 0);

  return {
    variant,
    gridSize,
    tiles,
    sources,
    sinks,
    minRotations: Math.max(1, minRotations),
  };
}

export function computeFlowTilesAccuracy(input: {
  moves: number;
  minRotations: number;
}): number {
  const extra = Math.max(0, Math.round(input.moves) - Math.max(1, Math.round(input.minRotations)));
  return clamp(100 - extra * 4, 45, 100);
}
