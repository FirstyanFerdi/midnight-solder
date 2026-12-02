import { describe, expect, it } from 'vitest';
import { DEVICES } from '../src/data/devices';
import {
  MEMORY_FRAGMENTS,
  getMemoriesForDevice,
  validateMemoriesRegistry,
} from '../src/data/memories';
import { createOrderFromDevice, pickDeviceIdByTier } from '../src/engine/DayScheduler';
import { evaluateMemoryUnlocks } from '../src/engine/MemoryEngine';
import { createSeededRng } from '../src/utils/rng';

describe('MemoryEngine & Data Registry', () => {
  it('validates >= 60 unique memory fragments covering all >= 30 devices without broken references', () => {
    const validation = validateMemoriesRegistry();
    expect(validation.errors).toEqual([]);
    expect(validation.valid).toBe(true);
    expect(MEMORY_FRAGMENTS.length).toBeGreaterThanOrEqual(60);
    expect(Object.keys(DEVICES).length).toBeGreaterThanOrEqual(30);
  });

  it('unlocks fragment 1 on FUNCTIONAL, fragment 2 on MASTERWORK, and fragment 3 on challenge/rare part', () => {
    const order = createOrderFromDevice({
      orderId: 'mem_test_1',
      customerId: 'cust_darma',
      customerName: 'Pak Darma',
      deviceId: 'senter_jadul',
      dueDay: 1,
    });

    const botched = evaluateMemoryUnlocks({
      order,
      resultTier: 'BOTCHED',
      challengeCompleted: false,
      unlockedIds: [],
      secretChance: 0.18,
      seed: 100,
      day: 1,
    });
    expect(botched.newlyUnlocked.length).toBe(0);

    const func = evaluateMemoryUnlocks({
      order,
      resultTier: 'FUNCTIONAL',
      challengeCompleted: false,
      unlockedIds: [],
      secretChance: 0,
      seed: 100,
      day: 1,
    });
    expect(func.newlyUnlocked.map((m) => m.id)).toEqual(['mem_senter_jadul_1']);

    const mwChallenge = evaluateMemoryUnlocks({
      order,
      resultTier: 'MASTERWORK',
      challengeCompleted: true,
      unlockedIds: func.nextUnlockedIds,
      secretChance: 0,
      seed: 100,
      day: 2,
    });
    expect(mwChallenge.newlyUnlocked.map((m) => m.id)).toEqual([
      'mem_senter_jadul_2',
      'mem_senter_jadul_3',
    ]);
  });

  it('triggers collection reward milestones at multiples of 10 unlocked fragments', () => {
    const preIds = MEMORY_FRAGMENTS.slice(0, 9).map((m) => m.id);
    const targetDevice = getMemoriesForDevice('hard_drive_tua')[0].deviceId;
    const order = createOrderFromDevice({
      orderId: 'mem_milestone',
      customerId: 'cust_rina',
      customerName: 'Mbak Rina',
      deviceId: targetDevice,
      dueDay: 5,
    });

    const res = evaluateMemoryUnlocks({
      order,
      resultTier: 'FUNCTIONAL',
      challengeCompleted: false,
      unlockedIds: preIds,
      secretChance: 0,
      seed: 2026,
      day: 5,
    });
    expect(res.nextUnlockedIds.length).toBeGreaterThanOrEqual(10);
    expect(res.rewardsEarned.some((r) => r.milestoneCount === 10)).toBe(true);
  });

  it('weights DayScheduler device selection toward devices missing memory fragments', () => {
    const senterIds = getMemoriesForDevice('senter_jadul').map((m) => m.id);
    const othersComplete = MEMORY_FRAGMENTS.filter((m) => !senterIds.includes(m.id)).map(
      (m) => m.id
    );

    const rng = createSeededRng(4242);
    let senterPicked = 0;
    for (let i = 0; i < 60; i++) {
      if (pickDeviceIdByTier(1, rng, othersComplete) === 'senter_jadul') {
        senterPicked += 1;
      }
    }
    expect(senterPicked).toBeGreaterThan(20);
  });
});
