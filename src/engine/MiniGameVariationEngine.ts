import { WORKBENCH_BALANCE } from '../data/balance';
import { clamp } from '../utils/math';
import { WaveParams } from './OscilloscopeEngine';

export type SolderingVariation = 'CLASSIC' | 'SERIAL_PINS' | 'DRIFTING_GOLD';

export interface SolderingVariationSpec {
  variation: SolderingVariation;
  pinCount: number;
  label: string;
}

function hashModuleId(moduleId: string): number {
  let h = 2166136261;
  for (let i = 0; i < moduleId.length; i++) {
    h ^= moduleId.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Memilih variasi mini-game Solder berdasarkan difficulty & mode Assist.
 * Variasi hanya aktif di Tier 2-3 (difficulty >= 2) dan otomatis mati saat Assist aktif.
 */
export function pickSolderingVariation(
  moduleId: string,
  difficulty: 1 | 2 | 3,
  assistMode: boolean
): SolderingVariationSpec {
  if (assistMode || difficulty <= 1) {
    return { variation: 'CLASSIC', pinCount: 1, label: 'Klasik' };
  }

  const h = hashModuleId(moduleId);
  if (difficulty === 2) {
    return {
      variation: 'SERIAL_PINS',
      pinCount: 3 + (h % 2), // 3 atau 4 pin
      label: 'Solder Beruntun',
    };
  }

  if (h % 2 === 0) {
    return {
      variation: 'SERIAL_PINS',
      pinCount: 4 + (h % 2), // 4 atau 5 pin
      label: 'Solder Beruntun',
    };
  }

  return {
    variation: 'DRIFTING_GOLD',
    pinCount: 1,
    label: 'Pin Bergeser',
  };
}

export function computeSerialPinCoords(
  pinCount: number,
  width: number,
  y: number
): Array<{ x: number; y: number }> {
  if (pinCount <= 1) {
    return [{ x: width * 0.5, y }];
  }
  const marginX = 82;
  const usableW = Math.max(80, width - marginX * 2);
  const step = usableW / Math.max(1, pinCount - 1);
  return Array.from({ length: pinCount }, (_, idx) => ({
    x: Math.round(marginX + idx * step),
    y,
  }));
}

export function computeDriftingGoldBounds(
  baseMin: number,
  baseMax: number,
  elapsedSec: number,
  reduceMotion: boolean
): { min: number; max: number } {
  const width = Math.max(10, baseMax - baseMin);
  const speed = reduceMotion ? 0.45 : 1.15;
  const amp = reduceMotion ? 3.5 : 7.5;
  const offset = Math.sin(elapsedSec * speed) * amp;
  const minBound = clamp(
    Math.round(baseMin + offset),
    28,
    WORKBENCH_BALANCE.solder.overheatThreshold - width - 4
  );
  return {
    min: minBound,
    max: minBound + width,
  };
}

export function isMovingOscilloscopeTarget(
  difficulty: 1 | 2 | 3,
  assistMode: boolean
): boolean {
  return difficulty >= 3 && !assistMode;
}

export function computeMovingTargetWave(
  baseTarget: WaveParams,
  elapsedSec: number,
  moving: boolean,
  reduceMotion: boolean
): WaveParams {
  if (!moving) return baseTarget;
  const speed = reduceMotion ? 0.25 : 0.75;
  const ampShift = Math.sin(elapsedSec * speed) * (reduceMotion ? 0.025 : 0.05);
  const phaseShift = Math.cos(elapsedSec * (speed * 0.85)) * (reduceMotion ? 0.12 : 0.28);

  return {
    frequency: baseTarget.frequency,
    amplitude: clamp(
      Math.round((baseTarget.amplitude + ampShift) * 100) / 100,
      0.25,
      1.0
    ),
    phase: Math.round((baseTarget.phase + phaseShift) * 100) / 100,
  };
}
