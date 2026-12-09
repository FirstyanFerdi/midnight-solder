import { ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export type CoilWindingVariant = 'CLASSIC' | 'DUAL_BOBBIN' | 'FINE_WIRE';

export interface CoilLayerSpec {
  layerIndex: number;
  label: string;
  turnsRequired: number;
  idealDensityMin: number;
  idealDensityMax: number;
  wireColor: string;
}

export interface CoilWindingInstance {
  variant: CoilWindingVariant;
  layers: CoilLayerSpec[];
  totalTurnsRequired: number;
  sweetSpotWidth: number;
  wireThicknessPx: number;
}

export interface CoilTurnEvaluation {
  quality: 'PERFECT' | 'LOOSE' | 'OVERLAP';
  scoreWeight: number;
}

export interface CoilWindingRawInput {
  layersCompleted: number;
  totalLayers: number;
  perfectTurns: number;
  looseTurns: number;
  overlapTurns: number;
  totalTurns: number;
  skipped?: boolean;
}

export function generateCoilWindingInstance(
  spec: ModuleSpec,
  rng: () => number
): CoilWindingInstance {
  const v = spec.variant;
  const variant: CoilWindingVariant =
    v === 'DUAL_BOBBIN' || v === 'FINE_WIRE' ? v : 'CLASSIC';

  const layerCount =
    variant === 'DUAL_BOBBIN' ? 4 : variant === 'FINE_WIRE' ? 4 : spec.difficulty === 1 ? 3 : 4;
  const baseTurns = spec.difficulty === 1 ? 4 : spec.difficulty === 2 ? 5 : 6;
  const halfBand =
    variant === 'FINE_WIRE'
      ? 0.14
      : spec.difficulty === 1
        ? 0.21
        : spec.difficulty === 2
          ? 0.18
          : 0.16;

  const layers: CoilLayerSpec[] = [];
  let totalTurnsRequired = 0;

  for (let i = 0; i < layerCount; i += 1) {
    const shift = (rng() - 0.5) * 0.14;
    const center = clamp(0.54 + shift, 0.36, 0.72);
    const turns = baseTurns + (i % 2 === 1 && spec.difficulty >= 2 ? 1 : 0);
    totalTurnsRequired += turns;
    layers.push({
      layerIndex: i,
      label:
        variant === 'DUAL_BOBBIN'
          ? i < 2
            ? `Bobbin A · Lapis ${i + 1}`
            : `Bobbin B · Lapis ${i - 1}`
          : `Lapisan ${i + 1}`,
      turnsRequired: turns,
      idealDensityMin: clamp(center - halfBand, 0.18, 0.65),
      idealDensityMax: clamp(center + halfBand, 0.42, 0.88),
      wireColor: i % 2 === 0 ? '#E89B4E' : '#D97736',
    });
  }

  return {
    variant,
    layers,
    totalTurnsRequired,
    sweetSpotWidth: halfBand * 2,
    wireThicknessPx: variant === 'FINE_WIRE' ? 2 : 3,
  };
}

export function evaluateCoilTurn(
  density: number,
  layer: CoilLayerSpec,
  assistMode: boolean,
  steadyPerkBonus = 0
): CoilTurnEvaluation {
  const expand = (assistMode ? 0.08 : 0) + steadyPerkBonus * 0.035;
  const minD = clamp(layer.idealDensityMin - expand, 0.1, 0.75);
  const maxD = clamp(layer.idealDensityMax + expand, 0.35, 0.94);

  if (density < minD) {
    return { quality: 'LOOSE', scoreWeight: 0.55 };
  }
  if (density > maxD) {
    return { quality: 'OVERLAP', scoreWeight: 0.48 };
  }
  return { quality: 'PERFECT', scoreWeight: 1 };
}

export function computeCoilUniformity(
  perfectTurns: number,
  looseTurns: number,
  overlapTurns: number
): number {
  const total = perfectTurns + looseTurns + overlapTurns;
  if (total <= 0) return 1;
  const score =
    (perfectTurns * 1 + looseTurns * 0.55 + overlapTurns * 0.45) / total;
  return clamp(score, 0, 1);
}

export function computeCoilWindingAccuracy(raw: CoilWindingRawInput): number {
  const totalLayers = Math.max(1, raw.totalLayers);
  const completionRatio = clamp(raw.layersCompleted / totalLayers, 0, 1);
  if (raw.skipped) {
    return Math.round(clamp(40 + completionRatio * 20, 40, 60));
  }
  const uniformity = computeCoilUniformity(
    raw.perfectTurns,
    raw.looseTurns,
    raw.overlapTurns
  );
  const base = completionRatio * 55 + uniformity * 45;
  const overlapPenalty = Math.max(0, raw.overlapTurns - 2) * 1.5;
  const floor = completionRatio >= 0.99 ? 60 : 40;
  return Math.round(clamp(base - overlapPenalty, floor, 100));
}
