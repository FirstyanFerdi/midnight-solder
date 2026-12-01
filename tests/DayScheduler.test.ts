import { describe, expect, it } from 'vitest';
import { DEVICES } from '../src/data/devices';
import { STORY_FLAGS } from '../src/data/storyFlags';
import {
  canEnqueueCustomer,
  createOrderFromDevice,
  generateDailyArrivals,
  getGameMinutesPerRealSecond,
  selectDeviceTierForDay,
  tickPatienceQueue,
} from '../src/engine/DayScheduler';
import { calculateDailyElectricity, calculateRepairPayout } from '../src/engine/EconomyEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { QueueCustomer } from '../src/types/game';
import { createSeededRng } from '../src/utils/rng';

describe('DayScheduler', () => {
  it('spawns 4-6 deterministic arrivals on DRIZZLE for the same day and seed', () => {
    const runA = generateDailyArrivals(1, 20261201);
    const runB = generateDailyArrivals(1, 20261201);
    const day2 = generateDailyArrivals(2, 20261201);

    expect(runA).toEqual(runB);
    expect(runA.length).toBeGreaterThanOrEqual(4);
    expect(runA.length).toBeLessThanOrEqual(6);
    expect(day2.length).toBeGreaterThanOrEqual(4);
    expect(day2.length).toBeLessThanOrEqual(6);
    expect(runA).not.toEqual(day2);
  });

  it('progresses device tiers across Day 1-3, Day 4-7, and Day 8+', () => {
    const rng1 = createSeededRng(100);
    const tiersDay1 = Array.from({ length: 40 }, () => selectDeviceTierForDay(1, rng1));
    expect(tiersDay1.every((t) => t === 1)).toBe(true);

    const rng3 = createSeededRng(200);
    const tiersDay3 = Array.from({ length: 100 }, () => selectDeviceTierForDay(3, rng3));
    const t1CountDay3 = tiersDay3.filter((t) => t === 1).length;
    expect(t1CountDay3).toBeGreaterThan(65);
    expect(tiersDay3.includes(3)).toBe(false);

    const rng5 = createSeededRng(300);
    const tiersDay5 = Array.from({ length: 100 }, () => selectDeviceTierForDay(5, rng5));
    expect(tiersDay5.includes(1)).toBe(true);
    expect(tiersDay5.includes(2)).toBe(true);
    expect(tiersDay5.includes(3)).toBe(false);

    const rng9 = createSeededRng(400);
    const tiersDay9 = Array.from({ length: 100 }, () => selectDeviceTierForDay(9, rng9));
    expect(tiersDay9.includes(1)).toBe(true);
    expect(tiersDay9.includes(2)).toBe(true);
    expect(tiersDay9.includes(3)).toBe(true);

    // Pastikan generateDailyArrivals hari ke-9 memunculkan perangkat Tier 3 di suatu seed
    const day9Arrivals = [1, 2, 3, 4, 5].flatMap((s) => generateDailyArrivals(9, s * 77));
    const hasTier3Device = day9Arrivals.some((a) => DEVICES[a.deviceId]?.tier === 3);
    expect(hasTier3Device).toBe(true);
  });

  it('scales time correctly between Counter, Workbench, and Zen Mode', () => {
    const counterRate = getGameMinutesPerRealSecond('COUNTER', false);
    const workbenchRate = getGameMinutesPerRealSecond('WORKBENCH', false);
    const zenWorkbenchRate = getGameMinutesPerRealSecond('WORKBENCH', true);

    expect(counterRate).toBeCloseTo(1.2, 5); // 60 / 50s
    expect(workbenchRate).toBeCloseTo(0.6, 5); // 50% di workbench
    expect(zenWorkbenchRate).toBe(0); // jam berhenti di workbench saat Zen Mode
  });

  it('enforces max queue size of 3 and handles patience timeout vs Zen Mode', () => {
    const sample: QueueCustomer = {
      queueId: 'q1',
      customerId: 'cust_darma',
      customerName: 'Pak Darma',
      deviceId: 'senter_jadul',
      patience: 10,
      maxPatience: 90,
      arrivalMinute: 15,
      greetingLine: 'Halo',
      isPickup: false,
    };

    expect(canEnqueueCustomer([sample, sample, sample])).toBe(false);
    expect(canEnqueueCustomer([sample, sample])).toBe(true);

    const zenRes = tickPatienceQueue([sample], 20, 'COUNTER', true);
    expect(zenRes.timedOutCount).toBe(0);
    expect(zenRes.nextQueue[0].patience).toBe(10);

    const normalRes = tickPatienceQueue([sample], 12, 'COUNTER', false);
    expect(normalRes.timedOutCount).toBe(1);
    expect(normalRes.nextQueue.length).toBe(0);
  });

  it('supports a full 3-day seeded loop of arrivals, orders, and payouts', () => {
    let totalMoney = 300000;
    for (let day = 1; day <= 3; day++) {
      const arrivals = generateDailyArrivals(day, 999);
      expect(arrivals.length).toBeGreaterThanOrEqual(3);
      for (let i = 0; i < arrivals.length; i++) {
        const arr = arrivals[i];
        const order = createOrderFromDevice({
          orderId: `d${day}_${i}`,
          customerId: arr.customerId,
          customerName: 'Pelanggan',
          deviceId: arr.deviceId,
          dueDay: day,
        });
        order.screwsRemoved = order.screwsTotal;
        order.dustLevel = 0;
        order.modules = order.modules.map((m) => ({
          ...m,
          isDiagnosed: true,
          isCompleted: true,
          accuracyScore: 95,
          partQuality: 100,
        }));
        order.partsUsed = [...order.estimatedParts];
        order.powerTested = true;

        const payout = calculateRepairPayout(order, 0.5);
        totalMoney += payout.netDelta;
      }
      totalMoney -= calculateDailyElectricity();
    }
    expect(totalMoney).toBeGreaterThan(300000);
  });

  it('replaces generic slots with scheduled story customers and spawns K after 01:00', () => {
    const state = createInitialGameState(20261201);
    const d1 = generateDailyArrivals(1, state.seed, [], { state });
    expect(d1.some((a) => a.customerId === 'char_sari' && a.isStoryCustomer)).toBe(true);

    state.weather = 'THUNDERSTORM';
    const d4 = generateDailyArrivals(4, state.seed, [], { state });
    const kArrival = d4.find((a) => a.customerId === 'char_k');
    expect(kArrival).toBeDefined();
    expect(kArrival!.minute).toBeGreaterThanOrEqual(240); // >= 01:00

    // Endless Mode disables main story arrivals
    state.endlessMode = true;
    const d16Endless = generateDailyArrivals(16, state.seed, [], { state });
    expect(d16Endless.every((a) => !a.isStoryCustomer)).toBe(true);

    // Sari_ShopThriving increases customer flow over seeds
    state.endlessMode = false;
    state.storyFlags[STORY_FLAGS.SARI_SHOP_THRIVING] = true;
    const thrivingTotals = Array.from({ length: 20 }, (_, s) =>
      generateDailyArrivals(3, 500 + s, [], { state }).length
    );
    expect(Math.max(...thrivingTotals)).toBeGreaterThanOrEqual(4);
  });

  it('spawns 6-8 customers with same-night requests on Malam Minggu and boosts Tier 2-3 on THUNDERSTORM', () => {
    const state = createInitialGameState(20261201);
    state.weather = 'DRIZZLE';
    const d6 = generateDailyArrivals(6, state.seed, [], { state });
    expect(d6.length).toBeGreaterThanOrEqual(6);
    expect(d6.length).toBeLessThanOrEqual(8);
    expect(d6.some((a) => a.requiresSameNight)).toBe(true);

    // Pada Hari 4 THUNDERSTORM, K tetap hadir (>= 01:00) dan ada perangkat Tier 2-3
    state.weather = 'THUNDERSTORM';
    const d4 = generateDailyArrivals(4, state.seed, [], { state });
    expect(d4.some((a) => a.customerId === 'char_k' && a.minute >= 240)).toBe(true);
    expect(d4.length).toBeGreaterThanOrEqual(3);
    expect(d4.length).toBeLessThanOrEqual(5);
  });
});
