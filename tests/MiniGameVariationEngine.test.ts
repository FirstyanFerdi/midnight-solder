import { describe, expect, it } from 'vitest';
import {
  computeDriftingGoldBounds,
  computeMovingTargetWave,
  computeSerialPinCoords,
  isMovingOscilloscopeTarget,
  pickSolderingVariation,
} from '../src/engine/MiniGameVariationEngine';

describe('MiniGameVariationEngine', () => {
  it('uses CLASSIC for difficulty 1 or Assist mode, and unlocks variations at difficulty 2-3', () => {
    expect(pickSolderingVariation('mod_1', 1, false).variation).toBe('CLASSIC');
    expect(pickSolderingVariation('mod_1', 3, true).variation).toBe('CLASSIC');

    const d2 = pickSolderingVariation('mod_a', 2, false);
    expect(d2.variation).toBe('SERIAL_PINS');
    expect(d2.pinCount).toBeGreaterThanOrEqual(3);
    expect(d2.pinCount).toBeLessThanOrEqual(5);

    // Coordinates match pin count cleanly
    const coords = computeSerialPinCoords(d2.pinCount, 520, 120);
    expect(coords.length).toBe(d2.pinCount);
    expect(coords[0].x).toBeLessThan(coords[coords.length - 1].x);
  });

  it('keeps drifting gold zone strictly below overheat threshold', () => {
    for (let t = 0; t <= 12; t += 0.7) {
      const b = computeDriftingGoldBounds(62, 84, t, false);
      expect(b.min).toBeGreaterThanOrEqual(28);
      expect(b.max).toBeLessThan(96);
      expect(b.max - b.min).toBe(22);
    }
  });

  it('enables moving oscilloscope target only at difficulty 3 without Assist mode', () => {
    expect(isMovingOscilloscopeTarget(2, false)).toBe(false);
    expect(isMovingOscilloscopeTarget(3, true)).toBe(false);
    expect(isMovingOscilloscopeTarget(3, false)).toBe(true);

    const base = { frequency: 2.5, amplitude: 0.7, phase: 1.0 };
    const shifted = computeMovingTargetWave(base, 2.0, true, false);
    expect(shifted.frequency).toBe(base.frequency);
    expect(shifted.amplitude).toBeGreaterThanOrEqual(0.25);
    expect(shifted.amplitude).toBeLessThanOrEqual(1.0);
    expect(shifted).not.toEqual(base);
  });
});
