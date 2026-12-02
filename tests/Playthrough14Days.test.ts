import { describe, expect, it } from 'vitest';
import { ParticlePool } from '../src/art/Particles';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import { STORY_FLAGS } from '../src/data/storyFlags';
import { ECONOMY_BALANCE } from '../src/data/balance';
import {
  activateBlackout,
  applyBlackoutSuccess,
  scheduleBlackoutForNight,
} from '../src/engine/BlackoutEngine';
import { petCatBaut, stepCatState } from '../src/engine/CatEngine';
import {
  createOrderFromDevice,
  generateDailyArrivals,
} from '../src/engine/DayScheduler';
import {
  calculateDailyElectricity,
  calculateRepairPayout,
} from '../src/engine/EconomyEngine';
import { composeEpilogue } from '../src/engine/EndingEngine';
import { createInitialGameState, parseAndValidateSave, serializeSave } from '../src/engine/SaveManager';
import { SAVE_VERSION } from '../src/data/balance';
import { applyEffects, evaluateEnding, resolveDialogue } from '../src/engine/StoryEngine';
import { evaluateTutorialProgress } from '../src/engine/TutorialEngine';
import { getWeatherForDay, isWeekendNight } from '../src/engine/WeatherEngine';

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
});
