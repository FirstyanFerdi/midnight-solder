import { WORKBENCH_BALANCE } from '../data/balance';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export interface GridPoint {
  r: number;
  c: number;
}

export type ObstacleKind = 'SCORCHED' | 'SCREW_HOLE';

export interface RoutingObstacle {
  r: number;
  c: number;
  kind: ObstacleKind;
}

export interface RoutingPair {
  id: number;
  colorHex: string;
  symbol: 'circle' | 'triangle' | 'square';
  label: string;
  start: GridPoint;
  end: GridPoint;
}

export interface RoutingLevel {
  gridSize: number;
  difficulty: 1 | 2 | 3;
  pairs: RoutingPair[];
  obstacles: RoutingObstacle[];
  guaranteedSolution: GridPoint[][];
  optimalTotalLength: number;
}

const PAIR_PALETTE: {
  colorHex: string;
  symbol: 'circle' | 'triangle' | 'square';
  label: string;
}[] = [
  { colorHex: '#4EF0D0', symbol: 'circle', label: 'A (Lingkaran)' },
  { colorHex: '#F5A623', symbol: 'triangle', label: 'B (Segitiga)' },
  { colorHex: '#EAE4D3', symbol: 'square', label: 'C (Kotak)' },
];

const DIRS: GridPoint[] = [
  { r: -1, c: 0 },
  { r: 1, c: 0 },
  { r: 0, c: -1 },
  { r: 0, c: 1 },
];

export function samePoint(a: GridPoint, b: GridPoint): boolean {
  return a.r === b.r && a.c === b.c;
}

export function isAdjacent(a: GridPoint, b: GridPoint): boolean {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
}

function pointKey(p: GridPoint): string {
  return `${p.r},${p.c}`;
}

export function getGridConfigForDifficulty(difficulty: 1 | 2 | 3): {
  gridSize: number;
  pairCount: number;
  obstacleCount: number;
} {
  if (difficulty === 1) return { gridSize: 5, pairCount: 1, obstacleCount: 3 };
  if (difficulty === 2) return { gridSize: 6, pairCount: 2, obstacleCount: 5 };
  return { gridSize: 7, pairCount: 3, obstacleCount: 6 };
}

/**
 * Mencari jalur terpendek dengan BFS dari start ke end menghindari sel terblokir.
 * Mengembalikan panjang dalam jumlah segmen (path.length - 1), atau null jika buntu.
 */
export function bfsShortestPath(
  gridSize: number,
  blockedKeys: ReadonlySet<string>,
  start: GridPoint,
  end: GridPoint
): GridPoint[] | null {
  const startKey = pointKey(start);
  const endKey = pointKey(end);
  if (blockedKeys.has(startKey) || blockedKeys.has(endKey)) return null;

  const queue: GridPoint[] = [start];
  const visited = new Set<string>([startKey]);
  const parent = new Map<string, GridPoint>();

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (samePoint(curr, end)) {
      const path: GridPoint[] = [curr];
      let traceKey = pointKey(curr);
      while (parent.has(traceKey)) {
        const prev = parent.get(traceKey)!;
        path.push(prev);
        traceKey = pointKey(prev);
      }
      path.reverse();
      return path;
    }

    for (const d of DIRS) {
      const nr = curr.r + d.r;
      const nc = curr.c + d.c;
      if (nr < 0 || nr >= gridSize || nc < 0 || nc >= gridSize) continue;
      const next: GridPoint = { r: nr, c: nc };
      const nk = pointKey(next);
      if (visited.has(nk) || blockedKeys.has(nk)) continue;
      visited.add(nk);
      parent.set(nk, curr);
      queue.push(next);
    }
  }

  return null;
}

function getPermutations(n: number): number[][] {
  if (n === 1) return [[0]];
  if (n === 2) return [[0, 1], [1, 0]];
  return [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ];
}

