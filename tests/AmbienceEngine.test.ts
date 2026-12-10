import { describe, expect, it } from 'vitest';
import { AMBIENCE_BALANCE } from '../src/data/balance';
import { SHOP_THEMES } from '../src/data/themes';
import { classifyAmbienceTier, evaluateShopAmbience } from '../src/engine/AmbienceEngine';
import { createInitialGameState } from '../src/engine/SaveManager';

function makeBaseInput() {
  const s = createInitialGameState(1201);
  return {
    shopTheme: s.shopTheme,
    decorSlots: s.decorSlots,
    equippedCosmetics: s.equippedCosmetics,
    selectedTrack: s.selectedTrack,
    activeCustomTape: null,
    hasLofiPlayer: false,
    weather: s.weather,
    clockMinutes: 30,
    hasCatBaut: false,
    catState: s.catState,
    neighborhoodWarmth: { kedai_sari: 0 },
    etalaseHeirloomIds: [],
    activeHeirloomIds: [],
    heirlooms: {},
    lastOrderCleanliness: 0,
    flow: 0,
    displayShelf: [],
    zenMode: false,
  };
}

describe('AmbienceEngine (Suasana Toko & 6 Tema)', () => {
  it('monotonically increases ambience score across contributors and respects strict bounds 0..100', () => {
    const empty = makeBaseInput();
    const baseEval = evaluateShopAmbience(empty);
    expect(baseEval.score).toBeGreaterThanOrEqual(0);
    expect(baseEval.score).toBeLessThan(25);
    expect(baseEval.tierId).toBe('DINGIN');

    // Tambah dekorasi -> skor naik
    const withDecor = {
      ...empty,
      decorSlots: {
        WALL_SHELF: 'decor_poster_hujan',
        WINDOW: 'decor_lilin_aroma',
        COUNTER: 'decor_jam_pasir',
      },
    };
    const decorEval = evaluateShopAmbience(withDecor);
    expect(decorEval.score).toBeGreaterThan(baseEval.score);

    // Penuh semua kontributor -> cap 100 & LEGENDARIS
    const full = {
      ...withDecor,
      shopTheme: 'AMBER_KLASIK' as const,
      decorSlots: {
        WALL_SHELF: 'decor_poster_hujan',
        SIDE_TABLE: 'decor_globe_kecil',
        WINDOW: 'decor_lilin_aroma',
        FLOOR: 'decor_bantal_baut',
        CEILING: 'decor_lampion_gang',
        COUNTER: 'decor_jam_pasir',
      },
      equippedCosmetics: {
        ...empty.equippedCosmetics,
        jacket: 'jacket_denim',
        hat: 'hat_cap',
        accessory: 'acc_loupe',
      },
      hasLofiPlayer: true,
      hasCatBaut: true,
      catState: { ...empty.catState, state: 'PURR' as const },
      neighborhoodWarmth: {
        kedai_sari: 5,
        pos_ronda: 5,
        warung_rokok: 5,
        kios_fotokopi: 5,
        bengkel_motor: 4,
        rumah_hendra: 4,
        kos_mira: 4,
        menara_raka: 4,
      },
      etalaseHeirloomIds: ['hl_radio_sultan', 'hl_mesin_jahit'],
      activeHeirloomIds: ['hl_proyektor_8mm'],
      lastOrderCleanliness: 100,
      flow: 5,
      displayShelf: [
        { slotIdx: 0, craftedUid: 'c1' },
        { slotIdx: 1, craftedUid: 'c2' },
        { slotIdx: 2, craftedUid: 'c3' },
      ],
    };
    const fullEval = evaluateShopAmbience(full);
    expect(fullEval.score).toBe(100);
    expect(fullEval.tierId).toBe('LEGENDARIS');
    expect(fullEval.tipBonusRate).toBe(AMBIENCE_BALANCE.bonuses.maxTipBonus);
    expect(fullEval.patienceBonusRate).toBe(AMBIENCE_BALANCE.bonuses.maxPatienceBonus);
    expect(fullEval.unlocksSpecialNyamanLayer).toBe(true);
  });

  it('prevents any single maxed factor from reaching LEGENDARIS (90+) alone', () => {
    const empty = makeBaseInput();

    const maxOnlyDecor = evaluateShopAmbience({
      ...empty,
      decorSlots: {
        WALL_SHELF: 'decor_poster_hujan',
        SIDE_TABLE: 'decor_globe_kecil',
        WINDOW: 'decor_lilin_aroma',
        FLOOR: 'decor_bantal_baut',
        CEILING: 'decor_lampion_gang',
        COUNTER: 'decor_jam_pasir',
      },
    });
    expect(maxOnlyDecor.score).toBeLessThan(90);
    expect(maxOnlyDecor.tierId).not.toBe('LEGENDARIS');

    const maxOnlyWarmth = evaluateShopAmbience({
      ...empty,
      neighborhoodWarmth: {
        kedai_sari: 5,
        pos_ronda: 5,
        warung_rokok: 5,
        kios_fotokopi: 5,
        bengkel_motor: 5,
        rumah_hendra: 5,
        kos_mira: 5,
        menara_raka: 5,
      },
    });
    expect(maxOnlyWarmth.score).toBeLessThan(50);

    const maxOnlyEtalase = evaluateShopAmbience({
      ...empty,
      etalaseHeirloomIds: ['hl_1', 'hl_2', 'hl_3', 'hl_4'],
      activeHeirloomIds: ['hl_5', 'hl_6'],
    });
    expect(maxOnlyEtalase.score).toBeLessThan(50);
  });

  it('disables monetary tip bonus in Zen Mode while keeping visual tier & theme freedom valid', () => {
    expect(SHOP_THEMES).toHaveLength(6);
    expect(classifyAmbienceTier(0)).toBe('DINGIN');
    expect(classifyAmbienceTier(25)).toBe('SEJUK');
    expect(classifyAmbienceTier(50)).toBe('HANGAT');
    expect(classifyAmbienceTier(75)).toBe('NYAMAN');
    expect(classifyAmbienceTier(90)).toBe('LEGENDARIS');

    const zenEval = evaluateShopAmbience({
      ...makeBaseInput(),
      zenMode: true,
      hasCatBaut: true,
      catState: { ...makeBaseInput().catState, state: 'PURR' },
      flow: 5,
      lastOrderCleanliness: 100,
    });
    expect(zenEval.score).toBeGreaterThanOrEqual(25);
    expect(zenEval.tipBonusRate).toBe(0);
    // Semua tema valid (mencampur dekor tidak membuat skor negatif)
    for (const t of SHOP_THEMES) {
      const mixed = evaluateShopAmbience({
        ...makeBaseInput(),
        shopTheme: t.id,
        decorSlots: { WALL_SHELF: 'decor_poster_hujan' },
      });
      expect(mixed.score).toBeGreaterThan(0);
      expect(mixed.contributors).toHaveLength(9);
      expect(mixed.oneLineSuggestion.length).toBeGreaterThan(5);
    }
  });
});
