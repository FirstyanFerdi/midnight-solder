import { describe, expect, it } from 'vitest';
import { PERKS } from '../src/data/perks';
import {
  applyXpAward,
  calculateRepairXp,
  getLevelFromXp,
  getXpProgressInLevel,
  respecAllPerks,
  upgradePerkRank,
} from '../src/engine/LevelEngine';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';

describe('LevelEngine & Specializations', () => {
  it('defines 12 specializations across 3 branches', () => {
    expect(PERKS.length).toBe(12);
    expect(PERKS.filter((p) => p.branch === 'TANGAN').length).toBe(4);
    expect(PERKS.filter((p) => p.branch === 'MATA').length).toBe(4);
    expect(PERKS.filter((p) => p.branch === 'HATI').length).toBe(4);
  });

  it('computes XP correctly across tiers, quality multipliers, and challenge bonus', () => {
    expect(calculateRepairXp({ tier: 1, resultTier: 'BOTCHED' })).toBe(0);
    expect(calculateRepairXp({ tier: 1, resultTier: 'SHODDY' })).toBe(5);
    expect(calculateRepairXp({ tier: 2, resultTier: 'FUNCTIONAL' })).toBe(20);
    expect(
      calculateRepairXp({
        tier: 3,
        resultTier: 'MASTERWORK',
        challengeCompleted: true,
        challengeXpBonus: 15,
      })
    ).toBe(68); // 35*1.5 + 15 = 67.5 -> 68
  });

  it('levels up 1..10 and grants 1 skill point per level', () => {
    expect(getLevelFromXp(0)).toBe(1);
    expect(getLevelFromXp(30)).toBe(2);
    expect(getLevelFromXp(1200)).toBe(10);

    const award = applyXpAward(25, 1, 0, 60); // 85 XP -> Level 3
    expect(award.nextLevel).toBe(3);
    expect(award.leveledUpBy).toBe(2);
    expect(award.nextSkillPoints).toBe(2);

    const prog = getXpProgressInLevel(85);
    expect(prog.level).toBe(3);
    expect(prog.xpIntoLevel).toBe(5);
  });

  it('upgrades perk up to rank 3 and refunds all points on free respec', () => {
    let perks = {};
    let sp = 4;

    for (let r = 1; r <= 3; r++) {
      const up = upgradePerkRank(perks, sp, 'tangan_dingin');
      expect(up.ok).toBe(true);
      expect(up.newRank).toBe(r);
      perks = up.nextPerks;
      sp = up.nextSkillPoints;
    }

    const capped = upgradePerkRank(perks, sp, 'tangan_dingin');
    expect(capped.ok).toBe(false);
    expect(sp).toBe(1);

    const respec = respecAllPerks(perks, sp);
    expect(respec.refundedPoints).toBe(3);
    expect(respec.nextSkillPoints).toBe(4);
    expect(respec.nextPerks).toEqual({});
  });

  it('reflects all specialization bonuses in getEffectiveStats', () => {
    const stats = getEffectiveStats([], 0, {
      perks: {
        tangan_dingin: 2,
        obeng_sakti: 2,
        hemat_timah: 3,
        kuas_lembut: 2,
        telinga_multimeter: 2,
        mata_elang: 2,
        gelombang_jinak: 2,
        pembaca_gejala: 2,
        obrolan_hangat: 2,
        seduhan_cermat: 2,
        tawar_menawar: 3,
        kenangan_tajam: 2,
      },
    });

    expect(stats.solderGoldZoneMultiplier).toBe(1.1);
    expect(stats.screwSpeedMultiplier).toBe(1.3);
    expect(stats.tinSaveChance).toBe(0.3);
    expect(stats.brushCleanMultiplier).toBe(1.2);
    expect(stats.falseReadingMultiplier).toBe(0.5);
    expect(stats.showRoutingObstacleHints).toBe(true);
    expect(stats.oscToleranceMultiplier).toBe(1.1);
    expect(stats.symptomDetailRank).toBe(2);
    expect(stats.customerPatienceMultiplier).toBe(1.16);
    expect(stats.coffeeRestoreMultiplier).toBe(1.2);
    expect(stats.negotiationDiscountReduction).toBe(0.06);
    expect(stats.secretMemoryChance).toBe(0.28);
  });
});
