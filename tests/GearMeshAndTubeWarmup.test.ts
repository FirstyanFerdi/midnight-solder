import { describe, expect, it } from 'vitest';
import {
  GearMeshVariant,
  computeGearMeshAccuracy,
  evaluateGearTrain,
  generateGearMeshInstance,
} from '../src/engine/games/GearMeshEngine';
import {
  TubeWarmupVariant,
  computeTubeWarmupAccuracy,
  generateTubeWarmupInstance,
  stepTubeThermalSimulation,
} from '../src/engine/games/TubeWarmupEngine';
import { createSeededRng } from '../src/utils/rng';

describe('GearMeshEngine (200 seeds per difficulty & geometric mesh)', () => {
  it('generates valid meshed gear trains across 200 seeds per difficulty', () => {
    const variants: GearMeshVariant[] = ['CLASSIC', 'CompactChamber', 'ReverseGear'];
    for (const diff of [1, 2, 3] as const) {
      for (let i = 0; i < 200; i++) {
        const seed = 50000 + diff * 3000 + i;
        const variant = variants[i % variants.length];
        const inst = generateGearMeshInstance(
          { type: 'GEAR_MESH', difficulty: diff, seed, variant },
          createSeededRng(seed)
        );
        expect(inst.shafts.length).toBeGreaterThanOrEqual(3);
        const res = evaluateGearTrain(inst, inst.solutionRadii);
        expect(res.hasCollision).toBe(false);
        expect(res.hasWallHit).toBe(false);
        expect(res.hasGap).toBe(false);
        expect(res.isComplete).toBe(true);
      }
    }
  });

  it('computes GearMesh pure accuracy within bounds', () => {
    expect(computeGearMeshAccuracy({ wrongPlacements: 0 })).toBe(100);
    expect(computeGearMeshAccuracy({ wrongPlacements: 2 })).toBe(80);
    expect(computeGearMeshAccuracy({ wrongPlacements: 99 })).toBe(45);
  });
});

describe('TubeWarmupEngine (200 seeds per difficulty & thermal equilibrium)', () => {
  it('converges cleanly inside target zone across 200 seeds per difficulty', () => {
    const variants: TubeWarmupVariant[] = ['CLASSIC', 'DualTube', 'FluctuatingLoad'];
    for (const diff of [1, 2, 3] as const) {
      for (let i = 0; i < 200; i++) {
        const seed = 70000 + diff * 3000 + i;
        const variant = variants[i % variants.length];
        const inst = generateTubeWarmupInstance(
          { type: 'TUBE_WARMUP', difficulty: diff, seed, variant },
          createSeededRng(seed)
        );
        expect(inst.targetTempMin).toBeLessThan(inst.targetTempMax);

        // Hitung kontrol heater yang membuat eqTemp = targetCenter
        const targetCenter = (inst.targetTempMin + inst.targetTempMax) / 2;
        const idealHeater = Math.round(
          (targetCenter - 26 - inst.idealBias * 0.16) / 0.68
        );
        let sim = {
          temp: inst.initialTemp,
          elapsed: 0,
          stableTimer: 0,
          thermalTrips: 0,
        };
        for (let step = 0; step < 120; step++) {
          sim = stepTubeThermalSimulation(
            sim,
            { heater: idealHeater, bias: inst.idealBias },
            inst,
            0.05,
            false
          ).nextState;
        }
        expect(sim.thermalTrips).toBe(0);
        expect(sim.stableTimer).toBeGreaterThan(0);
      }
    }
  });

  it('triggers soft thermal cooldown when overheating and calculates accuracy cleanly', () => {
    const inst = generateTubeWarmupInstance(
      { type: 'TUBE_WARMUP', difficulty: 2, seed: 123 },
      createSeededRng(123)
    );
    const overheated = stepTubeThermalSimulation(
      { temp: 92.8, elapsed: 5, stableTimer: 0.5, thermalTrips: 0 },
      { heater: 100, bias: 100 },
      inst,
      0.08,
      false
    );
    expect(overheated.trippedNow).toBe(true);
    expect(overheated.nextState.thermalTrips).toBe(1);
    expect(computeTubeWarmupAccuracy({ thermalTrips: 0, elapsedSeconds: 12, emissionQuality: 98 })).toBe(98);
    expect(computeTubeWarmupAccuracy({ thermalTrips: 2, elapsedSeconds: 50, emissionQuality: 70 })).toBe(45);
  });
});
