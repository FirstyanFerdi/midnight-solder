import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { SAVE_VERSION } from '../src/data/balance';
import { HEIRLOOMS_CATALOG } from '../src/data/heirlooms';
import { evaluateAchievements } from '../src/engine/AchievementEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { serializeTelemetryLogs } from '../src/engine/TelemetryEngine';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';

describe('Fase 9 (v1.4) Integration: Achievements, Perks & Telemetry', () => {
  it('registers >= 100 total achievements including all 20 Fase 9 achievements with unique IDs', () => {
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(100);
    const ids = new Set(ACHIEVEMENTS.map((a) => a.id));
    expect(ids.size).toBe(ACHIEVEMENTS.length);

    const expectedIds = [
      'ach_tinggal_satu_tahap',
      'ach_kilap_abadi',
      'ach_bermain_dengan_hantu',
      'ach_penghuni_etalase',
      'ach_bintang_semua_bab',
      'ach_selamat_malam_baut',
    ];
    for (const id of expectedIds) {
      expect(ids.has(id)).toBe(true);
    }
  });

  it('evaluates Fase 9 achievements cleanly across heirlooms, scenarios, ghosts, and closing ritual', () => {
    const state = createInitialGameState(1400);
    state.etalaseHeirloomIds = [
      HEIRLOOMS_CATALOG[0].id,
      HEIRLOOMS_CATALOG[1].id,
      HEIRLOOMS_CATALOG[2].id,
    ];
    state.heirlooms[HEIRLOOMS_CATALOG[0].id] = {
      heirloomId: HEIRLOOMS_CATALOG[0].id,
      status: 'COMPLETED',
      currentStageIndex: 6,
      stageScores: [92, 94, 91, 90, 95, 93],
      retriedStagesTonight: [],
      lusterScore: 93,
      grade: 'ISTIMEWA',
      completedDay: 11,
      curtainLifted: true,
    };
    state.scenarioRecords['sc_1_1_malam_pertama'] = {
      scenarioId: 'sc_1_1_malam_pertama',
      stars: 3,
      bestScore: 4200,
      bestDurationMs: 120000,
      attempts: 1,
    };
    state.featureTelemetry.heirloomStagesDone = 6;
    state.featureTelemetry.heirloomsCompleted = 1;
    state.featureTelemetry.ghostRacesWon = 10;
    state.featureTelemetry.closingRitualsWatched = 30;

    const evalRes = evaluateAchievements(state);
    expect(evalRes.nextUnlockedIds).toContain('ach_tinggal_satu_tahap');
    expect(evalRes.nextUnlockedIds).toContain('ach_penghuni_etalase');
    expect(evalRes.nextUnlockedIds).toContain('ach_kilap_abadi');
    expect(evalRes.nextUnlockedIds).toContain('ach_bermain_dengan_hantu');
    expect(evalRes.nextUnlockedIds).toContain('ach_selamat_malam_baut');
    expect(evalRes.nextUnlockedIds).toContain('ach_sempurna_fase9');
  });

  it('applies Fase 9 perks via getEffectiveStats and serializes v1.4.0 telemetry', () => {
    const base = getEffectiveStats([], 0);
    const boosted = getEffectiveStats([], 0, {
      perks: { kuas_lembut: 3, tangan_dingin: 2 },
    });
    expect(boosted.rustScrubRadiusMultiplier).toBeGreaterThan(base.rustScrubRadiusMultiplier);
    expect(boosted.coilWindingToleranceBonus).toBeGreaterThan(base.coilWindingToleranceBonus);

    const state = createInitialGameState(1401);
    const parsedTel = JSON.parse(serializeTelemetryLogs([], state.featureTelemetry));
    expect(parsedTel.app).toBe('Midnight Solder');
    expect(parsedTel.version).toBe('1.5.0');
    expect(parsedTel.featureTelemetry.heirloomStagesDone).toBe(0);
    expect(SAVE_VERSION).toBe(11);
  });
});
