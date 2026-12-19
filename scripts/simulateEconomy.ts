import {
  COMPONENT_PACK_SIZE,
  DAY_PHASE_BALANCE,
  ECONOMY_BALANCE,
  FOCUS_BALANCE,
  UPGRADE_COSTS,
} from '../src/data/balance';
import { COMPONENT_CATALOG } from '../src/data/components';
import { UPGRADES } from '../src/data/upgrades';
import {
  ALL_WORKBENCH_MODULE_TYPES,
  CLASSIC_MODULE_TYPES,
} from '../src/data/deviceModules';
import { BLUEPRINTS_BY_ID } from '../src/data/blueprints';
import { COMMISSIONS_BY_ID, COMMISSIONS_CATALOG } from '../src/data/commissions';
import {
  calculateCommissionPayout,
  calculateDesignCost,
  findAchievableSolutionForBrief,
} from '../src/engine/CommissionEngine';
import { DEVICES } from '../src/data/devices';
import { GANG_WARMTH_BALANCE } from '../src/data/balance';
import {
  evaluateCraftOutcome,
  pickDisplayShelfBuyerMatch,
  placeItemOnDisplayShelf,
  removeItemFromDisplayShelf,
} from '../src/engine/CraftingEngine';
import {
  calculateDailyElectricity,
  calculateLandlordLoanDebt,
  calculateRentDue,
  calculateRepairPayout,
} from '../src/engine/EconomyEngine';
import { evaluateOrderChallenge, rollOrderChallenge } from '../src/engine/ChallengeEngine';
import { createOrderFromDevice, generateDailyArrivals } from '../src/engine/DayScheduler';
import { pickNextNightEvent } from '../src/engine/EventDirector';
import { addFlowPartial, getNextDayStartingFlow, updateFlowLevel } from '../src/engine/FlowEngine';
import { isInternEligible, runInternEveningShift } from '../src/engine/InternEngine';
import {
  buildInterviewQuestionPool,
  evaluateDiagnosticGuess,
  getValidGuessCategoriesForDevice,
} from '../src/engine/InterviewEngine';
import { applyXpAward, calculateRepairXp } from '../src/engine/LevelEngine';
import { evaluateMemoryUnlocks } from '../src/engine/MemoryEngine';
import { evaluateMutatorRewardBonus, rollOrderMutator } from '../src/engine/MutatorEngine';
import { applySpotWarmth, computeNeighborhoodBonuses } from '../src/engine/NeighborhoodEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';
import {
  activateHeirloomFromVault,
  computeHeirloomPassiveFocusBonus,
  pickEligibleHeirloomToUnlock,
  recordHeirloomStageOutcome,
  unlockHeirloomToVault,
} from '../src/engine/HeirloomEngine';
import { getHeirloomById } from '../src/data/heirlooms';
import { MYSTERY_CASES_CATALOG } from '../src/data/cases';
import {
  createActiveMysteryCase,
  rollCaseOfferForNight,
  submitCaseDeduction,
} from '../src/engine/CaseEngine';
import {
  collectEligibleExhibitionItems,
  evaluateExhibitionShow,
} from '../src/engine/ExhibitionEngine';
import {
  evaluateRivalMatchOutcome,
  generateRivalMatchRounds,
  isRivalMatchAvailableToday,
  pickRivalStyleForDay,
  scoreAndCompareRivalRound,
} from '../src/engine/RivalEngine';
import { buildBrewBuffEffect } from '../src/engine/games/BrewEngine';
import { rollSkyEventForNight } from '../src/engine/SkyEventEngine';
import { SCENARIOS_CATALOG } from '../src/data/scenarios';
import { simulateScenarioBotRates } from '../src/engine/ScenarioEngine';
import { getWeatherForDay, isWeekendNight } from '../src/engine/WeatherEngine';
import { computeLiveAmbience } from '../src/engine/AmbienceEngine';
import { getMomentumMultiplier } from '../src/engine/MasteryEngine';
import { WORKSHOP_STYLES } from '../src/data/workshopStyles';
import {
  computeDayNeighborHelpReward,
  consumeDaySlot,
  initializeDayPhaseForDay,
} from '../src/engine/DayPhaseEngine';
import { evaluateLayoutSynergies } from '../src/engine/LayoutEngine';
import { computeExamScore } from '../src/engine/ExamEngine';
import { EXAM_CATALOG } from '../src/data/exams';
import {
  getNextNightGuestActStage,
  pickEligibleNightGuest,
  shouldTriggerNightGuestTonight,
} from '../src/engine/NightGuestEngine';
import { RESEARCH_NODES } from '../src/data/research';
import { FESTIVALS_BY_ID } from '../src/data/festivals';
import {
  awardResearchResources,
  canUnlockResearchNode,
  unlockResearchNode,
} from '../src/engine/ResearchEngine';
import {
  advanceFestivalForMorning,
  completeFestivalActivity,
} from '../src/engine/FestivalEngine';
import { computeClassPassiveBonuses, runNightClassSession } from '../src/engine/ClassEngine';
import {
  ClassStudentId,
  ClassTeachApproach,
  MiniGameType,
  UpgradeId,
  WorkshopStyleId,
} from '../src/types/game';
import { clamp } from '../src/utils/math';
import { createSeededRng } from '../src/utils/rng';

export type BotProfileId = 'pemula' | 'biasa' | 'ahli';

interface BotProfileConfig {
  id: BotProfileId;
  label: string;
  accuracyRange: [number, number];
  acceptRate: number;
  freshPartRate: number;
  overheatChance: number;
  challengeSuccessRate: number;
  dustCleanedMean: number;
  upgradeReserveBuffer: number;
  desiredUpgrades: readonly UpgradeId[];
}

