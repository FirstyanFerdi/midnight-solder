import { ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export type RustScrubVariant = 'CLASSIC' | 'BRASS_CHASSIS' | 'CORNER_BOLTS';

export interface RustCell {
  id: number;
  row: number;
  col: number;
  normX: number;
  normY: number;
  active: boolean;
  isStubborn: boolean;
  initialRust: number;
  rust: number;
}

export interface RustScrubInstance {
  variant: RustScrubVariant;
  gridSize: number;
  grainAngleDeg: number;
  grainLabel: string;
  cells: RustCell[];
  activeCellCount: number;
  stubbornCount: number;
  scrubRadiusNorm: number;
  targetClearRatio: number;
  maxSafePressure: number;
  perkBrushBonus?: number;
}

export interface RustScrubRawInput {
  clearRatio: number;
  targetClearRatio: number;
  scratches: number;
  wrongGrainStrokes: number;
  elapsedSeconds: number;
  skipped?: boolean;
}

function isInsidePlateZone(nx: number, ny: number, variant: RustScrubVariant): boolean {
  if (variant === 'CORNER_BOLTS') {
    const corners = [
      { x: 0.28, y: 0.32 },
      { x: 0.72, y: 0.32 },
      { x: 0.28, y: 0.68 },
      { x: 0.72, y: 0.68 },
      { x: 0.5, y: 0.5 },
    ];
    return corners.some((c) => Math.hypot(nx - c.x, ny - c.y) <= 0.19);
  }
  return nx >= 0.14 && nx <= 0.86 && ny >= 0.18 && ny <= 0.82;
}

export function generateRustScrubInstance(
  spec: ModuleSpec,
  rng: () => number
): RustScrubInstance {
  const v = spec.variant;
  const variant: RustScrubVariant =
    v === 'BRASS_CHASSIS' || v === 'CORNER_BOLTS' ? v : 'CLASSIC';

  const grainAngleDeg =
    variant === 'BRASS_CHASSIS' ? 45 : variant === 'CORNER_BOLTS' ? 90 : 0;
  const grainLabel =
    grainAngleDeg === 45
      ? 'Diagonal (45°)'
      : grainAngleDeg === 90
        ? 'Vertikal (↕)'
        : 'Horizontal (↔)';

  const gridSize = spec.difficulty === 1 ? 6 : spec.difficulty === 2 ? 7 : 8;
  const cells: RustCell[] = [];
  let activeCellCount = 0;
  let stubbornCount = 0;

  const rustHotspotA = {
    x: 0.32 + rng() * 0.36,
    y: 0.32 + rng() * 0.36,
  };
  const rustHotspotB = {
    x: 0.28 + rng() * 0.44,
    y: 0.28 + rng() * 0.44,
  };

  let id = 0;
  for (let r = 0; r < gridSize; r += 1) {
    for (let c = 0; c < gridSize; c += 1) {
      const normX = (c + 0.5) / gridSize;
      const normY = (r + 0.5) / gridSize;
      const active = isInsidePlateZone(normX, normY, variant);

      let initialRust = 0;
      let isStubborn = false;
      if (active) {
        activeCellCount += 1;
        const nearA = Math.hypot(normX - rustHotspotA.x, normY - rustHotspotA.y) <= 0.17;
        const nearB =
          spec.difficulty >= 2 &&
          Math.hypot(normX - rustHotspotB.x, normY - rustHotspotB.y) <= 0.14;

        isStubborn =
          variant === 'CORNER_BOLTS'
            ? nearA || (nearB && rng() < 0.7)
            : variant === 'BRASS_CHASSIS'
              ? nearA && rng() < 0.65
              : spec.difficulty >= 2 && nearA && rng() < 0.5;

        if (isStubborn) {
          initialRust = 1.65 + rng() * 0.55;
          stubbornCount += 1;
        } else {
          initialRust = 0.75 + rng() * 0.65;
        }
      }

      cells.push({
        id,
        row: r,
        col: c,
        normX,
        normY,
        active,
        isStubborn,
        initialRust,
        rust: initialRust,
      });
      id += 1;
    }
  }

  return {
    variant,
    gridSize,
    grainAngleDeg,
    grainLabel,
    cells,
    activeCellCount: Math.max(1, activeCellCount),
    stubbornCount,
    scrubRadiusNorm: spec.difficulty === 1 ? 0.175 : spec.difficulty === 2 ? 0.155 : 0.135,
    targetClearRatio: spec.difficulty === 1 ? 0.9 : spec.difficulty === 2 ? 0.93 : 0.95,
    maxSafePressure: spec.difficulty === 1 ? 0.86 : spec.difficulty === 2 ? 0.82 : 0.78,
  };
}

export function computeGrainAlignment(
  moveDx: number,
  moveDy: number,
  grainAngleDeg: number
): number {
  const len = Math.hypot(moveDx, moveDy);
  if (len < 0.002) return 0.75; // Gerakan diam / tekan ringan dianggap netral
  const rad = (grainAngleDeg * Math.PI) / 180;
  const gx = Math.cos(rad);
  const gy = Math.sin(rad);
  const dot = Math.abs((moveDx / len) * gx + (moveDy / len) * gy);
  return clamp(dot, 0.25, 1);
}

export function applyRustScrubStroke(
  cells: readonly RustCell[],
  centerNormX: number,
  centerNormY: number,
  moveDx: number,
  moveDy: number,
  radiusNorm: number,
  pressure: number,
  grainAngleDeg: number,
  maxSafePressure: number,
  assistMode: boolean
): {
  nextCells: RustCell[];
  removedAmount: number;
  overpressured: boolean;
  offGrain: boolean;
} {
  const alignment = computeGrainAlignment(moveDx, moveDy, grainAngleDeg);
  const effectiveMaxPressure = assistMode ? Math.min(0.96, maxSafePressure + 0.12) : maxSafePressure;
  const tooHard = pressure > effectiveMaxPressure;
  const tooLight = pressure < 0.18;
  const offGrain = !assistMode && alignment < 0.45 && Math.hypot(moveDx, moveDy) > 0.02;

  let removedAmount = 0;
  let touchedDirty = 0;
  let touchedCleanOnly = 0;

  const pressureEfficiency = tooLight
    ? 0.22
    : tooHard
      ? 0.75
      : clamp(0.45 + pressure * 0.7, 0.45, 1.05);
  const grainBoost = assistMode ? Math.max(0.8, alignment) : 0.55 + alignment * 0.55;

  const nextCells = cells.map((cell) => {
    if (!cell.active) return cell;
    const dist = Math.hypot(cell.normX - centerNormX, cell.normY - centerNormY);
    if (dist > radiusNorm) return cell;

    if (cell.rust <= 0.12) {
      touchedCleanOnly += 1;
      return cell;
    }

    touchedDirty += 1;
    const falloff = 1 - (dist / radiusNorm) * 0.5;
    const resistance = cell.isStubborn ? 1.55 : 1;
    const delta = clamp(
      (0.34 * falloff * pressureEfficiency * grainBoost) / resistance,
      0.02,
      cell.rust
    );
    const nextRust = Math.max(0, cell.rust - delta);
    removedAmount += cell.rust - nextRust;
    return {
      ...cell,
      rust: nextRust,
    };
  });

  const overpressured =
    tooHard && (touchedDirty > 0 || touchedCleanOnly > 1);

  return {
    nextCells,
    removedAmount,
    overpressured,
    offGrain: offGrain && touchedDirty > 0,
  };
}

export function computeRustClearRatio(cells: readonly RustCell[]): number {
  let total = 0;
  let clean = 0;
  for (const c of cells) {
    if (!c.active) continue;
    total += 1;
    if (c.rust <= 0.15) {
      clean += 1;
    }
  }
  if (total === 0) return 1;
  return clean / total;
}

export function computeRustScrubAccuracy(raw: RustScrubRawInput): number {
  if (raw.skipped) {
    return Math.round(clamp(40 + raw.clearRatio * 20, 40, 60));
  }
  const target = Math.max(0.5, raw.targetClearRatio);
  const ratioPct = clamp(raw.clearRatio / target, 0, 1);
  const baseScore = ratioPct * 100;
  const scratchPenalty = Math.max(0, raw.scratches - 1) * 3.5;
  const grainPenalty = Math.max(0, raw.wrongGrainStrokes - 4) * 1.2;
  const minBound = ratioPct >= 0.99 ? 65 : 40;
  return Math.round(clamp(baseScore - scratchPenalty - grainPenalty, minBound, 100));
}

export function simulateRustScrubClearable(instance: RustScrubInstance): number {
  let cells = instance.cells.map((c) => ({ ...c }));
  const rad = (instance.grainAngleDeg * Math.PI) / 180;
  const dx = Math.cos(rad) * 0.03;
  const dy = Math.sin(rad) * 0.03;
  for (let pass = 0; pass < 14; pass += 1) {
    for (const c of instance.cells) {
      if (!c.active) continue;
      const res = applyRustScrubStroke(
        cells,
        c.normX,
        c.normY,
        dx,
        dy,
        instance.scrubRadiusNorm,
        0.58,
        instance.grainAngleDeg,
        instance.maxSafePressure,
        false
      );
      cells = res.nextCells;
    }
    if (computeRustClearRatio(cells) >= instance.targetClearRatio) {
      return computeRustClearRatio(cells);
    }
  }
  return computeRustClearRatio(cells);
}
