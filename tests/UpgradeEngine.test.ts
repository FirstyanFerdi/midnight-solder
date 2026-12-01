import { describe, expect, it } from 'vitest';
import {
  getEffectiveStats,
  getSolderFocusGoldZoneBonus,
  getSolderJitterAmplitude,
} from '../src/engine/UpgradeEngine';

describe('UpgradeEngine', () => {
  it('returns neutral baseline stats when no upgrades are owned', () => {
    const stats = getEffectiveStats([]);
    expect(stats.solderGoldZoneMultiplier).toBe(1);
    expect(stats.screwSpeedMultiplier).toBe(1);
    expect(stats.autoDiagnoseCount).toBe(0);
    expect(stats.brushCleanMultiplier).toBe(1);
    expect(stats.customerPatienceMultiplier).toBe(1);
    expect(stats.focusDecayMultiplier).toBe(1);
    expect(stats.electricityDiscount).toBe(0);
    expect(stats.freeCoffeesPerNight).toBe(0);
  });

  it('applies all 8 upgrade effects accurately through getEffectiveStats', () => {
    const allStats = getEffectiveStats([
      'solder_digital',
      'obeng_elektrik',
      'kaca_pembesar',
      'blower_kompresor',
      'kucing_baut',
      'pemutar_lofi',
      'lampu_amber',
      'mesin_kopi',
    ]);

    expect(allStats.solderGoldZoneMultiplier).toBeCloseTo(1.3, 5);
    expect(allStats.screwSpeedMultiplier).toBe(2);
    expect(allStats.autoDiagnoseCount).toBe(1);
    expect(allStats.brushCleanMultiplier).toBe(1.5);
    expect(allStats.customerPatienceMultiplier).toBe(1.25);
    expect(allStats.focusDecayMultiplier).toBe(0.7);
    expect(allStats.electricityDiscount).toBe(7000);
    expect(allStats.hasPowerSavingLamp).toBe(true);
    expect(allStats.freeCoffeesPerNight).toBe(1);

    // Buff biji kopi Bu Sari (-50% decay) menumpuk multiplikatif dengan Lo-Fi (-30% -> 0.7 * 0.5 = 0.35)
    const stackedCoffee = getEffectiveStats(['pemutar_lofi'], 3);
    expect(stackedCoffee.focusDecayMultiplier).toBe(0.35);
  });

  it('calculates focus jitter and gold zone bonus, and disables both in Zen Mode', () => {
    expect(getSolderJitterAmplitude(0, false)).toBe(6);
    expect(getSolderJitterAmplitude(20, false)).toBe(3);
    expect(getSolderJitterAmplitude(40, false)).toBe(0);
    expect(getSolderJitterAmplitude(0, true)).toBe(0);

    expect(getSolderFocusGoldZoneBonus(80, false)).toBe(0.1);
    expect(getSolderFocusGoldZoneBonus(79, false)).toBe(0);
    expect(getSolderFocusGoldZoneBonus(95, true)).toBe(0);
  });
});
