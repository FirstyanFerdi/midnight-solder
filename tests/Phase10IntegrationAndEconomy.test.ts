import { describe, expect, it } from 'vitest';
import {
  runAllEconomySimulations,
  simulateWorkshopStylesComparison,
} from '../scripts/simulateEconomy';
import { ACHIEVEMENTS } from '../src/data/achievements';
import {
  evaluateAchievements,
  validateAchievementsRegistry,
} from '../src/engine/AchievementEngine';
import { computeLiveAmbience } from '../src/engine/AmbienceEngine';
import { formatDailyShiftShareCode } from '../src/engine/DailyShiftEngine';
import { createOrderFromDevice } from '../src/engine/DayScheduler';
import { composeOneSeasonLaterEpilogue } from '../src/engine/EndingEngine';
import {
  computeModuleMasteryRank,
  MASTERY_RANK_XP_THRESHOLDS,
} from '../src/engine/MasteryEngine';
import { pickEligibleMomenOrCrossScene } from '../src/engine/MomenEngine';
import {
  createInitialGameState,
  parseAndValidateSave,
  serializeSave,
} from '../src/engine/SaveManager';
import {
  createActiveTargetItem,
  drawTargetOffers,
  getCurrentLadderRank,
  syncTargetsCompletion,
} from '../src/engine/TargetEngine';
import { serializeTelemetryLogs } from '../src/engine/TelemetryEngine';
import { useGameStore } from '../src/store/useGameStore';

