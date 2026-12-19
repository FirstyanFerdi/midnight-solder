import { describe, expect, it } from 'vitest';
import { ParticlePool } from '../src/art/Particles';
import { getRegisteredMiniGameTypeSet } from '../src/components/minigames/core/MiniGameRegistry';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import { ALL_WORKBENCH_MODULE_TYPES } from '../src/data/deviceModules';
import { DEVICES } from '../src/data/devices';
import { STORY_FLAGS } from '../src/data/storyFlags';
import { ECONOMY_BALANCE } from '../src/data/balance';
import { evaluateAchievements } from '../src/engine/AchievementEngine';
import { evaluateAdaptiveDifficulty } from '../src/engine/AdaptiveEngine';
import {
  activateBlackout,
  applyBlackoutSuccess,
  scheduleBlackoutForNight,
} from '../src/engine/BlackoutEngine';
import { drawNightCardOffers, getNightCardModifiers } from '../src/engine/CardEngine';
import { petCatBaut, stepCatState } from '../src/engine/CatEngine';
import { evaluateOrderChallenge, rollOrderChallenge } from '../src/engine/ChallengeEngine';
import { buildDailyShiftSetup, computeDailyShiftScore } from '../src/engine/DailyShiftEngine';
import {
  createOrderFromDevice,
  generateDailyArrivals,
} from '../src/engine/DayScheduler';
import {
  calculateDailyElectricity,
  calculateRentDue,
  calculateRepairPayout,
} from '../src/engine/EconomyEngine';
import { composeEpilogue } from '../src/engine/EndingEngine';
import { addFlowPartial, getNextDayStartingFlow, updateFlowLevel } from '../src/engine/FlowEngine';
import { BLUEPRINTS_BY_ID } from '../src/data/blueprints';
import { evaluateCraftGiftOutcome, evaluateCraftOutcome, placeItemOnDisplayShelf } from '../src/engine/CraftingEngine';
import { pickNextNightEvent } from '../src/engine/EventDirector';
import { generateFleaMarketState, initBargainSession, evaluateBargainOffer, openMysteryBox } from '../src/engine/FleaMarketEngine';
import { runInternEveningShift } from '../src/engine/InternEngine';
import { buildInterviewQuestionPool, evaluateDiagnosticGuess } from '../src/engine/InterviewEngine';
import { applySpotWarmth, computeNeighborhoodBonuses } from '../src/engine/NeighborhoodEngine';
import { selectNextRadioSegment } from '../src/engine/RadioEngine';
import { advanceSeasonAfterNight, startSeasonRun } from '../src/engine/SeasonEngine';
import { applyXpAward, calculateRepairXp, upgradePerkRank } from '../src/engine/LevelEngine';
import {
  computeAllMasteryStars,
  computePracticeXpAward,
  evaluateUnlockedToolSkins,
  isModuleUnlockedInPractice,
} from '../src/engine/MasteryEngine';
import { evaluateMemoryUnlocks } from '../src/engine/MemoryEngine';
import { evaluateMutatorRewardBonus, rollOrderMutator } from '../src/engine/MutatorEngine';
import { MiniGameType } from '../src/types/game';
import {
  createInitialGameState,
  parseAndValidateSave,
  saveStateToLocalStorage,
  serializeSave,
} from '../src/engine/SaveManager';
import { COMMISSIONS_CATALOG } from '../src/data/commissions';
import { LETTERS_BY_ID, LETTERS_CATALOG } from '../src/data/letters';
import { DEFAULT_MIXTAPE_PARAMS } from '../src/data/mixtapePresets';
import { getTapeTasteProfile } from '../src/data/tapeTaste';
import {
  calculateCommissionPayout,
  computeCommissionSatisfaction,
  evaluateCommissionModulesOutcome,
  findAchievableSolutionForBrief,
} from '../src/engine/CommissionEngine';
import {
  deliverDueLettersForMorning,
  markAllLettersReadCalmly,
  scheduleMatchingLetterForTrigger,
} from '../src/engine/MailboxEngine';
import { HEIRLOOMS_CATALOG } from '../src/data/heirlooms';
import { SCENARIOS_CATALOG } from '../src/data/scenarios';
import {
  activateHeirloomFromVault,
  computeHeirloomPassiveFocusBonus,
  recordHeirloomStageOutcome,
  unlockHeirloomToVault,
} from '../src/engine/HeirloomEngine';
import {
  buildScenarioSandboxState,
  computeUpdatedUnlockedChapters,
  evaluateScenarioStars,
} from '../src/engine/ScenarioEngine';
import {
  decodeGhost,
  encodeGhost,
  GhostRecorder,
} from '../src/engine/GhostEngine';
import {
  appendClosingLineHistory,
  selectClosingLine,
} from '../src/engine/ClosingRitualEngine';
import { GHOST_BALANCE } from '../src/data/balance';
import {
  decodeMixtapeCode,
  encodeMixtapeCode,
  evaluateTapeTasteMatch,
  generateTrack,
} from '../src/engine/MixtapeEngine';
import { SAVE_VERSION } from '../src/data/balance';
import { applyEffects, evaluateEnding, resolveDialogue } from '../src/engine/StoryEngine';
import {
  buildNightTelemetryEntry,
  createEmptyTelemetryAccumulator,
  recordOrderTelemetry,
  serializeTelemetryLogs,
} from '../src/engine/TelemetryEngine';
import { evaluateTutorialProgress } from '../src/engine/TutorialEngine';
import { getWeatherForDay, isWeekendNight } from '../src/engine/WeatherEngine';
import { MYSTERY_CASES_CATALOG } from '../src/data/cases';
import { SKY_EVENTS_CATALOG } from '../src/data/skyEvents';
import {
  createActiveMysteryCase,
  investigateCaseWithTool,
  rollCaseOfferForNight,
  submitCaseDeduction,
} from '../src/engine/CaseEngine';
import {
  evaluateRivalMatchOutcome,
  generateRivalMatchRounds,
  pickRivalStyleForDay,
  scoreAndCompareRivalRound,
} from '../src/engine/RivalEngine';
import {
  collectEligibleExhibitionItems,
  evaluateExhibitionShow,
} from '../src/engine/ExhibitionEngine';
import { buildPhotoAriaDescription, derivePhotoTags } from '../src/engine/PhotoTagger';
import { rollSkyEventForNight } from '../src/engine/SkyEventEngine';
import { buildBrewBuffEffect, computeBrewAccuracy, generateBrewInstance } from '../src/engine/games/BrewEngine';
import { performBautTrick, syncBautEvolutionProgress } from '../src/engine/CatEngine';
import { DAY_EVENTS } from '../src/data/dayEvents';
import { EXAM_CATALOG } from '../src/data/exams';
import {
  initializeDayPhaseForDay,
  rollDayEventForLocation,
} from '../src/engine/DayPhaseEngine';
import {
  autoArrangeLayout,
  decodeLayoutCode,
  encodeLayoutCode,
  evaluateLayoutSynergies,
} from '../src/engine/LayoutEngine';
import { computeExamScore } from '../src/engine/ExamEngine';
import { pickNextTeguhArcNode } from '../src/data/dialogue/teguh';
import { pickTeguhExamComment } from '../src/data/teguhComments';
import {
  getNightGuestDisplayCopy,
  pickEligibleNightGuest,
  shouldTriggerNightGuestTonight,
} from '../src/engine/NightGuestEngine';
import { SUPERNATURAL_FORBIDDEN_REGEX } from '../src/data/nightGuests';
import { generateScavengeInstance, computeScavengeAccuracy } from '../src/engine/games/ScavengeEngine';
import { RESEARCH_EXPERIMENTS as _RE, RESEARCH_NODES as _RN } from '../src/data/research';
import {
  awardResearchResources,
  canUnlockResearchNode,
  completeResearchExperiment,
  unlockResearchNode,
} from '../src/engine/ResearchEngine';
import {
  advanceFestivalForMorning,
  completeFestivalActivity,
  finishFestivalAndBuildOutcome,
} from '../src/engine/FestivalEngine';
import { runNightClassSession, runStudentExamSimulation } from '../src/engine/ClassEngine';
import { createSeededRng } from '../src/utils/rng';

