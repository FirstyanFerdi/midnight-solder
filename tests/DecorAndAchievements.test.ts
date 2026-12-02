import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { DECOR_ITEMS } from '../src/data/decorations';
import {
  evaluateAchievements,
  validateAchievementsRegistry,
} from '../src/engine/AchievementEngine';
import {
  computeDecorBuffs,
  equipDecorItem,
  validateDecorRegistry,
} from '../src/engine/DecorEngine';
import { createInitialGameState } from '../src/engine/SaveManager';

describe('DecorEngine & AchievementEngine', () => {
  it('validates >= 24 decoration items across 6 slots and caps buffs cleanly', () => {
    const val = validateDecorRegistry();
    expect(val.errors).toEqual([]);
    expect(DECOR_ITEMS.length).toBeGreaterThanOrEqual(24);

    // Equip 6 high-buff decorations -> capped at +10 Focus & +10% Patience
    const buffs = computeDecorBuffs({
      WALL_SHELF: 'decor_poster_hujan', // +2 focus
      SIDE_TABLE: 'decor_akuarium_mini', // +3 focus
      WINDOW: 'decor_lilin_aroma', // +2 focus
      FLOOR: 'decor_bantal_baut', // +3% patience
      CEILING: 'decor_lampion_gang', // +3 focus
      COUNTER: 'decor_trofi_bintang', // +3 focus, +2% patience -> total focus 13 capped to 10
    });
    expect(buffs.startingFocusBonus).toBe(10);
    expect(buffs.patienceBonus).toBeLessThanOrEqual(0.1);

    const eq = equipDecorItem(
      {},
      ['decor_poster_hujan'],
      'decor_poster_hujan',
      'WALL_SHELF'
    );
    expect(eq.ok).toBe(true);
    expect(eq.nextSlots.WALL_SHELF).toBe('decor_poster_hujan');
  });

  it('validates >= 40 achievements and evaluates quirky/milestone rules deterministically', () => {
    const val = validateAchievementsRegistry();
    expect(val.errors).toEqual([]);
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(40);

    const state = createInitialGameState(2026);
    state.stats.polarityMistakesTonight = 3;
    state.stats.catPetsTotal = 20;
    state.stats.bestMasterworkStreak = 3;
    state.stats.junkDisassembledCount = 30;
    state.stats.closeTimeChallengeCount = 1;
    state.customers.char_hendra.arcStage = 3;
    state.seenEndings = ['A_LIGHTS_ON', 'B_PROFESSIONAL', 'C_MOVE_ALLEY'];

    const res = evaluateAchievements(state);
    expect(res.nextUnlockedIds).toContain('ach_kapasitor_terbalik');
    expect(res.nextUnlockedIds).toContain('ach_tukang_sayang');
    expect(res.nextUnlockedIds).toContain('ach_sehari_tanpa_korslet');
    expect(res.nextUnlockedIds).toContain('ach_pemungut_rongsokan');
    expect(res.nextUnlockedIds).toContain('ach_satu_menit_pas');
    expect(res.nextUnlockedIds).toContain('ach_paman_radio');
    expect(res.nextUnlockedIds).toContain('ach_tiga_ujung');
  });
});