export const BOT_PROFILES: Record<BotProfileId, BotProfileConfig> = {
  pemula: {
    id: 'pemula',
    label: 'Pemula',
    accuracyRange: [56, 74],
    acceptRate: 0.72,
    freshPartRate: 0.78,
    overheatChance: 0.25,
    challengeSuccessRate: 0.15,
    dustCleanedMean: 22,
    upgradeReserveBuffer: 250_000,
    desiredUpgrades: ['kucing_baut', 'obeng_elektrik'],
  },
  biasa: {
    id: 'biasa',
    label: 'Pemain Biasa',
    accuracyRange: [75, 89],
    acceptRate: 0.9,
    freshPartRate: 0.95,
    overheatChance: 0.08,
    challengeSuccessRate: 0.45,
    dustCleanedMean: 10,
    upgradeReserveBuffer: 180_000,
    desiredUpgrades: ['obeng_elektrik', 'kucing_baut', 'lampu_amber', 'solder_digital'],
  },
  ahli: {
    id: 'ahli',
    label: 'Pemain Ahli',
    accuracyRange: [88, 97],
    acceptRate: 1.0,
    freshPartRate: 1.0,
    overheatChance: 0.02,
    challengeSuccessRate: 0.85,
    dustCleanedMean: 4,
    upgradeReserveBuffer: 140_000,
    desiredUpgrades: [
      'lampu_amber',
      'obeng_elektrik',
      'solder_digital',
      'kucing_baut',
      'pemutar_lofi',
      'blower_kompresor',
    ],
  },
};

export interface ProfileSimulationSummary {
  profile: BotProfileId;
  label: string;
  runs: number;
  day7RentPassRate: number;
  day14RentPassRate: number;
  endlessDay21PassRate: number;
  avgTotalRevenue14d: number;
  avgNetEndingMoney14d: number;
  avgUpgradesOwned: number;
  avgLevelReached: number;
  avgMemoriesUnlocked: number;
  avgDistinctModules14d: number;
  avgMutatorsCompleted14d: number;
  avgCraftSold14d: number;
  avgCommissions14d: number;
  avgNightEvents14d: number;
  avgGangWarmth14d: number;
  avgHeirloomsDone21d: number;
  avgCasesSolved14d: number;
  avgRivalMatches21d: number;
  avgExhibitions21d: number;
  avgSkyEvents21d: number;
  avgDayEarnings14d: number;
  avgExamsPassed21d: number;
  avgNightGuests21d: number;
  avgResearchNodes14d: number;
  avgFestivalsHeld21d: number;
  avgClassSessions21d: number;
  minEndingMoney14d: number;
  maxEndingMoney14d: number;
}

const MODULE_SKILL_OFFSET: Partial<Record<MiniGameType, number>> = {
  REFLOW: -2,
  DISCHARGE: -1,
  TUBE_WARMUP: -1,
  LENS_WIPE: 2,
  COLOR_CODE: 1,
};

const COMMISSION_CACHED_SOLUTIONS = new Map(
  COMMISSIONS_CATALOG.map((b) => [
    b.id,
    findAchievableSolutionForBrief(b, {
      currentDay: b.unlockDay,
      avgAccuracy: 82,
      minTargetStars: 4,
    }),
  ])
);

export interface SimulateProfileOptions {
  workshopStyle?: WorkshopStyleId | null;
}

