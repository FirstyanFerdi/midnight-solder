import { describe, expect, it } from 'vitest';
import {
  COLOR_CODE_TABLE,
  computeColorCodeAccuracy,
  formatCodeValue,
  generateColorCodeInstance,
  isColorCodeMatch,
} from '../src/engine/games/ColorCodeEngine';
import {
  ProbeHuntVariant,
  computeAdjacentCounts,
  computeProbeHuntAccuracy,
  generateProbeHuntInstance,
  isProbeBoardDeducible,
} from '../src/engine/games/ProbeHuntEngine';
import { createSeededRng } from '../src/utils/rng';

describe('ProbeHuntEngine (200 seeds per difficulty & pure accuracy)', () => {
  it('generates deducible boards across 200 seeds for difficulties 1, 2, 3', () => {
    const variants: ProbeHuntVariant[] = ['CLASSIC', 'KeypadMatrix', 'LampRow'];
    for (const diff of [1, 2, 3] as const) {
      for (let i = 0; i < 200; i++) {
        const seed = 1000 + diff * 10000 + i;
        const variant = variants[i % variants.length];
        const inst = generateProbeHuntInstance(
          { type: 'PROBE_HUNT', difficulty: diff, seed, variant },
          createSeededRng(seed)
        );
        const brokenSet = new Set(inst.brokenKeys);
        expect(brokenSet.size).toBeGreaterThanOrEqual(2);
        expect(inst.initialSafeKeys.length).toBeGreaterThanOrEqual(1);
        expect(
          isProbeBoardDeducible(
            inst.rows,
            inst.cols,
            brokenSet,
            inst.adjacentCounts,
            inst.initialSafeKeys
          )
        ).toBe(true);
        // Verifikasi adjacent counts akurat
        const recomputed = computeAdjacentCounts(inst.rows, inst.cols, brokenSet);
        expect(inst.adjacentCounts).toEqual(recomputed);
      }
    }
  });

  it('computes pure ProbeHunt accuracy within [40, 100] and handles edge counts', () => {
    expect(computeProbeHuntAccuracy({ shocks: 0, excessProbes: 0 })).toBe(100);
    expect(computeProbeHuntAccuracy({ shocks: 1, excessProbes: 0 })).toBe(88);
    expect(computeProbeHuntAccuracy({ shocks: 2, excessProbes: 3 })).toBe(70);
    expect(computeProbeHuntAccuracy({ shocks: 10, excessProbes: 20 })).toBe(40);
  });
});

describe('ColorCodeEngine (200 seeds per difficulty & edge accuracy)', () => {
  it('generates valid targets across 200 seeds for difficulties 1, 2, 3 and formats non-color readouts', () => {
    const variants = ['CLASSIC', 'CapacitorCode', 'FuseLabel'] as const;
    for (const diff of [1, 2, 3] as const) {
      for (let i = 0; i < 200; i++) {
        const seed = 5000 + diff * 10000 + i;
        const variant = variants[i % variants.length];
        const inst = generateColorCodeInstance(
          { type: 'COLOR_CODE', difficulty: diff, seed, variant },
          createSeededRng(seed)
        );
        expect(inst.target.band1).toBeGreaterThanOrEqual(1);
        expect(inst.target.band1).toBeLessThanOrEqual(9);
        expect(inst.targetDisplay.length).toBeGreaterThan(2);
        expect(inst.availableDigits).toContain(inst.target.band1);
        expect(inst.availableDigits).toContain(inst.target.band2);
        expect(inst.availableMultipliers).toContain(inst.target.band3);
        expect(isColorCodeMatch(inst.target, inst.target)).toBe(true);
        expect(isColorCodeMatch(inst.initialGuess, inst.target)).toBe(false);
        expect(COLOR_CODE_TABLE[inst.target.band1]).toBeDefined();
        expect(formatCodeValue(inst.target, variant)).toBe(inst.targetDisplay);
      }
    }
  });

  it('computes ColorCode pure accuracy across edge attempts', () => {
    expect(computeColorCodeAccuracy({ wrongSubmissions: 0 })).toBe(100);
    expect(computeColorCodeAccuracy({ wrongSubmissions: 1 })).toBe(88);
    expect(computeColorCodeAccuracy({ wrongSubmissions: 99 })).toBe(40);
  });
});
