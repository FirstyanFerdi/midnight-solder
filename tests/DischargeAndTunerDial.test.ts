import { describe, expect, it } from 'vitest';
import { RADIO_BROADCAST_SNIPPETS } from '../src/data/radioBroadcasts';
import {
  computeDischargeAccuracy,
  generateDischargeInstance,
  isPointSafeInCorridor,
} from '../src/engine/games/DischargeEngine';
import {
  TunerDialVariant,
  computeTunerDialAccuracy,
  evaluateTunerSignal,
  generateTunerDialInstance,
  getActiveTargetFreq,
} from '../src/engine/games/TunerDialEngine';
import { createSeededRng } from '../src/utils/rng';

describe('DischargeEngine (200 seeds per difficulty & corridor geometry)', () => {
  it('generates safe waypoints and terminals across 200 seeds per difficulty', () => {
    for (const diff of [1, 2, 3] as const) {
      for (let i = 0; i < 200; i++) {
        const seed = 90000 + diff * 3000 + i;
        const inst = generateDischargeInstance(
          { type: 'DISCHARGE', difficulty: diff, seed },
          createSeededRng(seed)
        );
        expect(inst.waypoints.length).toBeGreaterThanOrEqual(4);
        for (const wp of inst.waypoints) {
          expect(isPointSafeInCorridor(wp.x, wp.y, inst, false)).toBe(true);
        }
        expect(isPointSafeInCorridor(inst.terminalX, 5, inst, false)).toBe(false);
      }
    }
  });

  it('computes Discharge accuracy cleanly', () => {
    expect(computeDischargeAccuracy({ wallHits: 0, elapsedSeconds: 15 })).toBe(100);
    expect(computeDischargeAccuracy({ wallHits: 2, elapsedSeconds: 15 })).toBe(80);
    expect(computeDischargeAccuracy({ wallHits: 10, elapsedSeconds: 99 })).toBe(45);
  });
});

describe('TunerDialEngine (200 seeds per difficulty & radio broadcasts)', () => {
  it('generates valid targets, non-colliding decoys, and locks cleanly across 200 seeds', () => {
    const variants: TunerDialVariant[] = ['CLASSIC', 'DriftingStation', 'DualBand'];
    expect(RADIO_BROADCAST_SNIPPETS.length).toBeGreaterThanOrEqual(8);

    for (const diff of [1, 2, 3] as const) {
      for (let i = 0; i < 200; i++) {
        const seed = 110000 + diff * 3000 + i;
        const variant = variants[i % variants.length];
        const inst = generateTunerDialInstance(
          { type: 'TUNER_DIAL', difficulty: diff, seed, variant },
          createSeededRng(seed)
        );
        expect(inst.targetFreq).toBeGreaterThanOrEqual(inst.minFreq);
        expect(inst.targetFreq).toBeLessThanOrEqual(inst.maxFreq);
        for (const df of inst.decoyFreqs) {
          expect(Math.abs(df - inst.targetFreq)).toBeGreaterThanOrEqual(2.0);
        }
        const activeTarget = getActiveTargetFreq(inst, 0, false);
        const locked = evaluateTunerSignal(
          activeTarget,
          inst.targetFineTune,
          0,
          inst,
          false
        );
        expect(locked.isLockedZone).toBe(true);
        expect(locked.stationKind).toBe('TARGET');
      }
    }
  });

  it('computes TunerDial accuracy cleanly', () => {
    expect(computeTunerDialAccuracy({ elapsedSeconds: 10, overshootCount: 0 })).toBe(100);
    expect(computeTunerDialAccuracy({ elapsedSeconds: 10, overshootCount: 3 })).toBe(82);
    expect(computeTunerDialAccuracy({ elapsedSeconds: 99, overshootCount: 9 })).toBe(45);
  });
});
