import { ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export type ReflowVariant = 'CLASSIC' | 'LeadFreeRamp' | 'BgaArray';

export interface ReflowCurvePoint {
  tSec: number;
  targetTempC: number;
}

export interface ReflowInstance {
  variant: ReflowVariant;
  totalDurationSec: number;
  ambientTempC: number;
  peakTempC: number;
  overheatTripC: number;
  keyframes: ReflowCurvePoint[];
}

export interface ReflowSimState {
  elapsedSec: number;
  tempC: number;
  deviationSum: number;
  sampleCount: number;
  overheatSeconds: number;
  overheatEvents: number;
  lastTripCooldownSec: number;
}

export function generateReflowInstance(
  spec: ModuleSpec,
  _rng: () => number
): ReflowInstance {
  const v = spec.variant;
  const variant: ReflowVariant =
    v === 'LeadFreeRamp' || v === 'BgaArray' ? v : 'CLASSIC';

  const duration = spec.difficulty === 1 ? 14 : spec.difficulty === 2 ? 16 : 18;
  const peak = variant === 'LeadFreeRamp' ? 248 : 228;
  const trip = variant === 'LeadFreeRamp' ? 278 : 265;

  const keyframes: ReflowCurvePoint[] =
    variant === 'BgaArray'
      ? [
          { tSec: 0, targetTempC: 45 },
          { tSec: duration * 0.25, targetTempC: 155 },
          { tSec: duration * 0.55, targetTempC: 185 },
          { tSec: duration * 0.78, targetTempC: peak },
          { tSec: duration, targetTempC: 115 },
        ]
      : [
          { tSec: 0, targetTempC: 45 },
          { tSec: duration * 0.3, targetTempC: 150 },
          { tSec: duration * 0.65, targetTempC: peak },
          { tSec: duration, targetTempC: 110 },
        ];

  return {
    variant,
    totalDurationSec: duration,
    ambientTempC: 42,
    peakTempC: peak,
    overheatTripC: trip,
    keyframes,
  };
}

export function getTargetReflowTempAt(
  instance: Pick<ReflowInstance, 'keyframes'>,
  tSec: number
): number {
  const pts = instance.keyframes;
  if (pts.length === 0) return 150;
  if (tSec <= pts[0].tSec) return pts[0].targetTempC;
  if (tSec >= pts[pts.length - 1].tSec) return pts[pts.length - 1].targetTempC;

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    if (tSec >= a.tSec && tSec <= b.tSec) {
      const ratio = (tSec - a.tSec) / Math.max(0.001, b.tSec - a.tSec);
      return a.targetTempC + (b.targetTempC - a.targetTempC) * ratio;
    }
  }
  return pts[pts.length - 1].targetTempC;
}

export function stepReflowSimulation(
  state: ReflowSimState,
  isHeating: boolean,
  instance: ReflowInstance,
  dt: number,
  assistMode = false
): {
  nextState: ReflowSimState;
  targetTempC: number;
  trippedOverheatNow: boolean;
  isFinished: boolean;
} {
  const safeDt = Math.max(0, Math.min(0.1, dt));
  const nextElapsed = Math.min(instance.totalDurationSec, state.elapsedSec + safeDt);
  const targetTempC = getTargetReflowTempAt(instance, nextElapsed);

  const heatRate = assistMode ? 76 : 68;
  const coolRate = 38;
  let nextTemp =
    state.tempC + (isHeating ? heatRate : -coolRate) * safeDt;
  nextTemp = clamp(nextTemp, instance.ambientTempC, 310);

  let overheatSeconds = state.overheatSeconds;
  let overheatEvents = state.overheatEvents;
  let cooldown = Math.max(0, state.lastTripCooldownSec - safeDt);
  let trippedNow = false;

  if (nextTemp >= instance.overheatTripC && !assistMode) {
    overheatSeconds += safeDt;
    if (overheatSeconds >= 1.1 && cooldown <= 0) {
      overheatEvents += 1;
      trippedNow = true;
      cooldown = 2.0;
      overheatSeconds = 0;
      nextTemp = instance.peakTempC - 25;
    }
  } else {
    overheatSeconds = Math.max(0, overheatSeconds - safeDt * 0.5);
  }

  const diff = Math.abs(nextTemp - targetTempC);
  const nextState: ReflowSimState = {
    elapsedSec: nextElapsed,
    tempC: nextTemp,
    deviationSum: state.deviationSum + diff,
    sampleCount: state.sampleCount + 1,
    overheatSeconds,
    overheatEvents,
    lastTripCooldownSec: cooldown,
  };

  return {
    nextState,
    targetTempC,
    trippedOverheatNow: trippedNow,
    isFinished: nextElapsed >= instance.totalDurationSec,
  };
}

export function computeReflowAccuracy(input: {
  avgDeviationC: number;
  overheatEvents: number;
}): number {
  const devPenalty = Math.max(0, input.avgDeviationC - 10) * 0.95;
  const ohPenalty = Math.max(0, Math.round(input.overheatEvents)) * 10;
  return clamp(Math.round(100 - devPenalty - ohPenalty), 45, 100);
}
