import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { EASTER_EGGS_CATALOG, validateEasterEggsCatalog } from '../src/data/easterEggs';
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
    expect(EASTER_EGGS_CATALOG).toHaveLength(14);
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(136);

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
          recipientId: 'mira',
          recipientName: 'Mira',
          dayGiven: 5,
          matchScore: 85,
          affinityGain: 2,
        },
      ],
      customers: {
        ...base.customers,
        raka: { ...base.customers.raka, affinity: 7 },
        bu_sari: { ...base.customers.bu_sari, affinity: 9 },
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
});