describe('Fase 10 Integrasi Penuh, Lencana >= 130, Simulasi Gaya <= 15% & Playthrough 21 Malam', () => {
  it('katalog lencana valid dengan >= 130 lencana dan evaluasi lencana Fase 10 berfungsi', () => {
    const res = validateAchievementsRegistry();
    expect(res.valid, res.errors.join('\n')).toBe(true);
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(130);

    const state = createInitialGameState(2026);
    state.ambienceScore = 92;
    state.shopTheme = 'PANGGUNG_LOFI';
    state.completedTargetsTotal = 5;
    state.ladderPoints = 1050;
    state.workshopStyle = 'PENYELARAS';
    state.masteryXp = {
      SOLDERING: MASTERY_RANK_XP_THRESHOLDS[4],
      OSCILLOSCOPE: MASTERY_RANK_XP_THRESHOLDS[4],
      TUNER_DIAL: MASTERY_RANK_XP_THRESHOLDS[4],
    };
    state.equippedTechniques = {
      SOLDERING: 'tech_solder_light',
      TUNER_DIAL: 'tech_warisan_gramofon',
    };
    state.heirlooms = {
      heirloom_gramofon_kayu: {
        heirloomId: 'heirloom_gramofon_kayu',
        status: 'COMPLETED',
        currentStageIndex: 5,
        stageScores: [92, 95, 90, 94, 93],
        retriedStagesTonight: [],
        lusterScore: 93,
        grade: 'ISTIMEWA',
        completedDay: 16,
        curtainLifted: true,
      },
    };
    state.toolLoadouts = {
      SOLDER: { mods: ['mod_solder_fast', 'mod_solder_brass'], usesCount: 130 },
    };

    const evalRes = evaluateAchievements(state);
    expect(evalRes.nextUnlockedIds).toContain('ach_f10_suasana_legendaris');
    expect(evalRes.nextUnlockedIds).toContain('ach_f10_tangga_legenda');
    expect(evalRes.nextUnlockedIds).toContain('ach_f10_teknik_warisan');
    expect(evalRes.nextUnlockedIds).toContain('ach_f10_patina_legendaris');
    expect(evalRes.nextUnlockedIds).toContain('ach_f10_tiga_master5');
  });

  it('simulasi ekonomi 4 Gaya Bengkel memiliki selisih pendapatan <= 15% dan memenuhi ambang sewa', () => {
    const sim = runAllEconomySimulations(100);
    expect(sim.checks.pemulaDay14Gte35).toBe(true);
    expect(sim.checks.biasaDay14Gte70).toBe(true);
    expect(sim.checks.ahliDay14Gte95).toBe(true);
    expect(sim.checks.ahliWithin160PctOfBiasa).toBe(true);
    expect(sim.checks.scenariosBalanced24).toBe(true);

    const styleCmp = simulateWorkshopStylesComparison(120);
    expect(styleCmp.styles).toHaveLength(4);
    expect(styleCmp.styleSpreadWithin15Pct).toBe(true);
    expect(styleCmp.maxVsMinRatio).toBeLessThanOrEqual(1.15);
  });

  it('telemetri v1.5 mengekspor ringkasan Fase 10 secara lokal tanpa jaringan', () => {
    useGameStore.getState().startNewGame('NORMAL');
    useGameStore.getState().setWorkshopStyle('PENGRAJIN');
    const json = useGameStore.getState().exportTelemetryLogsJson();
    const parsed = JSON.parse(json) as {
      app: string;
      version: string;
      anonymousLocalOnly: boolean;
      fase10Summary: { workshopStyle: string | null; gameSpeed: number } | null;
    };
    expect(parsed.app).toBe('Midnight Solder');
    expect(parsed.version).toBe('1.9.0');
    expect(parsed.anonymousLocalOnly).toBe(true);
    expect(parsed.fase10Summary?.workshopStyle).toBe('PENGRAJIN');

    const raw = serializeTelemetryLogs([], undefined, {
      workshopStyle: 'MONTIR_CEPAT',
      ambienceScore: 78,
      ladderPoints: 220,
      targetsCompleted: 3,
      maxRankFiveModules: 2,
      gameSpeed: 1.5,
    });
    expect(raw).toContain('"version": "1.9.0"');
  });

  it('menjalankan simulasi playthrough 21 malam (Cerita + Endless + Suasana + Target + Momen + AutoComplete + Save v11)', () => {
    const store = useGameStore.getState();
    store.startNewGame('NORMAL');
    store.setWorkshopStyle('RESTORATOR');
    store.setShopTheme('KAYU_HANGAT');

    // Simulasikan 21 malam penuh dari Hari 1 hingga Endless Hari 21
    for (let day = 1; day <= 21; day++) {
      store.openShopNightShift();
      const s = useGameStore.getState();

      // Selesaikan 1 order per malam di Hari 1..14, lalu pakai Auto-Complete T1 di Hari 18+
      const ord = createOrderFromDevice({
        orderId: `play21_d${day}`,
        customerId: day % 2 === 0 ? 'cust_darma' : 'cust_rina',
        customerName: day % 2 === 0 ? 'Darma' : 'Rina',
        deviceId: 'radio_saku',
        dueDay: day,
      });
      if (day === 18) {
        useGameStore.getState().updateSettings({ autoCompleteEnabled: true });
        useGameStore.setState({
          activeOrders: [ord],
          selectedOrderId: ord.orderId,
          masteryXp: Object.fromEntries(
            ord.modules.map((m) => [m.type, MASTERY_RANK_XP_THRESHOLDS[4]])
          ),
        });
        expect(useGameStore.getState().autoCompleteSelectedOrder()).toBe(true);
        useGameStore.getState().runPowerTestOnSelected();
      } else {
        ord.screwsRemoved = ord.screwsTotal;
        ord.dustLevel = 5;
        ord.modules.forEach((m) => {
          m.isDiagnosed = true;
          m.isCompleted = true;
          m.accuracyScore = 92;
        });
        ord.powerTested = true;
        useGameStore.setState({ activeOrders: [ord], selectedOrderId: ord.orderId });
      }

      // Di hari ke-10 aktifkan target + naikkan Tangga Teknisi + evaluasi Momen/Silang
      if (day === 10) {
        const offers = drawTargetOffers(s, 3);
        expect(offers.length).toBeGreaterThan(0);
        const targetItem = createActiveTargetItem(offers[0], s);
        const synced = syncTargetsCompletion([targetItem], {
          ...s,
          stats: { ...s.stats, totalRepairs: s.stats.totalRepairs + 5 },
        });
        expect(synced).toHaveLength(1);
      }

      if (day === 7 || day === 14 || day === 21) {
        useGameStore.setState((prev) => ({ money: Math.max(prev.money, 450_000) }));
      }
      if (day === 14) {
        useGameStore.setState((prev) => ({
          endlessMode: true,
          customers: {
            ...prev.customers,
            char_hendra: { ...prev.customers.char_hendra, affinity: 16 },
            char_mira: { ...prev.customers.char_mira, affinity: 16 },
          },
        }));
        const epilogue = composeOneSeasonLaterEpilogue(useGameStore.getState());
        expect(epilogue.cards.length).toBeGreaterThanOrEqual(5);
      }

      useGameStore.getState().proceedToNextDay();
    }

    const finalState = useGameStore.getState();
    expect(finalState.day).toBe(22);
    expect(Object.keys(finalState.priceHistory).length).toBeGreaterThan(0);
    expect(computeLiveAmbience(finalState).score).toBeGreaterThan(0);
    expect(getCurrentLadderRank(finalState.ladderPoints).current.rankIndex).toBeGreaterThanOrEqual(1);
    expect(computeModuleMasteryRank(MASTERY_RANK_XP_THRESHOLDS[4])).toBe(5);

    const eligibleMomen = pickEligibleMomenOrCrossScene(finalState);
    expect(eligibleMomen).not.toBeNull();

    // Uji save round-trip checksum v11 + Shift Harian MS- prefix
    const saveJson = serializeSave(finalState);
    const parsed = parseAndValidateSave(saveJson);
    expect(parsed.ok).toBe(true);

    const shareCode = formatDailyShiftShareCode('20261210', 48250);
    expect(shareCode).toContain('MS-');
  });
});
