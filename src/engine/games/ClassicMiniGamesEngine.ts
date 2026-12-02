import { WORKBENCH_BALANCE } from '../../data/balance';
import {
  RoutingLevel,
  calculateRoutingScore,
  generateRoutingLevel,
} from '../CircuitRoutingEngine';
import {
  WaveParams,
  calculateOscilloscopeAccuracy,
  generateOscilloscopePuzzle,
  OscilloscopePuzzle,
} from '../OscilloscopeEngine';
import { clamp } from '../../utils/math';
import type { ComponentKey, ModuleSpec } from '../../types/game';

export interface SolderingInstance {
  variation: 'CLASSIC' | 'SERIAL_PINS' | 'DRIFTING_GOLD' | 'TIGHT_PINS' | 'BROKEN_WIRE';
  pinCount: number;
  baseGoldMin: number;
  baseGoldMax: number;
  heatRatePerSec: number;
  coolRatePerSec: number;
  overheatThreshold: number;
}

export interface SolderingAccuracyInput {
  pinAccuracies: number[];
}

export function computeSinglePinSolderAccuracy(
  temp: number,
  goldMin: number,
  goldMax: number
): number {
  if (temp < goldMin || temp > WORKBENCH_BALANCE.solder.overheatThreshold) {
    return 0;
  }
  const center = (goldMin + goldMax) / 2;
  const half = Math.max(1, (goldMax - goldMin) / 2);
  const distFromCenter = Math.min(1, Math.abs(temp - center) / half);
  return Math.round(
    WORKBENCH_BALANCE.solder.centerAccuracy -
      distFromCenter *
        (WORKBENCH_BALANCE.solder.centerAccuracy - WORKBENCH_BALANCE.solder.edgeAccuracy)
  );
}

export function generateSolderingInstance(
  spec: ModuleSpec,
  rng: () => number
): SolderingInstance {
  const variant = spec.variant;
  let resolved: SolderingInstance['variation'] = 'CLASSIC';
  if (
    variant === 'SERIAL_PINS' ||
    variant === 'DRIFTING_GOLD' ||
    variant === 'TIGHT_PINS' ||
    variant === 'BROKEN_WIRE' ||
    variant === 'CLASSIC'
  ) {
    resolved = variant;
  } else if (spec.difficulty === 2) {
    resolved = rng() < 0.7 ? 'SERIAL_PINS' : 'CLASSIC';
  } else if (spec.difficulty >= 3) {
    resolved = rng() < 0.5 ? 'SERIAL_PINS' : 'DRIFTING_GOLD';
  }

  const pinCount =
    resolved === 'SERIAL_PINS'
      ? spec.difficulty >= 3
        ? 4 + Math.floor(rng() * 2)
        : 3 + Math.floor(rng() * 2)
      : resolved === 'TIGHT_PINS'
        ? 4
        : resolved === 'BROKEN_WIRE'
          ? 2
          : 1;

  return {
    variation: resolved,
    pinCount,
    baseGoldMin: WORKBENCH_BALANCE.solder.goldZoneBaseMin,
    baseGoldMax: WORKBENCH_BALANCE.solder.goldZoneBaseMax,
    heatRatePerSec: WORKBENCH_BALANCE.solder.heatRatePerSec,
    coolRatePerSec: WORKBENCH_BALANCE.solder.coolRatePerSec,
    overheatThreshold: WORKBENCH_BALANCE.solder.overheatThreshold,
  };
}

export function computeSolderingAccuracy(input: SolderingAccuracyInput): number {
  if (!input.pinAccuracies.length) return 0;
  const avg =
    input.pinAccuracies.reduce((sum, v) => sum + clamp(v, 0, 100), 0) /
    input.pinAccuracies.length;
  return clamp(Math.round(avg), 0, 100);
}

export interface ComponentSwapInstance {
  requiredPart: ComponentKey;
  targetPolarity: 'LEFT_PLUS' | 'RIGHT_PLUS';
  initialPolarity: 'LEFT_PLUS' | 'RIGHT_PLUS';
  variant: 'CLASSIC' | 'QUICK_POLARITY' | 'DRAWER_SORT' | 'WRONG_SLOT';
  slotCount: number;
  correctSlotIdx: number;
}

