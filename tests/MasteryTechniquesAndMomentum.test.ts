import { describe, expect, it } from 'vitest';
import {
  PRIMARY_TWELVE_MODULES,
  SECRET_VARIANTS,
  TECHNIQUES_CATALOG,
  validateTechniquesRegistry,
} from '../src/data/techniques';
import {
  computeGasTerusOutcome,
  computeModuleMasteryRank,
  computeModuleMasteryXpGain,
  evaluateMomentumStep,
  evaluateSecretVariantUnlock,
  getDailySpotlightModule,
  getMomentumMultiplier,
  getUnlockedTechniqueSlotsForModule,
  isTechniqueUnlockedForModule,
  shouldOfferGasTerus,
} from '../src/engine/MasteryEngine';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';

describe('Teknik & Penguasaan 1-5 (techniques.ts & MasteryEngine)', () => {
  it('memiliki 48+ Teknik seimbang di seluruh 18 modul & 12+ Varian Rahasia tanpa dominasi matematis', () => {
    const val = validateTechniquesRegistry();
    expect(val.valid).toBe(true);
    expect(val.errors).toEqual([]);
    expect(TECHNIQUES_CATALOG.length).toBeGreaterThanOrEqual(48);
    expect(SECRET_VARIANTS.length).toBeGreaterThanOrEqual(PRIMARY_TWELVE_MODULES.length);

    for (const tech of TECHNIQUES_CATALOG) {
      const xpGain = tech.modifiers.xpMultiplier;
      const zone = tech.modifiers.goldZoneWidthScale ?? 1;
      const strictlyDominant =
        xpGain > 1 &&
        zone >= 1 &&
        (tech.modifiers.mistakeForgiveness ?? 0) >= 0 &&
        (tech.modifiers.freeHintCount ?? 0) >= 0;
      expect(strictlyDominant).toBe(false);
    }
  });

  it('tidak ada Teknik yang mendominasi secara matematis tanpa trade-off', () => {
    for (const mod of PRIMARY_TWELVE_MODULES) {
      const list = TECHNIQUES_CATALOG.filter((t) => t.moduleType === mod);
      for (const tech of list) {
        const xpGain = tech.modifiers.xpMultiplier;
        const zone = tech.modifiers.goldZoneWidthScale ?? 1;
        // Jika memberi bonus XP (>1), wajib memperketat zona (<1); jika memberi keamanan, XP turun (<1)
        const strictlyDominant =
          xpGain > 1 &&
          zone >= 1 &&
          (tech.modifiers.mistakeForgiveness ?? 0) >= 0 &&
          (tech.modifiers.freeHintCount ?? 0) >= 0;
        expect(strictlyDominant).toBe(false);
      }
    }
  });

  it('menghitung Peringkat 1-5, slot teknik, varian rahasia, & Sorotan Harian deterministik', () => {
    expect(computeModuleMasteryRank(0)).toBe(1);
    expect(computeModuleMasteryRank(60)).toBe(2);
    expect(computeModuleMasteryRank(160)).toBe(3);
    expect(computeModuleMasteryRank(320)).toBe(4);
    expect(computeModuleMasteryRank(560)).toBe(5);

    expect(getUnlockedTechniqueSlotsForModule(1, 0)).toBe(1);
    expect(getUnlockedTechniqueSlotsForModule(3, 0)).toBe(2);
    expect(getUnlockedTechniqueSlotsForModule(5, 2)).toBe(5);

    expect(isTechniqueUnlockedForModule('tech_solder_light', 'SOLDERING', 0)).toBe(true);
    expect(isTechniqueUnlockedForModule('tech_solder_steady', 'SOLDERING', 50)).toBe(false);
    expect(isTechniqueUnlockedForModule('tech_solder_steady', 'SOLDERING', 200)).toBe(true);

    expect(evaluateSecretVariantUnlock('SOLDERING', 200, 5, [])).toBe('SOLDER_BAYANGAN');
    expect(evaluateSecretVariantUnlock('SOLDERING', 200, 5, ['SOLDER_BAYANGAN'])).toBeNull();

    const sA = getDailySpotlightModule('20261210');
    const sB = getDailySpotlightModule('20261210');
    expect(sA).toEqual(sB);

    const xpSpot = computeModuleMasteryXpGain(
      { accuracy: 95, flawless: true, skipped: false },
      true,
      1
    );
    const xpPlain = computeModuleMasteryXpGain(
      { accuracy: 95, flawless: true, skipped: false },
      false,
      1
    );
    expect(xpSpot).toBeGreaterThan(xpPlain);
  });

  it('Momentum lintas-modul (1.0 -> 1.3), Gas Terus tanpa penalti, dan getEffectiveStats Teknik bekerja mulus', () => {
    expect(getMomentumMultiplier(0)).toBe(1);
    expect(getMomentumMultiplier(3)).toBe(1.3);
    expect(getMomentumMultiplier(10)).toBe(1.3);

    const m1 = evaluateMomentumStep(0, 88, false);
    expect(m1).toEqual({ nextStreak: 1, xpMultiplier: 1.1, tipMultiplier: 1.1 });
    const mZen = evaluateMomentumStep(1, 92, true);
    expect(mZen.tipMultiplier).toBe(1);
    expect(mZen.xpMultiplier).toBe(1.2);

    expect(
      shouldOfferGasTerus({
        accuracy: 92,
        usedAssist: false,
        skipped: false,
        assistMode: false,
        zenMode: false,
        gasTerusEnabled: true,
        isPractice: false,
      })
    ).toBe(true);
    expect(
      shouldOfferGasTerus({
        accuracy: 92,
        usedAssist: true,
        skipped: false,
        assistMode: false,
        zenMode: false,
        gasTerusEnabled: true,
        isPractice: false,
      })
    ).toBe(false);

    expect(computeGasTerusOutcome(92, true)).toEqual({ finalAccuracy: 97, bonusXp: 8 });
    expect(computeGasTerusOutcome(92, false)).toEqual({ finalAccuracy: 92, bonusXp: 0 });

    const baseStats = getEffectiveStats([]);
    const steadyStats = getEffectiveStats([], 0, {
      equippedTechniques: { SOLDERING: 'tech_solder_steady' },
    });
    expect(steadyStats.solderGoldZoneMultiplier).toBeGreaterThan(
      baseStats.solderGoldZoneMultiplier
    );
  });
});
