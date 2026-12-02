import { describe, expect, it } from 'vitest';
import {
  generateCircuitRouteInstance,
  generateComponentSwapInstance,
  generateOscilloscopeInstance,
  generateSolderingInstance,
} from '../src/engine/games/ClassicMiniGamesEngine';
import {
  ReflowVariant,
  computeReflowAccuracy,
  generateReflowInstance,
  getTargetReflowTempAt,
  stepReflowSimulation,
} from '../src/engine/games/ReflowEngine';
import { createSeededRng } from '../src/utils/rng';

describe('ReflowEngine (200 seeds per difficulty & thermal profile)', () => {
  it('generates valid thermal curves and tracks heat/cool cleanly across 200 seeds', () => {
    const variants: ReflowVariant[] = ['CLASSIC', 'LeadFreeRamp', 'BgaArray'];
    for (const diff of [1, 2, 3] as const) {
      for (let i = 0; i < 200; i++) {
        const seed = 130000 + diff * 3000 + i;
        const variant = variants[i % variants.length];
        const inst = generateReflowInstance(
          { type: 'REFLOW', difficulty: diff, seed, variant },
          createSeededRng(seed)
        );
        expect(inst.totalDurationSec).toBeGreaterThanOrEqual(14);
        expect(inst.keyframes.length).toBeGreaterThanOrEqual(4);
        const midTemp = getTargetReflowTempAt(inst, inst.totalDurationSec * 0.6);
        expect(midTemp).toBeGreaterThanOrEqual(150);

        let sim = {
          elapsedSec: 0,
          tempC: inst.ambientTempC,
          deviationSum: 0,
          sampleCount: 0,
          overheatSeconds: 0,
          overheatEvents: 0,
          lastTripCooldownSec: 0,
        };
        for (let k = 0; k < 250; k++) {
          const targetNow = getTargetReflowTempAt(inst, sim.elapsedSec);
          const needHeat = sim.tempC < targetNow;
          const step = stepReflowSimulation(sim, needHeat, inst, 0.08, false);
          sim = step.nextState;
          if (step.isFinished) break;
        }
        expect(sim.overheatEvents).toBe(0);
        const avgDev = sim.deviationSum / Math.max(1, sim.sampleCount);
        const acc = computeReflowAccuracy({
          avgDeviationC: avgDev,
          overheatEvents: sim.overheatEvents,
        });
        expect(acc).toBeGreaterThanOrEqual(80);
      }
    }
  });

  it('triggers soft overheat protection if held hot continuously past trip threshold', () => {
    const inst = generateReflowInstance(
      { type: 'REFLOW', difficulty: 2, seed: 42 },
      createSeededRng(42)
    );
    let sim = {
      elapsedSec: 0,
      tempC: inst.overheatTripC + 5,
      deviationSum: 0,
      sampleCount: 0,
      overheatSeconds: 1.05,
      overheatEvents: 0,
      lastTripCooldownSec: 0,
    };
    const res = stepReflowSimulation(sim, true, inst, 0.08, false);
    expect(res.trippedOverheatNow).toBe(true);
    expect(res.nextState.overheatEvents).toBe(1);
    expect(computeReflowAccuracy({ avgDeviationC: 10, overheatEvents: 0 })).toBe(100);
    expect(computeReflowAccuracy({ avgDeviationC: 80, overheatEvents: 5 })).toBe(45);
  });
});

describe('Classic Module Extended Variants', () => {
  it('generates distinct specs for all classic extended variants deterministically', () => {
    for (const v of ['CLASSIC', 'SERIAL_PINS', 'DRIFTING_GOLD', 'TIGHT_PINS', 'BROKEN_WIRE']) {
      const inst = generateSolderingInstance(
        { type: 'SOLDERING', difficulty: 2, seed: 55, variant: v },
        createSeededRng(55)
      );
      expect(inst.variation).toBe(v);
      expect(inst.pinCount).toBeGreaterThanOrEqual(1);
    }

    for (const v of ['CLASSIC', 'QUICK_POLARITY', 'DRAWER_SORT', 'WRONG_SLOT']) {
      const inst = generateComponentSwapInstance(
        { type: 'COMPONENT_SWAP', difficulty: 3, seed: 99, variant: v, partsRequired: ['capacitor'] },
        createSeededRng(99)
      );
      expect(inst.variant).toBe(v);
      expect(inst.correctSlotIdx).toBeLessThan(inst.slotCount);
    }

    for (const v of ['CLASSIC', 'SHIFTING_OBSTACLE', 'LIMITED_WIRE']) {
      const inst = generateCircuitRouteInstance(
        { type: 'CIRCUIT_ROUTE', difficulty: 2, seed: 77, variant: v },
        createSeededRng(77)
      );
      expect(inst.variant).toBe(v);
      expect(inst.level.optimalTotalLength).toBeGreaterThanOrEqual(2);
    }

    for (const v of ['CLASSIC', 'MOVING_SIGNAL', 'DUAL_CHANNEL']) {
      const inst = generateOscilloscopeInstance(
        { type: 'OSCILLOSCOPE', difficulty: 2, seed: 88, variant: v },
        createSeededRng(88)
      );
      expect(inst.variant).toBe(v);
      if (v === 'DUAL_CHANNEL') {
        expect(inst.secondaryTarget).toBeDefined();
      }
    }
  });
});
