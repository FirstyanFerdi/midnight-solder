import { describe, expect, it } from 'vitest';
import {
  calculateOscilloscopeAccuracy,
  calculateWaveAlignment,
  generateOscilloscopePuzzle,
} from '../src/engine/OscilloscopeEngine';

describe('OscilloscopeEngine', () => {
  it('returns 100% alignment for identical waves and < 50% for inverted phase', () => {
    const target = { frequency: 2.5, amplitude: 0.8, phase: 0.4 };
    expect(calculateWaveAlignment(target, { ...target })).toBe(100);

    const inverted = {
      frequency: 2.5,
      amplitude: 0.8,
      phase: 0.4 + Math.PI,
    };
    const invertedAlignment = calculateWaveAlignment(target, inverted);
    expect(invertedAlignment).toBeLessThan(50);
    expect(invertedAlignment).toBe(0);
  });

  it('gives partial alignment when frequency or amplitude is slightly off', () => {
    const target = { frequency: 3.0, amplitude: 0.75, phase: 0 };
    const close = { frequency: 3.0, amplitude: 0.6, phase: 0 };
    const score = calculateWaveAlignment(target, close);
    expect(score).toBeGreaterThan(75);
    expect(score).toBeLessThan(100);
  });

  it('calculates oscilloscope accuracy within [60, 100] based on elapsed seconds', () => {
    expect(calculateOscilloscopeAccuracy(5)).toBe(100);
    expect(calculateOscilloscopeAccuracy(10)).toBe(100);
    expect(calculateOscilloscopeAccuracy(20)).toBe(80);
    expect(calculateOscilloscopeAccuracy(45)).toBe(60);
  });

  it('generates 2 knobs for difficulty 1-2 and 3 knobs for difficulty 3', () => {
    const p1 = generateOscilloscopePuzzle(42, 1);
    const p2 = generateOscilloscopePuzzle(42, 2);
    const p3 = generateOscilloscopePuzzle(42, 3);
    expect(p1.knobCount).toBe(2);
    expect(p2.knobCount).toBe(2);
    expect(p3.knobCount).toBe(3);
  });
});