export function generateComponentSwapInstance(
  spec: ModuleSpec,
  rng: () => number
): ComponentSwapInstance {
  const requiredPart: ComponentKey = spec.partsRequired?.[0] ?? 'resistor';
  const targetPolarity: 'LEFT_PLUS' | 'RIGHT_PLUS' =
    rng() < 0.5 ? 'LEFT_PLUS' : 'RIGHT_PLUS';
  const initialPolarity: 'LEFT_PLUS' | 'RIGHT_PLUS' =
    targetPolarity === 'LEFT_PLUS' ? 'RIGHT_PLUS' : 'LEFT_PLUS';
  const v = spec.variant;
  const variant: ComponentSwapInstance['variant'] =
    v === 'QUICK_POLARITY' || v === 'DRAWER_SORT' || v === 'WRONG_SLOT'
      ? v
      : 'CLASSIC';
  const slotCount = variant === 'WRONG_SLOT' ? 3 : 1;
  const correctSlotIdx = slotCount > 1 ? Math.floor(rng() * slotCount) : 0;

  return {
    requiredPart,
    targetPolarity,
    initialPolarity,
    variant,
    slotCount,
    correctSlotIdx,
  };
}

export function computeComponentSwapAccuracy(input: { wrongAttempts: number }): number {
  const wrong = Math.max(0, Math.round(input.wrongAttempts));
  return clamp(
    WORKBENCH_BALANCE.componentSwap.baseAccuracy -
      wrong * WORKBENCH_BALANCE.componentSwap.wrongAttemptPenalty,
    WORKBENCH_BALANCE.componentSwap.minAccuracy,
    100
  );
}

export interface CircuitRouteInstance {
  level: RoutingLevel;
  variant: 'CLASSIC' | 'SHIFTING_OBSTACLE' | 'LIMITED_WIRE';
  wireBudgetBuffer: number;
}

export function generateCircuitRouteInstance(
  spec: ModuleSpec,
  _rng: () => number
): CircuitRouteInstance {
  const level = generateRoutingLevel(spec.seed, spec.difficulty);
  const v = spec.variant;
  const variant: CircuitRouteInstance['variant'] =
    v === 'SHIFTING_OBSTACLE' || v === 'LIMITED_WIRE' ? v : 'CLASSIC';
  const wireBudgetBuffer = variant === 'LIMITED_WIRE' ? 2 : 6;
  return {
    level,
    variant,
    wireBudgetBuffer,
  };
}

export function computeCircuitRouteAccuracy(input: {
  optimalLength: number;
  playerLength: number;
}): number {
  return calculateRoutingScore(input.optimalLength, input.playerLength);
}

export interface OscilloscopeInstance {
  puzzle: OscilloscopePuzzle;
  variant: 'CLASSIC' | 'MOVING_SIGNAL' | 'DUAL_CHANNEL';
  secondaryTarget?: WaveParams;
}

export function generateOscilloscopeInstance(
  spec: ModuleSpec,
  rng: () => number
): OscilloscopeInstance {
  const puzzle = generateOscilloscopePuzzle(spec.seed, spec.difficulty);
  const v = spec.variant;
  const variant: OscilloscopeInstance['variant'] =
    v === 'MOVING_SIGNAL' || v === 'DUAL_CHANNEL' ? v : 'CLASSIC';
  const secondaryTarget =
    variant === 'DUAL_CHANNEL'
      ? {
          frequency: clamp(Math.round((1.5 + rng() * 2.75) * 4) / 4, 1.0, 5.0),
          amplitude: clamp(Math.round((0.4 + rng() * 0.45) * 20) / 20, 0.25, 1.0),
          phase: Math.round(rng() * 3.2 * 10) / 10,
        }
      : undefined;
  return {
    puzzle,
    variant,
    secondaryTarget,
  };
}

export function computeOscilloscopeModuleAccuracy(input: {
  elapsedSeconds: number;
  alignment?: number;
}): number {
  const base = calculateOscilloscopeAccuracy(Math.max(0, input.elapsedSeconds));
  if (typeof input.alignment === 'number' && input.alignment < 95) {
    return clamp(Math.round(base * (input.alignment / 100)), 40, 100);
  }
  return base;
}

export type CircuitRouteScoreInput = {
  optimalLength: number;
  playerLength: number;
};
