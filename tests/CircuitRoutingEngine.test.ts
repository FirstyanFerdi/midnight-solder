import { describe, expect, it } from 'vitest';
import {
  calculateRoutingScore,
  generateRoutingLevel,
  verifyLevelSolvable,
} from '../src/engine/CircuitRoutingEngine';

describe('CircuitRoutingEngine', () => {
  it('generates solvable levels across 200 seeds for each difficulty (1, 2, 3)', () => {
    const difficulties: (1 | 2 | 3)[] = [1, 2, 3];
    for (const diff of difficulties) {
      const expectedSize = diff === 1 ? 5 : diff === 2 ? 6 : 7;
      const expectedPairs = diff;

      for (let seed = 1; seed <= 200; seed++) {
        const level = generateRoutingLevel(seed * 37 + 11, diff);
        expect(level.gridSize).toBe(expectedSize);
        expect(level.pairs.length).toBe(expectedPairs);
        expect(verifyLevelSolvable(level)).toBe(true);
        expect(level.optimalTotalLength).toBeGreaterThan(0);
      }
    }
  });

  it('produces deterministic levels for identical seed and difficulty', () => {
    const a = generateRoutingLevel(555, 2);
    const b = generateRoutingLevel(555, 2);
    expect(a).toEqual(b);
  });

  it('calculates routing score per formula 100 * (optimal / player), min 40', () => {
    expect(calculateRoutingScore(6, 6)).toBe(100);
    expect(calculateRoutingScore(6, 12)).toBe(50);
    expect(calculateRoutingScore(5, 25)).toBe(40); // clamped minimum 40
    expect(calculateRoutingScore(8, 6)).toBe(100); // clamped maximum 100
  });
});
