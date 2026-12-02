import { ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export type LensWipeVariant = 'CLASSIC' | 'FUNGUS_SPOT' | 'OPTIC_PRISM';

export interface LensCell {
  id: number;
  row: number;
  col: number;
  normX: number;
  normY: number;
  insideLens: boolean;
  isFungus: boolean;
  initialDirt: number;
  dirt: number;
}

export interface LensWipeInstance {
  variant: LensWipeVariant;
  gridSize: number;
  cells: LensCell[];
  activeCellCount: number;
  wipeRadiusNorm: number;
  targetClearRatio: number;
  fungusCellCount: number;
}

export interface LensWipeRawInput {
  clearRatio: number;
  targetClearRatio: number;
  overScrubs: number;
  elapsedSeconds: number;
  skipped?: boolean;
}

function isInsideOpticZone(
  nx: number,
  ny: number,
  variant: LensWipeVariant
): boolean {
  const mainDist = Math.hypot(nx - 0.5, ny - 0.5);
  if (variant !== 'OPTIC_PRISM') {
    return mainDist <= 0.43;
  }
  const prismDist = Math.hypot(nx - 0.78, ny - 0.24);
  const mainLeftDist = Math.hypot(nx - 0.43, ny - 0.56);
  return mainLeftDist <= 0.36 || prismDist <= 0.17;
}

export function generateLensWipeInstance(
  spec: ModuleSpec,
  rng: () => number
): LensWipeInstance {
  const v = spec.variant;
  const variant: LensWipeVariant =
    v === 'FUNGUS_SPOT' || v === 'OPTIC_PRISM' ? v : 'CLASSIC';

  const gridSize = spec.difficulty === 1 ? 6 : spec.difficulty === 2 ? 7 : 8;
  const cells: LensCell[] = [];
  let activeCellCount = 0;
  let fungusCellCount = 0;

  // Titik pusat jamur jika varian jamur aktif atau tingkat sulit
  const fungusCenterA = {
    x: 0.34 + rng() * 0.32,
    y: 0.34 + rng() * 0.32,
  };
  const fungusCenterB = {
    x: 0.3 + rng() * 0.4,
    y: 0.3 + rng() * 0.4,
  };

  let id = 0;
  for (let r = 0; r < gridSize; r += 1) {
    for (let c = 0; c < gridSize; c += 1) {
      const normX = (c + 0.5) / gridSize;
      const normY = (r + 0.5) / gridSize;
      const insideLens = isInsideOpticZone(normX, normY, variant);

      let initialDirt = 0;
      let isFungus = false;
      if (insideLens) {
        activeCellCount += 1;
        const nearFungusA =
          Math.hypot(normX - fungusCenterA.x, normY - fungusCenterA.y) <= 0.18;
        const nearFungusB =
          spec.difficulty >= 2 &&
          Math.hypot(normX - fungusCenterB.x, normY - fungusCenterB.y) <= 0.14;

        isFungus =
          variant === 'FUNGUS_SPOT'
            ? nearFungusA || nearFungusB
            : variant === 'OPTIC_PRISM'
              ? nearFungusA && rng() < 0.55
              : spec.difficulty === 3 && nearFungusA && rng() < 0.4;

        if (isFungus) {
          initialDirt = 2.1 + rng() * 0.7;
          fungusCellCount += 1;
        } else {
          initialDirt = 0.9 + rng() * 0.85;
        }
      }

      cells.push({
        id,
        row: r,
        col: c,
        normX,
        normY,
        insideLens,
        isFungus,
        initialDirt,
        dirt: initialDirt,
      });
      id += 1;
    }
  }

  return {
    variant,
    gridSize,
    cells,
    activeCellCount: Math.max(1, activeCellCount),
    wipeRadiusNorm: spec.difficulty === 1 ? 0.18 : spec.difficulty === 2 ? 0.155 : 0.135,
    targetClearRatio: spec.difficulty === 1 ? 0.92 : spec.difficulty === 2 ? 0.94 : 0.96,
    fungusCellCount,
  };
}

export function applyLensWipeStroke(
  cells: LensCell[],
  centerNormX: number,
  centerNormY: number,
  radiusNorm: number,
  wipePower: number
): {
  nextCells: LensCell[];
  cleanedAmount: number;
  touchedCleanOnly: boolean;
} {
  let cleanedAmount = 0;
  let touchedActiveCells = 0;
  let touchedDirtyCells = 0;

  const nextCells = cells.map((cell) => {
    if (!cell.insideLens) return cell;
    const dist = Math.hypot(cell.normX - centerNormX, cell.normY - centerNormY);
    if (dist > radiusNorm) return cell;

    touchedActiveCells += 1;
    const falloff = 1 - (dist / radiusNorm) * 0.55;
    if (cell.dirt <= 0.08) {
      return cell;
    }

    touchedDirtyCells += 1;
    const resistance = cell.isFungus ? 1.45 : 1;
    const delta = clamp((wipePower * falloff) / resistance, 0.02, cell.dirt);
    const nextDirt = Math.max(0, cell.dirt - delta);
    cleanedAmount += cell.dirt - nextDirt;
    return {
      ...cell,
      dirt: nextDirt,
    };
  });

  const touchedCleanOnly = touchedActiveCells > 0 && touchedDirtyCells === 0;
  return {
    nextCells,
    cleanedAmount,
    touchedCleanOnly,
  };
}

export function computeLensClearRatio(cells: readonly LensCell[]): number {
  let total = 0;
  let clean = 0;
  for (const c of cells) {
    if (!c.insideLens) continue;
    total += 1;
    if (c.dirt <= 0.14) {
      clean += 1;
    }
  }
  if (total === 0) return 1;
  return clean / total;
}

export function computeLensWipeAccuracy(raw: LensWipeRawInput): number {
  if (raw.skipped) {
    return Math.round(clamp(40 + raw.clearRatio * 20, 40, 60));
  }
  const target = Math.max(0.5, raw.targetClearRatio);
  const ratioPct = clamp(raw.clearRatio / target, 0, 1);
  const baseScore = ratioPct * 100;
  const overScrubPenalty = Math.max(0, raw.overScrubs - 5) * 2.5;
  const minBound = ratioPct >= 0.99 ? 65 : 40;
  return Math.round(clamp(baseScore - overScrubPenalty, minBound, 100));
}