export function simulateProfileRuns(
  profileId: BotProfileId,
  runs = 500,
  options?: SimulateProfileOptions
): ProfileSimulationSummary {
  const cfg = BOT_PROFILES[profileId];
  let day7Passes = 0;
  let day14Passes = 0;
  let day21Passes = 0;
  let sumRevenue14d = 0;
  let sumEndingMoney14d = 0;
  let sumUpgrades = 0;
  let sumLevel = 0;
  let sumMemories = 0;
  let sumDistinctModules = 0;
  let sumMutators = 0;
  let sumCraftSold = 0;
  let sumCommissions = 0;
  let sumNightEvents = 0;
  let sumWarmth = 0;
  let sumHeirloomsDone21d = 0;
  let sumCasesSolved14d = 0;
  let sumRivalMatches21d = 0;
  let sumExhibitions21d = 0;
  let sumSkyEvents21d = 0;
  let sumDayEarnings14d = 0;
  let sumExamsPassed21d = 0;
  let sumNightGuests21d = 0;
  let sumResearchNodes14d = 0;
  let sumFestivalsHeld21d = 0;
  let sumClassSessions21d = 0;
  let minEnd = Number.POSITIVE_INFINITY;
  let maxEnd = Number.NEGATIVE_INFINITY;
  const allowedModuleSet = new Set<MiniGameType>(ALL_WORKBENCH_MODULE_TYPES);

  for (let runIdx = 0; runIdx < runs; runIdx++) {
    const seed = 10_000 + runIdx * 97 + profileId.charCodeAt(0) * 13;
    const rng = createSeededRng(seed);
    const state = createInitialGameState(seed);
    if (options?.workshopStyle) {
      state.workshopStyle = options.workshopStyle;
    }

    let totalRevenue14d = 0;
    let mutatorsDone14d = 0;
    let craftSold14d = 0;
    let commissionsDone14d = 0;
    let nightEvents14d = 0;
    let dayEarnings14d = 0;
    const modulesEncountered14d = new Set<MiniGameType>();

    for (let day = 1; day <= 21; day++) {
      state.day = day;
      state.endlessMode = day > 14;
      state.weather = getWeatherForDay(day, seed, state.endlessMode, state.weatherByDay);
      state.weatherByDay[day] = state.weather;
      state.isWeekendRush = isWeekendNight(day, state.endlessMode);
      state.flow = getNextDayStartingFlow(state.flow);
      state.focus = FOCUS_BALANCE.startingNightFocus;
      state.displaySoldTonight = 0;
      let specialsTonight = 0;

      // Fase 14: Majukan jadwal Festival Gang, Laboratorium Riset & Kelas Malam (non-blokir cerita)
      const festMorning = advanceFestivalForMorning({
        state: state.festivalState,
        nextDay: day,
        endlessMode: state.endlessMode,
      });
      state.festivalState = festMorning.nextState;
      if (state.festivalState.activeFestivalId && profileId !== 'pemula') {
        const fSpec = FESTIVALS_BY_ID[state.festivalState.activeFestivalId];
        const nextAct = fSpec?.activities.find(
          (a) => !state.festivalState.activitiesCompleted.includes(a.id)
        );
        if (nextAct) {
          state.festivalState = completeFestivalActivity(state.festivalState, nextAct.id).nextState;
        }
      }
      if (day >= 3 && profileId !== 'pemula') {
        state.researchState = awardResearchResources(state.researchState, {
          notesDelta: profileId === 'ahli' ? 2 : 1,
          hoursDelta: profileId === 'ahli' ? 2 : 1,
          seed,
          day,
          rollEureka: false,
        }).nextState;
        const candNode = RESEARCH_NODES.find(
          (n) => canUnlockResearchNode(state.researchState, n.id, day).ok
        );
        if (candNode) {
          state.researchState = unlockResearchNode(state.researchState, candNode.id, day).nextState;
        }
      }
      if (day >= 6 && profileId !== 'pemula') {
        const studentPool: ClassStudentId[] = ['stud_dimas', 'stud_sinta', 'stud_bayu', 'stud_nisa'];
        const approachPool: ClassTeachApproach[] = ['DEMONSTRASI', 'BIMBINGAN', 'PROYEK_KECIL'];
        const pickedStudent = studentPool[(day + runIdx) % studentPool.length]!;
        const pickedApproach = approachPool[(day + runIdx) % approachPool.length]!;
        const classRes = runNightClassSession(state.classState, {
          studentId: pickedStudent,
          approach: pickedApproach,
          day,
          accuracy: profileId === 'ahli' ? 92 : 78,
        });
        if (classRes) {
          state.classState = classRes.nextState;
        }
      }

      // Fase 13: Simulasi Keliling Gang Siang opsional (Biasa & Ahli) dengan cap harian
      if (profileId !== 'pemula' && day >= 2) {
        let daySt = initializeDayPhaseForDay({
          prevDayPhase: state.dayPhase,
          day,
          seed,
          nightWeather: state.weather,
          level: state.level,
          ladderPoints: state.ladderPoints,
          ambienceScore: state.ambienceScore,
        });
        const helpAcc = profileId === 'ahli' ? 92 : 76;
        const helpRew = computeDayNeighborHelpReward(
          helpAcc,
          daySt.dayEarningsCapRemaining
        );
        const slotOut = consumeDaySlot(daySt, {
          locationId: 'pos_ronda',
          activity: 'HELP_NEIGHBOR',
          summary: 'Bantu senter ronda',
          moneyEarned: helpRew.pay,
        });
        daySt = slotOut.nextDayPhase;
        state.money += helpRew.pay;
        if (day <= 14) {
          dayEarnings14d += helpRew.pay;
        }
        state.dayPhase = daySt;
      }

      // Fase 13: Sinergi Tata Ruang Bengkel (berbatas keras)
      const layoutSyn = evaluateLayoutSynergies(state.layout.placements);
      if (layoutSyn.activeSynergies.length > 0 && day === 4 && profileId === 'ahli') {
        for (const a of layoutSyn.activeSynergies) {
          if (!state.layout.activeSynergyIdsSeen.includes(a.ruleId)) {
            state.layout.activeSynergyIdsSeen.push(a.ruleId);
          }
        }
      }

      // Interaksi Gang sore opsional (biasa/ahli menyapa 1 titik gang/hari)
      if (profileId !== 'pemula' && day % 2 === 1) {
        const spotList = ['pos_ronda', 'warung_rokok', 'kios_fotokopi', 'bengkel_motor', 'kos_mira'] as const;
        const chosenSpot = spotList[day % spotList.length];
        state.neighborhoodWarmth = applySpotWarmth(state.neighborhoodWarmth, chosenSpot, 1);
      }

      // Fase 12: Ritual Seduh (BREW) pagi/sore opsional (nol biaya/eksploit kas)
      if (profileId !== 'pemula' && day % 2 === 1) {
        const brewAcc = profileId === 'ahli' ? 93 : 82;
        state.brewState.activeBuff = buildBrewBuffEffect('KOPI_TUBRUK', brewAcc, state.perks?.seduhan_cermat ?? 0);
        state.brewState.brewsCompletedTotal += 1;
      } else {
        state.brewState.activeBuff = null;
      }

      // Magang Sore Dimas jika memenuhi syarat
      if (
        profileId !== 'pemula' &&
        !state.internState.recruited &&
        isInternEligible(state.level, state.neighborhoodWarmth).eligible
      ) {
        state.internState.recruited = true;
        state.internState.activeTask = 'TIDY_DRAWER';
      }
      if (state.internState.recruited) {
        const iRun = runInternEveningShift({
          intern: state.internState,
          day,
          seed,
          currentMoney: state.money,
        });
        state.internState = iRun.nextInternState;
        state.money = Math.max(0, state.money - iRun.wagePaid);
        state.focus = Math.min(FOCUS_BALANCE.maxFocus, state.focus + iRun.focusBonusApplied);
      }

      // Simulasi Perakitan sesekali untuk Biasa/Ahli bila kas aman (maks 1 rakitan/3 hari -> anti-eksploit)
      if (profileId !== 'pemula' && day >= 3 && day % 3 === 0 && state.money >= 240_000) {
        const bp = BLUEPRINTS_BY_ID['bp_radio_kristal'];
        const crafted = evaluateCraftOutcome({
          blueprint: bp,
          moduleAccuracies: cfg.accuracyRange,
          day,
          uid: `sim_craft_${runIdx}_${day}`,
        });
        const matCost = 25_000;
        if (state.money > matCost + cfg.upgradeReserveBuffer) {
          state.money -= matCost;
          state.craftedItems.push(crafted);
          state.displayShelf = placeItemOnDisplayShelf(state.displayShelf, crafted.uid);
        }
      }

      // Pembelian upgrade opsional saat pagi jika kas aman di atas cadangan + sewa terdekat
      const upcomingRentDay = day <= 7 ? 7 : day <= 14 ? 14 : 21;
      const daysUntilRent = Math.max(1, upcomingRentDay - day + 1);
      if (daysUntilRent > 2 || state.money > 900_000) {
        for (const upgId of cfg.desiredUpgrades) {
          if (state.ownedUpgrades.includes(upgId)) continue;
          const def = UPGRADES.find((u) => u.id === upgId);
          const cost = def?.cost ?? UPGRADE_COSTS[upgId];
          if (state.money - cost >= cfg.upgradeReserveBuffer) {
            state.money -= cost;
            state.ownedUpgrades.push(upgId);
            break;
          }
        }
      }

      // Fase 9: Bot biasa & ahli secara bertahap memugar Pusaka (biaya bahan kecil, tanpa eksploit uang)
      if (day >= 6 && profileId !== 'pemula') {
        const shouldWorkHeirloom = profileId === 'ahli' || day % 2 === 0;
        if (shouldWorkHeirloom) {
          if (state.activeHeirloomIds.length === 0) {
            const pickH = pickEligibleHeirloomToUnlock(day, Object.keys(state.heirlooms));
            if (pickH) {
              const uRes = unlockHeirloomToVault(state, pickH.id);
              state.heirlooms = uRes.heirlooms;
              state.heirloomVaultIds = uRes.heirloomVaultIds;
              const aRes = activateHeirloomFromVault(state, pickH.id);
              if (aRes.ok) {
                state.heirlooms = aRes.heirlooms;
                state.heirloomVaultIds = aRes.heirloomVaultIds;
                state.activeHeirloomIds = aRes.activeHeirloomIds;
              }
            }
          }
          const activeId = state.activeHeirloomIds[0];
          if (activeId) {
            const hSpec = getHeirloomById(activeId);
            const hProg = state.heirlooms[activeId];
            if (hSpec && hProg && hProg.status === 'ACTIVE') {
              const stageCostApprox = 8_000;
              if (state.money > cfg.upgradeReserveBuffer + stageCostApprox) {
                state.money -= stageCostApprox;
                const stageAcc = profileId === 'ahli' ? 92 : 80;
                const hOut = recordHeirloomStageOutcome(
                  hProg,
                  hProg.currentStageIndex,
                  stageAcc,
                  day,
                  false
                );
                state.heirlooms[activeId] = hOut.nextProgress;
                if (hOut.justCompleted) {
                  state.activeHeirloomIds = state.activeHeirloomIds.filter(
                    (id) => id !== activeId
                  );
                  if (!state.etalaseHeirloomIds.includes(activeId)) {
                    state.etalaseHeirloomIds.push(activeId);
                  }
                }
              }
            }
          }
        }
      }
      void computeHeirloomPassiveFocusBonus(state.heirlooms);

      const arrivals = generateDailyArrivals(day, seed, state.shoddyReturnQueue, { state });
      const classPassives = computeClassPassiveBonuses(state.classState);
      const stats = getEffectiveStats(state.ownedUpgrades, state.coffeeBuffDaysRemaining, {
        perks: state.perks,
        difficultyPreset: state.difficultyPreset,
        workshopStyle: state.workshopStyle,
        level: state.level,
        toolLoadouts: state.toolLoadouts,
        researchUnlockedNodeIds: state.researchState.unlockedNodeIds,
        classPatienceBonus: classPassives.patienceBonus,
        classXpBonusRate: classPassives.xpBonusRate,
      });
      const ambEval = computeLiveAmbience(state);
      state.ambienceScore = ambEval.score;

      let highPowerUsed = state.ownedUpgrades.some((u) => u === 'solder_digital');
      for (let i = 0; i < arrivals.length; i++) {
        if (rng() > cfg.acceptRate) continue;
        const arr = arrivals[i];

        if (arr.commissionBriefId) {
          const brief = COMMISSIONS_BY_ID[arr.commissionBriefId];
          const cachedSol = brief ? COMMISSION_CACHED_SOLUTIONS.get(brief.id) : null;
          const acceptCommProb =
            profileId === 'pemula' ? 0.45 : profileId === 'biasa' ? 0.8 : 1.0;
          if (brief && cachedSol && rng() <= acceptCommProb) {
            const designCost = calculateDesignCost(cachedSol.design);
            if (state.money >= designCost.totalEstimatedCost + 20_000) {
              state.money -= designCost.totalEstimatedCost;
              const commStars: 3 | 4 | 5 =
                profileId === 'pemula' ? 3 : profileId === 'biasa' ? 4 : 5;
              const mockOrder = {
                id: `sim_comm_${day}_${i}`,
                briefId: brief.id,
                customerId: brief.customerId,
                customerName: brief.customerName,
                createdDay: day,
                dueDay: day + brief.deadlineDays,
                agreedPay:
                  brief.basePay + (profileId === 'ahli' ? brief.negotiableBonus : 0),
                clarificationCount: 1,
                revealedAttrs: [],
                status: 'READY' as const,
                design: cachedSol.design,
                moduleAccuracies: {},
                stepIndex: cachedSol.design.selectedModules.length,
                stars: commStars,
                revisionUsed: false,
              };
              const rawCommPay = calculateCommissionPayout(mockOrder, commStars, day + 1);
              const commGross = Math.round(rawCommPay.grossTotal * stats.commissionPayBonusMultiplier);
              state.money += commGross;
              if (day <= 14) {
                totalRevenue14d += commGross;
                commissionsDone14d += 1;
              }
              state.commissionHistory.push({
                id: mockOrder.id,
                briefId: brief.id,
                title: brief.title,
                customerId: brief.customerId,
                customerName: brief.customerName,
                dayCompleted: day + 1,
                stars: commStars,
                totalEarned: commGross,
                revisionUsed: false,
              });
              continue;
            }
          }
        }

        const devTier = DEVICES[arr.deviceId]?.tier ?? 1;
        const mutator = rollOrderMutator({
          seed,
          day,
          orderNumber: day * 20 + i,
          tier: devTier,
          mutatorsEnabled: profileId !== 'pemula',
          zenMode: false,
          assistMode: false,
          difficultyPreset: state.difficultyPreset,
        });
        const order = createOrderFromDevice({
          orderId: `sim_r${runIdx}_d${day}_${i}`,
          customerId: arr.customerId,
          customerName: arr.customerId,
          deviceId: arr.deviceId,
          dueDay: day,
          isStormPayBonus: state.weather === 'THUNDERSTORM',
          storyEventId: arr.storyEventId,
          varietyContext: {
            seed,
            day,
            orderNumber: day * 20 + i,
            endlessMode: state.endlessMode,
            workshopLevel: state.level,
            modulesSeen: state.modulesSeen,
            varietyHistory: state.varietyHistory,
            specialModulesTonight: specialsTonight,
            allowedTypes: allowedModuleSet,
          },
        });
        if (mutator) {
          order.mutator = mutator;
          order.modules = order.modules.map((m) => ({ ...m, mutator }));
        }

        for (const mod of order.modules) {
          if (day <= 14) modulesEncountered14d.add(mod.type);
          if (!state.modulesSeen.includes(mod.type)) state.modulesSeen.push(mod.type);
          if (!CLASSIC_MODULE_TYPES.has(mod.type)) specialsTonight += 1;
        }
        state.varietyHistory = [
          ...state.varietyHistory,
          ...order.modules.map((m) => m.type),
        ].slice(-18);

        const challenge = rollOrderChallenge({
          seed,
          day,
          queueId: `sim_q_${runIdx}_${day}_${i}`,
          deviceId: arr.deviceId,
          ownedUpgrades: state.ownedUpgrades,
          inventory: state.inventory,
          spawnChanceBoost: 0,
        });
        if (challenge) order.challenge = challenge;

        // Biaya stok komponen yang dibutuhkan (pakai komponen segar atau scrap)
        for (const partKey of order.estimatedParts) {
          const useFresh = rng() < cfg.freshPartRate;
          if (useFresh) {
            if ((state.inventory[partKey] ?? 0) <= 0) {
              const cat = COMPONENT_CATALOG[partKey];
              const packCost = cat ? cat.price : 12_000;
              if (state.money >= packCost) {
                state.money -= packCost;
                state.inventory[partKey] =
                  (state.inventory[partKey] ?? 0) + (COMPONENT_PACK_SIZE[partKey] ?? 1);
              }
            }
            if ((state.inventory[partKey] ?? 0) > 0) {
              state.inventory[partKey] -= 1;
              order.partsUsed.push(partKey);
            } else {
              order.partsUsed.push('scrapPart');
            }
          } else {
            order.partsUsed.push('scrapPart');
          }
        }

        order.screwsRemoved = order.screwsTotal;
        order.dustLevel = Math.max(0, Math.round(rng() * cfg.dustCleanedMean));
        order.overheatCount = rng() < cfg.overheatChance ? 1 : 0;
        order.startedAtRealMs = 1_000_000;
        for (const mod of order.modules) {
          if (mod.type === 'OSCILLOSCOPE' || mod.type === 'REFLOW') highPowerUsed = true;
          mod.isDiagnosed = true;
          mod.isCompleted = true;
          mod.usedPartKey = order.partsUsed.includes('scrapPart') ? 'scrapPart' : order.partsUsed[0];
          mod.partQuality = order.partsUsed.includes('scrapPart') ? 70 : 100;
          const offset = MODULE_SKILL_OFFSET[mod.type] ?? 0;
          mod.accuracyScore = Math.round(
            clamp(
              cfg.accuracyRange[0] +
                rng() * (cfg.accuracyRange[1] - cfg.accuracyRange[0]) +
                offset,
              45,
              100
            )
          );
        }
        order.powerTested = true;

        const completedAtRealMs = rng() < cfg.challengeSuccessRate ? 1_025_000 : 1_110_000;
        const challengeResult = evaluateOrderChallenge(order, order.basePay, completedAtRealMs);

        const payout = calculateRepairPayout(order, 0, {
          flowLevel: state.flow,
          difficultyPreset: state.difficultyPreset,
          extraTipMultiplier: ambEval.tipBonusRate + stats.styleTipBonusRate,
          completedAtRealMs,
          applyCustomerTraits: true,
        });
        const mutBonus =
          payout.resultTier !== 'BOTCHED'
            ? evaluateMutatorRewardBonus(order, payout.serviceAndPartsBill, completedAtRealMs)
            : { tipBonus: 0, xpBonus: 0 };
        if (day <= 14 && order.mutator && mutBonus.tipBonus > 0) {
          mutatorsDone14d += 1;
        }

        state.money = Math.max(0, state.money + payout.netDelta + mutBonus.tipBonus);
        if (day <= 14) {
          totalRevenue14d += Math.max(
            0,
            payout.collectedServicePay + payout.tip + payout.challengeBonus + mutBonus.tipBonus
          );
        }

        state.flow = updateFlowLevel(state.flow, payout.resultTier);

        // Wawancara Gejala & Dugaan Berhadiah (opsional pada Biasa/Ahli)
        const guessChance = profileId === 'ahli' ? 0.65 : profileId === 'biasa' ? 0.35 : 0.1;
        if (rng() < guessChance) {
          buildInterviewQuestionPool({
            deviceId: arr.deviceId,
            customerId: arr.customerId,
            day,
            seed,
            queueId: order.orderId,
          });
          const validCats = getValidGuessCategoriesForDevice(arr.deviceId, order.modules);
          const pickCorrect = rng() < (profileId === 'ahli' ? 0.85 : 0.6);
          const guessRes = evaluateDiagnosticGuess({
            deviceId: arr.deviceId,
            guess: pickCorrect ? validCats[0] ?? 'SOLDER_JOINT' : 'THERMAL_OPTIC',
            orderModules: order.modules,
            seed,
            day,
          });
          if (guessRes.correct) {
            state.flow = addFlowPartial(state.flow, 0.5);
          }
        }

        // Penjualan Rak Pajangan pasif saat serah terima (maks 2/malam)
        if (payout.resultTier !== 'BOTCHED') {
          const soldCraft = pickDisplayShelfBuyerMatch({
            shelf: state.displayShelf,
            craftedItems: state.craftedItems,
            customerId: arr.customerId,
            day,
            seed,
            alreadySoldTonight: state.displaySoldTonight,
          });
          if (soldCraft) {
            const sellEarned = Math.round(soldCraft.sellPrice * stats.craftSellBonusMultiplier);
            state.money += sellEarned;
            if (day <= 14) {
              totalRevenue14d += sellEarned;
              craftSold14d += 1;
            }
            state.displaySoldTonight += 1;
            state.displayShelf = removeItemFromDisplayShelf(state.displayShelf, soldCraft.uid);
            state.craftedItems = state.craftedItems.filter((c) => c.uid !== soldCraft.uid);
          }
        }

        const xp = Math.round(
          calculateRepairXp({
            tier: order.tier,
            resultTier: payout.resultTier,
            challengeCompleted: challengeResult.completed,
            challengeXpBonus: challengeResult.xpBonus + mutBonus.xpBonus,
            xpMultiplier: stats.styleXpBonusMultiplier,
          }) * getMomentumMultiplier(payout.resultTier === 'MASTERWORK' ? 2 : 0)
        );
        const xpRes = applyXpAward(state.xp, state.level, state.skillPoints, xp);
        state.xp = xpRes.nextXp;
        state.level = xpRes.nextLevel;
        state.skillPoints = xpRes.nextSkillPoints;

        const memEval = evaluateMemoryUnlocks({
          order,
          resultTier: payout.resultTier,
          challengeCompleted: challengeResult.completed,
          unlockedIds: state.memoriesUnlocked,
          secretChance: stats.secretMemoryChance,
          seed,
          day,
        });
        state.memoriesUnlocked = memEval.nextUnlockedIds;
      }

      // 1 Kejadian Malam gang per malam
      const gangBonuses = computeNeighborhoodBonuses(state.neighborhoodWarmth);
      const ev = pickNextNightEvent({
        day,
        seed,
        weather: state.weather,
        isWeekendRush: state.isWeekendRush,
        nightEventsShownTonight: 0,
        lastNightEventId: state.lastNightEventId,
        nightEventHistory: state.nightEventHistory,
        positiveBias: Math.min(GANG_WARMTH_BALANCE.maxPositiveEventBias, gangBonuses.positiveEventBias),
      });
      state.lastNightEventId = ev.id;
      if (!state.nightEventHistory.includes(ev.id)) state.nightEventHistory.push(ev.id);
      if (day <= 14) nightEvents14d += 1;
      const evChoice = ev.choices[0];
      if (evChoice) {
        state.money = Math.max(0, state.money + (evChoice.moneyDelta ?? 0));
        if (evChoice.warmthSpot && evChoice.warmthDelta) {
          state.neighborhoodWarmth = applySpotWarmth(
            state.neighborhoodWarmth,
            evChoice.warmthSpot,
            evChoice.warmthDelta
          );
        }
      }

      // Listrik harian
      const elec = calculateDailyElectricity(state.ownedUpgrades, highPowerUsed);
      state.money = Math.max(0, state.money - elec);

      // Fase 12: Tawaran Kasus Misteri ("Berkas Gang") tanpa eksploit uang
      const caseOffer = rollCaseOfferForNight({
        state,
        catalog: MYSTERY_CASES_CATALOG,
        hasMainStoryArcTonight: day === 7 || day === 14,
      });
      if (caseOffer && profileId !== 'pemula') {
        const ac = createActiveMysteryCase(caseOffer, day);
        const solved = submitCaseDeduction(ac, caseOffer, caseOffer.correctHypothesisId);
        state.casesSolved.push({
          caseId: caseOffer.id,
          daySolved: day,
          viaDeduction: solved.isCorrect,
          wrongGuesses: 0,
          evidenceUsedCount: 2,
        });
        state.lastCaseOfferDay = day;
      }

      // Fase 12: Peristiwa Langit opsional
      const skyEv = rollSkyEventForNight({
        seed,
        day,
        lastSkyEventDay: state.lastSkyEventDay,
        skyEventsSeen: state.skyEventsSeen,
      });
      if (skyEv) {
        state.lastSkyEventDay = day;
        if (!state.skyEventsSeen.includes(skyEv.id)) {
          state.skyEventsSeen.push(skyEv.id);
        }
      }

      // Fase 12: Lomba Servis Bang Jarot (Malam Minggu / Endless, nol taruhan kas)
      const rivalAvail = isRivalMatchAvailableToday({
        day,
        endlessMode: state.endlessMode,
        hasActiveSeason: false,
        lastMatchDay: state.rivalState.lastMatchDay,
      });
      if (rivalAvail.available && profileId !== 'pemula' && day % 7 === 0) {
        const rounds = generateRivalMatchRounds(seed, day, state.rivalState.matchesPlayed, state.level);
        const style = pickRivalStyleForDay(seed, day, state.rivalState.matchesPlayed);
        const comparisons = rounds.map(
          (r) =>
            scoreAndCompareRivalRound({
              roundSpec: r,
              playerQ: profileId === 'ahli' ? 91 : 80,
              playerDurationSec: profileId === 'ahli' ? 14 : 18,
              playerCleanliness: 92,
              recentPlayerQ: state.rivalState.recentPlayerQ,
              style,
              recordedAtDay: day,
            }).comparison
        );
        const mOut = evaluateRivalMatchOutcome({
          stateBefore: state.rivalState,
          rounds: comparisons,
          style,
          day,
          seed,
          isSeasonMatch: false,
        });
        state.rivalState = mOut.nextRivalState;
      }

        // Fase 12: Pameran Gang Endless (H16 & H20, nol uang eksploit)
      if (profileId !== 'pemula' && (day === 16 || day === 20)) {
        const items = collectEligibleExhibitionItems(state, state.photoAlbum);
        if (items.length > 0) {
          const exOut = evaluateExhibitionShow({
            state,
            themeId: 'cahaya_hujan',
            slots: items.slice(0, 6),
            seed: seed + day,
          });
          state.exhibitionState.exhibitionsHeld += 1;
          if (!state.exhibitionState.ribbonsEarned.includes(exOut.entry.ribbonId)) {
            state.exhibitionState.ribbonsEarned.push(exOut.entry.ribbonId);
          }
        }
      }

      // Fase 13: Ujian Sertifikasi opsional (nol hadiah uang, batas keahlian)
      if (profileId !== 'pemula') {
        const nextExam = EXAM_CATALOG.find(
          (ex) =>
            state.level >= ex.unlockLevel &&
            !state.examState.records[ex.id]?.passedDay
        );
        if (nextExam && day >= 6) {
          const baseAcc = profileId === 'ahli' ? 93 : 81;
          const ev = computeExamScore({
            moduleAccuracies: nextExam.modules.map(() => baseAcc),
            cleanlinessScores: nextExam.modules.map(() => 95),
            efficiencyScores: nextExam.modules.map(() => baseAcc),
            includesMiniCase: nextExam.includesMiniCase,
            miniCaseCorrect: true,
            usedFriendlyAssist: false,
          });
          if (ev.passed) {
            state.examState.records[nextExam.id] = {
              examId: nextExam.id,
              bestScore: ev.finalScore,
              bestGrade: ev.grade,
              attempts: 1,
              passedDay: day,
              friendlyAssistUsed: false,
            };
          }
        }
      }

      // Fase 13: Jam Hantu 02:00 langka (1 per 10-14 malam setelah Hari 8 saat Suasana >= 50)
      if (
        shouldTriggerNightGuestTonight({
          seed,
          day,
          weather: state.weather,
          ambienceScore: Math.max(state.ambienceScore, computeLiveAmbience(state).score),
          isWeekend: state.isWeekendRush,
          lastGuestDay: state.nightGuestState.lastGuestDay,
        })
      ) {
        const prevNg =
          state.nightGuestState.guestHistory[state.nightGuestState.guestHistory.length - 1]
            ?.guestId ?? null;
        const ng = pickEligibleNightGuest({
          seed,
          day,
          guestsMetIds: state.nightGuestState.guestsMetIds,
          guestArcStages: state.nightGuestState.guestArcStages,
          previousGuestId: prevNg,
        });
        if (!state.nightGuestState.guestsMetIds.includes(ng.id)) {
          state.nightGuestState.guestsMetIds.push(ng.id);
        }
        state.nightGuestState.guestArcStages[ng.id] = getNextNightGuestActStage(
          state.nightGuestState.guestArcStages[ng.id]
        );
        state.nightGuestState.lastGuestDay = day;
        state.nightGuestState.guestsServedTotal += 1;
        state.nightGuestState.guestHistory.push({
          guestId: ng.id,
          day,
          qualityTier: profileId === 'ahli' ? 'MASTERWORK' : 'FUNCTIONAL',
        });
      }

      if (day === 7) {
        const rent7 = calculateRentDue(7, state.debt, false, state.difficultyPreset, 0);
        if (state.money >= rent7) {
          state.money -= rent7;
          day7Passes++;
        } else {
          const shortfall = rent7 - state.money;
          state.money = 0;
          state.debt += calculateLandlordLoanDebt(shortfall);
        }
      }

      if (day === 14) {
        const rent14 = calculateRentDue(14, state.debt, false, state.difficultyPreset, 0);
        if (state.money >= rent14) {
          state.money -= rent14;
          state.debt = 0;
          day14Passes++;
        }
        sumRevenue14d += totalRevenue14d;
        sumEndingMoney14d += state.money;
        sumUpgrades += state.ownedUpgrades.length;
        sumLevel += state.level;
        sumMemories += state.memoriesUnlocked.length;
        sumDistinctModules += modulesEncountered14d.size;
        sumMutators += mutatorsDone14d;
        sumCraftSold += craftSold14d;
        sumCommissions += commissionsDone14d;
        sumNightEvents += nightEvents14d;
        sumWarmth += computeNeighborhoodBonuses(state.neighborhoodWarmth).totalWarmth;
        sumCasesSolved14d += state.casesSolved.length;
        sumDayEarnings14d += dayEarnings14d;
        sumResearchNodes14d += state.researchState.unlockedNodeIds.length;
        if (state.money < minEnd) minEnd = state.money;
        if (state.money > maxEnd) maxEnd = state.money;
      }

      if (day === 21) {
        sumHeirloomsDone21d += state.etalaseHeirloomIds.length;
        sumRivalMatches21d += state.rivalState.matchesPlayed;
        sumExhibitions21d += state.exhibitionState.exhibitionsHeld;
        sumSkyEvents21d += state.skyEventsSeen.length;
        sumExamsPassed21d += Object.values(state.examState.records).filter(
          (r) => r && r.passedDay !== null
        ).length;
        sumNightGuests21d += state.nightGuestState.guestsServedTotal;
        sumFestivalsHeld21d += state.festivalState.festivalsHeldCount;
        sumClassSessions21d += state.classState.sessionsHeldTotal;
        const rent21 = calculateRentDue(21, state.debt, true, state.difficultyPreset, 0);
        if (state.money >= rent21) {
          state.money -= rent21;
          day21Passes++;
        }
      }
    }
  }

  return {
    profile: profileId,
    label: cfg.label,
    runs,
    day7RentPassRate: Math.round((day7Passes / runs) * 1000) / 10,
    day14RentPassRate: Math.round((day14Passes / runs) * 1000) / 10,
    endlessDay21PassRate: Math.round((day21Passes / runs) * 1000) / 10,
    avgTotalRevenue14d: Math.round(sumRevenue14d / runs),
    avgNetEndingMoney14d: Math.round(sumEndingMoney14d / runs),
    avgUpgradesOwned: Math.round((sumUpgrades / runs) * 10) / 10,
    avgLevelReached: Math.round((sumLevel / runs) * 10) / 10,
    avgMemoriesUnlocked: Math.round((sumMemories / runs) * 10) / 10,
    avgDistinctModules14d: Math.round((sumDistinctModules / runs) * 10) / 10,
    avgMutatorsCompleted14d: Math.round((sumMutators / runs) * 10) / 10,
    avgCraftSold14d: Math.round((sumCraftSold / runs) * 10) / 10,
    avgCommissions14d: Math.round((sumCommissions / runs) * 10) / 10,
    avgNightEvents14d: Math.round((sumNightEvents / runs) * 10) / 10,
    avgGangWarmth14d: Math.round((sumWarmth / runs) * 10) / 10,
    avgHeirloomsDone21d: Math.round((sumHeirloomsDone21d / runs) * 10) / 10,
    avgCasesSolved14d: Math.round((sumCasesSolved14d / runs) * 10) / 10,
    avgRivalMatches21d: Math.round((sumRivalMatches21d / runs) * 10) / 10,
    avgExhibitions21d: Math.round((sumExhibitions21d / runs) * 10) / 10,
    avgSkyEvents21d: Math.round((sumSkyEvents21d / runs) * 10) / 10,
    avgDayEarnings14d: Math.round(sumDayEarnings14d / runs),
    avgExamsPassed21d: Math.round((sumExamsPassed21d / runs) * 10) / 10,
    avgNightGuests21d: Math.round((sumNightGuests21d / runs) * 10) / 10,
    avgResearchNodes14d: Math.round((sumResearchNodes14d / runs) * 10) / 10,
    avgFestivalsHeld21d: Math.round((sumFestivalsHeld21d / runs) * 10) / 10,
    avgClassSessions21d: Math.round((sumClassSessions21d / runs) * 10) / 10,
    minEndingMoney14d: Number.isFinite(minEnd) ? minEnd : 0,
    maxEndingMoney14d: Number.isFinite(maxEnd) ? maxEnd : 0,
  };
}

