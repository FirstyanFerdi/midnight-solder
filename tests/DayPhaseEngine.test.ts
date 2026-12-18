import { describe, expect, it } from 'vitest';
import { DAY_PHASE_BALANCE } from '../src/data/balance';
import {
  DAY_LOCATIONS,
  validateDayLocationsCatalog,
} from '../src/data/dayLocations';
import {
  buildDaySummaryLog,
  canSpendDaySlot,
  computeDaySlotsMax,
  consumeDaySlot,
  deriveDayWeather,
  getAvailableDayLocations,
  initializeDayPhaseForDay,
  rollLocalShopOffers,
  visitDayLocation,
} from '../src/engine/DayPhaseEngine';
import { useGameStore } from '../src/store/useGameStore';

describe('DayPhaseEngine & Katalog Lokasi Siang (M4)', () => {
  it('katalog lokasi memenuhi minimal 8 lokasi dan hujan deras tidak memblokir seluruh gang', () => {
    const val = validateDayLocationsCatalog();
    expect(val.valid).toBe(true);
    expect(val.errors).toHaveLength(0);
    expect(DAY_LOCATIONS.length).toBeGreaterThanOrEqual(8);

    const openHeavyRain = getAvailableDayLocations({
      weather: 'HUJAN_DERAS',
      seasonActive: false,
      endlessMode: false,
    });
    expect(openHeavyRain.some((l) => l.accessible)).toBe(true);
    expect(openHeavyRain.filter((l) => l.accessible).length).toBeGreaterThanOrEqual(6);
  });

  it('perhitungan slot siang, cuaca deterministik, dan stok lokal selalu berbatas & konsisten', () => {
    expect(
      computeDaySlotsMax({ level: 1, ambienceScore: 20, ladderPoints: 0 })
    ).toBe(DAY_PHASE_BALANCE.baseSlots);
    expect(
      computeDaySlotsMax({ level: 10, ambienceScore: 95, ladderPoints: 999 })
    ).toBe(DAY_PHASE_BALANCE.baseSlots + DAY_PHASE_BALANCE.maxBonusSlots);

    const w1 = deriveDayWeather('HEAVY_RAIN', 4, 2026);
    const w2 = deriveDayWeather('HEAVY_RAIN', 4, 2026);
    expect(w1).toBe(w2);

    const offers = rollLocalShopOffers(4, 2026);
    const totalUnits = Object.values(offers).reduce((s, n) => s + (n ?? 0), 0);
    expect(totalUnits).toBeGreaterThan(0);
    expect(totalUnits).toBeLessThanOrEqual(DAY_PHASE_BALANCE.localDailyPartCap);
  });

  it('mengunjungi simpul gratis tanpa memakan slot dan batas slot harian ditaati', () => {
    let dp = initializeDayPhaseForDay({
      day: 3,
      seed: 777,
      nightWeather: 'DRIZZLE',
      level: 2,
      ambienceScore: 40,
      ladderPoints: 0,
    });
    expect(dp.slotsMax).toBe(4);
    expect(dp.slotsUsed).toBe(0);

    const v1 = visitDayLocation(dp, 'pos_ronda');
    expect(v1.ok).toBe(true);
    dp = v1.nextDayPhase;
    const v2 = visitDayLocation(dp, 'kios_fotokopi');
    expect(v2.ok).toBe(true);
    dp = v2.nextDayPhase;
    expect(dp.slotsUsed).toBe(0);
    expect(dp.visitedLocationIds).toEqual(['pos_ronda', 'kios_fotokopi']);

    for (let i = 0; i < 4; i += 1) {
      expect(canSpendDaySlot(dp)).toBe(true);
      const res = consumeDaySlot(dp, {
        locationId: 'pos_ronda',
        activity: 'HANGOUT',
        summary: `Aktivitas ${i + 1}`,
        moneyEarned: 4_000,
      });
      expect(res.ok).toBe(true);
      dp = res.nextDayPhase;
    }
    expect(dp.slotsUsed).toBe(4);
    expect(dp.fourSlotDaysCount).toBe(1);
    expect(canSpendDaySlot(dp)).toBe(false);
    expect(
      consumeDaySlot(dp, {
        locationId: 'kedai_sari',
        activity: 'HANGOUT',
        summary: 'Ekstra gagal',
      }).ok
    ).toBe(false);

    const nextDp = initializeDayPhaseForDay({
      day: 4,
      seed: 777,
      nightWeather: 'HEAVY_RAIN',
      level: 2,
      ambienceScore: 40,
      ladderPoints: 0,
      prevDayPhase: dp,
    });
    expect(nextDp.slotsUsed).toBe(0);
    expect(nextDp.lastCompletedDayLog?.day).toBe(3);
    expect(nextDp.lastCompletedDayLog?.slotsUsed).toBe(4);
    expect(buildDaySummaryLog(dp).earnedMoney).toBe(16_000);
  });

  it('store proceedToNextDay menuju DAY_PHASE dari hari ke-2 dan Langsung ke Sore nol penalti', () => {
    const st = useGameStore.getState();
    st.startNewGame('NORMAL');
    useGameStore.setState({ money: 120_000, reputation: 12, focus: 88 });

    st.proceedToNextDay();
    const afterNext = useGameStore.getState();
    expect(afterNext.day).toBe(2);
    expect(afterNext.phase).toBe('DAY_PHASE');

    expect(afterNext.visitDayNode('warung_rokok')).toBe(true);
    expect(useGameStore.getState().dayPhase.currentLocationId).toBe('warung_rokok');

    afterNext.skipDayPhaseToMorningPrep();
    const inMorning = useGameStore.getState();
    expect(inMorning.phase).toBe('MORNING_PREP');
    expect(inMorning.money).toBe(120_000);
    expect(inMorning.reputation).toBe(12);
    expect(inMorning.focus).toBe(88);

    inMorning.reenterDayPhaseFromMorningPrep();
    expect(useGameStore.getState().phase).toBe('DAY_PHASE');

    // Jika showDaytime false, langsung ke MORNING_PREP
    useGameStore.getState().updateSettings({ showDaytime: false });
    useGameStore.getState().proceedToNextDay();
    expect(useGameStore.getState().phase).toBe('MORNING_PREP');
  });
});
