import { describe, expect, it } from 'vitest';
import { SCENARIO_BALANCE } from '../src/data/balance';
import { SCENARIOS_CATALOG } from '../src/data/scenarios';
import {
  applyScenarioRulesToOrder,
  buildScenarioSandboxState,
  checkScenarioSolvable,
  computeUpdatedUnlockedChapters,
  evaluateScenarioStars,
  extractScenarioModifiers,
  getScenarioHint,
  isScenarioChapterUnlocked,
  simulateScenarioBotRates,
} from '../src/engine/ScenarioEngine';
import { createOrderFromDevice } from '../src/engine/DayScheduler';
import { saveStateToLocalStorage } from '../src/engine/SaveManager';

describe('ScenarioEngine & Malam Lain Sandbox', () => {
  it('builds isolated sandbox state respecting StartMoney, ForcedWeather, and queueScript', () => {
    const spec = SCENARIOS_CATALOG[0];
    const sandbox = buildScenarioSandboxState(spec);
    expect(sandbox.activeScenarioRunId).toBe(spec.id);
    expect(sandbox.money).toBe(spec.startMoney);
    expect(sandbox.phase).toBe('NIGHT_SHIFT');
    expect(sandbox.scheduledArrivals.length).toBe(spec.queueScript.length);
    expect(saveStateToLocalStorage(sandbox)).toBe(false);
  });

  it('evaluates 1-3 stars transparently and unlocks chapter 2 at 6+ stars', () => {
    const spec = SCENARIOS_CATALOG[0];
    expect(
      evaluateScenarioStars(spec, {
        ordersCompleted: 1,
        avgQuality: 90,
        revenue: 100_000,
        botchedCount: 0,
        usedAssist: false,
        flawlessCount: 1,
      }).stars
    ).toBe(0);

    expect(
      evaluateScenarioStars(spec, {
        ordersCompleted: 3,
        avgQuality: 65,
        revenue: 120_000,
        botchedCount: 1,
        usedAssist: true,
        flawlessCount: 0,
      }).stars
    ).toBe(1);

    expect(
      evaluateScenarioStars(spec, {
        ordersCompleted: 3,
        avgQuality: 81,
        revenue: 150_000,
        botchedCount: 0,
        usedAssist: false,
        flawlessCount: 1,
      }).stars
    ).toBe(2);

    expect(
      evaluateScenarioStars(spec, {
        ordersCompleted: 3,
        avgQuality: 92,
        revenue: 180_000,
        botchedCount: 0,
        usedAssist: false,
        flawlessCount: 2,
      }).stars
    ).toBe(3);

    expect(
      isScenarioChapterUnlocked(2, [1], SCENARIOS_CATALOG, {
        a: { scenarioId: 'a', stars: 3, bestScore: 1000, bestDurationMs: 1000, attempts: 1 },
      })
    ).toBe(false);

    const unlocked = computeUpdatedUnlockedChapters(
      SCENARIOS_CATALOG,
      {
        [SCENARIOS_CATALOG[0].id]: {
          scenarioId: SCENARIOS_CATALOG[0].id,
          stars: 3,
          bestScore: 1000,
          bestDurationMs: 1000,
          attempts: 1,
        },
        [SCENARIOS_CATALOG[1].id]: {
          scenarioId: SCENARIOS_CATALOG[1].id,
          stars: SCENARIO_BALANCE.starsToUnlockNextChapter - 3,
          bestScore: 1000,
          bestDurationMs: 1000,
          attempts: 1,
        },
      },
      [1]
    );
    expect(unlocked).toContain(2);
  });

  it('applies scenario rules (ForcedMutator, ForcedModule, BannedModule) and checks solvability', () => {
    const spec = SCENARIOS_CATALOG[0];
    expect(checkScenarioSolvable(spec)).toEqual({ solvable: true, reasons: [] });
    expect(getScenarioHint(spec).length).toBeGreaterThan(5);

    const customSpec = {
      ...spec,
      rules: [
        { type: 'ForcedMutator' as const, mutator: 'MEJA_GOYANG' as const, description: 'Getar' },
        { type: 'ForcedModule' as const, moduleType: 'RUST_SCRUB' as const, description: 'Gosok' },
      ],
    };
    const mods = extractScenarioModifiers(customSpec);
    expect(mods.forcedMutator).toBe('MEJA_GOYANG');
    expect(mods.forcedModule).toBe('RUST_SCRUB');

    const base = createOrderFromDevice({
      orderId: 'test_sc',
      customerId: 'gen_1',
      customerName: 'Test',
      deviceId: 'radio_saku',
      dueDay: 1,
    });
    const modified = applyScenarioRulesToOrder(base, customSpec);
    expect(modified.modules[0].type).toBe('RUST_SCRUB');
    expect(modified.modules[0].mutator).toBe('MEJA_GOYANG');
  });

  it('validates all 24 scenarios (4 chapters x 6), verifies solvability & statistical star balance across bots', () => {
    expect(SCENARIOS_CATALOG.length).toBe(24);
    for (const ch of [1, 2, 3, 4] as const) {
      expect(SCENARIOS_CATALOG.filter((s) => s.chapter === ch).length).toBe(6);
    }

    const seenIds = new Set<string>();
    for (const spec of SCENARIOS_CATALOG) {
      expect(seenIds.has(spec.id)).toBe(false);
      seenIds.add(spec.id);

      const sol = checkScenarioSolvable(spec);
      expect(sol.reasons).toEqual([]);
      expect(sol.solvable).toBe(true);

      const report = simulateScenarioBotRates(spec, 120);
      expect(report.biasaStar1Rate).toBeGreaterThanOrEqual(0.8);
      expect(report.biasaStar2Rate).toBeGreaterThanOrEqual(0.4);
      expect(report.ahliStar3Rate).toBeGreaterThanOrEqual(0.4);
      expect(report.pemulaStar3Rate).toBeLessThan(0.1);
    }
  });
});
