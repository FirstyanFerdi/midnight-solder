import { describe, expect, it } from 'vitest';
import { INITIAL_STOCK } from '../src/data/balance';
import {
  CHALLENGE_POOL,
  evaluateOrderChallenge,
  getEligibleChallengesForDevice,
  rollOrderChallenge,
} from '../src/engine/ChallengeEngine';
import { createOrderFromDevice } from '../src/engine/DayScheduler';

describe('ChallengeEngine', () => {
  it('contains at least 12 distinct challenge definitions', () => {
    expect(CHALLENGE_POOL.length).toBeGreaterThanOrEqual(12);
    const ids = new Set(CHALLENGE_POOL.map((c) => c.id));
    expect(ids.size).toBe(CHALLENGE_POOL.length);
  });

  it('does not offer NO_MULTIMETER without kaca_pembesar upgrade', () => {
    const withoutMag = getEligibleChallengesForDevice(
      'senter_jadul',
      [],
      INITIAL_STOCK,
      false
    );
    expect(withoutMag.some((c) => c.id === 'NO_MULTIMETER')).toBe(false);

    const withMag = getEligibleChallengesForDevice(
      'senter_jadul',
      ['kaca_pembesar'],
      INITIAL_STOCK,
      false
    );
    expect(withMag.some((c) => c.id === 'NO_MULTIMETER')).toBe(true);
  });

  it('produces deterministic seeded rolls for the same queue item', () => {
    const a = rollOrderChallenge({
      seed: 12345,
      day: 3,
      queueId: 'q_test_1',
      deviceId: 'radio_saku',
      ownedUpgrades: ['kaca_pembesar'],
      inventory: { ...INITIAL_STOCK, scrapPart: 3 },
      spawnChanceBoost: 0.6,
    });
    const b = rollOrderChallenge({
      seed: 12345,
      day: 3,
      queueId: 'q_test_1',
      deviceId: 'radio_saku',
      ownedUpgrades: ['kaca_pembesar'],
      inventory: { ...INITIAL_STOCK, scrapPart: 3 },
      spawnChanceBoost: 0.6,
    });
    expect(a).toEqual(b);
    expect(a).toBeDefined();
  });

  it('evaluates challenge success cleanly and applies zero penalty when failed', () => {
    const order = createOrderFromDevice({
      orderId: 'o_1',
      customerId: 'cust_darma',
      customerName: 'Pak Darma',
      deviceId: 'senter_jadul',
      dueDay: 2,
    });
    order.startedAtRealMs = 1_000;
    order.dustLevel = 0;
    order.overheatCount = 0;
    order.powerTested = true;
    order.modules = order.modules.map((m) => ({
      ...m,
      isDiagnosed: true,
      isCompleted: true,
      accuracyScore: 95,
    }));
    order.challenge = {
      id: 'FAST_90S',
      label: 'Tangan Kilat',
      description: '90s',
      rewardBonusRate: 0.2,
      xpBonus: 16,
      memoryChanceBonus: 0.14,
      status: 'ACTIVE',
    };

    const success = evaluateOrderChallenge(order, 50_000, 75_000);
    expect(success.completed).toBe(true);
    expect(success.bonusMoney).toBe(10_000);
    expect(success.xpBonus).toBe(16);

    const fail = evaluateOrderChallenge(order, 50_000, 120_000);
    expect(fail.completed).toBe(false);
    expect(fail.bonusMoney).toBe(0);
    expect(fail.xpBonus).toBe(0);
  });
});
