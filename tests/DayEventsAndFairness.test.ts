import { describe, expect, it } from 'vitest';
import { DAY_PHASE_BALANCE } from '../src/data/balance';
import { DAY_EVENTS, validateDayEventsCatalog } from '../src/data/dayEvents';
import { DAY_LOCATIONS } from '../src/data/dayLocations';
import {
  computeDayDeliveryReward,
  computeDayNeighborHelpReward,
  computeLocalShopPrice,
  initializeDayPhaseForDay,
  rollDayEventForLocation,
} from '../src/engine/DayPhaseEngine';
import { rollScavengeLoot } from '../src/engine/games/ScavengeEngine';
import { useGameStore } from '../src/store/useGameStore';
import { RepairOrder } from '../src/types/game';

describe('Kejadian Siang (>=30) & Keadilan Ekonomi Siang (M6)', () => {
  it('validasi otomatis 32 kejadian siang lolos 100% tanpa ID duplikat, referensi rusak, atau hukuman', () => {
    const res = validateDayEventsCatalog();
    expect(res.valid).toBe(true);
    expect(res.errors).toEqual([]);
    expect(DAY_EVENTS.length).toBeGreaterThanOrEqual(30);
  });

  it('maksimal 1 kejadian per lokasi per hari dan resolusi kejadian di store tidak dapat diklaim ganda', () => {
    const store = useGameStore.getState();
    store.startNewGame('NORMAL');
    store.proceedToNextDay();

    const first = rollDayEventForLocation({
      dayPhase: useGameStore.getState().dayPhase,
      locationId: 'kedai_sari',
      seed: 2026,
      totalWarmth: 12,
      seasonActive: true,
      forceRoll: true,
    });
    expect(first).not.toBeNull();

    // Inject kejadian ke kedai_sari lalu pastikan roll ke lokasi sama mengembalikan null & klaim ganda ditolak
    useGameStore.setState((s) => ({
      dayPhase: {
        ...s.dayPhase,
        eventsTriggeredTodayByLocation: {
          ...s.dayPhase.eventsTriggeredTodayByLocation,
          kedai_sari: first!.id,
        },
      },
    }));

    expect(
      rollDayEventForLocation({
        dayPhase: useGameStore.getState().dayPhase,
        locationId: 'kedai_sari',
        seed: 2026,
        totalWarmth: 12,
        seasonActive: true,
        forceRoll: true,
      })
    ).toBeNull();

    const resolved1 = useGameStore
      .getState()
      .resolveDayEventChoice('kedai_sari', first!.id, first!.choices[0].id);
    expect(resolved1).not.toBeNull();

    // Klaim ulang wajib gagal (null)
    const resolved2 = useGameStore
      .getState()
      .resolveDayEventChoice('kedai_sari', first!.id, first!.choices[1].id);
    expect(resolved2).toBeNull();

    // Hari berikutnya riset bersih
    const nextDp = initializeDayPhaseForDay({
      day: 3,
      seed: 2026,
      nightWeather: 'DRIZZLE',
      level: 3,
      ambienceScore: 50,
      ladderPoints: 10,
      prevDayPhase: useGameStore.getState().dayPhase,
    });
    expect(nextDp.eventsTriggeredTodayByLocation.kedai_sari).toBeUndefined();
    expect(nextDp.dayEventsSeenHistory).toContain(first!.id);
  });

  it('tidak ada aktivitas siang yang dominan ekstrem dan melewatkan siang nol efek ke alur 14 hari', () => {
    // Simulasi 50 hari membandingkan hasil uang/nilai per slot agar siang bukan eksploit uang tercepat
    let totalHelpPay = 0;
    let totalDeliveryTip = 0;
    let totalScavengeSavings = 0;
    let totalLocalSavings = 0;

    for (let d = 2; d <= 51; d += 1) {
      const help = computeDayNeighborHelpReward(85, DAY_PHASE_BALANCE.dailyEarningsCap);
      totalHelpPay += help.pay;

      const dummyReady: RepairOrder = {
        orderId: `ord_${d}`,
        customerId: 'gen_1',
        customerName: 'Warga',
        deviceId: 'radio_saku',
        deviceName: 'Radio Saku',
        tier: 1,
        basePay: 40_000,
        dueDay: d,
        screwsTotal: 2,
        screwsRemoved: 2,
        dustLevel: 0,
        overheatCount: 0,
        modules: [],
        status: 'READY',
        symptomText: 'Mati',
        estimatedParts: ['resistor'],
        partsUsed: ['resistor'],
        isDiscounted: false,
        isCarryOver: true,
        powerTested: true,
      };
      const del = computeDayDeliveryReward(dummyReady, DAY_PHASE_BALANCE.dailyEarningsCap, d, 505);
      totalDeliveryTip += del.tip;

      const loot = rollScavengeLoot({
        day: d,
        seed: 505,
        accuracy: 85,
        variant: 'TUMPUKAN_KARDUS',
      });
      totalScavengeSavings += loot.parts.length * 4_500;

      const discPrice = computeLocalShopPrice('capacitor', {});
      totalLocalSavings += Math.max(0, 12_000 - discPrice);
    }

    const avgHelp = totalHelpPay / 50;
    const avgDelivery = totalDeliveryTip / 50;
    const avgScavenge = totalScavengeSavings / 50;
    const avgLocal = totalLocalSavings / 50;

    // Tidak ada aktivitas kas siang yang melampaui batas wajar per slot (~Rp15.000) atau jadi jalan pintas kekayaan
    expect(avgHelp).toBeLessThanOrEqual(DAY_PHASE_BALANCE.neighborHelpPay);
    expect(avgDelivery).toBeLessThanOrEqual(DAY_PHASE_BALANCE.deliveryTipMax);
    expect(avgScavenge).toBeLessThanOrEqual(15_000);
    expect(avgLocal).toBeLessThanOrEqual(12_000);
    expect(DAY_LOCATIONS.some((l) => !l.closedInHeavyRain && !l.requiresSeasonOrEndless)).toBe(true);

    // Pastikan melewatkan siang sepanjang Hari 2-14 membiarkan alur utama tetap utuh ke Hari 14
    const st = useGameStore.getState();
    st.startNewGame('NORMAL');
    for (let day = 2; day <= 14; day += 1) {
      useGameStore.getState().proceedToNextDay();
      if (useGameStore.getState().phase === 'DAY_PHASE') {
        useGameStore.getState().skipDayPhaseToMorningPrep();
      }
      expect(useGameStore.getState().phase).toBe('MORNING_PREP');
      useGameStore.getState().openShopNightShift();
      expect(useGameStore.getState().phase).toBe('NIGHT_SHIFT');
      useGameStore.getState().closeShopToLedger();
    }
    expect(useGameStore.getState().day).toBe(14);
  });
});
