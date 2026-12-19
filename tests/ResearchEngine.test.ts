import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { RESEARCH_BALANCE } from '../src/data/balance';
import { LARAS_DIALOGUES, pickNextLarasArcNode } from '../src/data/dialogue/laras';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import { STORY_FLAGS } from '../src/data/storyFlags';
import {
  EUREKA_CATALOG,
  RESEARCH_BRANCH_META,
  RESEARCH_EXPERIMENTS,
  RESEARCH_NODES,
  RESEARCH_SCHEMAS,
} from '../src/data/research';
import {
  aggregateResearchEffects,
  awardResearchResources,
  canRespecResearch,
  canUnlockResearchNode,
  completeResearchExperiment,
  createDefaultResearchState,
  getBranchNodes,
  isResearchLabUnlocked,
  respecResearchTree,
  startResearchExperiment,
  unlockResearchNode,
  validateResearchGraph,
} from '../src/engine/ResearchEngine';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';
import { ResearchBoardModal } from '../src/components/workbench/ResearchBoardModal';
import { ResearchBranchId } from '../src/types/game';

describe('ResearchEngine & Katalog Riset (M7)', () => {
  it('memvalidasi graf DAG 45 simpul asiklik, 5 cabang, 15 skema, >=120 Eureka, dan jangkauan <= 30 hari', () => {
    const validation = validateResearchGraph();
    expect(validation.errors).toEqual([]);
    expect(validation.valid).toBe(true);

    expect(RESEARCH_BRANCH_META.length).toBe(RESEARCH_BALANCE.branchesCount);
    expect(RESEARCH_NODES.length).toBe(45);
    expect(RESEARCH_NODES.length).toBeGreaterThanOrEqual(RESEARCH_BALANCE.totalNodesTargetMin);
    expect(RESEARCH_NODES.length).toBeLessThanOrEqual(RESEARCH_BALANCE.totalNodesTargetMax);
    expect(EUREKA_CATALOG.length).toBeGreaterThanOrEqual(RESEARCH_BALANCE.eurekaStringsMin);
    expect(RESEARCH_SCHEMAS.length).toBe(15);
    expect(RESEARCH_EXPERIMENTS.length).toBe(10);

    for (const branch of RESEARCH_BRANCH_META) {
      expect(getBranchNodes(branch.id).length).toBe(9);
    }

    const oldNameRegex = /korslet\s+kenangan/i;
    for (const n of RESEARCH_NODES) {
      expect(oldNameRegex.test(`${n.name} ${n.description} ${n.effectSummary}`)).toBe(false);
    }
    for (const e of EUREKA_CATALOG) {
      expect(oldNameRegex.test(`${e.title} ${e.quote}`)).toBe(false);
    }
  });

  it('membuka simpul berpasangan mengunci pasangannya dan Riset Ulang gratis 1x/hari mengembalikan 100% biaya', () => {
    expect(isResearchLabUnlocked({ day: 3, level: 2 })).toBe(false);
    expect(isResearchLabUnlocked({ day: 4, level: 1 })).toBe(true);
    expect(isResearchLabUnlocked({ day: 2, level: 3 })).toBe(true);
    expect(isResearchLabUnlocked({ day: 1, level: 1, showAllFeatures: true })).toBe(true);

    let rs = createDefaultResearchState();
    rs = awardResearchResources(rs, { notesDelta: 10, hoursDelta: 10 }).nextState;

    const u1 = unlockResearchNode(rs, 'res_pres_1', 4);
    expect(u1.unlocked).toBe(true);
    expect(u1.unlockedSchema?.id).toBe('skm_pres_kalibrasi');
    expect(u1.unlockedEureka?.id).toBe('euk_pres_01');
    rs = u1.nextState;

    const u2a = unlockResearchNode(rs, 'res_pres_2a', 4);
    expect(u2a.unlocked).toBe(true);
    rs = u2a.nextState;
    expect(rs.lockedExclusiveIds).toContain('res_pres_2b');

    const u2bBlocked = canUnlockResearchNode(rs, 'res_pres_2b', 4);
    expect(u2bBlocked.ok).toBe(false);
    expect(u2bBlocked.reason).toContain('Riset Ulang');

    // Tetap bisa lanjut ke Tier 3 tanpa dead-end lewat jalur mana pun
    const u3 = unlockResearchNode(rs, 'res_pres_3', 5);
    expect(u3.unlocked).toBe(true);
    rs = u3.nextState;

    // Respec gratis pertama pada Hari 5 berhasil & memulihkan seluruh biaya
    const r1 = respecResearchTree(rs, 5);
    expect(r1.respecced).toBe(true);
    expect(r1.refundedNotes).toBe(1 + 2 + 2);
    expect(r1.refundedHours).toBe(1 + 1 + 2);
    rs = r1.nextState;
    expect(rs.notes).toBe(10);
    expect(rs.researchHours).toBe(10);
    expect(rs.unlockedNodeIds).toEqual([]);
    expect(rs.lockedExclusiveIds).toEqual([]);
    // Skema dan Eureka yang sudah dipelajari tetap tersimpan
    expect(rs.unlockedSchemaIds).toContain('skm_pres_kalibrasi');
    expect(rs.eurekaUnlockedIds).toContain('euk_pres_01');

    // Buka ulang jalur berbeda setelah respec
    rs = unlockResearchNode(rs, 'res_pres_1', 5).nextState;
    const u2b = unlockResearchNode(rs, 'res_pres_2b', 5);
    expect(u2b.unlocked).toBe(true);
    rs = u2b.nextState;

    // Respec kedua di hari yang sama ditolak, esok hari (Hari 6) boleh lagi
    expect(canRespecResearch(rs, 5).ok).toBe(false);
    expect(canRespecResearch(rs, 6).ok).toBe(true);
  });

  it('membatasi keras kontribusi efek riset <= +20% (RESEARCH_BALANCE.maxStatContributionCap) melalui getEffectiveStats', () => {
    const baseStats = getEffectiveStats([]);
    const allIds = RESEARCH_NODES.map((n) => n.id);
    const fx = aggregateResearchEffects(allIds);

    expect(fx.solderGoldZoneDelta).toBeLessThanOrEqual(RESEARCH_BALANCE.maxStatContributionCap);
    expect(fx.solderSpeedDelta).toBeLessThanOrEqual(RESEARCH_BALANCE.maxStatContributionCap);
    expect(fx.oscToleranceDelta).toBeLessThanOrEqual(RESEARCH_BALANCE.maxStatContributionCap);
    expect(fx.falseReadingReduction).toBeLessThanOrEqual(RESEARCH_BALANCE.maxStatContributionCap);
    expect(fx.tinSaveDelta).toBeLessThanOrEqual(RESEARCH_BALANCE.maxStatContributionCap);
    expect(fx.craftSellBonusDelta).toBeLessThanOrEqual(RESEARCH_BALANCE.maxStatContributionCap);
    expect(fx.commissionBonusDelta).toBeLessThanOrEqual(RESEARCH_BALANCE.maxStatContributionCap);
    expect(fx.screwSpeedDelta).toBeLessThanOrEqual(RESEARCH_BALANCE.maxStatContributionCap);
    expect(fx.brushCleanDelta).toBeLessThanOrEqual(RESEARCH_BALANCE.maxStatContributionCap);
    expect(fx.rustScrubRadiusDelta).toBeLessThanOrEqual(RESEARCH_BALANCE.maxStatContributionCap);
    expect(fx.focusDecayReduction).toBeLessThanOrEqual(RESEARCH_BALANCE.maxStatContributionCap);
    expect(fx.patienceDelta).toBeLessThanOrEqual(RESEARCH_BALANCE.maxStatContributionCap);

    const boostedStats = getEffectiveStats([], 0, {
      researchUnlockedNodeIds: allIds,
    });
    expect(boostedStats.solderGoldZoneMultiplier - baseStats.solderGoldZoneMultiplier).toBeLessThanOrEqual(
      RESEARCH_BALANCE.maxStatContributionCap + 0.001
    );
    expect(boostedStats.customerPatienceMultiplier - baseStats.customerPatienceMultiplier).toBeLessThanOrEqual(
      RESEARCH_BALANCE.maxStatContributionCap + 0.001
    );
    expect(boostedStats.focusDecayMultiplier).toBeGreaterThanOrEqual(0.8 - 0.001);
    expect(boostedStats.craftSellBonusMultiplier).toBeLessThanOrEqual(
      1 + RESEARCH_BALANCE.maxStatContributionCap + 0.001
    );
  });

  it('menjalankan uji anti-dominasi: kelima cabang riset memiliki total dampak berimbang', () => {
    const branchScores: Record<ResearchBranchId, number> = {
      PRESISI: 0,
      DIAGNOSTIK: 0,
      EKONOMI_SUMBER: 0,
      ERGONOMI: 0,
      KOMUNITAS: 0,
    };

    for (const branch of RESEARCH_BRANCH_META) {
      const nodes = getBranchNodes(branch.id);
      // Simulasikan build tunggal (pilih lane ATAS + CENTER)
      const singleBuildIds = nodes
        .filter((n) => n.lane !== 'BAWAH')
        .map((n) => n.id);
      const fx = aggregateResearchEffects(singleBuildIds);
      const totalMagnitude =
        fx.solderGoldZoneDelta +
        fx.solderSpeedDelta +
        fx.oscToleranceDelta +
        fx.coilWindingToleranceDelta +
        fx.falseReadingReduction +
        fx.symptomDetailDelta * 0.04 +
        fx.tinSaveDelta +
        fx.craftSellBonusDelta +
        fx.commissionBonusDelta +
        fx.commissionJelasBonus * 0.01 +
        fx.screwSpeedDelta +
        fx.brushCleanDelta +
        fx.rustScrubRadiusDelta +
        fx.focusDecayReduction +
        fx.patienceDelta +
        fx.secretMemoryChanceDelta +
        fx.scavengePrecisionDelta;
      branchScores[branch.id] = Math.round(totalMagnitude * 1000) / 1000;
    }

    const vals = Object.values(branchScores);
    const maxVal = Math.max(...vals);
    const minVal = Math.min(...vals);
    // Tidak boleh ada satu cabang yang mendominasi lebih dari 1.4x cabang lain
    expect(minVal).toBeGreaterThan(0.18);
    expect(maxVal / minVal).toBeLessThanOrEqual(1.4);
  });

  it('menyelesaikan Eksperimen Kecil dengan fail-forward (tanpa penalti walau akurasi rendah)', () => {
    let rs = createDefaultResearchState();
    const exp = RESEARCH_EXPERIMENTS[0]!;
    const started = startResearchExperiment(rs, exp.id);
    expect(started.started).toBe(true);
    rs = started.nextState;
    expect(rs.activeExperimentId).toBe(exp.id);

    const finished = completeResearchExperiment(rs, exp.id, 42, 777, 6);
    expect(finished.completed).toBe(true);
    expect(finished.notesEarned).toBeGreaterThanOrEqual(1);
    expect(finished.hoursEarned).toBeGreaterThanOrEqual(1);
    expect(finished.unlockedEureka?.id).toBe(exp.eurekaId);
    expect(finished.nextState.activeExperimentId).toBeNull();
    expect(finished.nextState.experimentsCompleted).toContain(exp.id);
  });

  it('memicu mini-arc 3 babak Bu Dokter Laras secara progresif dan merender Papan Riset lewat SSR tanpa crash (M8)', () => {
    const rs0 = createDefaultResearchState();
    const flags: Record<string, boolean> = {};
    expect(pickNextLarasArcNode(rs0, flags)).toBeNull();

    const rs1 = { ...rs0, unlockedNodeIds: ['res_pres_1'] };
    expect(pickNextLarasArcNode(rs1, flags)).toBe('laras_arc_1');
    flags[STORY_FLAGS.LARAS_ARC_1_DONE] = true;

    const rs2 = {
      ...rs1,
      unlockedNodeIds: ['res_pres_1', 'res_pres_2a', 'res_pres_3', 'res_diag_1', 'res_diag_2a', 'res_diag_3'],
    };
    expect(pickNextLarasArcNode(rs2, flags)).toBe('laras_arc_2');
    flags[STORY_FLAGS.LARAS_ARC_2_DONE] = true;

    const rs3 = {
      ...rs2,
      experimentsCompleted: ['exp_pres_solder', 'exp_diag_probe', 'exp_ekon_flow'],
    };
    expect(pickNextLarasArcNode(rs3, flags)).toBe('laras_arc_3');

    for (const id of ['laras_arc_1', 'laras_arc_2', 'laras_arc_3'] as const) {
      expect(LARAS_DIALOGUES[id]).toBeDefined();
      expect(STORY_DIALOGUES[id]).toBeDefined();
    }

    const html = renderToStaticMarkup(
      createElement(ResearchBoardModal, {
        isOpen: true,
        onClose: () => {},
      })
    );
    expect(html).toContain('Laboratorium Riset');
    expect(html).toContain('Riset Ulang Gratis');
    expect(html).toContain('Bu Dokter Laras');
  });
});