/**
 * Menghitung total panjang langkah optimal (non-crossing) memakai BFS.
 */
export function computeOptimalNonCrossingLength(
  gridSize: number,
  obstacles: readonly RoutingObstacle[],
  pairs: readonly RoutingPair[],
  guaranteedSolution?: readonly GridPoint[][]
): number | null {
  const obstacleKeys = new Set(obstacles.map((o) => pointKey(o)));
  let bestTotal: number | null = guaranteedSolution
    ? guaranteedSolution.reduce((sum, p) => sum + Math.max(1, p.length - 1), 0)
    : null;

  const perms = getPermutations(pairs.length);
  for (const order of perms) {
    const used = new Set<string>(obstacleKeys);
    for (const pair of pairs) {
      used.add(pointKey(pair.start));
      used.add(pointKey(pair.end));
    }

    let valid = true;
    let total = 0;

    for (const idx of order) {
      const pair = pairs[idx];
      const blocked = new Set(used);
      blocked.delete(pointKey(pair.start));
      blocked.delete(pointKey(pair.end));

      const path = bfsShortestPath(gridSize, blocked, pair.start, pair.end);
      if (!path) {
        valid = false;
        break;
      }
      total += path.length - 1;
      for (const pt of path) {
        used.add(pointKey(pt));
      }
    }

    if (valid && (bestTotal === null || total < bestTotal)) {
      bestTotal = total;
    }
  }

  return bestTotal;
}

function buildRandomNonCrossingSolution(
  gridSize: number,
  pairCount: number,
  rng: () => number
): GridPoint[][] | null {
  const occupied = new Set<string>();
  const paths: GridPoint[][] = [];

  for (let i = 0; i < pairCount; i++) {
    // Pilih titik awal dari sel bebas
    const freeCells: GridPoint[] = [];
    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        if (!occupied.has(`${r},${c}`)) {
          freeCells.push({ r, c });
        }
      }
    }
    if (freeCells.length < 4) return null;

    const start = freeCells[Math.floor(rng() * freeCells.length)];
    const targetLen = 3 + Math.floor(rng() * (gridSize + 1));
    const walk: GridPoint[] = [start];
    const localVisited = new Set<string>([pointKey(start)]);

    for (let step = 0; step < targetLen; step++) {
      const curr = walk[walk.length - 1];
      const candidates = DIRS.map((d) => ({ r: curr.r + d.r, c: curr.c + d.c })).filter(
        (pt) => {
          if (pt.r < 0 || pt.r >= gridSize || pt.c < 0 || pt.c >= gridSize) return false;
          const k = pointKey(pt);
          return !occupied.has(k) && !localVisited.has(k);
        }
      );
      if (candidates.length === 0) break;
      const next = candidates[Math.floor(rng() * candidates.length)];
      walk.push(next);
      localVisited.add(pointKey(next));
    }

    if (walk.length < 4) return null;
    for (const pt of walk) {
      occupied.add(pointKey(pt));
    }
    paths.push(walk);
  }

  return paths;
}

function buildDeterministicFallbackSolution(
  gridSize: number,
  pairCount: number,
  rng: () => number
): GridPoint[][] {
  const transpose = rng() < 0.5;
  const rows = [0, 2, 4];
  const paths: GridPoint[][] = [];

  for (let i = 0; i < pairCount; i++) {
    const row = rows[i];
    const len = gridSize - 1;
    const path: GridPoint[] = [];
    for (let c = 0; c <= len; c++) {
      path.push(transpose ? { r: c, c: row } : { r: row, c });
    }
    if (rng() < 0.5) path.reverse();
    paths.push(path);
  }
  return paths;
}

/**
 * Generator level seeded: bangun solusi valid dahulu, baru tempatkan rintangan di sel sisa.
 */
