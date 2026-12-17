import { describe, expect, it } from 'vitest';
import { validateSpriteDefinition } from '../src/art/SpriteFactory';
import {
  getJarotCharacterSprite,
  getJarotPortraitSprite,
  JAROT_CHARACTER_SPRITES,
  JAROT_PORTRAIT_SPRITES,
} from '../src/art/sprites/jarotSprites';
import { RIVAL_BALANCE } from '../src/data/balance';
import { getCustomerProfile, JAROT_CUSTOMER_PROFILE } from '../src/data/customers';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import { JAROT_LETTERS } from '../src/data/letters/jarotLetters';
import { LETTERS_BY_ID } from '../src/data/letters';
import { MEMORIES_BY_ID } from '../src/data/memories';
import { STORY_FLAGS, isRegisteredStoryFlag } from '../src/data/storyFlags';
import { FLEA_VENDORS_BY_ID, validateVendorsRegistry } from '../src/data/vendors';
import { composeOneSeasonLaterEpilogue } from '../src/engine/EndingEngine';
import { evaluateEnding } from '../src/engine/StoryEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import {
  buildRivalGhostForRound,
  composeJarotAtmosphereReaction,
  computeAdaptiveJarotTarget,
  computeRivalRoundScore,
  computeRivalSpeedScore,
  evaluateRivalMatchOutcome,
  generateRivalMatchRounds,
  generateSyntheticRivalGhost,
  isRivalMatchAvailableToday,
  JAROT_TRIAL_TECHNIQUE_ID,
  pickNextJarotArcNode,
  pickRivalStyleForDay,
  resolveSeasonTitleFromWins,
  scoreAndCompareRivalRound,
  simulateRivalMatchSeries,
} from '../src/engine/RivalEngine';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';
import { RivalRoundComparison } from '../src/types/game';

