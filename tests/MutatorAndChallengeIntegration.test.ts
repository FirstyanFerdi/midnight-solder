import { describe, expect, it } from 'vitest';
import { INITIAL_STOCK } from '../src/data/balance';
import {
  evaluateOrderChallenge,
  getEligibleChallengesForDevice,
} from '../src/engine/ChallengeEngine';
import { createOrderFromDevice } from '../src/engine/DayScheduler';
import {
  evaluateMutatorRewardBonus,
  rollOrderMutator,
} from '../src/engine/MutatorEngine';

describe('MutatorEngine & Extended Challenges Integration', () => {
  it('never spawns mutators on Tier 1, Zen, Assist, Santai, or when disabled', () => {
    for (let i = 0; i < 60; i++) {
      expect(
        rollOrderMutator({
          seed: 100 + i,
          day: 8,
          orderNumber: i,
          tier: 1,
          mutatorsEnabled: true,
          zenMode: false,
          assistMode: false,
          difficultyPreset: 'NORMAL',
        })
      ).toBeUndefined();

      expect(
        rollOrderMutator({
          seed: 100 + i,
          day: 8,
          orderNumber: i,
          tier: 3,
          mutatorsEnabled: true,
          zenMode: true,
          assistMode: false,
          difficultyPreset: 'NORMAL',
        })
      ).toBeUndefined();

      expect(
        rollOrderMutator({
          seed: 100 + i,
          day: 8,
          orderNumber: i,
          tier: 3,
          mutatorsEnabled: true,
          zenMode: false,
          assistMode: true,
          difficultyPreset: 'NORMAL',
        })
      ).toBeUndefined();

      expect(
        rollOrderMutator({
          seed: 100 + i,
          day: 8,
          orderNumber: i,
          tier: 3,
          mutatorsEnabled: true,
          zenMode: false,
          assistMode: false,
          difficultyPreset: 'SANTAI',
        })
      ).toBeUndefined();

      expect(
        rollOrderMutator({
          seed: 100 + i,
          day: 8,
          orderNumber: i,
          tier: 3,
          mutatorsEnabled: false,
          zenMode: false,
          assistMode: false,
          difficultyPreset: 'NORMAL',
        })
      ).toBeUndefined();
    }
  });

  it('awards mutator rewards cleanly including BURU_BURU soft timing without negative penalty', () => {
    const orderBase = createOrderFromDevice({
      orderId: 'o_mut',
      customerId: 'cust_darma',
      customerName: 'Darma',
      deviceId: 'walkman',
      dueDay: 6,
    });
    const fast = evaluateMutatorRewardBonus(
      { ...orderBase, mutator: 'BURU_BURU', startedAtRealMs: 10_000 },
      100_000,
      30_000
    );
    expect(fast.tipBonus).toBe(15_000);
    expect(fast.xpBonus).toBeGreaterThan(0);

    const relaxed = evaluateMutatorRewardBonus(
      { ...orderBase, mutator: 'BURU_BURU', startedAtRealMs: 10_000 },
      100_000,
      90_000
    );
    expect(relaxed.tipBonus).toBeGreaterThanOrEqual(0);
    expect(relaxed.xpBonus).toBeGreaterThanOrEqual(0);
  });

  it('evaluates new module challenges FLAWLESS_STREAK, ZERO_ASSIST, and PROBE_MASTER', () => {
    const order = createOrderFromDevice({
      orderId: 'o_chal_new',
      customerId: 'cust_darma',
      customerName: 'Darma',
      deviceId: 'game_handheld',
      dueDay: 8,
    });
    order.powerTested = true;
    order.modules = order.modules.map((m, idx) => ({
      ...m,
      type: idx === 0 ? 'PROBE_HUNT' : m.type,
      isDiagnosed: true,
      isCompleted: true,
      accuracyScore: 96,
      resultSummary: {
        accuracy: 96,
        durationMs: 12_000,
        attempts: 4,
        mistakes: 0,
        usedAssist: false,
        skipped: false,
        flawless: true,
      },
    }));

    const eligible = getEligibleChallengesForDevice(
      order.deviceId,
      [],
      INITIAL_STOCK,
      false,
      order.modules
    );
    expect(eligible.some((c) => c.id === 'PROBE_MASTER')).toBe(true);
    expect(eligible.some((c) => c.id === 'FLAWLESS_STREAK')).toBe(true);

    order.challenge = {
      id: 'PROBE_MASTER',
      label: 'Detektif Andal',
      description: '0 kesalahan',
      rewardBonusRate: 0.2,
      xpBonus: 16,
      memoryChanceBonus: 0.16,
      status: 'ACTIVE',
    };
    const res = evaluateOrderChallenge(order, 80_000, Date.now());
    expect(res.completed).toBe(true);
    expect(res.bonusMoney).toBe(16_000);
  });
});
