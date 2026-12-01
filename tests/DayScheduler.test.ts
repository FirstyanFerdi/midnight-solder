import { describe, expect, it } from 'vitest';
import {
  canEnqueueCustomer,
  createOrderFromDevice,
  generateDailyArrivals,
  getGameMinutesPerRealSecond,
  tickPatienceQueue,
} from '../src/engine/DayScheduler';
import { calculateDailyElectricity, calculateRepairPayout } from '../src/engine/EconomyEngine';
import { QueueCustomer } from '../src/types/game';

describe('DayScheduler', () => {
  it('spawns 3-4 deterministic arrivals per night for the same day and seed', () => {
    const runA = generateDailyArrivals(1, 20261201);
    const runB = generateDailyArrivals(1, 20261201);
    const day2 = generateDailyArrivals(2, 20261201);

    expect(runA).toEqual(runB);
    expect(runA.length).toBeGreaterThanOrEqual(3);
    expect(runA.length).toBeLessThanOrEqual(4);
    expect(day2.length).toBeGreaterThanOrEqual(3);
    expect(day2.length).toBeLessThanOrEqual(4);
    expect(runA).not.toEqual(day2);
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

    // Zen mode preserves patience completely
    const zenRes = tickPatienceQueue([sample], 20, 'COUNTER', true);
    expect(zenRes.timedOutCount).toBe(0);
    expect(zenRes.nextQueue[0].patience).toBe(10);

    // Normal mode expires patience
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
});