describe('RivalEngine (Bang Jarot & Lomba Servis)', () => {
  it('generates deterministic styles, 3 distinct rounds, and synthetic ghost cursors per seed', () => {
    const s1 = pickRivalStyleForDay(12345, 7, 0);
    const s2 = pickRivalStyleForDay(12345, 7, 0);
    expect(s1).toBe(s2);

    const r1 = generateRivalMatchRounds(12345, 7, 0, 4);
    const r2 = generateRivalMatchRounds(12345, 7, 0, 4);
    expect(r1).toEqual(r2);
    expect(r1).toHaveLength(RIVAL_BALANCE.roundsPerMatch);
    expect(new Set(r1.map((r) => r.moduleType)).size).toBe(3);

    const built = buildRivalGhostForRound({
      roundSpec: r1[0],
      recentPlayerQ: [75, 80, 78],
      style: s1,
      recordedAtDay: 7,
    });
    expect(built.target.appliedSkillScale).toBeGreaterThanOrEqual(
      RIVAL_BALANCE.rubberBandMin
    );
    expect(built.target.appliedSkillScale).toBeLessThanOrEqual(
      RIVAL_BALANCE.rubberBandMax
    );
    expect(built.ghost.samples.length).toBeGreaterThanOrEqual(12);
    expect(built.ghost.moduleType).toBe(r1[0].moduleType);

    const gRepeat = generateSyntheticRivalGhost({
      seed: r1[0].seed,
      moduleType: r1[0].moduleType,
      variant: r1[0].variant,
      rivalQ: built.target.rivalQ,
      rivalDurationSec: built.target.rivalDurationSec,
      recordedAtDay: 7,
    });
    expect(gRepeat).toEqual(built.ghost);
  });

  it('keeps transparent round scoring bounded 0..100 and clamps rubber-banding inside 85..105%', () => {
    const speedFast = computeRivalSpeedScore(10, 1);
    const speedSlow = computeRivalSpeedScore(45, 1);
    expect(speedFast).toBe(100);
    expect(speedSlow).toBeLessThan(speedFast);

    const score = computeRivalRoundScore({
      q: 88,
      durationSec: 20,
      cleanliness: 92,
      difficulty: 2,
    });
    expect(score).toBeGreaterThan(75);
    expect(score).toBeLessThanOrEqual(100);

    const lowAvg = computeAdaptiveJarotTarget({
      recentPlayerQ: [20, 25, 30],
      style: 'BALANCED',
      difficulty: 2,
      seed: 99,
      roundIndex: 0,
    });
    expect(lowAvg.appliedSkillScale).toBeGreaterThanOrEqual(RIVAL_BALANCE.rubberBandMin);
    expect(lowAvg.appliedSkillScale).toBeLessThanOrEqual(RIVAL_BALANCE.rubberBandMax);

    const highAvg = computeAdaptiveJarotTarget({
      recentPlayerQ: [99, 100, 98],
      style: 'PRECISION',
      difficulty: 2,
      seed: 99,
      roundIndex: 0,
    });
    expect(highAvg.appliedSkillScale).toBeGreaterThanOrEqual(RIVAL_BALANCE.rubberBandMin);
    expect(highAvg.appliedSkillScale).toBeLessThanOrEqual(RIVAL_BALANCE.rubberBandMax);
  });

  it('respects story schedule (Hari 7 Malam Minggu, skip Hari 14 ending) and endless anytime rules', () => {
    expect(
      isRivalMatchAvailableToday({
        day: 5,
        endlessMode: false,
        hasActiveSeason: false,
        lastMatchDay: 0,
      }).available
    ).toBe(false);

    expect(
      isRivalMatchAvailableToday({
        day: 7,
        endlessMode: false,
        hasActiveSeason: false,
        lastMatchDay: 0,
      }).available
    ).toBe(true);

    // Hari 14 penutup cerita utama tidak ditimpa lomba
    expect(
      isRivalMatchAvailableToday({
        day: 14,
        endlessMode: false,
        hasActiveSeason: false,
        lastMatchDay: 7,
      }).available
    ).toBe(false);

    // Endless / Mode Santai selalu bisa setiap hari baru
    expect(
      isRivalMatchAvailableToday({
        day: 16,
        endlessMode: true,
        hasActiveSeason: false,
        lastMatchDay: 15,
      }).available
    ).toBe(true);

    // Maks 1 kali per malam yang sama
    expect(
      isRivalMatchAvailableToday({
        day: 16,
        endlessMode: true,
        hasActiveSeason: false,
        lastMatchDay: 16,
      }).available
    ).toBe(false);
  });

  it('satisfies 1.000-match adaptive simulation fairness (pemula 25-45%, biasa 40-60%, ahli 55-75%, no extreme streaks)', () => {
    const pemula = simulateRivalMatchSeries('pemula', 1000, 7711);
    const biasa = simulateRivalMatchSeries('biasa', 1000, 7711);
    const ahli = simulateRivalMatchSeries('ahli', 1000, 7711);

    expect(pemula.winRate).toBeGreaterThanOrEqual(
      RIVAL_BALANCE.simulationTargetMinRate.pemula
    );
    expect(pemula.winRate).toBeLessThanOrEqual(
      RIVAL_BALANCE.simulationTargetMaxRate.pemula
    );

    expect(biasa.winRate).toBeGreaterThanOrEqual(
      RIVAL_BALANCE.simulationTargetMinRate.biasa
    );
    expect(biasa.winRate).toBeLessThanOrEqual(
      RIVAL_BALANCE.simulationTargetMaxRate.biasa
    );

    expect(ahli.winRate).toBeGreaterThanOrEqual(
      RIVAL_BALANCE.simulationTargetMinRate.ahli
    );
    expect(ahli.winRate).toBeLessThanOrEqual(
      RIVAL_BALANCE.simulationTargetMaxRate.ahli
    );

    expect(ahli.winRate).toBeGreaterThan(biasa.winRate);
    expect(biasa.winRate).toBeGreaterThan(pemula.winRate);
    expect(pemula.maxConsecutiveLosses).toBeLessThanOrEqual(16);
    expect(ahli.maxConsecutiveWins).toBeLessThanOrEqual(16);
  });

  it('grants win trophies, soft-fail 1-day trial technique on loss, and season titles without side effects', () => {
    const baseState = createInitialGameState(888);
    const rounds = generateRivalMatchRounds(888, 15, 0, 5);

    const loseRounds: RivalRoundComparison[] = rounds.map((rs, idx) => ({
      roundIndex: idx,
      moduleType: rs.moduleType,
      playerQ: 50,
      playerDurationSec: 38,
      playerCleanliness: 70,
      playerScore: 52,
      rivalQ: 86,
      rivalDurationSec: 21,
      rivalCleanliness: 90,
      rivalScore: 84,
      winner: 'RIVAL',
    }));

    const lossRes = evaluateRivalMatchOutcome({
      stateBefore: { ...baseState.rivalState, seasonActive: true },
      rounds: loseRounds,
      style: 'PRECISION',
      day: 15,
      seed: 888,
      isSeasonMatch: true,
    });
    expect(lossRes.record.overallWinner).toBe('RIVAL');
    expect(lossRes.trialTechniqueGranted).toBe(true);
    expect(lossRes.nextRivalState.trialTechniqueId).toBe(JAROT_TRIAL_TECHNIQUE_ID);
    expect(lossRes.nextRivalState.trialTechniqueExpiresDay).toBe(16);
    expect(lossRes.xpGain).toBe(RIVAL_BALANCE.loseXpBonus);

    // Pastikan efek Saran dari Jarot aktif melalui getEffectiveStats tanpa merusak stats dasar
    const statsNoTip = getEffectiveStats([], 0, { jarotTrialTipActive: false });
    const statsWithTip = getEffectiveStats([], 0, { jarotTrialTipActive: true });
    expect(statsWithTip.solderGoldZoneMultiplier).toBeGreaterThan(
      statsNoTip.solderGoldZoneMultiplier
    );
    expect(statsWithTip.oscToleranceMultiplier).toBeGreaterThan(
      statsNoTip.oscToleranceMultiplier
    );

    const winRounds: RivalRoundComparison[] = rounds.map((rs) =>
      scoreAndCompareRivalRound({
        roundSpec: rs,
        playerQ: 98,
        playerDurationSec: 12,
        playerCleanliness: 99,
        recentPlayerQ: [80],
        style: 'BALANCED',
        recordedAtDay: 16,
      }).comparison
    );

    const winRes = evaluateRivalMatchOutcome({
      stateBefore: {
        ...lossRes.nextRivalState,
        seasonActive: true,
        seasonMatchesPlayed: 4,
        seasonWins: 4,
      },
      rounds: winRounds,
      style: 'BALANCED',
      day: 16,
      seed: 888,
      isSeasonMatch: true,
    });
    expect(winRes.record.overallWinner).toBe('PLAYER');
    expect(winRes.trophyGranted).toBe('piala_gang_jarot_1');
    expect(winRes.stickerUnlockedId).toBe('acc_lencana_jarot');
    expect(winRes.finishedSeasonTitle).toBe('TAK_TERTANDINGI');
    expect(winRes.nextRivalState.seasonTitle).toBe('TAK_TERTANDINGI');
    expect(resolveSeasonTitleFromWins(3)).toBe('PENANTANG');
    expect(resolveSeasonTitleFromWins(4)).toBe('SETARA');
    expect(resolveSeasonTitleFromWins(5)).toBe('TAK_TERTANDINGI');
  });

  it('validates Bang Jarot sprites, 3-expression portraits, 3-act StoryEngine arc, letters, memories, vendor, and intact main endings', () => {
    expect(JAROT_CHARACTER_SPRITES).toHaveLength(3);
    expect(JAROT_PORTRAIT_SPRITES).toHaveLength(3);
    for (const expr of ['neutral', 'happy', 'anxious'] as const) {
      const spr = getJarotCharacterSprite(expr);
      const por = getJarotPortraitSprite(expr);
      expect(spr.width).toBe(48);
      expect(spr.height).toBe(64);
      expect(por.width).toBe(64);
      expect(por.height).toBe(64);
      expect(validateSpriteDefinition(spr)).toEqual([]);
      expect(validateSpriteDefinition(por)).toEqual([]);
    }

    expect(getCustomerProfile('char_jarot').name).toBe(JAROT_CUSTOMER_PROFILE.name);
    expect(FLEA_VENDORS_BY_ID.vendor_bang_jarot).toBeDefined();
    expect(validateVendorsRegistry().valid).toBe(true);

    // Mini-arc 3 babak memakai StoryEngine & flag terdaftar tanpa memengaruhi Ending utama
    for (const nodeId of ['jarot_arc_1', 'jarot_arc_2', 'jarot_arc_3'] as const) {
      const node = STORY_DIALOGUES[nodeId];
      expect(node).toBeDefined();
      expect(node.lines.length).toBeLessThanOrEqual(3);
      for (const eff of node.effects ?? []) {
        if (eff.type === 'setFlag') expect(isRegisteredStoryFlag(eff.flag)).toBe(true);
      }
      for (const ch of node.choices ?? []) {
        for (const eff of ch.effects) {
          if (eff.type === 'setFlag') expect(isRegisteredStoryFlag(eff.flag)).toBe(true);
        }
      }
    }

    expect(pickNextJarotArcNode({
      matchesPlayed: 1,
      matchesWon: 0,
      seasonCompletedCount: 0,
      storyFlags: {},
    })).toBe('jarot_arc_1');

    // Surat & Kenangan Bang Jarot terhubung penuh
    for (const ltr of JAROT_LETTERS) {
      expect(LETTERS_BY_ID[ltr.id]).toBeDefined();
      expect(ltr.isMainCast).toBe(false);
    }
    expect(MEMORIES_BY_ID.mem_jarot_lomba_perdana).toBeDefined();
    expect(MEMORIES_BY_ID.mem_jarot_tanding_ulang).toBeDefined();
    expect(MEMORIES_BY_ID.mem_jarot_tips_kalah).toBeDefined();

    // Ending utama A/B/C tidak terpengaruh & epilog merefleksikan Bengkel Jarot
    const state = createInitialGameState(404);
    state.debt = 50_000; // belum lunas -> Ending C tetap berlaku walau Jarot max
    state.rivalState.matchesPlayed = 5;
    state.rivalState.matchesWon = 4;
    state.neighborhoodWarmth.bengkel_jarot = 5;
    state.storyFlags[STORY_FLAGS.JAROT_RIVAL_RESPECT] = true;
    expect(evaluateEnding(state)).toBe('C_MOVE_ALLEY');

    const epilogue = composeOneSeasonLaterEpilogue(state);
    const gangCard = epilogue.cards.find((c) => c.characterId === 'gang_toko');
    expect(gangCard).toBeDefined();
    expect(gangCard?.text).toContain('Bang Jarot');

    expect(composeJarotAtmosphereReaction({
      ambienceScore: 85,
      gangWarmth: 20,
      etalaseCount: 2,
    })).toContain('Pusaka');
  });
});