export function generateRoutingLevel(
  seed: number,
  difficulty: 1 | 2 | 3
): RoutingLevel {
  const { gridSize, pairCount, obstacleCount } = getGridConfigForDifficulty(difficulty);

  let solutionPaths: GridPoint[][] | null = null;
  for (let attempt = 0; attempt < 40; attempt++) {
    const attemptRng = createSeededRng(seed + difficulty * 131 + attempt * 97);
    solutionPaths = buildRandomNonCrossingSolution(gridSize, pairCount, attemptRng);
    if (solutionPaths) break;
  }

  const rng = createSeededRng(seed + difficulty * 991);
  if (!solutionPaths) {
    solutionPaths = buildDeterministicFallbackSolution(gridSize, pairCount, rng);
  }

  const usedSolutionKeys = new Set<string>();
  const pairs: RoutingPair[] = solutionPaths.map((path, idx) => {
    for (const pt of path) {
      usedSolutionKeys.add(pointKey(pt));
    }
    const style = PAIR_PALETTE[idx % PAIR_PALETTE.length];
    return {
      id: idx,
      colorHex: style.colorHex,
      symbol: style.symbol,
      label: style.label,
      start: path[0],
      end: path[path.length - 1],
    };
  });

  // Tempatkan rintangan hanya pada sel yang tidak dipakai solusi
  const freeForObstacles: GridPoint[] = [];
  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      if (!usedSolutionKeys.has(`${r},${c}`)) {
        freeForObstacles.push({ r, c });
      }
    }
  }

  // Shuffle deterministik Fisher-Yates
  for (let i = freeForObstacles.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [freeForObstacles[i], freeForObstacles[j]] = [freeForObstacles[j], freeForObstacles[i]];
  }

  const obstacles: RoutingObstacle[] = freeForObstacles
    .slice(0, Math.min(obstacleCount, freeForObstacles.length))
    .map((pt, idx) => ({
      r: pt.r,
      c: pt.c,
      kind: idx % 2 === 0 ? 'SCORCHED' : 'SCREW_HOLE',
    }));

  const optimalTotalLength =
    computeOptimalNonCrossingLength(gridSize, obstacles, pairs, solutionPaths) ??
    solutionPaths.reduce((s, p) => s + Math.max(1, p.length - 1), 0);

  return {
    gridSize,
    difficulty,
    pairs,
    obstacles,
    guaranteedSolution: solutionPaths,
    optimalTotalLength,
  };
}

export function verifyLevelSolvable(level: RoutingLevel): boolean {
  const obstacleSet = new Set(level.obstacles.map((o) => pointKey(o)));

  // Pastikan setiap solusi terjamin tidak menabrak rintangan dan saling terputus
  const seen = new Set<string>();
  for (let i = 0; i < level.pairs.length; i++) {
    const pair = level.pairs[i];
    const path = level.guaranteedSolution[i];
    if (!path || path.length < 2) return false;
    if (!samePoint(path[0], pair.start) || !samePoint(path[path.length - 1], pair.end)) {
      return false;
    }
    for (let k = 0; k < path.length; k++) {
      const pt = path[k];
      const key = pointKey(pt);
      if (obstacleSet.has(key) || seen.has(key)) return false;
      seen.add(key);
      if (k > 0 && !isAdjacent(path[k - 1], pt)) return false;
    }
  }

  const optimal = computeOptimalNonCrossingLength(
    level.gridSize,
    level.obstacles,
    level.pairs,
    level.guaranteedSolution
  );
  return optimal !== null && optimal > 0;
}

export function calculateRoutingScore(
  optimalLength: number,
  playerLength: number
): number {
  if (playerLength <= 0 || optimalLength <= 0) {
    return WORKBENCH_BALANCE.circuitRouting.minAccuracy;
  }
  const raw = Math.round(100 * (optimalLength / playerLength));
  return clamp(
    raw,
    WORKBENCH_BALANCE.circuitRouting.minAccuracy,
    WORKBENCH_BALANCE.circuitRouting.maxAccuracy
  );
}
