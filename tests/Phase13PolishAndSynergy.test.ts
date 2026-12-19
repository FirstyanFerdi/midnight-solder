import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../src/data/achievements';
import {
  getSecretVariantForModule,
  getTechniquesForModule,
  TECHNIQUES_CATALOG,
  validateTechniquesRegistry,
} from '../src/data/techniques';
import {
  evaluateAchievements,
  validateAchievementsRegistry,
} from '../src/engine/AchievementEngine';
import { evaluatePassiveEasterEggs } from '../src/engine/EasterEggEngine';
import { buildTomorrowTeaser } from '../src/engine/LedgerSummaryEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';
import { useGameStore } from '../src/store/useGameStore';

describe('M11: Integrasi Lencana +36, Teknik SCAVENGE, Easter Egg, Teaser & Telemetri v1.8.0', () => {
  it('validasi >= 208 lencana & teknik SCAVENGE seimbang', () => {
    const achVal = validateAchievementsRegistry();
    expect(achVal.valid, achVal.errors.join('; ')).toBe(true);
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(208);

    const techVal = validateTechniquesRegistry();
    expect(techVal.valid, techVal.errors.join('; ')).toBe(true);
    const scavengeTechs = getTechniquesForModule('SCAVENGE');
    expect(scavengeTechs.length).toBe(3);
    expect(getSecretVariantForModule('SCAVENGE')?.variantId).toBe('JEJAK_TERTIMBUN');
    expect(TECHNIQUES_CATALOG.length).toBeGreaterThanOrEqual(51);
  });

  it('menghitung scavengePrecisionBonus berbatas di getEffectiveStats & membuka lencana/easter egg Fase 13', () => {
    const baseStats = getEffectiveStats([], 0);
    const boostedStats = getEffectiveStats([], 0, {
      perks: { kuas_lembut: 3, mata_elang: 3 },
      layoutPartSpeedBonus: 0.1,
    });
    expect(boostedStats.scavengePrecisionBonus).toBeGreaterThan(baseStats.scavengePrecisionBonus);
    expect(boostedStats.scavengePrecisionBonus).toBeLessThanOrEqual(0.18);

    const s = createInitialGameState(808);
    const saturated = {
      ...s,
      ownedUpgrades: ['kucing_baut' as const],
      selectedTrack: 'jam_2_pagi' as const,
      clockMinutes: 310,
      unlockedTracks: [...s.unlockedTracks, 'jam_2_pagi' as const],
      dayPhase: {
        ...s.dayPhase,
        visitedLocationIds: [
          'kedai_sari' as const,
          'pos_ronda' as const,
          'warung_rokok' as const,
          'kios_fotokopi' as const,
          'bengkel_jarot' as const,
          'rumah_hendra' as const,
          'kos_mira' as const,
          'menara_raka' as const,
          'lapak_musiman' as const,
        ],
        scavengedCountTotal: 6,
        deliveriesTotal: 5,
        neighborHelpsTotal: 5,
        hangoutsTotal: 5,
        fourSlotDaysCount: 3,
        dayEventsSeenHistory: Array.from({ length: 16 }, (_, i) => `ev_${i}`),
      },
      layout: {
        ...s.layout,
        unlockedRooms: ['RUANG_DEPAN' as const, 'RUANG_BELAKANG' as const, 'GUDANG' as const, 'LOTENG' as const],
        placements: Array.from({ length: 10 }, (_, i) => ({
          uid: `f_${i}`,
          furnitureId: 'lamp_amber_stand',
          roomId: 'RUANG_DEPAN' as const,
          x: i % 5,
          y: Math.floor(i / 5),
          rotation: 0 as const,
        })),
        activeSynergyIdsSeen: ['s1', 's2', 's3', 's4', 's5', 's6'],
        shareImportCount: 1,
        savedSlots: [{ name: 'Favorit', placements: [] }, null, null],
      },
      examState: {
        ...s.examState,
        teguhMet: true,
        teguhArcStage: 2 as const,
        highestTitle: 'Master' as const,
        unlockedCertificates: ['DASAR', 'PRESISI', 'TELITI', 'WARISAN', 'MASTER'] as ('DASAR' | 'PRESISI' | 'TELITI' | 'WARISAN' | 'MASTER')[],
        records: {
          DASAR: { examId: 'DASAR' as const, bestScore: 96, bestGrade: 'SEMPURNA' as const, attempts: 1, passedDay: 4, friendlyAssistUsed: false },
          PRESISI: { examId: 'PRESISI' as const, bestScore: 92, bestGrade: 'CUM_LAUDE' as const, attempts: 1, passedDay: 6, friendlyAssistUsed: false },
          TELITI: { examId: 'TELITI' as const, bestScore: 91, bestGrade: 'CUM_LAUDE' as const, attempts: 1, passedDay: 8, friendlyAssistUsed: false },
          WARISAN: { examId: 'WARISAN' as const, bestScore: 90, bestGrade: 'CUM_LAUDE' as const, attempts: 1, passedDay: 10, friendlyAssistUsed: false },
          MASTER: { examId: 'MASTER' as const, bestScore: 97, bestGrade: 'SEMPURNA' as const, attempts: 1, passedDay: 12, friendlyAssistUsed: false },
        },
      },
      nightGuestState: {
        ...s.nightGuestState,
        guestsMetIds: Array.from({ length: 10 }, (_, i) => `guest_${String(i + 1).padStart(2, '0')}`),
        guestsServedTotal: 10,
        twistsCompletedCount: 8,
        arsipSeberangUnlocked: Array.from({ length: 26 }, (_, i) => `m_${i}`),
      },
      featureTelemetry: {
        ...s.featureTelemetry,
        daySlotsTotalUsed: 22,
      },
    };

    const achRes = evaluateAchievements(saturated);
    expect(achRes.nextUnlockedIds).toContain('ach_f13_day_all_nodes');
    expect(achRes.nextUnlockedIds).toContain('ach_f13_layout_room_attic');
    expect(achRes.nextUnlockedIds).toContain('ach_f13_exam_master');
    expect(achRes.nextUnlockedIds).toContain('ach_f13_ng_all_guests');
    expect(achRes.nextUnlockedIds).toContain('ach_f13_ng_arsip_25');
    expect(achRes.nextUnlockedIds).toContain('ach_f13_ng_tape');

    const eggRes = evaluatePassiveEasterEggs(saturated);
    expect(eggRes.nextFoundIds).toContain('egg_teguh_rapi');
    expect(eggRes.nextFoundIds).toContain('egg_baut_denah_hangat');
    expect(eggRes.nextFoundIds).toContain('egg_jam_dua_kaset');
  });

  it('Teaser Rekap Malam & Telemetri v1.8.0 memuat ringkasan Fase 13', () => {
    const teaser = buildTomorrowTeaser({
      day: 10,
      seed: 42,
      endlessMode: true,
      weatherByDay: {},
      pendingKStoryId: null,
      ambienceScore: 68,
      eligibleExamName: 'Ujian Dasar',
      dayPhaseEnabled: true,
    });
    expect(teaser).toContain('Pak Haji Teguh');
    expect(teaser).toContain('02:00');

    const store = useGameStore.getState();
    store.startNewGame('NORMAL');
    const json = JSON.parse(useGameStore.getState().exportTelemetryLogsJson()) as {
      version: string;
      fase13Summary: {
        dayVisitedCount: number;
        furniturePlacedCount: number;
        examsPassedCount: number;
        nightGuestsServedCount: number;
      } | null;
    };
    expect(json.version).toBe('1.9.0');
    expect(json.fase13Summary).toBeDefined();
    expect(json.fase13Summary?.examsPassedCount).toBe(0);
  });
});
