import { describe, expect, it } from 'vitest';
import {
  getAllMiniGameDefinitions,
  getMiniGameDefinition,
  hasMiniGame,
} from '../src/components/minigames/core/MiniGameRegistry';
import {
  applyLensWipeStroke,
  computeLensClearRatio,
  computeLensWipeAccuracy,
  generateLensWipeInstance,
} from '../src/engine/games/LensWipeEngine';
import {
  computeSalvageLootBonus,
  computeTweezerSalvageAccuracy,
  findNearestTrayItem,
  generateTweezerSalvageInstance,
} from '../src/engine/games/TweezerSalvageEngine';
import { useGameStore } from '../src/store/useGameStore';
import { MiniGameType } from '../src/types/game';
import { createSeededRng } from '../src/utils/rng';

const ALL_15_MODULES: readonly MiniGameType[] = [
  'SOLDERING',
  'COMPONENT_SWAP',
  'CIRCUIT_ROUTE',
  'OSCILLOSCOPE',
  'PROBE_HUNT',
  'COLOR_CODE',
  'FLOW_TILES',
  'BELT_PULLEY',
  'GEAR_MESH',
  'TUBE_WARMUP',
  'DISCHARGE',
  'TUNER_DIAL',
  'REFLOW',
  'LENS_WIPE',
  'TWEEZER_SALVAGE',
];

describe('Stretch Modules: LENS_WIPE, TWEEZER_SALVAGE & 15-Module Registry', () => {
  it('registers all 15+ pluggable mini-game types with valid metadata', () => {
    const allDefs = getAllMiniGameDefinitions();
    expect(allDefs.length).toBeGreaterThanOrEqual(17);
    for (const id of ALL_15_MODULES) {
      expect(hasMiniGame(id)).toBe(true);
      const def = getMiniGameDefinition(id)!;
      expect(def.displayName.length).toBeGreaterThan(2);
      expect(def.variants.length).toBeGreaterThanOrEqual(1);
      expect(def.tutorialSteps.length).toBeGreaterThanOrEqual(2);
      expect(def.captionAriaText.length).toBeGreaterThan(10);
      expect(def.requiredTools.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('generates and solves LENS_WIPE cleanly across 200 seeds per difficulty', () => {
    const variants = ['CLASSIC', 'FUNGUS_SPOT', 'OPTIC_PRISM'] as const;
    for (const diff of [1, 2, 3] as const) {
      for (let i = 0; i < 200; i++) {
        const seed = 150000 + diff * 5000 + i;
        const variant = variants[i % variants.length];
        const inst = generateLensWipeInstance(
          { type: 'LENS_WIPE', variant, difficulty: diff, seed },
          createSeededRng(seed)
        );
        expect(inst.activeCellCount).toBeGreaterThan(10);
        expect(computeLensClearRatio(inst.cells)).toBe(0);

        let cells = inst.cells;
        for (const c of inst.cells) {
          if (!c.insideLens) continue;
          const res = applyLensWipeStroke(cells, c.normX, c.normY, inst.wipeRadiusNorm, 2.5);
          cells = res.nextCells;
        }
        expect(computeLensClearRatio(cells)).toBeGreaterThanOrEqual(inst.targetClearRatio);
      }
    }

    expect(
      computeLensWipeAccuracy({
        clearRatio: 0.96,
        targetClearRatio: 0.96,
        overScrubs: 2,
        elapsedSeconds: 18,
      })
    ).toBe(100);
    expect(
      computeLensWipeAccuracy({
        clearRatio: 0.96,
        targetClearRatio: 0.96,
        overScrubs: 11,
        elapsedSeconds: 24,
      })
    ).toBe(85);
    expect(
      computeLensWipeAccuracy({
        clearRatio: 0.25,
        targetClearRatio: 0.94,
        overScrubs: 0,
        elapsedSeconds: 5,
        skipped: true,
      })
    ).toBe(45);
  });

  it('generates valid TWEEZER_SALVAGE trays across 200 seeds per difficulty and computes bonus salvage rewards', () => {
    const variants = ['CLASSIC', 'STICKY_FLUX', 'MAGNET_TRAY'] as const;
    for (const diff of [1, 2, 3] as const) {
      for (let i = 0; i < 200; i++) {
        const seed = 170000 + diff * 5000 + i;
        const variant = variants[i % variants.length];
        const inst = generateTweezerSalvageInstance(
          { type: 'TWEEZER_SALVAGE', variant, difficulty: diff, seed },
          createSeededRng(seed)
        );
        const goodItems = inst.items.filter((it) => it.kind === 'GOOD');
        const burntItems = inst.items.filter((it) => it.kind === 'BURNT');
        expect(goodItems.length).toBe(inst.totalGood);
        expect(burntItems.length).toBe(inst.burntCount);

        for (const it of inst.items) {
          expect(it.x).toBeGreaterThanOrEqual(0.1);
          expect(it.x).toBeLessThanOrEqual(0.92);
          expect(it.y).toBeGreaterThanOrEqual(0.2);
          expect(it.y).toBeLessThanOrEqual(0.92);
        }

        const firstGood = goodItems[0];
        const found = findNearestTrayItem(
          inst.items,
          firstGood.x,
          firstGood.y,
          inst.pickRadiusNorm
        );
        expect(found).not.toBeNull();
      }
    }

    expect(
      computeTweezerSalvageAccuracy({
        goodPicked: 5,
        totalGood: 5,
        rarePicked: true,
        burntHits: 0,
      })
    ).toBe(100);
    expect(
      computeTweezerSalvageAccuracy({
        goodPicked: 5,
        totalGood: 5,
        rarePicked: false,
        burntHits: 2,
      })
    ).toBe(84);

    const loot = computeSalvageLootBonus({
      baseParts: ['resistor', 'capacitor'],
      baseRareFound: false,
      accuracy: 96,
      goodPicked: 5,
      totalGood: 5,
      rarePicked: true,
      tier: 2,
      rng: createSeededRng(9090),
    });
    expect(loot.parts.length).toBe(3);
    expect(loot.bonusPartsAdded).toBe(1);
    expect(loot.rareFound).toBe(true);
  });

  it('integrates interactive tweezer salvage in store without breaking quick disassemble', () => {
    useGameStore.getState().startNewGame('NORMAL');
    useGameStore.setState({
      phase: 'NIGHT_SHIFT',
      queue: [],
      ownedJunkItems: [
        {
          id: 'test_junk_pinset',
          name: 'Kamera Bekas Hujan',
          description: 'Untuk uji pinset',
          price: 25000,
          tier: 2,
        },
      ],
    });

    const res = useGameStore.getState().disassembleOwnedJunk('test_junk_pinset', {
      accuracy: 100,
      flawless: true,
    });
    expect(res).not.toBeNull();
    expect(res!.bonusPartsAdded).toBe(1);
    expect(res!.rareFound).toBe(true);
    expect(useGameStore.getState().modulesSeen).toContain('TWEEZER_SALVAGE');
  });
});
