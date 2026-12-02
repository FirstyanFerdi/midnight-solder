import { describe, expect, it } from 'vitest';
import { UnifiedInputController } from '../src/components/minigames/core/InputAdapter';
import {
  getAllMiniGameDefinitions,
  getMiniGameDefinition,
  hasMiniGame,
} from '../src/components/minigames/core/MiniGameRegistry';
import {
  computeCircuitRouteAccuracy,
  computeComponentSwapAccuracy,
  computeOscilloscopeModuleAccuracy,
  computeSinglePinSolderAccuracy,
  computeSolderingAccuracy,
  generateCircuitRouteInstance,
  generateComponentSwapInstance,
  generateOscilloscopeInstance,
  generateSolderingInstance,
} from '../src/engine/games/ClassicMiniGamesEngine';
import { createSeededRng } from '../src/utils/rng';

describe('MiniGameRegistry & Classic Pluggable Modules', () => {
  it('registers all 4 classic modules with full metadata and variants', () => {
    const defs = getAllMiniGameDefinitions();
    expect(defs.length).toBeGreaterThanOrEqual(4);

    for (const id of ['SOLDERING', 'COMPONENT_SWAP', 'CIRCUIT_ROUTE', 'OSCILLOSCOPE'] as const) {
      expect(hasMiniGame(id)).toBe(true);
      const def = getMiniGameDefinition(id)!;
      expect(def.displayName.length).toBeGreaterThan(2);
      expect(def.variants.length).toBeGreaterThanOrEqual(3);
      expect(def.tutorialSteps.length).toBeGreaterThanOrEqual(2);
      expect(def.requiredTools.length).toBeGreaterThanOrEqual(1);
      expect(def.estimatedSeconds).toBeGreaterThan(0);
      expect(typeof def.generate).toBe('function');
      expect(typeof def.computeAccuracy).toBe('function');
    }
  });

  it('produces deterministic instances per seed and difficulty across classic generators', () => {
    const specSoldering = { type: 'SOLDERING' as const, difficulty: 2 as const, seed: 4242 };
    const s1 = generateSolderingInstance(specSoldering, createSeededRng(4242));
    const s2 = generateSolderingInstance(specSoldering, createSeededRng(4242));
    expect(s1).toEqual(s2);

    const specSwap = {
      type: 'COMPONENT_SWAP' as const,
      difficulty: 2 as const,
      seed: 9191,
      partsRequired: ['capacitor' as const],
    };
    const c1 = generateComponentSwapInstance(specSwap, createSeededRng(9191));
    const c2 = generateComponentSwapInstance(specSwap, createSeededRng(9191));
    expect(c1).toEqual(c2);

    const specRoute = { type: 'CIRCUIT_ROUTE' as const, difficulty: 3 as const, seed: 5511 };
    const r1 = generateCircuitRouteInstance(specRoute, createSeededRng(5511));
    const r2 = generateCircuitRouteInstance(specRoute, createSeededRng(5511));
    expect(r1.level.optimalTotalLength).toBe(r2.level.optimalTotalLength);
    expect(r1.level.pairs).toEqual(r2.level.pairs);

    const specOsc = { type: 'OSCILLOSCOPE' as const, difficulty: 3 as const, seed: 8822 };
    const o1 = generateOscilloscopeInstance(specOsc, createSeededRng(8822));
    const o2 = generateOscilloscopeInstance(specOsc, createSeededRng(8822));
    expect(o1).toEqual(o2);
  });

  it('computes pure accuracies cleanly including boundaries and clamping', () => {
    expect(computeSinglePinSolderAccuracy(73, 62, 84)).toBe(100);
    expect(computeSinglePinSolderAccuracy(50, 62, 84)).toBe(0);
    expect(computeSinglePinSolderAccuracy(99, 62, 84)).toBe(0);
    expect(computeSolderingAccuracy({ pinAccuracies: [] })).toBe(0);
    expect(computeSolderingAccuracy({ pinAccuracies: [80, 100] })).toBe(90);

    expect(computeComponentSwapAccuracy({ wrongAttempts: 0 })).toBe(100);
    expect(computeComponentSwapAccuracy({ wrongAttempts: 1 })).toBe(80);
    expect(computeComponentSwapAccuracy({ wrongAttempts: 20 })).toBe(20);

    expect(computeCircuitRouteAccuracy({ optimalLength: 6, playerLength: 6 })).toBe(100);
    expect(computeCircuitRouteAccuracy({ optimalLength: 6, playerLength: 100 })).toBe(40);

    expect(computeOscilloscopeModuleAccuracy({ elapsedSeconds: 5, alignment: 99 })).toBe(100);
    expect(computeOscilloscopeModuleAccuracy({ elapsedSeconds: 999, alignment: 99 })).toBe(60);
  });

  it('supports keyboard directional, rotate, action, and toggle hold mode in UnifiedInputController', () => {
    const input = new UnifiedInputController();
    const handle = input.getHandle();

    expect(handle.isActionActive()).toBe(false);
    input.handleKeyDown('ArrowRight', 'ArrowRight');
    expect(handle.getDirection()).toEqual({ dx: 1, dy: 0 });
    expect(handle.consumeStep()).toEqual({ dx: 1, dy: 0 });
    expect(handle.consumeStep()).toEqual({ dx: 0, dy: 0 });
    input.handleKeyUp('ArrowRight', 'ArrowRight');

    input.handleKeyDown('q', 'KeyQ');
    expect(handle.consumeRotate()).toBe(-1);
    input.handleKeyUp('q', 'KeyQ');

    input.handleKeyDown('e', 'KeyE');
    expect(handle.consumeRotate()).toBe(1);
    input.handleKeyUp('e', 'KeyE');

    input.setToggleHoldMode(true);
    input.handleKeyDown(' ', 'Space');
    input.handleKeyUp(' ', 'Space');
    expect(handle.isActionActive()).toBe(true);
    input.handleKeyDown(' ', 'Space');
    input.handleKeyUp(' ', 'Space');
    expect(handle.isActionActive()).toBe(false);
  });
});
