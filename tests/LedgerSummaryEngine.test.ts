import { describe, expect, it } from 'vitest';
import {
  buildTomorrowTeaser,
  computeClosestTargets,
  computeNightStarRating,
} from '../src/engine/LedgerSummaryEngine';

describe('LedgerSummaryEngine', () => {
  it('computes 1-5 stars cleanly from profit, quality, and challenges', () => {
    expect(
      computeNightStarRating({
        day: 2,
        netProfit: 0,
        repairsCompleted: 0,
        challengesCompleted: 0,
      })
    ).toBe(1);

    expect(
      computeNightStarRating({
        day: 2,
        netProfit: 130_000,
        repairsCompleted: 3,
        challengesCompleted: 1,
        bestQualityScore: 93,
      })
    ).toBe(5);
  });

  it('builds nearest target progress bars for upgrade, memory milestone, and next level', () => {
    const targets = computeClosestTargets({
      money: 40_000,
      ownedUpgrades: [],
      memoriesUnlockedCount: 8,
      xp: 60,
      level: 2,
    });
    expect(targets.length).toBe(3);
    expect(targets[0].label).toContain('Rp');
    expect(targets[1].label).toContain('2 Kenangan lagi');
    expect(targets[2].label).toContain('Level 3');
  });

  it('produces spoiler-free tomorrow teasers from weather and story calendar', () => {
    const teaser = buildTomorrowTeaser({
      day: 3,
      seed: 2026,
      endlessMode: false,
      weatherByDay: {},
      pendingKStoryId: null,
    });
    expect(teaser.toLowerCase()).toContain('badai petir');
  });
});