export function simulateWorkshopStylesComparison(runsPerStyle = 200) {
  const results = WORKSHOP_STYLES.map((st) => {
    const summary = simulateProfileRuns('biasa', runsPerStyle, { workshopStyle: st.id });
    return {
      styleId: st.id,
      label: st.name,
      avgTotalRevenue14d: summary.avgTotalRevenue14d,
      day14RentPassRate: summary.day14RentPassRate,
      endlessDay21PassRate: summary.endlessDay21PassRate,
    };
  });
  const revs = results.map((r) => r.avgTotalRevenue14d);
  const minRev = Math.min(...revs);
  const maxRev = Math.max(...revs);
  const maxVsMinRatio = minRev > 0 ? Math.round((maxRev / minRev) * 1000) / 1000 : 1;
  return {
    runsPerStyle,
    styles: results,
    minRev,
    maxRev,
    maxVsMinRatio,
    styleSpreadWithin15Pct: maxVsMinRatio <= 1.15,
  };
}

export function runAllEconomySimulations(runsPerProfile = 500) {
  const pemula = simulateProfileRuns('pemula', runsPerProfile);
  const biasa = simulateProfileRuns('biasa', runsPerProfile);
  const ahli = simulateProfileRuns('ahli', runsPerProfile);
  const stylesComparison = simulateWorkshopStylesComparison(Math.min(200, runsPerProfile));

  const ahliVsBiasaRatio =
    biasa.avgTotalRevenue14d > 0
      ? Math.round((ahli.avgTotalRevenue14d / biasa.avgTotalRevenue14d) * 100) / 100
      : 0;

  const scenariosBalanced24 =
    SCENARIOS_CATALOG.length === 24 &&
    SCENARIOS_CATALOG.every((sc) => {
      const rep = simulateScenarioBotRates(sc, 80);
      return (
        rep.biasaStar1Rate >= 0.8 &&
        rep.biasaStar2Rate >= 0.4 &&
        rep.ahliStar3Rate >= 0.4 &&
        rep.pemulaStar3Rate < 0.1
      );
    });

  return {
    runsPerProfile,
    profiles: { pemula, biasa, ahli },
    stylesComparison,
    checks: {
      biasaDay14Gte70: biasa.day14RentPassRate >= 70,
      pemulaDay14Gte35: pemula.day14RentPassRate >= 35,
      ahliDay14Gte95: ahli.day14RentPassRate >= 95,
      ahliVsBiasaRatio,
      ahliWithin160PctOfBiasa: ahliVsBiasaRatio <= 1.6,
      styleSpreadWithin15Pct: stylesComparison.styleSpreadWithin15Pct,
      scenariosBalanced24,
      dayEarningsBoundedWithinCap:
        ahli.avgDayEarnings14d <= DAY_PHASE_BALANCE.dailyEarningsCap * 14,
    },
  };
}

// Hindari pemborosan konstanta unused pada type-check
void ECONOMY_BALANCE;