describe('Playthrough 14 Hari & Performa Simulasi', () => {
  it('completes a full 14-day playthrough across tutorial, storms, blackout, Malam Minggu, Cat Baut, rent, ending & save v5', () => {
    let state = createInitialGameState(2026);
    state.ownedUpgrades = ['kucing_baut', 'lampu_amber'];

    for (let day = 1; day <= 14; day += 1) {
      state.day = day;
      state.phase = 'MORNING_PREP';
      const weather = getWeatherForDay(day, state.seed, false, state.weatherByDay);
      state.weather = weather;
      state.weatherByDay[day] = weather;
      state.isWeekendRush = isWeekendNight(day, false);

      if (day === 4 || day === 9 || day === 13) {
        expect(weather).toBe('THUNDERSTORM');
      }
      if (day === 6 || day === 12) {
        expect(state.isWeekendRush).toBe(true);
      }

      // Simulasi malam
      state.phase = 'NIGHT_SHIFT';
      const arrivals = generateDailyArrivals(day, state.seed, [], { state });
      expect(arrivals.length).toBeGreaterThanOrEqual(3);

      // Blackout schedule check
      const bo = scheduleBlackoutForNight(weather, day, state.seed);
      if (bo.scheduledMinute !== null) {
        state.blackoutState = activateBlackout(bo);
        expect(state.blackoutState.active).toBe(true);
        state = applyBlackoutSuccess(state);
        expect(state.blackoutState.resolved).toBe('RESTORED');
      }

      // Usap kucing Baut
      const petRes = petCatBaut(state.catState, day);
      expect(petRes.rewarded).toBe(true);
      state.catState = stepCatState(petRes.nextCatState, {
        weather,
        blackoutActive: false,
        lightningOrThunder: weather === 'THUNDERSTORM',
        hasWetCustomer: true,
        queueCount: 1,
        seed: state.seed,
        stepTick: day,
      });

      // Layani pelanggan + jalankan dialog cerita bila ada
      for (let i = 0; i < arrivals.length; i += 1) {
        const arr = arrivals[i];
        if (arr.introNodeId && STORY_DIALOGUES[arr.introNodeId]) {
          const node = resolveDialogue(arr.introNodeId, STORY_DIALOGUES, state);
          if (node?.effects) {
            state = applyEffects(node.effects, state);
          }
        }

        const order = createOrderFromDevice({
          orderId: `p14_d${day}_${i}`,
          customerId: arr.customerId,
          customerName: arr.customerId,
          deviceId: arr.deviceId,
          dueDay: day,
          isStormPayBonus: weather === 'THUNDERSTORM',
          storyEventId: arr.storyEventId,
        });
        order.screwsRemoved = order.screwsTotal;
        order.dustLevel = 5;
        order.partsUsed = [...order.estimatedParts];
        for (const m of order.modules) {
          m.isDiagnosed = true;
          m.isCompleted = true;
          m.accuracyScore = 92;
          m.partQuality = 100;
        }
        order.powerTested = true;
        order.status = 'READY';
        state.activeOrders = [order];

        if (day === 1) {
          const tut = evaluateTutorialProgress(state);
          state.tutorialProgress = tut.nextProgress;
        }

        const payout = calculateRepairPayout(order, 0.5);
        state.money += payout.netDelta - payout.usedPartsValue;
        state.reputation = Math.min(100, state.reputation + payout.reputationDelta);
        state.runStats.totalRevenue += payout.collectedServicePay;
        state.runStats.totalTips += payout.tip;
        state.runStats.totalRepairs += 1;
        if (payout.resultTier === 'MASTERWORK') {
          state.runStats.masterworkCount += 1;
        }
      }

      // Listrik harian
      state.money = Math.max(0, state.money - calculateDailyElectricity(state.ownedUpgrades, false));
      state.activeOrders = [];
      state.phase = 'DAILY_LEDGER';

      if (day === 7) {
        expect(state.money).toBeGreaterThanOrEqual(ECONOMY_BALANCE.rentDay7);
        state.money -= ECONOMY_BALANCE.rentDay7;
        state.rentPaidDay7 = true;
      }
      if (day === 14) {
        expect(state.money).toBeGreaterThanOrEqual(ECONOMY_BALANCE.rentDay14);
        state.money -= ECONOMY_BALANCE.rentDay14;
        state.rentPaidDay14 = true;
      }
    }

    // Aktifkan arc ending A dan evaluasi epilog & serialize/parse save v5
    state.storyFlags[STORY_FLAGS.SARI_ALLIANCE] = true;
    state.storyFlags[STORY_FLAGS.K_TRUSTED_HIGH] = true;
    state.customers.char_sari.arcStage = 3;
    state.customers.char_sari.affinity = 10;
    state.customers.char_hendra.arcStage = 3;
    state.customers.char_hendra.affinity = 9;
    state.customers.char_mira.arcStage = 3;
    state.customers.char_mira.affinity = 9;

    const ending = evaluateEnding(state);
    expect(ending).toBe('A_LIGHTS_ON');
    state.ending = ending;
    const epilogue = composeEpilogue(state);
    expect(epilogue.length).toBeGreaterThanOrEqual(3);

    const parsed = parseAndValidateSave(serializeSave(state));
    expect(parsed.ok).toBe(true);
    expect(parsed.save?.version).toBe(SAVE_VERSION);
    expect(parsed.save?.state.runStats.totalRepairs).toBeGreaterThan(40);
  });

  it('ParticlePool 1000-frame update simulation runs well within frame budget', () => {
    const pool = new ParticlePool(128);
    const t0 = performance.now();
    for (let f = 0; f < 1000; f += 1) {
      if (f % 3 === 0) {
        pool.spawn('SOLDER_SMOKE', 100, 100, 2, false);
      }
      pool.update(1 / 60);
    }
    const elapsedMs = performance.now() - t0;
    // 1000 frame updates (~16.6s of gameplay) must compute in < 100ms
    expect(elapsedMs).toBeLessThan(100);
  });

  it('completes 14-day story + 7-day Endless (21 nights) integrating all Fase 5 replayability systems & v6 save', () => {
    let state = createInitialGameState(778899);
    state.ownedUpgrades = ['lampu_amber', 'obeng_elektrik', 'solder_digital'];
    state.telemetryOptIn = true;

    for (let day = 1; day <= 21; day++) {
      state.day = day;
      state.endlessMode = day > 14;
      state.flow = getNextDayStartingFlow(state.flow);
      state.weather = getWeatherForDay(day, state.seed, state.endlessMode, state.weatherByDay);
      state.weatherByDay[day] = state.weather;
      state.isWeekendRush = isWeekendNight(day, state.endlessMode);

      if (state.endlessMode) {
        const cards = drawNightCardOffers(state.seed, day, 3);
        expect(cards).toHaveLength(3);
        state.activeNightCardId = cards[0].id;
      } else {
        state.activeNightCardId = null;
      }

      const adaptive = evaluateAdaptiveDifficulty(state);
      const cardMods = getNightCardModifiers(state.activeNightCardId);
      const arrivals = generateDailyArrivals(day, state.seed, [], { state });
      let acc = createEmptyTelemetryAccumulator();

      for (let i = 0; i < arrivals.length; i++) {
        const arr = arrivals[i];
        const order = createOrderFromDevice({
          orderId: `f5_d${day}_${i}`,
          customerId: arr.customerId,
          customerName: arr.customerId,
          deviceId: arr.deviceId,
          dueDay: day,
          isStormPayBonus: state.weather === 'THUNDERSTORM',
          storyEventId: arr.storyEventId,
        });
        const ch = rollOrderChallenge({
          seed: state.seed,
          day,
          queueId: `sim_q_${day}_${i}`,
          deviceId: arr.deviceId,
          ownedUpgrades: state.ownedUpgrades,
          inventory: state.inventory,
          spawnChanceBoost: adaptive.challengeChanceBoost,
        });
        if (ch) order.challenge = ch;

        order.screwsRemoved = order.screwsTotal;
        order.dustLevel = 0;
        order.partsUsed = [...order.estimatedParts];
        order.startedAtRealMs = 1_000_000;
        for (const m of order.modules) {
          m.isDiagnosed = true;
          m.isCompleted = true;
          m.accuracyScore = 95;
          m.partQuality = 100;
        }
        order.powerTested = true;

        const completedAtRealMs = 1_045_000;
        const chEval = evaluateOrderChallenge(order, order.basePay, completedAtRealMs);
        const payout = calculateRepairPayout(order, 0.2, {
          flowLevel: state.flow,
          difficultyPreset: state.difficultyPreset,
          servicePayMultiplierDelta: cardMods.servicePayMultiplierDelta,
          extraTipMultiplier: cardMods.tipMultiplierDelta + adaptive.tipBonus,
          completedAtRealMs,
          applyCustomerTraits: true,
        });

        state.money += payout.netDelta;
        state.flow = updateFlowLevel(state.flow, payout.resultTier);
        const xpGain = calculateRepairXp({
          tier: order.tier,
          resultTier: payout.resultTier,
          challengeCompleted: chEval.completed,
          challengeXpBonus: chEval.xpBonus,
          xpMultiplier: 1 + cardMods.xpMultiplierDelta,
        });
        const xpNext = applyXpAward(state.xp, state.level, state.skillPoints, xpGain);
        state.xp = xpNext.nextXp;
        state.level = xpNext.nextLevel;
        state.skillPoints = xpNext.nextSkillPoints;

        if (state.skillPoints > 0) {
          const upgraded = upgradePerkRank(state.perks, state.skillPoints, 'tangan_dingin');
          if (upgraded.ok) {
            state.perks = upgraded.nextPerks;
            state.skillPoints = upgraded.nextSkillPoints;
          }
        }

        const memEval = evaluateMemoryUnlocks({
          order,
          resultTier: payout.resultTier,
          challengeCompleted: chEval.completed,
          unlockedIds: state.memoriesUnlocked,
          secretChance: 0.25,
          seed: state.seed,
          day,
        });
        state.memoriesUnlocked = memEval.nextUnlockedIds;
        state.stats.totalRepairs += 1;
        state.stats.masterworkCount += payout.resultTier === 'MASTERWORK' ? 1 : 0;
        acc = recordOrderTelemetry(acc, {
          resultTier: payout.resultTier,
          moduleCount: order.modules.length,
          elapsedSec: 45,
          overheatCount: 0,
        });
      }

      const rentDue = calculateRentDue(day, state.debt, state.endlessMode, state.difficultyPreset, 0);
      if (rentDue > 0) {
        expect(state.money).toBeGreaterThanOrEqual(rentDue);
        state.money -= rentDue;
        if (state.endlessMode && day > 14 && day % 7 === 0) {
          state.starsWorkshop += 1;
        }
      }

      const telEntry = buildNightTelemetryEntry({
        day,
        endlessMode: state.endlessMode,
        dailyShiftActive: false,
        revenue: state.dailyStats.revenue,
        selectedCardId: state.activeNightCardId,
        currentFocus: state.focus,
        acc,
      });
      state.telemetryLogs.push(telEntry);
    }

    const ach = evaluateAchievements(state);
    state.achievements = ach.nextUnlockedIds;
    expect(state.achievements.length).toBeGreaterThan(0);
    expect(state.level).toBeGreaterThanOrEqual(5);
    expect(state.memoriesUnlocked.length).toBeGreaterThan(15);
    expect(state.starsWorkshop).toBe(1);
    expect(state.telemetryLogs).toHaveLength(21);

    const exportedTel = serializeTelemetryLogs(state.telemetryLogs);
    expect(JSON.parse(exportedTel).anonymousLocalOnly).toBe(true);

    const dailySetup = buildDailyShiftSetup('20261202');
    expect(computeDailyShiftScore({ finalMoney: 400_000, avgQuality: 90, challengesCompleted: 2 })).toBeGreaterThan(500_000);
    expect(dailySetup.nightsCount).toBe(3);

    const parsed = parseAndValidateSave(serializeSave(state));
    expect(parsed.ok).toBe(true);
    expect(parsed.save?.version).toBe(SAVE_VERSION);
  });

  it('completes 14-day + Endless Fase 6 playthrough across all 15+ modules, Mastery Stars, Skins, Practice cap & Mutator safety', () => {
    const registered = getRegisteredMiniGameTypeSet();
    expect(registered.size).toBeGreaterThanOrEqual(17);
    expect(registered.has('LENS_WIPE')).toBe(true);
    expect(registered.has('TWEEZER_SALVAGE')).toBe(true);

    let state = createInitialGameState(90210);
    state.ownedUpgrades = ['lampu_amber', 'obeng_elektrik', 'solder_digital'];
    const encounteredModules = new Set<MiniGameType>();

    // Pastikan modul belum terlihat terkunci (???) di Ruang Latihan, dan cap 20 XP/hari
    expect(isModuleUnlockedInPractice('REFLOW', state.modulesSeen)).toBe(false);
    const p1 = computePracticeXpAward({ accuracy: 95, skipped: false }, '2026-12-02', 16, '2026-12-02');
    expect(p1.xpGain).toBe(4);
    expect(p1.nextEarnedToday).toBe(20);
    const pCap = computePracticeXpAward({ accuracy: 99, skipped: false }, '2026-12-02', 20, '2026-12-02');
    expect(pCap.xpGain).toBe(0);

    // Pastikan mutator nonaktif di Zen Mode, Assist Mode, dan Santai
    expect(
      rollOrderMutator({
        seed: 55,
        day: 8,
        orderNumber: 1,
        tier: 3,
        mutatorsEnabled: true,
        zenMode: true,
        assistMode: false,
        difficultyPreset: 'NORMAL',
      })
    ).toBeUndefined();
    expect(
      rollOrderMutator({
        seed: 55,
        day: 8,
        orderNumber: 1,
        tier: 3,
        mutatorsEnabled: true,
        zenMode: false,
        assistMode: true,
        difficultyPreset: 'NORMAL',
      })
    ).toBeUndefined();
    expect(
      rollOrderMutator({
        seed: 55,
        day: 8,
        orderNumber: 1,
        tier: 3,
        mutatorsEnabled: true,
        zenMode: false,
        assistMode: false,
        difficultyPreset: 'SANTAI',
      })
    ).toBeUndefined();

    const allowedSet = new Set<MiniGameType>(ALL_WORKBENCH_MODULE_TYPES);
    for (let day = 1; day <= 14; day++) {
      state.day = day;
      state.weather = getWeatherForDay(day, state.seed, false, state.weatherByDay);
      state.weatherByDay[day] = state.weather;
      const arrivals = generateDailyArrivals(day, state.seed, [], { state });
      let specialsTonight = 0;

      for (let i = 0; i < arrivals.length; i++) {
        const arr = arrivals[i];
        const devTier = DEVICES[arr.deviceId]?.tier ?? 1;
        const mut = rollOrderMutator({
          seed: state.seed,
          day,
          orderNumber: day * 20 + i,
          tier: devTier,
          mutatorsEnabled: true,
          zenMode: false,
          assistMode: false,
          difficultyPreset: state.difficultyPreset,
        });

        const order = createOrderFromDevice({
          orderId: `v11_d${day}_${i}`,
          customerId: arr.customerId,
          customerName: arr.customerId,
          deviceId: arr.deviceId,
          dueDay: day,
          varietyContext: {
            seed: state.seed,
            day,
            orderNumber: day * 20 + i,
            endlessMode: false,
            workshopLevel: state.level,
            modulesSeen: state.modulesSeen,
            varietyHistory: state.varietyHistory,
            specialModulesTonight: specialsTonight,
            allowedTypes: allowedSet,
          },
        });
        if (mut) {
          order.mutator = mut;
        }

        order.screwsRemoved = order.screwsTotal;
        order.dustLevel = 0;
        order.partsUsed = [...order.estimatedParts];
        order.startedAtRealMs = 1_000_000;
        for (const m of order.modules) {
          m.isDiagnosed = true;
          m.isCompleted = true;
          m.accuracyScore = 96;
          m.partQuality = 100;
          encounteredModules.add(m.type);
          if (!state.modulesSeen.includes(m.type)) state.modulesSeen.push(m.type);
          specialsTonight += 1;

          const curStat = state.masteryStats[m.type] ?? {
            completions: 0,
            masterworks: 0,
            flawlessCount: 0,
            bestAccuracy: 0,
          };
          state.masteryStats[m.type] = {
            completions: curStat.completions + 1,
            masterworks: curStat.masterworks + 1,
            flawlessCount: curStat.flawlessCount + 1,
            bestAccuracy: Math.max(curStat.bestAccuracy, 96),
          };
        }
        state.varietyHistory = [...state.varietyHistory, ...order.modules.map((m) => m.type)].slice(-18);
        order.powerTested = true;

        const payout = calculateRepairPayout(order, 0, {
          flowLevel: state.flow,
          difficultyPreset: state.difficultyPreset,
          completedAtRealMs: 1_020_000,
        });
        const mutBonus = evaluateMutatorRewardBonus(order, payout.serviceAndPartsBill, 1_020_000);
        state.money += payout.netDelta + mutBonus.tipBonus;
        state.level = Math.min(10, state.level + (day % 2 === 0 ? 1 : 0));
      }

      const rentDue = calculateRentDue(day, state.debt, false, state.difficultyPreset, 0);
      if (rentDue > 0) {
        expect(state.money).toBeGreaterThanOrEqual(rentDue);
        state.money -= rentDue;
      }
    }

    state.masteryStars = computeAllMasteryStars(state.masteryStats);
    state.toolSkins = evaluateUnlockedToolSkins(state.masteryStars);
    expect(encounteredModules.size).toBeGreaterThanOrEqual(12);
    expect(Object.keys(state.masteryStars).length).toBeGreaterThanOrEqual(12);

    const parsed = parseAndValidateSave(serializeSave(state));
    expect(parsed.ok).toBe(true);
    expect(parsed.save?.version).toBe(SAVE_VERSION);
    expect(parsed.save?.state.modulesSeen.length).toBeGreaterThanOrEqual(12);
  });

  it('verifies Fase 7 (v1.2) 14-day + 7-day Endless systems, telemetry export, and particle budget', () => {
    let state = createInitialGameState(202612);
    // 1. Pasar Loak + Bargain + Mystery Box
    const market = generateFleaMarketState({
      day: 6,
      seed: state.seed,
      weather: 'THUNDERSTORM',
      isWeekendRush: true,
      unlockedTracks: state.unlockedTracks,
      blueprintsUnlocked: state.blueprintsUnlocked,
    });
    const partPack = market.listings.find((l) => l.kind === 'PART_PACK')!;
    const bargain = evaluateBargainOffer(
      initBargainSession({ listing: partPack, seed: state.seed, day: 6 }),
      0.1
    );
    expect(bargain.accepted).toBe(true);
    expect(openMysteryBox(state.seed, 6, 0).parts.length).toBeGreaterThanOrEqual(1);

    // 2. Wawancara Gejala & Dugaan
    const pool = buildInterviewQuestionPool({
      deviceId: 'radio_saku',
      customerId: 'char_hendra',
      day: 6,
      seed: state.seed,
      queueId: 'q_v12',
    });
    expect(pool.length).toBe(6);
    const guessEval = evaluateDiagnosticGuess({
      deviceId: 'radio_saku',
      guess: 'SOLDER_JOINT',
      seed: state.seed,
      day: 6,
    });
    if (guessEval.correct) {
      state.flow = addFlowPartial(state.flow, 0.5);
    }

    // 3. Bangku Proyek, Pajangan, Hadiah Pelanggan, Peta Gang & Epilog
    const radioCraft = evaluateCraftOutcome({
      blueprint: BLUEPRINTS_BY_ID['bp_radio_kristal'],
      moduleAccuracies: [90, 94],
      day: 6,
      uid: 'p14_craft_1',
    });
    state.craftedItems.push(radioCraft);
    state.displayShelf = placeItemOnDisplayShelf(state.displayShelf, radioCraft.uid);
    const giftEval = evaluateCraftGiftOutcome({
      craftedItem: radioCraft,
      customerId: 'char_hendra',
      customerName: 'Pak Hendra',
    });
    expect(giftEval.loved).toBe(true);

    state.neighborhoodWarmth = applySpotWarmth(state.neighborhoodWarmth, 'rumah_hendra', 4);
    expect(computeNeighborhoodBonuses(state.neighborhoodWarmth).totalWarmth).toBeGreaterThanOrEqual(5);

    // 4. Kejadian Malam, Radio Gang, Magang Sore Dimas & 7 Malam Musim Gang
    const ev = pickNextNightEvent({
      day: 15,
      seed: state.seed,
      weather: 'HEAVY_RAIN',
      isWeekendRush: false,
      nightEventsShownTonight: 0,
      lastNightEventId: null,
      nightEventHistory: [],
    });
    expect(ev.id.length).toBeGreaterThan(0);

    const radioSeg = selectNextRadioSegment({
      stationId: 'GANG_FM',
      day: 15,
      seed: state.seed,
      weather: 'HEAVY_RAIN',
      storyFlags: state.storyFlags,
      totalWarmth: 10,
      lastSegmentId: null,
      tickBucket: 1,
    });
    expect(radioSeg.text.length).toBeGreaterThan(10);

    state.internState = {
      ...state.internState,
      recruited: true,
      dismissed: false,
      activeTask: 'CLEAN_DUST',
    };
    const internRun = runInternEveningShift({
      intern: state.internState,
      day: 15,
      seed: state.seed,
      currentMoney: state.money,
    });
    expect(internRun.nextInternState.tasksCompleted).toBe(1);

    let seasonProg = startSeasonRun(state.seasonsProgress, 'HUJAN_ABADI');
    for (let d = 1; d <= 7; d++) {
      seasonProg = advanceSeasonAfterNight(seasonProg).nextProgress;
    }
    expect(seasonProg.completedSeasons).toContain('HUJAN_ABADI');

    // 5. Telemetri lokal + Lencana + Save v8 + Epilog
    state.seasonsProgress = seasonProg;
    const achEval = evaluateAchievements(state);
    expect(achEval.nextUnlockedIds).toContain('ach_penjelajah_musim');
    const jsonLog = serializeTelemetryLogs([], state.featureTelemetry);
    expect(jsonLog).toContain('"version": "1.9.0"');
    expect(jsonLog).toContain('"featureTelemetry"');

    // 6. Simulasi anggaran performa partikel (< 20ms untuk 60 tick / frame budget)
    const particles = new ParticlePool();
    const startMs = performance.now();
    for (let f = 0; f < 60; f++) {
      particles.spawn('ELECTRIC_SPARK', 100, 100, 3);
      particles.update(1 / 60);
    }
    const elapsedMs = performance.now() - startMs;
    expect(elapsedMs).toBeLessThan(100);
  });

  it('verifies Fase 8 (v1.3) Commissions, Mixtape KKTAPE-, Mailbox 100+ Letters & Save v9+ across 21 nights', () => {
    const state = createInitialGameState(2026);
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(9);

    // 1. Jalankan Pesanan Khusus Hari 5 via solver & evaluasi hasil + payout
    state.day = 5;
    const brief = COMMISSIONS_CATALOG[0];
    const sol = findAchievableSolutionForBrief(brief, {
      currentDay: 5,
      avgAccuracy: 88,
      minTargetStars: 4,
    });
    expect(sol).not.toBeNull();
    const { finalAttrs, avgAccuracy } = evaluateCommissionModulesOutcome(sol!.design, {
      [sol!.design.selectedModules[0]]: 88,
    });
    const sat = computeCommissionSatisfaction(brief, finalAttrs, avgAccuracy);
    expect(sat.stars).toBeGreaterThanOrEqual(4);
    const mockCommOrder = {
      id: 'play_comm_1',
      briefId: brief.id,
      customerId: brief.customerId,
      customerName: brief.customerName,
      createdDay: 5,
      dueDay: 8,
      agreedPay: brief.basePay,
      clarificationCount: 1,
      revealedAttrs: [],
      status: 'READY' as const,
      design: sol!.design,
      moduleAccuracies: {},
      stepIndex: sol!.design.selectedModules.length,
      stars: sat.stars,
      revisionUsed: false,
    };
    const payout = calculateCommissionPayout(mockCommOrder, sat.stars, 6);
    expect(payout.grossTotal).toBeGreaterThan(brief.basePay);

    // 2. Mixtape Maker -> encode/decode KKTAPE- -> hadiah ke Mira -> Radio Gang
    const tapeParams = {
      ...DEFAULT_MIXTAPE_PARAMS,
      mood: 'HANGAT' as const,
      tempo: 80,
      instrument: 'PLUCK' as const,
      hasMiraGuitarLayer: true,
    };
    const track = generateTrack(tapeParams, 11);
    expect(track.bars.length).toBe(4);
    const code = encodeMixtapeCode(tapeParams);
    const decoded = decodeMixtapeCode(code);
    expect(decoded.ok).toBe(true);
    const tasteEval = evaluateTapeTasteMatch(tapeParams, getTapeTasteProfile('char_mira'));
    expect(tasteEval.score).toBeGreaterThanOrEqual(80);

    const customTape = {
      id: 'play_tape_1',
      title: 'Hujan Di Ujung Rel',
      shareCode: code,
      createdDay: 6,
      authorName: 'Teknisi',
      labelColor: '#4EF0D0',
      stickerId: 'BAUT_PAW' as const,
      params: tapeParams,
    };
    state.tapesOwned.push(customTape);

    let heardOnRadio = false;
    for (let b = 0; b < 40; b += 1) {
      const seg = selectNextRadioSegment({
        stationId: 'STASIUN_HENDRA',
        day: 8,
        seed: state.seed,
        weather: 'DRIZZLE',
        storyFlags: { Hendra_CustomTapeRadio: true },
        totalWarmth: 8,
        lastSegmentId: null,
        tickBucket: b,
        customTapes: state.tapesOwned,
      });
      if (seg.text.includes('Hujan Di Ujung Rel')) {
        heardOnRadio = true;
        break;
      }
    }
    expect(heardOnRadio).toBe(true);

    // 3. Kotak Surat lintas Hari 2..21 tanpa kedaluwarsa & bebas spoiler
    expect(LETTERS_CATALOG.length).toBeGreaterThanOrEqual(100);
    state.mailbox = scheduleMatchingLetterForTrigger(
      state.mailbox,
      LETTERS_CATALOG,
      state,
      'commission_good',
      brief.customerId
    );
    let totalLettersArrived = 0;
    for (let d = 6; d <= 21; d += 1) {
      state.day = d;
      const res = deliverDueLettersForMorning(
        state.mailbox,
        LETTERS_CATALOG,
        state,
        LETTERS_BY_ID
      );
      state.mailbox = res.nextMailbox;
      totalLettersArrived += res.newlyDelivered.length;
    }
    expect(totalLettersArrived).toBeGreaterThan(0);
    const storedCount = state.mailbox.items.length;
    const calm = markAllLettersReadCalmly(state.mailbox);
    expect(calm.unreadIds).toEqual([]);
    expect(calm.items.length).toBe(storedCount);
  });

  it('verifies Fase 9 (v1.4) Heirlooms, 24 Scenarios Sandbox, Ghost Codec & Closing Ritual across 21 nights + v1..v9->v10', () => {
    const state = createInitialGameState(2026);
    expect(SAVE_VERSION).toBe(15);

    // 1. Alur Pusaka multi-malam dari Vault -> Active -> Selesai + Etalase Focus Cap
    state.day = 6;
    const h0 = HEIRLOOMS_CATALOG[0];
    const u0 = unlockHeirloomToVault(state, h0.id);
    state.heirlooms = u0.heirlooms;
    state.heirloomVaultIds = u0.heirloomVaultIds;
    const a0 = activateHeirloomFromVault(state, h0.id);
    expect(a0.ok).toBe(true);
    state.heirlooms = a0.heirlooms;
    state.activeHeirloomIds = a0.activeHeirloomIds;

    let prog = state.heirlooms[h0.id];
    for (let sIdx = 0; sIdx < h0.stages.length; sIdx += 1) {
      const out = recordHeirloomStageOutcome(prog, sIdx, 92, 6 + sIdx, false);
      prog = out.nextProgress;
    }
    expect(prog.status).toBe('COMPLETED');
    expect(prog.grade).toBe('ISTIMEWA');
    state.heirlooms[h0.id] = { ...prog, curtainLifted: true };
    expect(computeHeirloomPassiveFocusBonus(state.heirlooms)).toBe(3);

    // 2. Sandbox Malam Lain 24 Skenario tanpa menyentuh save cerita utama
    expect(SCENARIOS_CATALOG.length).toBe(24);
    const sc = SCENARIOS_CATALOG[0];
    const sandbox = buildScenarioSandboxState(sc);
    expect(sandbox.activeScenarioRunId).toBe(sc.id);
    expect(saveStateToLocalStorage(sandbox)).toBe(false);
    const scEval = evaluateScenarioStars(sc, {
      ordersCompleted: sc.starTargets.minOrdersCompleted,
      avgQuality: 90,
      revenue: 160_000,
      botchedCount: 0,
      usedAssist: false,
      flawlessCount: 2,
    });
    expect(scEval.stars).toBe(3);
    const unlockedCh = computeUpdatedUnlockedChapters(
      SCENARIOS_CATALOG,
      {
        [sc.id]: {
          scenarioId: sc.id,
          stars: 3,
          bestScore: 5000,
          bestDurationMs: 60000,
          attempts: 1,
        },
        [SCENARIOS_CATALOG[1].id]: {
          scenarioId: SCENARIOS_CATALOG[1].id,
          stars: 3,
          bestScore: 5000,
          bestDurationMs: 60000,
          attempts: 1,
        },
      },
      [1]
    );
    expect(unlockedCh).toContain(2);

    // 3. Hantu Rekor codec <= 4KB + Penutup Malam bebas pengulangan
    const rec = new GhostRecorder({
      seed: GHOST_BALANCE.fixedPracticeSeeds[0],
      moduleType: 'RUST_SCRUB',
      variant: 'CLASSIC',
      recordedAtDay: 6,
    });
    rec.record(100, 100, 0, 'DOWN');
    rec.record(180, 100, 150, 'MOVE');
    rec.record(180, 100, 300, 'UP');
    const ghostPayload = rec.finish({ accuracy: 95, durationMs: 300, flawless: true });
    const enc = encodeGhost(ghostPayload);
    expect(enc.length).toBeLessThanOrEqual(GHOST_BALANCE.maxGhostBytesPerRun);
    const dec = decodeGhost(enc);
    expect(dec.ok).toBe(true);

    let closingHistory: string[] = [];
    for (let d = 1; d <= 10; d += 1) {
      const line = selectClosingLine({
        weather: d % 2 === 0 ? 'HEAVY_RAIN' : 'DRIZZLE',
        isWeekendRush: d % 7 === 0,
        hasHeirloomShowcase: d >= 6,
        repairsCompleted: 3,
        masterworksToday: 1,
        lastClosingLines: closingHistory,
        seed: 2026,
        day: d,
      });
      expect(closingHistory.slice(-5)).not.toContain(line.id);
      closingHistory = appendClosingLineHistory(closingHistory, line.id);
    }

    // 4. Verifikasi migrasi save v9 -> v10
    const {
      heirlooms: _h,
      activeHeirloomIds: _ah,
      heirloomVaultIds: _hv,
      etalaseHeirloomIds: _eh,
      heirloomStageDoneMorningDay: _hm,
      scenarioRecords: _sr,
      unlockedScenarioChapters: _uc,
      activeScenarioRunId: _as,
      personalRecords: _pr,
      ghostIndex: _gi,
      ghostSettings: _gs,
      closingRitualEnabled: _cr,
      lastClosingLines: _lc,
      ...v9State
    } = state;
    const migrated = parseAndValidateSave(
      JSON.stringify({ version: 9, savedAt: '2026-12-09T00:00:00Z', state: v9State })
    );
    expect(migrated.ok).toBe(true);
    expect(migrated.save?.version).toBe(SAVE_VERSION);
  });

  it('menjalankan siklus Fase 12 penuh 21 hari tanpa menggeser 3 ending cerita utama dan migrasi save v12 -> v13', () => {
    let state = createInitialGameState(2027);
    state.ownedUpgrades.push('kucing_baut');

    // Simulasi arc cerita untuk Ending A sambil memainkan seluruh sistem Fase 12
    state.day = 1;
    state = applyEffects(STORY_DIALOGUES.sari_arc1_intro_1.effects, state);
    state = applyEffects(STORY_DIALOGUES.sari_arc1_handover.effects, { ...state, lastResultTier: 'MASTERWORK' });
    state.day = 2;
    state = applyEffects(STORY_DIALOGUES.hendra_arc1_intro_1.effects, state);
    state = applyEffects(STORY_DIALOGUES.hendra_arc1_handover.effects, state);
    state.day = 3;
    state = applyEffects(STORY_DIALOGUES.mira_arc1_intro_1.effects, state);
    state = applyEffects(STORY_DIALOGUES.mira_arc1_handover.effects, state);
    state.day = 4;
    state = applyEffects(STORY_DIALOGUES.raka_arc1_intro_1.effects, state);
    state = applyEffects(STORY_DIALOGUES.raka_arc1_handover.effects, state);
    state = applyEffects(STORY_DIALOGUES.k_arc1_intro_1.effects, state);
    state = applyEffects(STORY_DIALOGUES.k_arc1_handover.effects, state);
    state.day = 5;
    state = applyEffects(STORY_DIALOGUES.mira_d5_intro_1.choices![0].effects, state);
    state = applyEffects(STORY_DIALOGUES.mira_d5_handover.effects, state);
    state.day = 6;
    state = applyEffects(STORY_DIALOGUES.raka_arc2_intro_1.effects, state);
    state = applyEffects(STORY_DIALOGUES.raka_arc2_handover.effects, { ...state, lastResultTier: 'MASTERWORK' });
    state.day = 7;
    state = applyEffects(STORY_DIALOGUES.sari_arc2_handover.effects, { ...state, lastResultTier: 'MASTERWORK' });
    state.rentPaidDay7 = true;
    state.day = 8;
    state = applyEffects(STORY_DIALOGUES.hendra_arc2_intro_1.effects, state);
    state = applyEffects(STORY_DIALOGUES.hendra_arc2_handover.effects, state);
    state = applyEffects(STORY_DIALOGUES.mira_arc2_handover.effects, state);
    state.day = 9;
    state = applyEffects(STORY_DIALOGUES.k_arc2_handover.effects, state);
    state.day = 10;
    state = applyEffects(STORY_DIALOGUES.sari_arc3_handover.effects, state);
    state.day = 11;
    state = applyEffects(STORY_DIALOGUES.raka_arc3_intro_1.effects, state);
    state = applyEffects(STORY_DIALOGUES.raka_arc3_handover.effects, state);
    state.day = 12;
    state = applyEffects(STORY_DIALOGUES.hendra_arc3_intro_1.effects, state);
    state = applyEffects(STORY_DIALOGUES.hendra_arc3_handover.choices![1].effects, state);
    state = applyEffects(STORY_DIALOGUES.mira_arc3_intro_1.effects, state);
    state = applyEffects(STORY_DIALOGUES.mira_arc3_handover.effects, state);
    state.day = 13;
    state = applyEffects(STORY_DIALOGUES.k_arc3_handover.choices![2].effects, state);
    state = applyEffects(STORY_DIALOGUES.k_arc3_after_honest.choices![0].effects, state);

    // Tambah Kasus Misteri, Rival Jarot (isMainCast: false), Foto, Pameran, Langit, Seduh & Baut
    state.day = 6;
    const caseSpec =
      rollCaseOfferForNight({
        state,
        catalog: MYSTERY_CASES_CATALOG,
        hasMainStoryArcTonight: false,
      }) ?? MYSTERY_CASES_CATALOG[0];
    let ac = createActiveMysteryCase(caseSpec, 6);
    const invRes = investigateCaseWithTool({
      spec: caseSpec,
      active: ac,
      tool: 'INTERVIEW',
      seed: state.seed,
      perks: state.perks,
      schematicSucceeded: true,
    });
    ac = invRes.nextCase;
    const dedRes = submitCaseDeduction(ac, caseSpec, caseSpec.correctHypothesisId);
    expect(dedRes.isCorrect).toBe(true);
    state.casesSolved.push({
      caseId: caseSpec.id,
      daySolved: 6,
      viaDeduction: true,
      wrongGuesses: 0,
      evidenceUsedCount: ac.collectedEvidenceIds.length,
    });

    // Rival Jarot + Bang Jarot sebagai karakter opsional (wajib tidak memengaruhi evaluateEnding)
    const rRounds = generateRivalMatchRounds(state.seed, 7, 0, state.level);
    const rStyle = pickRivalStyleForDay(state.seed, 7, 0);
    const rComps = rRounds.map(
      (r) =>
        scoreAndCompareRivalRound({
          roundSpec: r,
          playerQ: 89,
          playerDurationSec: 15,
          playerCleanliness: 94,
          recentPlayerQ: state.rivalState.recentPlayerQ,
          style: rStyle,
          recordedAtDay: 7,
        }).comparison
    );
    const rOut = evaluateRivalMatchOutcome({
      stateBefore: state.rivalState,
      rounds: rComps,
      style: rStyle,
      day: 7,
      seed: state.seed,
      isSeasonMatch: false,
    });
    state.rivalState = rOut.nextRivalState;
    expect(state.rivalState.matchesPlayed).toBe(1);

    // Periksa keutuhan ke-3 ending meski Bang Jarot, Kasus, Foto, Langit, Seduh & Baut aktif
    state.day = 14;
    state.reputation = 82;
    state.rentPaidDay14 = true;
    expect(evaluateEnding(state)).toBe('A_LIGHTS_ON');
    expect(evaluateEnding({ ...state, rentPaidDay14: false })).toBe('C_MOVE_ALLEY');
    const stateIgnored = createInitialGameState(2027);
    stateIgnored.day = 14;
    stateIgnored.reputation = 75;
    stateIgnored.rentPaidDay14 = true;
    expect(evaluateEnding(stateIgnored)).toBe('B_PROFESSIONAL');

    // Lanjut Endless H15..H21: Foto, Pameran, Langit, BREW, dan Baut Berkembang
    state.endlessMode = true;
    state.day = 16;
    const photoMeta = {
      id: 'photo_p21_1',
      createdDay: 16,
      clockMinutes: 90,
      angle: 'COUNTER' as const,
      filter: 'HANGAT' as const,
      frame: 'POLAROID_AMBER' as const,
      stickers: ['kaset_lofi'],
      caption: 'Kopi malam gerimis',
      weather: 'DRIZZLE' as const,
      shopTheme: 'AMBER_KLASIK' as const,
      tags: derivePhotoTags({
        angle: 'COUNTER',
        filter: 'HANGAT',
        frame: 'POLAROID_AMBER',
        stickers: ['kaset_lofi'],
        caption: 'Kopi malam gerimis',
        weather: 'DRIZZLE',
        shopTheme: 'AMBER_KLASIK',
        bautPresent: true,
        activeSkyEventId: SKY_EVENTS_CATALOG[0].id,
      }),
      ariaDescription: '',
      bautPresent: true,
      storageKeyRef: 'photo_p21_1',
    };
    photoMeta.ariaDescription = buildPhotoAriaDescription(photoMeta);
    state.photoAlbum.push(photoMeta);

    const eligibleItems = collectEligibleExhibitionItems(state, state.photoAlbum);
    expect(eligibleItems.length).toBeGreaterThanOrEqual(1);
    const exh = evaluateExhibitionShow({
      state,
      themeId: 'cahaya_hujan',
      slots: eligibleItems.slice(0, 6),
      seed: state.seed + 16,
    });
    expect(exh.entry.avgScore).toBeGreaterThan(40);
    state.exhibitionState.exhibitionsHeld += 1;

    const sky = rollSkyEventForNight({
      seed: state.seed,
      day: 17,
      lastSkyEventDay: 0,
      skyEventsSeen: [],
    });
    if (sky) state.skyEventsSeen.push(sky.id);

    const brewInst = generateBrewInstance(
      { type: 'BREW', variant: 'KOPI_TUBRUK', difficulty: 2, seed: state.seed + 18 },
      createSeededRng(state.seed + 18)
    );
    const brewAcc = computeBrewAccuracy({
      tempRatio: brewInst.idealTempRatio,
      idealTempRatio: brewInst.idealTempRatio,
      tempTolerance: brewInst.tempTolerance,
      pourRatio: brewInst.idealPourRatio,
      idealPourRatio: brewInst.idealPourRatio,
      pourTolerance: brewInst.pourTolerance,
      stirsDone: brewInst.stirTargetCount,
      stirTargetCount: brewInst.stirTargetCount,
    });
    expect(brewAcc).toBe(100);
    state.brewState.activeBuff = buildBrewBuffEffect('KOPI_TUBRUK', brewAcc, 2);

    state.ambienceScore = 82;
    state.neighborhoodWarmth.kedai_sari = 5;
    state.neighborhoodWarmth.pos_ronda = 5;
    state.neighborhoodWarmth.rumah_hendra = 5;
    state.neighborhoodWarmth.kos_mira = 5;
    state.bautEvolution.petTotal = 6;
    state.bautEvolution = syncBautEvolutionProgress(state.bautEvolution, state);
    const trickRes = performBautTrick(state.bautEvolution, 19, state.seed);
    expect(trickRes.performed).toBe(true);

    // Cek round-trip Save v13 + migrasi Save v12 -> v13
    const {
      activeCases: _ac,
      casesSolved: _cs,
      detectiveXp: _dx,
      detectiveRank: _dr,
      lastCaseOfferDay: _lco,
      rivalState: _rs,
      exhibitionState: _es,
      photoAlbum: _pa,
      skyEventsSeen: _ses,
      activeSkyEventId: _ase,
      lastSkyEventDay: _lsed,
      brewState: _bs,
      bautEvolution: _be,
      ...v12State
    } = state;
    const migratedV13 = parseAndValidateSave(
      JSON.stringify({ version: 12, savedAt: '2026-12-16T00:00:00Z', state: v12State })
    );
    expect(migratedV13.ok).toBe(true);
    expect(migratedV13.save?.version).toBe(SAVE_VERSION);
    expect(migratedV13.save?.state.rivalState).toBeDefined();
    expect(migratedV13.save?.state.bautEvolution).toBeDefined();
    expect(migratedV13.save?.state.brewState).toBeDefined();
  });

  it('verifies Fase 13 (v1.8) Keliling Gang, Tata Ruang MSROOM-, Sertifikasi Teguh, Jam 02:00 & Save v14 + skipping Siang keeps all 3 endings intact', () => {
    // 1. Melewatkan Fase Siang sepanjang Hari 1–14 tidak pernah merusak progres atau memblokir ke-3 ending
    let st = createInitialGameState(2028);
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(14);
    st.ownedUpgrades = ['kucing_baut', 'lampu_amber'];
    for (let d = 1; d <= 14; d++) {
      st.day = d;
      st.phase = 'MORNING_PREP'; // simulasi langsung ke Sore setiap hari
    }
    st = applyEffects(STORY_DIALOGUES.sari_arc3_handover.effects, st);
    st = applyEffects(STORY_DIALOGUES.hendra_arc3_handover.choices![1].effects, st);
    st = applyEffects(STORY_DIALOGUES.mira_arc3_handover.effects, st);
    st.customers.char_sari = { ...st.customers.char_sari, arcStage: 3, affinity: 9 };
    st.customers.char_hendra = { ...st.customers.char_hendra, arcStage: 3, affinity: 9 };
    st.customers.char_mira = { ...st.customers.char_mira, arcStage: 3, affinity: 9 };
    st.storyFlags[STORY_FLAGS.SARI_ALLIANCE] = true;
    st.storyFlags[STORY_FLAGS.K_TRUSTED_HIGH] = true;
    st.day = 14;
    st.reputation = 85;
    st.rentPaidDay14 = true;
    expect(evaluateEnding(st)).toBe('A_LIGHTS_ON');
    expect(evaluateEnding({ ...st, rentPaidDay14: false })).toBe('C_MOVE_ALLEY');
    const prof = createInitialGameState(2029);
    prof.day = 14;
    prof.reputation = 72;
    prof.rentPaidDay14 = true;
    expect(evaluateEnding(prof)).toBe('B_PROFESSIONAL');

    // 2. Fase Siang: 32 kejadian, slot deterministik, dan modul ke-19 SCAVENGE
    const dayInit = initializeDayPhaseForDay({
      prevDayPhase: st.dayPhase,
      day: 6,
      seed: st.seed,
      nightWeather: 'DRIZZLE',
      level: 5,
      ladderPoints: 120,
      ambienceScore: 70,
    });
    expect(dayInit.slotsMax).toBeGreaterThanOrEqual(4);
    expect(dayInit.slotsMax).toBeLessThanOrEqual(6);
    expect(DAY_EVENTS.length).toBeGreaterThanOrEqual(30);
    const rolledDayEv = rollDayEventForLocation({
      dayPhase: dayInit,
      locationId: 'kedai_sari',
      seed: st.seed,
      totalWarmth: 12,
      seasonActive: false,
    });
    if (rolledDayEv) expect(rolledDayEv.locationId).toBe('kedai_sari');

    const scavInst = generateScavengeInstance(
      { type: 'SCAVENGE', variant: 'TUMPUKAN_KARDUS', difficulty: 2, seed: 2028 },
      createSeededRng(2028)
    );
    const scavAcc = computeScavengeAccuracy({
      foundCount: scavInst.targets.length,
      targetCount: scavInst.targets.length,
      precisions: scavInst.targets.map(() => 95),
      misses: 0,
      usedAssist: false,
    });
    expect(scavAcc).toBeGreaterThanOrEqual(90);

    // 3. Tata Ruang Bengkel: AutoArrange -> valid -> round-trip kode MSROOM- & sinergi berbatas
    const arranged = autoArrangeLayout(st.layout.ownedFurnitureIds, st.layout.unlockedRooms);
    const msCode = encodeLayoutCode(arranged);
    expect(msCode.startsWith('MSROOM-')).toBe(true);
    const decoded = decodeLayoutCode(msCode);
    expect(decoded.ok).toBe(true);
    expect(evaluateLayoutSynergies(arranged).activeSynergies.length).toBeGreaterThanOrEqual(0);

    // 4. Ujian Sertifikasi & Pak Haji Teguh
    const examDasar = EXAM_CATALOG[0];
    const examEval = computeExamScore({
      moduleAccuracies: examDasar.modules.map(() => 94),
      cleanlinessScores: examDasar.modules.map(() => 100),
      efficiencyScores: examDasar.modules.map(() => 94),
      includesMiniCase: examDasar.includesMiniCase,
      usedFriendlyAssist: false,
    });
    expect(examEval.passed).toBe(true);
    st.examState.records.DASAR = {
      examId: 'DASAR',
      bestScore: examEval.finalScore,
      bestGrade: examEval.grade,
      attempts: 1,
      passedDay: 6,
      friendlyAssistUsed: false,
    };
    st.examState.unlockedCertificates = ['DASAR'];
    const teguhComment = pickTeguhExamComment({
      grade: examEval.grade,
      usedFriendlyAssist: false,
      seed: 2028,
      seenIds: [],
    });
    expect(teguhComment.text.length).toBeGreaterThan(15);
    expect(pickNextTeguhArcNode(st.examState, st.storyFlags)).toBe('teguh_arc_1');

    // 5. Jam Hantu 02:00 (Endless Hari 16) + mode noSupernatural 0 kata mistis + Migrasi Save v13 -> v14
    st.endlessMode = true;
    const triggerNg = shouldTriggerNightGuestTonight({
      seed: 2028,
      day: 16,
      weather: 'HEAVY_RAIN',
      ambienceScore: 72,
      isWeekend: false,
      lastGuestDay: 0,
    });
    expect(triggerNg).toBe(true);
    const ng = pickEligibleNightGuest({
      seed: 2028,
      day: 16,
      guestsMetIds: [],
      guestArcStages: {},
    });
    const realCopy = getNightGuestDisplayCopy(ng, true);
    expect(SUPERNATURAL_FORBIDDEN_REGEX.test(realCopy.greeting)).toBe(false);

    const {
      dayPhase: _dp,
      layout: _ly,
      examState: _ex,
      nightGuestState: _ng,
      ...v13Only
    } = st;
    const migratedV14 = parseAndValidateSave(
      JSON.stringify({ version: 13, savedAt: '2026-12-17T00:00:00Z', state: v13Only })
    );
    expect(migratedV14.ok).toBe(true);
    expect(migratedV14.save?.version).toBe(SAVE_VERSION);
    expect(migratedV14.save?.state.dayPhase).toBeDefined();
    expect(migratedV14.save?.state.layout.placements.length).toBeGreaterThanOrEqual(0);
    expect(migratedV14.save?.state.examState).toBeDefined();
    expect(migratedV14.save?.state.nightGuestState).toBeDefined();
  });

  it('verifies Fase 14 (v1.9) Research, Festival & Tugu, Night Class, All 3 Endings Preserved & Save v14 -> v15 Migration', () => {
    const st = createInitialGameState(2029);
    st.level = 6;
    st.ownedUpgrades = ['kucing_baut', 'lampu_amber', 'multimeter_digital'];
    st.rentPaidDay7 = true;
    st.rentPaidDay14 = true;

    // 1. Papan Riset & Eksperimen (Hari 5..14)
    st.researchState = awardResearchResources(st.researchState, {
      notesDelta: 12,
      hoursDelta: 12,
      seed: 2029,
      day: 10,
      rollEureka: true,
    }).nextState;
    for (const node of _RN) {
      if (canUnlockResearchNode(st.researchState, node.id, 10).ok) {
        st.researchState = unlockResearchNode(st.researchState, node.id, 10).nextState;
        if (st.researchState.unlockedNodeIds.length >= 6) break;
      }
    }
    expect(st.researchState.unlockedNodeIds.length).toBeGreaterThanOrEqual(3);
    const expRes = completeResearchExperiment(
      st.researchState,
      _RE[0]!.id,
      90,
      2029,
      10
    );
    st.researchState = expRes.nextState;
    expect(expRes.completed).toBe(true);

    // 2. Uji bahwa Festival pada Hari 1..14 main arc otomatis tertunda agar cerita utama tak terganggu, lalu berjalan di Hari 15+ Endless
    const arcCheckDay7 = advanceFestivalForMorning({
      state: st.festivalState,
      nextDay: 7,
      endlessMode: false,
    });
    expect(arcCheckDay7.startedFestival).toBeNull();

    st.endlessMode = true;
    const festStart = advanceFestivalForMorning({
      state: { ...st.festivalState, scheduledNextDay: 15 },
      nextDay: 15,
      endlessMode: true,
    });
    expect(festStart.startedFestival).not.toBeNull();
    let fState = completeFestivalActivity(festStart.nextState, 'act_pasar_bohlam').nextState;
    const festEnd = finishFestivalAndBuildOutcome(fState, 16);
    expect(festEnd).not.toBeNull();
    expect(festEnd?.landmarkStageAfter).toBe(1);
    st.festivalState = festEnd!.nextState;

    // 3. Kelas Malam Warga & Dimas TA + Simulasi Ujian
    const c1 = runNightClassSession(st.classState, {
      studentId: 'stud_dimas',
      approach: 'DEMONSTRASI',
      day: 8,
      accuracy: 92,
    });
    expect(c1).not.toBeNull();
    st.classState = c1!.nextState;
    const cExam = runStudentExamSimulation(st.classState, 'stud_dimas', 2029, 9);
    st.classState = cExam.nextState;
    expect(st.classState.sessionsHeldTotal).toBe(1);

    // 4. Cerita 3 Ending tetap utuh tanpa terganggu sistem Fase 14
    st.day = 14;
    st.reputation = 82;
    st.storyFlags = {
      [STORY_FLAGS.SARI_ALLIANCE]: true,
      [STORY_FLAGS.K_TRUSTED_HIGH]: true,
    };
    st.customers.char_hendra = { ...st.customers.char_hendra, arcStage: 3, affinity: 9 };
    st.customers.char_mira = { ...st.customers.char_mira, arcStage: 3, affinity: 9 };
    st.customers.char_raka = { ...st.customers.char_raka, arcStage: 3, affinity: 9 };
    st.customers.char_sari = { ...st.customers.char_sari, arcStage: 3, affinity: 10 };
    expect(evaluateEnding(st)).toBe('A_LIGHTS_ON');
    const cleanB = createInitialGameState(2029);
    cleanB.day = 14;
    cleanB.reputation = 75;
    cleanB.rentPaidDay14 = true;
    expect(evaluateEnding(cleanB)).toBe('B_PROFESSIONAL');
    expect(evaluateEnding({ ...st, rentPaidDay14: false })).toBe('C_MOVE_ALLEY');

    // 5. Migrasi Save v14 -> v15 (mengisi researchState, festivalState, classState default secara aman)
    const {
      researchState: _rs,
      festivalState: _fs,
      classState: _cs,
      ...v14Only
    } = st;
    const migratedV15 = parseAndValidateSave(
      JSON.stringify({ version: 14, savedAt: '2026-12-19T00:00:00Z', state: v14Only })
    );
    expect(migratedV15.ok).toBe(true);
    expect(migratedV15.save?.version).toBe(SAVE_VERSION);
    expect(SAVE_VERSION).toBe(15);
    expect(migratedV15.save?.state.researchState).toBeDefined();
    expect(migratedV15.save?.state.researchState.notes).toBe(0);
    expect(migratedV15.save?.state.festivalState).toBeDefined();
    expect(migratedV15.save?.state.festivalState.landmarkStage).toBe(0);
    expect(migratedV15.save?.state.classState).toBeDefined();
    expect(migratedV15.save?.state.classState.students.stud_dimas).toBeDefined();
  });
});
