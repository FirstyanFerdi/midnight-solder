import { describe, expect, it } from 'vitest';
import {
  BeltPulleyVariant,
  computeBeltPulleyAccuracy,
  generateBeltPulleyInstance,
  isBeltLoopClosed,
  isTensionInSafeBand,
} from '../src/engine/games/BeltPulleyEngine';
import {
  FlowTilesVariant,
  computeFlowTilesAccuracy,
  evaluateFlowTilesNetwork,
  generateFlowTilesInstance,
} from '../src/engine/games/FlowTilesEngine';
import { createSeededRng } from '../src/utils/rng';

describe('FlowTilesEngine (200 seeds per difficulty & BFS solvency)', () => {
  it('generates solvable FlowTiles boards across 200 seeds per difficulty', () => {
    const variants: FlowTilesVariant[] = [
      'CLASSIC',
      'TwoSources',
      'LockedTile',
      'ShortCircuitRed',
    ];
    for (const diff of [1, 2, 3] as const) {
      for (let i = 0; i < 200; i++) {
        const seed = 10000 + diff * 5000 + i;
        const variant = variants[i % variants.length];
        const inst = generateFlowTilesInstance(
          { type: 'FLOW_TILES', difficulty: diff, seed, variant },
          createSeededRng(seed)
        );
        const solvedRotations = inst.tiles.map((row) => row.map((t) => t.solutionRot));
        const netSolved = evaluateFlowTilesNetwork(inst, solvedRotations);
        expect(netSolved.isComplete).toBe(true);
        expect(netSolved.shortedRed).toBe(false);

        const initialRotations = inst.tiles.map((row) => row.map((t) => t.initialRot));
        const netInit = evaluateFlowTilesNetwork(inst, initialRotations);
        expect(netInit.isComplete).toBe(false);
        expect(inst.minRotations).toBeGreaterThanOrEqual(1);
      }
    }
  });

  it('computes FlowTiles accuracy bounds cleanly', () => {
    expect(computeFlowTilesAccuracy({ moves: 4, minRotations: 4 })).toBe(100);
    expect(computeFlowTilesAccuracy({ moves: 8, minRotations: 4 })).toBe(84);
    expect(computeFlowTilesAccuracy({ moves: 99, minRotations: 4 })).toBe(45);
  });
});

describe('BeltPulleyEngine (200 seeds per difficulty & edge accuracy)', () => {
  it('generates valid pulley configurations across 200 seeds per difficulty', () => {
    const variants: BeltPulleyVariant[] = ['CLASSIC', 'DualBelt', 'MovingPulley'];
    for (const diff of [1, 2, 3] as const) {
      for (let i = 0; i < 200; i++) {
        const seed = 30000 + diff * 4000 + i;
        const variant = variants[i % variants.length];
        const inst = generateBeltPulleyInstance(
          { type: 'BELT_PULLEY', difficulty: diff, seed, variant },
          createSeededRng(seed)
        );
        expect(inst.pulleys.length).toBeGreaterThanOrEqual(2);
        expect(inst.targetTensionMin).toBeLessThan(inst.targetTensionMax);
        const midTension = Math.round((inst.targetTensionMin + inst.targetTensionMax) / 2);
        expect(isTensionInSafeBand(midTension, inst)).toBe(true);
        const validOrder = inst.pulleys.map((p) => p.id);
        expect(isBeltLoopClosed(validOrder, inst.pulleys.length)).toBe(true);
      }
    }
  });

  it('computes BeltPulley accuracy with snap overshoot and wrong order penalties', () => {
    expect(
      computeBeltPulleyAccuracy({
        tension: 70,
        targetTensionMin: 60,
        targetTensionMax: 80,
        snapOvershoots: 0,
        wrongOrderCount: 0,
      })
    ).toBe(100);

    expect(
      computeBeltPulleyAccuracy({
        tension: 70,
        targetTensionMin: 60,
        targetTensionMax: 80,
        snapOvershoots: 2,
        wrongOrderCount: 1,
      })
    ).toBe(74);

    expect(
      computeBeltPulleyAccuracy({
        tension: 20,
        targetTensionMin: 60,
        targetTensionMax: 80,
        snapOvershoots: 5,
        wrongOrderCount: 5,
      })
    ).toBe(45);
  });
});
