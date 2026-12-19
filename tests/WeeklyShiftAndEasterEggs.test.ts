import { describe, expect, it, vi } from 'vitest';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { SHIFT_BACKUP_KEY } from '../src/data/balance';
import { EASTER_EGGS_CATALOG, validateEasterEggsCatalog } from '../src/data/easterEggs';
import { STORY_FLAGS } from '../src/data/storyFlags';
import {
  buildWeeklyShiftSetup,
  formatWeekKey,
  formatWeeklyShiftShareCode,
  parseWeeklyShiftShareCode,
  recordWeeklyShiftEntry,
} from '../src/engine/DailyShiftEngine';
import {
  evaluatePassiveEasterEggs,
  tryTriggerActionEasterEgg,
} from '../src/engine/EasterEggEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { evaluateAchievements } from '../src/engine/AchievementEngine';
import { evaluateEnding } from '../src/engine/StoryEngine';
import { useGameStore } from '../src/store/useGameStore';

describe('Fase 11 M7: Shift Mingguan (MSW-), 14 Easter Egg & Lencana Baru', () => {
  it('formatWeekKey dan buildWeeklyShiftSetup bersifat deterministik & kode MSW- melakukan round-trip bersih', () => {
    const wk = formatWeekKey(new Date('2026-12-14T12:00:00Z'));
    expect(wk).toMatch(/^2026W\d{2}$/);

    const s1 = buildWeeklyShiftSetup(wk);
    const s2 = buildWeeklyShiftSetup(wk);
    expect(s1).toEqual(s2);
    expect(s1.mode).toBe('WEEKLY');
    expect(s1.weatherSequence).toHaveLength(3);
    expect(s1.offeredCardIdsByNight).toHaveLength(3);

    const code = formatWeeklyShiftShareCode(wk, 912345);
    expect(code).toBe(`MSW-${wk}-912345`);
    const parsed = parseWeeklyShiftShareCode(code);
    expect(parsed).toEqual({
      ok: true,
      prefix: 'MSW',
      weekKey: wk,
      score: 912345,
    });
    expect(parseWeeklyShiftShareCode('MSW-BAD-123').ok).toBe(false);
    expect(parseWeeklyShiftShareCode('BROKEN').ok).toBe(false);

    let history = [] as ReturnType<typeof recordWeeklyShiftEntry>;
    for (let i = 0; i < 25; i++) {
      history = recordWeeklyShiftEntry(history, {
        dateKey: `2026W${String((i % 50) + 1).padStart(2, '0')}`,
        seed: 100 + i,
        score: 500_000 + i * 10_000,
        finalMoney: 420_000,
        avgQuality: 85,
        challengesCompleted: 2,
        code: `MSW-2026W01-${500_000 + i * 10_000}`,
      });
    }
    expect(history).toHaveLength(20);
    expect(history[0].score).toBe(740_000);
  });

  it('katalog 14 Rahasia Gang valid dan seluruh 14 pemicu Easter Egg dapat dibuka tanpa penalti', () => {
    const val = validateEasterEggsCatalog();
    expect(val.valid, val.errors.join('\n')).toBe(true);
    expect(EASTER_EGGS_CATALOG.length).toBeGreaterThanOrEqual(17);
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(200);

    const base = createInitialGameState(9911);

    // 1. Papan neon 5-tap
    const neonRes = tryTriggerActionEasterEgg(base.easterEggsFound, 'egg_neon_ketuk');
    expect(neonRes.newlyFoundIds).toEqual(['egg_neon_ketuk']);
    expect(neonRes.ladderBonusAdded).toBe(5);
    const repeatRes = tryTriggerActionEasterEgg(neonRes.nextFoundIds, 'egg_neon_ketuk');
    expect(repeatRes.newlyFoundIds).toEqual([]);
    expect(repeatRes.ladderBonusAdded).toBe(0);

    // 2..14 Kondisi pasif lengkap
    const saturated = {
      ...base,
      easterEggsFound: neonRes.nextFoundIds,
      weather: 'THUNDERSTORM' as const,
      clockMinutes: 335,
      flow: 5,
      ambienceScore: 92,
      selectedTrack: 'jam_3_pagi' as const,
      ownedUpgrades: ['kucing_baut' as const],
      radioState: {
        ...base.radioState,
        active: true,
        stationId: 'FREKUENSI_K' as const,
      },
      activeHeirloomIds: ['heirloom_radio_sultan_1962'],
      tapeGiftHistory: [
        {
          id: 'tg1',
          tapeId: 't1',
          tapeTitle: 'Melodi Hujan',
          recipientId: 'char_mira',
          recipientName: 'Mira',
          dayGiven: 5,
          matchScore: 85,
          affinityGain: 2,
        },
      ],
      customers: {
        ...base.customers,
        char_raka: { ...base.customers.char_raka, affinity: 7 },
        char_sari: { ...base.customers.char_sari, affinity: 9 },
      },
      freeCoffeeUsedTonight: true,
      craftedItems: [
        {
          uid: 'craft_cat_1',
          blueprintId: 'bp_detektor_kucing',
          name: 'Detektor Kucing',
          qualityTier: 'BAGUS' as const,
          qualityScore: 82,
          sellPrice: 40000,
          createdDay: 3,
        },
      ],
      featureTelemetry: { ...base.featureTelemetry, bargainsWon: 4 },
      postcardsCollected: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6'],
    };

    const pass1 = evaluatePassiveEasterEggs(saturated, {
      petCatAtCounter: true,
      toolCustomName: 'Solder Korslet Andalan',
      lastQualityScore: 69,
    });
    expect(pass1.newlyFoundIds).toContain('egg_baut_tengah_malam');
    expect(pass1.newlyFoundIds).toContain('egg_k_frekuensi');
    expect(pass1.newlyFoundIds).toContain('egg_mira_gitar');
    expect(pass1.newlyFoundIds).toContain('egg_raka_sinyal');
    expect(pass1.newlyFoundIds).toContain('egg_sari_kopi');
    expect(pass1.newlyFoundIds).toContain('egg_alat_korslet');
    expect(pass1.newlyFoundIds).toContain('egg_skor_unik_69');
    expect(pass1.newlyFoundIds).toContain('egg_aliran_legendaris');
    expect(pass1.newlyFoundIds).toContain('egg_rakitan_detektor_kucing');
    expect(pass1.newlyFoundIds).toContain('egg_musik_tiga_pagi');
    expect(pass1.newlyFoundIds).toContain('egg_tawar_santai');
    expect(pass1.newlyFoundIds).toContain('egg_kolektor_kartu_pos');

    // Sekarang cek Hendra stasiun terpisah agar ke-14 lengkap terpenuhi
    const pass2 = evaluatePassiveEasterEggs({
      ...saturated,
      easterEggsFound: pass1.nextFoundIds,
      radioState: { ...saturated.radioState, stationId: 'STASIUN_HENDRA' },
    });
    expect(pass2.newlyFoundIds).toEqual(['egg_hendra_tabung']);
    expect(pass2.nextFoundIds).toHaveLength(14);

    // Lencana Shift Mingguan & Easter Egg terpicu bersih
    const withWeekly = {
      ...base,
      easterEggsFound: pass2.nextFoundIds,
      weeklyHistory: [
        {
          dateKey: '2026W51',
          mode: 'WEEKLY' as const,
          seed: 99,
          score: 980_000,
          finalMoney: 600_000,
          avgQuality: 92,
          challengesCompleted: 3,
          code: 'MSW-2026W51-980000',
        },
        {
          dateKey: '2026W50',
          mode: 'WEEKLY' as const,
          seed: 98,
          score: 700_000,
          finalMoney: 500_000,
          avgQuality: 85,
          challengesCompleted: 1,
          code: 'MSW-2026W50-700000',
        },
      ],
    };
    const achRes = evaluateAchievements(withWeekly);
    expect(achRes.nextUnlockedIds).toContain('ach_f11_weekly_first');
    expect(achRes.nextUnlockedIds).toContain('ach_f11_weekly_veteran');
    expect(achRes.nextUnlockedIds).toContain('ach_f11_weekly_master');
    expect(achRes.nextUnlockedIds).toContain('ach_f11_egg_first');
    expect(achRes.nextUnlockedIds).toContain('ach_f11_egg_half');
    expect(achRes.nextUnlockedIds).toContain('ach_f11_egg_all');
  });

  it('Shift Mingguan & Rahasia Gang terintegrasi aman dengan store, isolasi save cerita, telemetri v1.6.0, dan tetap boleh diabaikan 100%', () => {
    const mem: Record<string, string> = {};
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => mem[k] ?? null,
      setItem: (k: string, v: string) => {
        mem[k] = v;
      },
      removeItem: (k: string) => {
        delete mem[k];
      },
    });

    // 1. Jika pemain mengabaikan Shift Mingguan & Easter Egg 100%, 3 ending utama tetap identik
    const storyBase = createInitialGameState(1414);
    expect(storyBase.weeklyHistory).toEqual([]);
    expect(storyBase.easterEggsFound).toEqual([]);
    const endingA = evaluateEnding({
      ...storyBase,
      day: 14,
      rentPaidDay14: true,
      reputation: 85,
      money: 900_000,
      storyFlags: {
        [STORY_FLAGS.K_COPIED_DATA]: true,
        [STORY_FLAGS.SARI_ALLIANCE]: true,
      },
      customers: {
        ...storyBase.customers,
        char_hendra: { ...storyBase.customers.char_hendra, arcStage: 3, affinity: 10 },
        char_mira: { ...storyBase.customers.char_mira, arcStage: 3, affinity: 10 },
        char_sari: { ...storyBase.customers.char_sari, arcStage: 3, affinity: 10 },
      },
    });
    expect(endingA).toBe('A_LIGHTS_ON');
    expect(evaluateEnding({ ...storyBase, day: 14, rentPaidDay14: true, reputation: 50 })).toBe(
      'B_PROFESSIONAL'
    );
    expect(evaluateEnding({ ...storyBase, day: 14, rentPaidDay14: false })).toBe('C_MOVE_ALLEY');

    // 2. Uji isolasi save Shift Mingguan & rekor MSW- end-to-end
    const savedStory = createInitialGameState(2026);
    savedStory.day = 9;
    savedStory.money = 789_000;
    savedStory.phase = 'MORNING_PREP';
    useGameStore.setState(savedStory);

    useGameStore.getState().startDailyShift('2026W51', 'WEEKLY');
    expect(mem[SHIFT_BACKUP_KEY]).toBeDefined();
    expect(useGameStore.getState().dailyShiftState?.mode).toBe('WEEKLY');
    expect(useGameStore.getState().day).toBe(1);

    // Simulasikan selesai Malam 3 langsung
    useGameStore.setState((s) => ({
      dailyShiftState: s.dailyShiftState
        ? {
            ...s.dailyShiftState,
            nightIndex: 3,
            repairsCount: 4,
            qualitySum: 360,
            challengesCount: 2,
          }
        : null,
      money: 520_000,
    }));
    useGameStore.getState().closeShopToLedger();
    const afterEnd = useGameStore.getState();
    expect(afterEnd.weeklyHistory).toHaveLength(1);
    expect(afterEnd.weeklyHistory[0].code).toMatch(/^MSW-2026W51-\d+$/);
    expect(afterEnd.ladderPoints).toBe(10);

    // Keluar ke Title memulihkan Hari 9 & Rp789.000 sambil membawa rekor mingguan
    useGameStore.getState().exitDailyShiftToTitle();
    const restored = useGameStore.getState();
    expect(restored.day).toBe(9);
    expect(restored.money).toBe(789_000);
    expect(restored.weeklyHistory).toHaveLength(1);
    expect(restored.dailyShiftState).toBeNull();

    // 3. Ekspor telemetri v1.6.0 mencakup moduleTelemetrySummary & data Fase 11 lokal anonim
    useGameStore.setState({
      moduleTelemetry: {
        SOLDERING: {
          attempts: 4,
          fails: 0,
          skips: 0,
          assistUses: 0,
          totalDurationMs: 48_000,
          flawlessCount: 3,
        },
      },
    });
    const tel = JSON.parse(useGameStore.getState().exportTelemetryLogsJson()) as {
      version: string;
      anonymousLocalOnly: boolean;
      fase10Summary: { weeklyShiftsCount: number; easterEggsCount: number };
      moduleTelemetrySummary: Record<string, { attempts: number; avgDurationSec: number }>;
    };
    expect(tel.version).toBe('1.9.0');
    expect(tel.anonymousLocalOnly).toBe(true);
    expect(tel.fase10Summary.weeklyShiftsCount).toBe(1);
    expect(tel.moduleTelemetrySummary.SOLDERING).toEqual({
      attempts: 4,
      fails: 0,
      skips: 0,
      assistUses: 0,
      flawlessCount: 3,
      avgDurationSec: 12,
    });
    vi.unstubAllGlobals();
  });
});
