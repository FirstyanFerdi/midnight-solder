import { describe, expect, it } from 'vitest';
import {
  TECHNICIAN_TIPS,
  TOOL_SKIN_CATALOG,
  computeModuleMasteryStars,
  computePracticeXpAward,
  evaluateUnlockedToolSkins,
  isModuleUnlockedInPractice,
} from '../src/engine/MasteryEngine';
import { ALL_WORKBENCH_MODULE_TYPES } from '../src/data/deviceModules';

describe('MasteryEngine & Practice Room', () => {
  it('computes 0..3 mastery stars accurately based on completions, best accuracy, and flawless count', () => {
    expect(computeModuleMasteryStars(undefined)).toBe(0);
    expect(
      computeModuleMasteryStars({
        completions: 2,
        masterworks: 1,
        flawlessCount: 1,
        bestAccuracy: 95,
      })
    ).toBe(0);
    expect(
      computeModuleMasteryStars({
        completions: 3,
        masterworks: 1,
        flawlessCount: 0,
        bestAccuracy: 70,
      })
    ).toBe(1);
    expect(
      computeModuleMasteryStars({
        completions: 8,
        masterworks: 4,
        flawlessCount: 1,
        bestAccuracy: 85,
      })
    ).toBe(2);
    expect(
      computeModuleMasteryStars({
        completions: 16,
        masterworks: 10,
        flawlessCount: 3,
        bestAccuracy: 98,
      })
    ).toBe(3);
  });

  it('unlocks cosmetic tool skins cleanly once star thresholds across required modules are met', () => {
    const empty = evaluateUnlockedToolSkins({});
    expect(Object.keys(empty).length).toBe(0);

    const unlocked = evaluateUnlockedToolSkins({
      SOLDERING: 2,
      REFLOW: 1,
      BELT_PULLEY: 2,
      GEAR_MESH: 1,
    });
    expect(unlocked.SOLDER).toBe('skin_solder_brass');
    expect(unlocked.SCREWDRIVER).toBe('skin_screw_chrome');
    expect(unlocked.MULTIMETER).toBeUndefined();
    expect(TOOL_SKIN_CATALOG.length).toBe(4);
  });

  it('caps daily practice XP at 20 and enforces Practice Room visibility of unseen modules', () => {
    const dayKey = '2026-12-02';
    const first = computePracticeXpAward(
      { accuracy: 92, skipped: false },
      dayKey,
      18,
      dayKey
    );
    expect(first.xpGain).toBe(2);
    expect(first.nextEarnedToday).toBe(20);

    const maxed = computePracticeXpAward(
      { accuracy: 95, skipped: false },
      dayKey,
      20,
      dayKey
    );
    expect(maxed.xpGain).toBe(0);

    const newDay = computePracticeXpAward(
      { accuracy: 95, skipped: false },
      '2026-12-01',
      20,
      dayKey
    );
    expect(newDay.xpGain).toBe(4);
    expect(newDay.nextEarnedToday).toBe(4);

    expect(isModuleUnlockedInPractice('SOLDERING', ['SOLDERING'])).toBe(true);
    expect(isModuleUnlockedInPractice('REFLOW', ['SOLDERING'])).toBe(false);

    for (const type of ALL_WORKBENCH_MODULE_TYPES) {
      expect(TECHNICIAN_TIPS[type].dryTip.length).toBeGreaterThan(15);
    }
  });
});
