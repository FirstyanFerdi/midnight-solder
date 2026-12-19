import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { LedgerModal } from '../src/components/shop/LedgerModal';
import { TechnicianBookModal } from '../src/components/shop/TechnicianBookModal';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { EASTER_EGGS_CATALOG, validateEasterEggsCatalog } from '../src/data/easterEggs';
import {
  RESEARCH_BRANCH_META,
  RESEARCH_EXPERIMENTS,
  RESEARCH_NODES,
  RESEARCH_SCHEMAS,
} from '../src/data/research';
import {
  evaluateAchievements,
  validateAchievementsRegistry,
} from '../src/engine/AchievementEngine';
import { evaluatePassiveEasterEggs } from '../src/engine/EasterEggEngine';
import * as FeatureUnlockEngine from '../src/engine/FeatureUnlockEngine';
import { isFeatureUnlocked } from '../src/engine/FeatureUnlockEngine';
import { buildTomorrowTeaser } from '../src/engine/LedgerSummaryEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { useGameStore } from '../src/store/useGameStore';
import { QUICK_JUMP_CATALOG } from '../src/ui/QuickJumpPalette';

describe('Fase 14 M12: Integrasi Lencana +36, Easter Egg +3, Buku Teknisi, QuickJump, Ledger & Telemetri v1.9.0', () => {
  it('memvalidasi 244+ lencana (36 Fase 14) dan 20 rahasia gang tanpa error', () => {
    const achVal = validateAchievementsRegistry();
    expect(achVal.valid, achVal.errors.join('; ')).toBe(true);
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(244);

    const f14Achs = ACHIEVEMENTS.filter((a) => a.id.startsWith('ach_f14_'));
    expect(f14Achs.length).toBe(36);

    const eggVal = validateEasterEggsCatalog();
    expect(eggVal.valid, eggVal.errors.join('; ')).toBe(true);
    expect(EASTER_EGGS_CATALOG.length).toBeGreaterThanOrEqual(20);
  });

  it('membuka lencana & easter egg Fase 14 secara akurat lewat state Riset, Festival & Kelas Malam', () => {
    const s = createInitialGameState(914);
    s.ownedUpgrades = ['kucing_baut'];
    s.ambienceScore = 88;
    const onePerBranch = RESEARCH_BRANCH_META.map(
      (b) => RESEARCH_NODES.find((n) => n.branchId === b.id)!.id
    );
    s.researchState = {
      ...s.researchState,
      unlockedNodeIds: onePerBranch,
      unlockedSchemaIds: RESEARCH_SCHEMAS.slice(0, 5).map((sc) => sc.id),
      experimentsCompleted: [RESEARCH_EXPERIMENTS[0]!.id],
      eurekaUnlockedIds: Array.from({ length: 26 }, (_, i) => `eur_${i}`),
      lastRespecDay: 4,
      larasArcStage: 3,
    };
    s.festivalState = {
      ...s.festivalState,
      festivalsHeldCount: 1,
      completedFestivalIds: ['PASAR_MALAM_GANG'],
      landmarkStage: 6,
      lastFestivalSummary: {
        festivalId: 'PASAR_MALAM_GANG',
        dayEnded: 16,
        boardPercent: 70,
        landmarkStage: 6,
      },
    };
    s.classState = {
      ...s.classState,
      unlocked: true,
      sessionsHeldTotal: 3,
      dimasAssistantRank: 2,
      skilledCitizensCount: 2,
      examSimulationsPassed: 1,
      students: {
        ...s.classState.students,
        stud_dimas: {
          ...s.classState.students.stud_dimas,
          skillPoints: 30,
          graduatedSkilledCitizen: true,
          approachesUsed: { DEMONSTRASI: 1, BIMBINGAN: 0, PROYEK_KECIL: 0 },
        },
        stud_sinta: {
          ...s.classState.students.stud_sinta,
          skillPoints: 30,
          graduatedSkilledCitizen: true,
          approachesUsed: { DEMONSTRASI: 0, BIMBINGAN: 1, PROYEK_KECIL: 0 },
        },
        stud_bayu: {
          ...s.classState.students.stud_bayu,
          approachesUsed: { DEMONSTRASI: 0, BIMBINGAN: 0, PROYEK_KECIL: 1 },
        },
      },
    };

    const achEval = evaluateAchievements(s);
    expect(achEval.nextUnlockedIds).toContain('ach_f14_riset_all_branches');
    expect(achEval.nextUnlockedIds).toContain('ach_f14_riset_laras_done');
    expect(achEval.nextUnlockedIds).toContain('ach_f14_fest_tugu_6');
    expect(achEval.nextUnlockedIds).toContain('ach_f14_fest_relaxed');
    expect(achEval.nextUnlockedIds).toContain('ach_f14_class_three_approaches');
    expect(achEval.nextUnlockedIds).toContain('ach_f14_class_sinta');

    const eggEval = evaluatePassiveEasterEggs(s);
    expect(eggEval.nextFoundIds).toContain('egg_laras_arsip_eureka');
    expect(eggEval.nextFoundIds).toContain('egg_dimas_kopi_kelas');
    expect(eggEval.nextFoundIds).toContain('egg_tugu_malam_puncak');
  });

  it('memverifikasi feature unlocks, QuickJump entries, SSR Buku Teknisi & Rekap Malam, dan Telemetri v1.9.0', () => {
    const store = useGameStore.getState();
    store.startNewGame('NORMAL');
    const baseSettings = useGameStore.getState().settings;

    expect(
      isFeatureUnlocked('RESEARCH_LAB', {
        day: 4,
        level: 1,
        endlessMode: false,
        ngPlusCount: 0,
        settings: baseSettings,
        featureUnlocksSeen: [],
      })
    ).toBe(true);
    expect(
      isFeatureUnlocked('GANG_FESTIVALS', {
        day: 7,
        level: 1,
        endlessMode: false,
        ngPlusCount: 0,
        settings: baseSettings,
        featureUnlocksSeen: [],
      })
    ).toBe(true);
    expect(
      isFeatureUnlocked('NIGHT_CLASS', {
        day: 6,
        level: 1,
        endlessMode: false,
        ngPlusCount: 0,
        settings: baseSettings,
        featureUnlocksSeen: [],
      })
    ).toBe(true);

    const ids = new Set(QUICK_JUMP_CATALOG.map((q) => q.id));
    expect(ids.has('BOOK:RESEARCH')).toBe(true);
    expect(ids.has('BOOK:FESTIVALS')).toBe(true);
    expect(ids.has('BOOK:NIGHT_CLASS')).toBe(true);
    expect(ids.has('ACTION:RESEARCH')).toBe(true);
    expect(ids.has('ACTION:FESTIVAL')).toBe(true);
    expect(ids.has('ACTION:NIGHT_CLASS')).toBe(true);

    const spyUnlock = vi.spyOn(FeatureUnlockEngine, 'isFeatureUnlocked').mockReturnValue(true);
    try {
      const bookResHtml = renderToStaticMarkup(
        React.createElement(TechnicianBookModal, {
          isOpen: true,
          initialTab: 'RESEARCH',
          onClose: () => {},
        })
      );
      expect(bookResHtml).toContain('Laboratorium Riset');
      expect(bookResHtml).toContain('Skema Rangkaian SVG Terbuka');

      const bookFestHtml = renderToStaticMarkup(
        React.createElement(TechnicianBookModal, {
          isOpen: true,
          initialTab: 'FESTIVALS',
          onClose: () => {},
        })
      );
      expect(bookFestHtml).toContain('Tugu Lampu Gang');
      expect(bookFestHtml).toContain('Pasar Malam Gang');

      const bookClassHtml = renderToStaticMarkup(
        React.createElement(TechnicianBookModal, {
          isOpen: true,
          initialTab: 'NIGHT_CLASS',
          onClose: () => {},
        })
      );
      expect(bookClassHtml).toContain('Kelas Malam Warga');
      expect(bookClassHtml).toContain('Dimas Pradipta');
    } finally {
      spyUnlock.mockRestore();
    }

    const ledgerHtml = renderToStaticMarkup(React.createElement(LedgerModal));
    expect(ledgerHtml).toContain('Papan Riset:');
    expect(ledgerHtml).toContain('Festival &amp; Tugu:');
    expect(ledgerHtml).toContain('Kelas Malam:');

    const teaser = buildTomorrowTeaser({
      day: 9,
      seed: 101,
      endlessMode: true,
      weatherByDay: {},
      pendingKStoryId: null,
      researchReadyHint: true,
    });
    expect(teaser).toContain('Papan Riset');

    const tel = JSON.parse(useGameStore.getState().exportTelemetryLogsJson()) as {
      app: string;
      version: string;
      fase14Summary: {
        researchNodesUnlockedCount: number;
        festivalsHeldCount: number;
        tuguLandmarkStage: number;
        nightClassSessionsTotal: number;
      } | null;
    };
    expect(tel.app).toBe('Midnight Solder');
    expect(tel.version).toBe('1.9.0');
    expect(tel.fase14Summary).not.toBeNull();
    expect(tel.fase14Summary?.tuguLandmarkStage).toBe(0);
  });
});
