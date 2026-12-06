import {
  COMPONENT_PACK_SIZE,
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
import { DEVICES } from '../src/data/devices';
import {
  calculateDailyElectricity,
  calculateLandlordLoanDebt,
  calculateRentDue,
  calculateRepairPayout,
} from '../src/engine/EconomyEngine';
import { evaluateOrderChallenge, rollOrderChallenge } from '../src/engine/ChallengeEngine';
import { createOrderFromDevice, generateDailyArrivals } from '../src/engine/DayScheduler';
import { getNextDayStartingFlow, updateFlowLevel } from '../src/engine/FlowEngine';
import { applyXpAward, calculateRepairXp } from '../src/engine/LevelEngine';
import { evaluateMemoryUnlocks } from '../src/engine/MemoryEngine';
import { evaluateMutatorRewardBonus, rollOrderMutator } from '../src/engine/MutatorEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';
import { getWeatherForDay, isWeekendNight } from '../src/engine/WeatherEngine';
import { MiniGameType, UpgradeId } from '../src/types/game';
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

export function simulateProfileRuns(
  profileId: BotProfileId,
  runs = 500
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
  let minEnd = Number.POSITIVE_INFINITY;
  let maxEnd = Number.NEGATIVE_INFINITY;
  const allowedModuleSet = new Set<MiniGameType>(ALL_WORKBENCH_MODULE_TYPES);

  for (let runIdx = 0; runIdx < runs; runIdx++) {
    const seed = 10_000 + runIdx * 97 + profileId.charCodeAt(0) * 13;
    const rng = createSeededRng(seed);
    const state = createInitialGameState(seed);

    let totalRevenue14d = 0;
    let mutatorsDone14d = 0;
    const modulesEncountered14d = new Set<MiniGameType>();

    for (let day = 1; day <= 21; day++) {
      state.day = day;
      state.endlessMode = day > 14;
      state.weather = getWeatherForDay(day, seed, state.endlessMode, state.weatherByDay);
      state.weatherByDay[day] = state.weather;
      state.isWeekendRush = isWeekendNight(day, state.endlessMode);
      state.flow = getNextDayStartingFlow(state.flow);
      state.focus = FOCUS_BALANCE.startingNightFocus;
      let specialsTonight = 0;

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

      const arrivals = generateDailyArrivals(day, seed, state.shoddyReturnQueue, { state });
      const stats = getEffectiveStats(state.ownedUpgrades, state.coffeeBuffDaysRemaining, {
        perks: state.perks,
        difficultyPreset: state.difficultyPreset,
      });

      let highPowerUsed = state.ownedUpgrades.some((u) => u === 'solder_digital');
      for (let i = 0; i < arrivals.length; i++) {
        if (rng() > cfg.acceptRate) continue;
        const arr = arrivals[i];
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
        const xp = calculateRepairXp({
          tier: order.tier,
          resultTier: payout.resultTier,
          challengeCompleted: challengeResult.completed,
          challengeXpBonus: challengeResult.xpBonus + mutBonus.xpBonus,
        });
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

      // Listrik harian
      const elec = calculateDailyElectricity(state.ownedUpgrades, highPowerUsed);
      state.money = Math.max(0, state.money - elec);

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
        if (state.money < minEnd) minEnd = state.money;
        if (state.money > maxEnd) maxEnd = state.money;
      }

      if (day === 21) {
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
    minEndingMoney14d: Number.isFinite(minEnd) ? minEnd : 0,
    maxEndingMoney14d: Number.isFinite(maxEnd) ? maxEnd : 0,
  };
}

export function runAllEconomySimulations(runsPerProfile = 500) {
  const pemula = simulateProfileRuns('pemula', runsPerProfile);
  const biasa = simulateProfileRuns('biasa', runsPerProfile);
  const ahli = simulateProfileRuns('ahli', runsPerProfile);

  const ahliVsBiasaRatio =
    biasa.avgTotalRevenue14d > 0
      ? Math.round((ahli.avgTotalRevenue14d / biasa.avgTotalRevenue14d) * 100) / 100
      : 0;

  return {
    runsPerProfile,
    profiles: { pemula, biasa, ahli },
    checks: {
      biasaDay14Gte70: biasa.day14RentPassRate >= 70,
      pemulaDay14Gte35: pemula.day14RentPassRate >= 35,
      ahliDay14Gte95: ahli.day14RentPassRate >= 95,
      ahliVsBiasaRatio,
      ahliWithin160PctOfBiasa: ahliVsBiasaRatio <= 1.6,
    },
  };
}

// Hindari pemborosan konstanta unused pada type-check
void ECONOMY_BALANCE;
