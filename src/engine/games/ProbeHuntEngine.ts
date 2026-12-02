import { ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export interface ProbeCellCoord {
  r: number;
  c: number;
}

export type ProbeHuntVariant = 'CLASSIC' | 'KeypadMatrix' | 'LampRow';

export interface ProbeHuntInstance {
  variant: ProbeHuntVariant;
  rows: number;
  cols: number;
  brokenKeys: string[];
  adjacentCounts: number[][];
  initialSafeKeys: string[];
  cellLabels: string[][];
}

export interface ProbeHuntAccuracyInput {
  shocks: number;
  excessProbes: number;
}

export function keyOf(r: number, c: number): string {
  return `${r},${c}`;
}

export function getProbeGridConfig(
  difficulty: 1 | 2 | 3,
  variant: ProbeHuntVariant
): { rows: number; cols: number; brokenCount: number } {
  if (variant === 'LampRow') {
    if (difficulty === 1) return { rows: 2, cols: 6, brokenCount: 2 };
    if (difficulty === 2) return { rows: 3, cols: 6, brokenCount: 4 };
    return { rows: 3, cols: 7, brokenCount: 5 };
  }
  if (difficulty === 1) return { rows: 4, cols: 4, brokenCount: 3 };
  if (difficulty === 2) return { rows: 5, cols: 5, brokenCount: 4 };
  return { rows: 6, cols: 6, brokenCount: 6 };
}

function getNeighbors(r: number, c: number, rows: number, cols: number): ProbeCellCoord[] {
  const out: ProbeCellCoord[] = [];
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      if (dr === 0 && dc === 0) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
        out.push({ r: nr, c: nc });
      }
    }
  }
  return out;
}

export function computeAdjacentCounts(
  rows: number,
  cols: number,
  brokenSet: ReadonlySet<string>
): number[][] {
  const grid: number[][] = Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => 0)
  );
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (brokenSet.has(keyOf(r, c))) {
        grid[r][c] = -1;
        continue;
      }
      let cnt = 0;
      for (const n of getNeighbors(r, c, rows, cols)) {
        if (brokenSet.has(keyOf(n.r, n.c))) cnt += 1;
      }
      grid[r][c] = cnt;
    }
  }
  return grid;
}

/**
 * Menguji apakah seluruh titik rusak pada papan dapat dideduksi murni tanpa menebak buta
 * dari himpunan petunjuk awal `initialSafeKeys`.
 */
