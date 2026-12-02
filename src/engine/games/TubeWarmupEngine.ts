import { ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export type TubeWarmupVariant = 'CLASSIC' | 'DualTube' | 'FluctuatingLoad';

export interface TubeWarmupInstance {
  variant: TubeWarmupVariant;
  targetTempMin: number;
  targetTempMax: number;
  idealBias: number;
  biasTolerance: number;
  tripThreshold: number;
  holdSecondsRequired: number;
  initialTemp: number;
  initialHeater: number;
  initialBias: number;
  fluctuationAmp: number;
}

export interface TubeThermalState {
  temp: number;
  elapsed: number;
  stableTimer: number;
  thermalTrips: number;
}

export function generateTubeWarmupInstance(
  spec: ModuleSpec,
  rng: () => number
): TubeWarmupInstance {
  const v = spec.variant;
  const variant: TubeWarmupVariant =
    v === 'DualTube' || v === 'FluctuatingLoad' ? v : 'CLASSIC';

  const tempCenter = 74 + Math.round((rng() - 0.5) * 8); // 70..78 C
  const halfBand = spec.difficulty === 1 ? 8 : spec.difficulty === 2 ? 6.5 : 5;
  const idealBias = 48 + Math.round((rng() - 0.5) * 20);
  const biasTolerance = spec.difficulty === 1 ? 14 : spec.difficulty === 2 ? 11 : 8;

  return {
    variant,
    targetTempMin: tempCenter - halfBand,
    targetTempMax: tempCenter + halfBand,
    idealBias,
    biasTolerance,
    tripThreshold: 93,
    holdSecondsRequired: 2.2,
    initialTemp: 32,
    initialHeater: 42,
    initialBias: 25,
    fluctuationAmp: variant === 'FluctuatingLoad' ? 5.5 : 0,
  };
}

export function stepTubeThermalSimulation(
  state: TubeThermalState,
  controls: { heater: number; bias: number },
  instance: TubeWarmupInstance,
  dt: number,
  assistMode = false
): {
  nextState: TubeThermalState;
  emissionQuality: number;
  inTargetZone: boolean;
  trippedNow: boolean;
} {
  const safeDt = Math.max(0, Math.min(0.1, dt));
  const nextElapsed = state.elapsed + safeDt;
  const ripple =
    instance.fluctuationAmp > 0 && !assistMode
      ? Math.sin(nextElapsed * 1.45) * instance.fluctuationAmp
      : 0;

  const eqTemp = 26 + controls.heater * 0.68 + controls.bias * 0.16 + ripple;
  const rate = assistMode ? 1.85 : 1.5;
  let nextTemp = clamp(state.temp + (eqTemp - state.temp) * rate * safeDt, 20, 100);
  let nextTrips = state.thermalTrips;
  let trippedNow = false;

  if (nextTemp >= instance.tripThreshold && !assistMode) {
    nextTrips += 1;
    trippedNow = true;
    nextTemp = 54;
  }

  const tempCenter = (instance.targetTempMin + instance.targetTempMax) / 2;
  const extraTol = assistMode ? 4 : 0;
  const tempOk =
    nextTemp >= instance.targetTempMin - extraTol &&
    nextTemp <= instance.targetTempMax + extraTol;
  const biasDiff = Math.abs(controls.bias - instance.idealBias);
  const biasOk = biasDiff <= instance.biasTolerance + extraTol;
  const inTargetZone = tempOk && biasOk;

  const nextStable = inTargetZone
    ? Math.min(instance.holdSecondsRequired, state.stableTimer + safeDt)
    : Math.max(0, state.stableTimer - safeDt * 0.9);

  const emissionQuality = clamp(
    Math.round(100 - Math.abs(nextTemp - tempCenter) * 1.1 - biasDiff * 0.9),
    0,
    100
  );

  return {
    nextState: {
      temp: nextTemp,
      elapsed: nextElapsed,
      stableTimer: nextStable,
      thermalTrips: nextTrips,
    },
    emissionQuality,
    inTargetZone,
    trippedNow,
  };
}

export function computeTubeWarmupAccuracy(input: {
  thermalTrips: number;
  elapsedSeconds: number;
  emissionQuality: number;
}): number {
  const timePenalty = Math.max(0, input.elapsedSeconds - 22) * 1.2;
  const raw =
    input.emissionQuality - Math.max(0, input.thermalTrips) * 12 - timePenalty;
  return clamp(Math.round(raw), 45, 100);
}
