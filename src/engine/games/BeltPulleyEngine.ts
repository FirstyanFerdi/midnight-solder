import { ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export type BeltPulleyVariant = 'CLASSIC' | 'DualBelt' | 'MovingPulley';

export interface PulleyNode {
  id: number;
  label: string;
  x: number;
  y: number;
  radius: number;
}

export interface BeltPulleyInstance {
  variant: BeltPulleyVariant;
  pulleys: PulleyNode[];
  targetTensionMin: number;
  targetTensionMax: number;
  initialTension: number;
  snapThreshold: number;
  loopTargetCount: 1 | 2;
}

export function generateBeltPulleyInstance(
  spec: ModuleSpec,
  rng: () => number
): BeltPulleyInstance {
  const v = spec.variant;
  const variant: BeltPulleyVariant =
    v === 'DualBelt' || v === 'MovingPulley' ? v : 'CLASSIC';

  const count = spec.difficulty === 1 ? 2 : spec.difficulty === 2 ? 3 : 4;
  const pulleys: PulleyNode[] = [];
  const anchors = [
    { x: 115, y: 120, r: 28 },
    { x: 260, y: 72, r: 22 },
    { x: 405, y: 124, r: 26 },
    { x: 258, y: 174, r: 20 },
  ];

  for (let i = 0; i < count; i++) {
    const a = anchors[i];
    pulleys.push({
      id: i,
      label: String(i + 1),
      x: Math.round(a.x + (rng() - 0.5) * 26),
      y: Math.round(a.y + (rng() - 0.5) * 18),
      radius: a.r,
    });
  }

  const centerTarget = 62 + Math.floor(rng() * 14);
  const halfBand = spec.difficulty === 1 ? 13 : spec.difficulty === 2 ? 10 : 8;

  return {
    variant,
    pulleys,
    targetTensionMin: centerTarget - halfBand,
    targetTensionMax: centerTarget + halfBand,
    initialTension: 28,
    snapThreshold: 96,
    loopTargetCount: variant === 'DualBelt' ? 2 : 1,
  };
}

export function isBeltLoopClosed(
  selectedOrder: readonly number[],
  pulleyCount: number
): boolean {
  if (pulleyCount < 2) return false;
  if (selectedOrder.length !== pulleyCount) return false;
  const unique = new Set(selectedOrder);
  if (unique.size !== pulleyCount) return false;
  for (let i = 0; i < pulleyCount; i++) {
    if (!unique.has(i)) return false;
  }
  return true;
}

export function isTensionInSafeBand(
  tension: number,
  instance: Pick<BeltPulleyInstance, 'targetTensionMin' | 'targetTensionMax'>
): boolean {
  return tension >= instance.targetTensionMin && tension <= instance.targetTensionMax;
}

export function computeBeltPulleyAccuracy(input: {
  tension: number;
  targetTensionMin: number;
  targetTensionMax: number;
  snapOvershoots: number;
  wrongOrderCount: number;
}): number {
  const center = (input.targetTensionMin + input.targetTensionMax) / 2;
  const half = Math.max(1, (input.targetTensionMax - input.targetTensionMin) / 2);
  const dist = Math.abs(input.tension - center);
  const baseTensionScore =
    input.tension >= input.targetTensionMin && input.tension <= input.targetTensionMax
      ? 100 - (dist / half) * 15
      : Math.max(50, 82 - (dist - half) * 2.2);

  const penalty =
    Math.max(0, Math.round(input.snapOvershoots)) * 10 +
    Math.max(0, Math.round(input.wrongOrderCount)) * 6;
  return clamp(Math.round(baseTensionScore - penalty), 45, 100);
}