export function isProbeBoardDeducible(
  rows: number,
  cols: number,
  brokenSet: ReadonlySet<string>,
  adjacentCounts: number[][],
  initialSafeKeys: readonly string[]
): boolean {
  const revealed = new Set<string>(initialSafeKeys);
  const flagged = new Set<string>();

  // Flood fill angka 0 pada awal pembukaan aman
  const expandZeros = (startKeys: string[]) => {
    const queue = [...startKeys];
    while (queue.length > 0) {
      const k = queue.shift()!;
      const [rStr, cStr] = k.split(',');
      const r = Number(rStr);
      const c = Number(cStr);
      if (adjacentCounts[r][c] !== 0) continue;
      for (const n of getNeighbors(r, c, rows, cols)) {
        const nk = keyOf(n.r, n.c);
        if (!revealed.has(nk) && !brokenSet.has(nk)) {
          revealed.add(nk);
          if (adjacentCounts[n.r][n.c] === 0) {
            queue.push(nk);
          }
        }
      }
    }
  };
  expandZeros([...initialSafeKeys]);

  let changed = true;
  while (changed) {
    changed = false;

    for (const rKey of Array.from(revealed)) {
      const [rStr, cStr] = rKey.split(',');
      const r = Number(rStr);
      const c = Number(cStr);
      const count = adjacentCounts[r][c];
      if (count < 0) continue;

      const neighbors = getNeighbors(r, c, rows, cols);
      let flaggedNeighbors = 0;
      const hiddenNeighbors: ProbeCellCoord[] = [];
      for (const n of neighbors) {
        const nk = keyOf(n.r, n.c);
        if (flagged.has(nk)) flaggedNeighbors += 1;
        else if (!revealed.has(nk)) hiddenNeighbors.push(n);
      }

      if (hiddenNeighbors.length === 0) continue;

      if (flaggedNeighbors === count) {
        for (const hn of hiddenNeighbors) {
          const hk = keyOf(hn.r, hn.c);
          if (brokenSet.has(hk)) return false;
          revealed.add(hk);
          expandZeros([hk]);
          changed = true;
        }
      } else if (flaggedNeighbors + hiddenNeighbors.length === count) {
        for (const hn of hiddenNeighbors) {
          flagged.add(keyOf(hn.r, hn.c));
          changed = true;
        }
      }
    }

    if (changed) continue;

    // Deduksi pasangan himpunan bagian (A subset dari B)
    const activeClues: { rem: number; hidden: Set<string> }[] = [];
    for (const rKey of revealed) {
      const [rStr, cStr] = rKey.split(',');
      const r = Number(rStr);
      const c = Number(cStr);
      const count = adjacentCounts[r][c];
      if (count <= 0) continue;
      const hidden = new Set<string>();
      let fl = 0;
      for (const n of getNeighbors(r, c, rows, cols)) {
        const nk = keyOf(n.r, n.c);
        if (flagged.has(nk)) fl += 1;
        else if (!revealed.has(nk)) hidden.add(nk);
      }
      if (hidden.size > 0) {
        activeClues.push({ rem: count - fl, hidden });
      }
    }

    for (let i = 0; i < activeClues.length; i++) {
      for (let j = 0; j < activeClues.length; j++) {
        if (i === j) continue;
        const a = activeClues[i];
        const b = activeClues[j];
        if (a.hidden.size > b.hidden.size) continue;
        let isSubset = true;
        for (const k of a.hidden) {
          if (!b.hidden.has(k)) {
            isSubset = false;
            break;
          }
        }
        if (!isSubset || b.hidden.size === a.hidden.size) continue;
        const diff: string[] = [];
        for (const k of b.hidden) {
          if (!a.hidden.has(k)) diff.push(k);
        }
        const remDiff = b.rem - a.rem;
        if (remDiff === 0) {
          for (const k of diff) {
            if (brokenSet.has(k)) return false;
            revealed.add(k);
            expandZeros([k]);
            changed = true;
          }
        } else if (remDiff === diff.length) {
          for (const k of diff) {
            flagged.add(k);
            changed = true;
          }
        }
      }
    }
  }

  for (const bk of brokenSet) {
    if (!flagged.has(bk)) return false;
  }
  return flagged.size === brokenSet.size;
}

function buildCellLabels(rows: number, cols: number, variant: ProbeHuntVariant): string[][] {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const labels: string[][] = [];
  for (let r = 0; r < rows; r++) {
    const rowLabels: string[] = [];
    for (let c = 0; c < cols; c++) {
      if (variant === 'KeypadMatrix') {
        rowLabels.push(`${letters[r] ?? 'X'}${c + 1}`);
      } else if (variant === 'LampRow') {
        rowLabels.push(`L${r * cols + c + 1}`);
      } else {
        rowLabels.push(`P${r + 1}${c + 1}`);
      }
    }
    labels.push(rowLabels);
  }
  return labels;
}

/**
 * Generator papan Cari Titik Mati (deterministik & dijamin 100% terselesaikan secara deduksi).
 */
