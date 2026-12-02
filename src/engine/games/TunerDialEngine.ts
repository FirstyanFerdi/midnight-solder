import { RADIO_BROADCAST_SNIPPETS } from '../../data/radioBroadcasts';
import { ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export type TunerDialVariant = 'CLASSIC' | 'DriftingStation' | 'DualBand';

export interface TunerDialInstance {
  variant: TunerDialVariant;
  minFreq: number;
  maxFreq: number;
  targetFreq: number;
  decoyFreqs: number[];
  initialFreq: number;
  lockToleranceMHz: number;
  holdSecondsRequired: number;
  driftAmpMHz: number;
  driftSpeed: number;
  targetFineTune: number;
  snippetIndex: number;
}

export function generateTunerDialInstance(
  spec: ModuleSpec,
  rng: () => number
): TunerDialInstance {
  const v = spec.variant;
  const variant: TunerDialVariant =
    v === 'DriftingStation' || v === 'DualBand' ? v : 'CLASSIC';

  const minFreq = 88.0;
  const maxFreq = 108.0;
  const targetFreq = Math.round((90.5 + rng() * 14.5) * 10) / 10;
  const initialFreq = targetFreq > 98 ? 89.2 : 106.4;

  const decoyCount = spec.difficulty >= 2 ? 2 : 1;
  const decoyFreqs: number[] = [];
  for (let i = 0; i < decoyCount; i++) {
    const candidate =
      Math.round(
        clamp(
          targetFreq + (i % 2 === 0 ? -3.4 - rng() * 2 : 3.2 + rng() * 2),
          minFreq + 0.6,
          maxFreq - 0.6
        ) * 10
      ) / 10;
    if (Math.abs(candidate - targetFreq) >= 2.0) {
      decoyFreqs.push(candidate);
    }
  }

  const lockToleranceMHz =
    spec.difficulty === 1 ? 0.55 : spec.difficulty === 2 ? 0.4 : 0.3;

  return {
    variant,
    minFreq,
    maxFreq,
    targetFreq,
    decoyFreqs,
    initialFreq,
    lockToleranceMHz,
    holdSecondsRequired: 1.4,
    driftAmpMHz: variant === 'DriftingStation' ? 0.45 : 0,
    driftSpeed: 0.75,
    targetFineTune: Math.round((rng() * 100 - 50) / 5) * 5,
    snippetIndex: Math.floor(rng() * RADIO_BROADCAST_SNIPPETS.length),
  };
}

export function getActiveTargetFreq(
  instance: Pick<TunerDialInstance, 'targetFreq' | 'driftAmpMHz' | 'driftSpeed'>,
  elapsedSec: number,
  assistMode = false
): number {
  if (instance.driftAmpMHz <= 0 || assistMode) return instance.targetFreq;
  return Number(
    (
      instance.targetFreq +
      Math.sin(elapsedSec * instance.driftSpeed) * instance.driftAmpMHz
    ).toFixed(2)
  );
}

export function evaluateTunerSignal(
  playerFreq: number,
  fineTune: number,
  elapsedSec: number,
  instance: TunerDialInstance,
  assistMode = false
): {
  effectiveTarget: number;
  clarityPercent: number;
  isLockedZone: boolean;
  stationKind: 'TARGET' | 'DECOY' | 'STATIC';
} {
  const effectiveTarget = getActiveTargetFreq(instance, elapsedSec, assistMode);
  const tol = instance.lockToleranceMHz + (assistMode ? 0.2 : 0);
  const freqDiff = Math.abs(playerFreq - effectiveTarget);
  const finePenalty =
    instance.variant === 'DualBand'
      ? Math.max(0, (Math.abs(fineTune - instance.targetFineTune) - 10) * 0.6)
      : 0;

  const targetClarity = clamp(Math.round((1 - freqDiff / 2.2) * 100 - finePenalty), 0, 100);
  if (freqDiff <= tol && (instance.variant !== 'DualBand' || finePenalty <= 5)) {
    return {
      effectiveTarget,
      clarityPercent: Math.max(88, targetClarity),
      isLockedZone: true,
      stationKind: 'TARGET',
    };
  }

  for (const df of instance.decoyFreqs) {
    const decoyDiff = Math.abs(playerFreq - df);
    if (decoyDiff <= 0.6) {
      return {
        effectiveTarget,
        clarityPercent: clamp(Math.round(52 - decoyDiff * 30), 25, 55),
        isLockedZone: false,
        stationKind: 'DECOY',
      };
    }
  }

  return {
    effectiveTarget,
    clarityPercent: targetClarity,
    isLockedZone: false,
    stationKind: 'STATIC',
  };
}

export function computeTunerDialAccuracy(input: {
  elapsedSeconds: number;
  overshootCount: number;
}): number {
  const timePenalty = Math.max(0, input.elapsedSeconds - 14) * 1.4;
  const overshootPenalty = Math.max(0, Math.round(input.overshootCount)) * 6;
  return clamp(Math.round(100 - timePenalty - overshootPenalty), 45, 100);
}
