import { describe, expect, it } from 'vitest';
import {
  getMiniGameDefinition,
  hasMiniGame,
} from '../src/components/minigames/core/MiniGameRegistry';
import {
  computeCoilUniformity,
  computeCoilWindingAccuracy,
  evaluateCoilTurn,
  generateCoilWindingInstance,
} from '../src/engine/games/CoilWindingEngine';
import {
  applyRustScrubStroke,
  computeGrainAlignment,
  computeRustClearRatio,
  computeRustScrubAccuracy,
  generateRustScrubInstance,
  simulateRustScrubClearable,
} from '../src/engine/games/RustScrubEngine';
import { createSeededRng } from '../src/utils/rng';

describe('Fase 9 Mini-Games: RUST_SCRUB & COIL_WINDING', () => {
  it('registers both modules in MiniGameRegistry with full metadata', () => {
    expect(hasMiniGame('RUST_SCRUB')).toBe(true);
    expect(hasMiniGame('COIL_WINDING')).toBe(true);

    const rustDef = getMiniGameDefinition('RUST_SCRUB')!;
    const coilDef = getMiniGameDefinition('COIL_WINDING')!;

    expect(rustDef.requiredTools).toContain('BRUSH');
    expect(rustDef.variants.length).toBeGreaterThanOrEqual(3);
    expect(coilDef.requiredTools).toContain('CABLE');
    expect(coilDef.variants.length).toBeGreaterThanOrEqual(3);
  });

  it('guarantees RUST_SCRUB is solvable across 200 seeds per difficulty (1, 2, 3)', () => {
    const variants = ['CLASSIC', 'BRASS_CHASSIS', 'CORNER_BOLTS'] as const;
    for (const difficulty of [1, 2, 3] as const) {
      for (let s = 1; s <= 200; s += 1) {
        const seed = difficulty * 10000 + s * 31;
        const variant = variants[s % variants.length];
        const inst = generateRustScrubInstance(
          { type: 'RUST_SCRUB', variant, difficulty, seed },
          createSeededRng(seed)
        );
        expect(inst.activeCellCount).toBeGreaterThan(0);
        const clearRatio = simulateRustScrubClearable(inst);
        expect(clearRatio).toBeGreaterThanOrEqual(inst.targetClearRatio);
      }
    }
  });

  it('evaluates RUST_SCRUB grain alignment, overpressure, and accuracy edges', () => {
    expect(computeGrainAlignment(0.1, 0, 0)).toBeCloseTo(1, 3);
    expect(computeGrainAlignment(0, 0.1, 0)).toBeCloseTo(0.25, 3);
    expect(computeGrainAlignment(0.1, 0.1, 45)).toBeCloseTo(1, 3);

    const inst = generateRustScrubInstance(
      { type: 'RUST_SCRUB', variant: 'CLASSIC', difficulty: 2, seed: 555 },
      createSeededRng(555)
    );
    const hit = applyRustScrubStroke(
      inst.cells,
      0.5,
      0.5,
      0.04,
      0,
      inst.scrubRadiusNorm,
      0.95,
      inst.grainAngleDeg,
      inst.maxSafePressure,
      false
    );
    expect(hit.overpressured).toBe(true);
    expect(hit.removedAmount).toBeGreaterThan(0);
    expect(computeRustClearRatio(hit.nextCells)).toBeGreaterThanOrEqual(0);

    expect(
      computeRustScrubAccuracy({
        clearRatio: 0.94,
        targetClearRatio: 0.93,
        scratches: 0,
        wrongGrainStrokes: 0,
        elapsedSeconds: 18,
      })
    ).toBe(100);

    expect(
      computeRustScrubAccuracy({
        clearRatio: 0.5,
        targetClearRatio: 0.9,
        scratches: 2,
        wrongGrainStrokes: 0,
        elapsedSeconds: 20,
        skipped: true,
      })
    ).toBeLessThanOrEqual(60);
  });

  it('guarantees COIL_WINDING generates valid solvable layers across 200 seeds per difficulty', () => {
    const variants = ['CLASSIC', 'DUAL_BOBBIN', 'FINE_WIRE'] as const;
    for (const difficulty of [1, 2, 3] as const) {
      for (let s = 1; s <= 200; s += 1) {
        const seed = difficulty * 20000 + s * 37;
        const variant = variants[s % variants.length];
        const inst = generateCoilWindingInstance(
          { type: 'COIL_WINDING', variant, difficulty, seed },
          createSeededRng(seed)
        );
        expect(inst.layers.length).toBeGreaterThanOrEqual(3);
        expect(inst.totalTurnsRequired).toBeGreaterThanOrEqual(12);
        for (const layer of inst.layers) {
          const mid = (layer.idealDensityMin + layer.idealDensityMax) / 2;
          expect(evaluateCoilTurn(mid, layer, false).quality).toBe('PERFECT');
        }
      }
    }
  });

  it('computes COIL_WINDING uniformity and accuracy edge cases cleanly', () => {
    const inst = generateCoilWindingInstance(
      { type: 'COIL_WINDING', variant: 'FINE_WIRE', difficulty: 3, seed: 777 },
      createSeededRng(777)
    );
    const layer = inst.layers[0];
    expect(evaluateCoilTurn(0.05, layer, false).quality).toBe('LOOSE');
    expect(evaluateCoilTurn(0.95, layer, false).quality).toBe('OVERLAP');
    expect(computeCoilUniformity(10, 0, 0)).toBe(1);
    expect(computeCoilUniformity(0, 0, 10)).toBeLessThan(0.5);

    expect(
      computeCoilWindingAccuracy({
        layersCompleted: inst.layers.length,
        totalLayers: inst.layers.length,
        perfectTurns: inst.totalTurnsRequired,
        looseTurns: 0,
        overlapTurns: 0,
        totalTurns: inst.totalTurnsRequired,
      })
    ).toBe(100);

    expect(
      computeCoilWindingAccuracy({
        layersCompleted: 2,
        totalLayers: 4,
        perfectTurns: 4,
        looseTurns: 2,
        overlapTurns: 1,
        totalTurns: 7,
        skipped: true,
      })
    ).toBeLessThanOrEqual(60);
  });
});
