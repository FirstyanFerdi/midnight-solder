import { describe, expect, it } from 'vitest';
import {
  FEATURE_UNLOCK_RULES,
  validateFeatureUnlocks,
} from '../src/data/featureUnlocks';
import { COSMETICS_BY_ID } from '../src/data/cosmetics';
import {
  LADDER_RANKS,
  TARGET_POOL,
  validateTargetsRegistry,
} from '../src/data/targets';
import {
  getFeatureLockHint,
  getUnlockedFeatureIds,
  getUnseenUnlockedFeatures,
  isFeatureUnlocked,
} from '../src/engine/FeatureUnlockEngine';
import {
  createActiveTargetItem,
  drawTargetOffers,
  evaluateTargetProgress,
  generateNeutralRecommendation,
  getCurrentLadderRank,
  getLadderBonusTechniqueSlots,
  getUnlockedLadderCosmetics,
} from '../src/engine/TargetEngine';
import { createInitialGameState } from '../src/engine/SaveManager';

describe('FeatureUnlockEngine & featureUnlocks', () => {
  it('seluruh aturan fitur valid dan terbuka maksimal di Hari 14 tanpa dead-end', () => {
    const val = validateFeatureUnlocks();
    expect(val.valid).toBe(true);
    expect(val.errors).toEqual([]);

    const day1 = createInitialGameState(1201);
    const day1Unlocked = getUnlockedFeatureIds(day1);
    expect(day1Unlocked).toContain('CORE_WORKBENCH');
    expect(day1Unlocked).toContain('JOURNAL_BASIC');
    expect(day1Unlocked).not.toContain('HEIRLOOMS');
    expect(day1Unlocked).not.toContain('SEASONS');

    const day14 = { ...day1, day: 14 };
    const day14Unlocked = getUnlockedFeatureIds(day14);
    expect(day14Unlocked.length).toBe(FEATURE_UNLOCK_RULES.length);

    const showAllState = {
      ...day1,
      settings: { ...day1.settings, showAllFeatures: true },
    };
    expect(getUnlockedFeatureIds(showAllState).length).toBe(FEATURE_UNLOCK_RULES.length);
  });

  it('mendeteksi fitur baru yang belum dilihat tooltip pengantarnya & memberi petunjuk kunci', () => {
    const day2 = { ...createInitialGameState(1201), day: 2 };
    const unseen = getUnseenUnlockedFeatures(day2);
    expect(unseen.some((u) => u.id === 'FLEA_MARKET')).toBe(true);
    expect(isFeatureUnlocked('TARGET_BOARD', day2)).toBe(true);
    expect(getFeatureLockHint('HEIRLOOMS')).toContain('Hari 6');
  });
});

describe('TargetEngine, Papan Target & Tangga Teknisi', () => {
  it('memiliki minimal 40 target valid, 7 gelar tangga menaik, dan kosmetik reward valid', () => {
    const reg = validateTargetsRegistry();
    expect(reg.valid).toBe(true);
    expect(reg.errors).toEqual([]);
    expect(TARGET_POOL.length).toBeGreaterThanOrEqual(40);
    expect(LADDER_RANKS).toHaveLength(7);

    for (const rank of LADDER_RANKS) {
      if (rank.cosmeticRewardId) {
        expect(COSMETICS_BY_ID[rank.cosmeticRewardId]).toBeDefined();
      }
    }
  });

  it('tawaran target deterministik per seed & menghormati fitur yang terbuka', () => {
    const s = { ...createInitialGameState(4242), day: 2 };
    const a = drawTargetOffers(s, 6);
    const b = drawTargetOffers(s, 6);
    expect(a.map((t) => t.id)).toEqual(b.map((t) => t.id));
    expect(a).toHaveLength(6);
    expect(a.every((t) => !t.requiresFeature || isFeatureUnlocked(t.requiresFeature, s))).toBe(
      true
    );
  });

  it('evaluasi progres target dan kenaikan 7 gelar Tangga Teknisi akurat', () => {
    const base = { ...createInitialGameState(1201), day: 3 };
    const tpl = TARGET_POOL.find((t) => t.id === 'tgt_repair_2')!;
    const active = createActiveTargetItem(tpl, base);
    expect(active.startBaseline).toBe(0);

    const progressedState = {
      ...base,
      stats: { ...base.stats, totalRepairs: 2 },
    };
    const evalRes = evaluateTargetProgress(active, {
      ...progressedState.stats,
      memoriesUnlockedCount: 0,
      challengesCompleted: 0,
      junkDisassembled: 0,
      craftCount: 0,
      craftSoldOrGifted: 0,
      commissionsCompleted: 0,
      tapesCreated: 0,
      lettersOpened: 0,
      heirloomStagesDone: 0,
      gangInteractionsTotal: 0,
      interviewsStarted: 0,
      bargainsWon: 0,
      mysteryBoxesOpened: 0,
      decorOwnedCount: 0,
      audioModulesPlayed: 0,
      perfectFlawlessModules: 0,
      scenarioWins: 0,
      nightEventsResolved: 0,
      flowStreak3Plus: 0,
    });
    expect(evalRes.completed).toBe(true);
    expect(evalRes.current).toBe(2);

    expect(getCurrentLadderRank(0).current.id).toBe('MAGANG_SOLDER');
    expect(getCurrentLadderRank(160).current.id).toBe('TEKNISI_MALAM');
    expect(getLadderBonusTechniqueSlots(1000)).toBe(3);
    expect(getUnlockedLadderCosmetics(1000).length).toBe(6);

    const rec = generateNeutralRecommendation(base);
    expect(typeof rec).toBe('string');
    expect(rec.length).toBeGreaterThan(10);
  });
});