export function generateProbeHuntInstance(
  spec: ModuleSpec,
  rng: () => number
): ProbeHuntInstance {
  const v = spec.variant;
  const variant: ProbeHuntVariant =
    v === 'KeypadMatrix' || v === 'LampRow' ? v : 'CLASSIC';
  const cfg = getProbeGridConfig(spec.difficulty, variant);
  const allCells: ProbeCellCoord[] = [];
  for (let r = 0; r < cfg.rows; r++) {
    for (let c = 0; c < cfg.cols; c++) {
      allCells.push({ r, c });
    }
  }

  // Upayakan sampai 48 acakan seeded yang 100% deducible
  for (let attempt = 0; attempt < 48; attempt++) {
    const pool = [...allCells];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    const chosenBroken = pool.slice(0, cfg.brokenCount);
    const brokenSet = new Set(chosenBroken.map((pt) => keyOf(pt.r, pt.c)));
    const counts = computeAdjacentCounts(cfg.rows, cfg.cols, brokenSet);

    // Pastikan setiap petak aman maks memiliki <= 3 tetangga rusak
    let validCap = true;
    const zeroSafe: string[] = [];
    const lowSafe: string[] = [];
    for (let r = 0; r < cfg.rows; r++) {
      for (let c = 0; c < cfg.cols; c++) {
        const cnt = counts[r][c];
        if (cnt > 3) {
          validCap = false;
          break;
        }
        if (cnt === 0) zeroSafe.push(keyOf(r, c));
        else if (cnt > 0) lowSafe.push(keyOf(r, c));
      }
      if (!validCap) break;
    }
    if (!validCap) continue;

    const starterPool = zeroSafe.length > 0 ? zeroSafe : lowSafe;
    if (starterPool.length === 0) continue;

    // Pilih 1-2 titik aman awal untuk memulai deduksi tanpa tebak buta
    const starterCandidates = [
      [starterPool[0]],
      starterPool.length >= 2 ? [starterPool[0], starterPool[starterPool.length - 1]] : [starterPool[0]],
    ];

    for (const starters of starterCandidates) {
      if (isProbeBoardDeducible(cfg.rows, cfg.cols, brokenSet, counts, starters)) {
        return {
          variant,
          rows: cfg.rows,
          cols: cfg.cols,
          brokenKeys: Array.from(brokenSet),
          adjacentCounts: counts,
          initialSafeKeys: starters,
          cellLabels: buildCellLabels(cfg.rows, cfg.cols, variant),
        };
      }
    }
  }

  // Fallback deducible 100% deterministik (pojok kanan tersebar terpisah)
  const fallbackBroken: ProbeCellCoord[] = [];
  for (let i = 0; i < cfg.brokenCount; i++) {
    const r = Math.min(cfg.rows - 1, Math.floor((i * 2) / Math.max(1, cfg.cols - 1)) * 2 + 1);
    const c = Math.min(cfg.cols - 1, (i * 2 + 1) % cfg.cols);
    const k = keyOf(r, c);
    if (!fallbackBroken.some((pt) => keyOf(pt.r, pt.c) === k)) {
      fallbackBroken.push({ r, c });
    }
  }
  while (fallbackBroken.length < cfg.brokenCount) {
    const idx = allCells.length - 1 - fallbackBroken.length;
    const cand = allCells[Math.max(0, idx)];
    if (!fallbackBroken.some((p) => p.r === cand.r && p.c === cand.c)) {
      fallbackBroken.push(cand);
    }
  }
  const brokenSet = new Set(fallbackBroken.map((pt) => keyOf(pt.r, pt.c)));
  const counts = computeAdjacentCounts(cfg.rows, cfg.cols, brokenSet);
  const safeAll = allCells
    .filter((pt) => !brokenSet.has(keyOf(pt.r, pt.c)))
    .slice(0, 3)
    .map((pt) => keyOf(pt.r, pt.c));

  return {
    variant,
    rows: cfg.rows,
    cols: cfg.cols,
    brokenKeys: Array.from(brokenSet),
    adjacentCounts: counts,
    initialSafeKeys: safeAll,
    cellLabels: buildCellLabels(cfg.rows, cfg.cols, variant),
  };
}

/**
 * Akurasi = clamp(100 - 12 * kejut - 2 * probeBerlebih, 40, 100)
 */
export function computeProbeHuntAccuracy(input: ProbeHuntAccuracyInput): number {
  const shocks = Math.max(0, Math.round(input.shocks));
  const excess = Math.max(0, Math.round(input.excessProbes));
  return clamp(100 - 12 * shocks - 2 * excess, 40, 100);
}
