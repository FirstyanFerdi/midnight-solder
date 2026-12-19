import { RESEARCH_BALANCE } from '../data/balance';
import {
  EUREKA_BY_ID,
  EUREKA_CATALOG,
  EurekaDiscoverySpec,
  RESEARCH_BRANCH_META,
  RESEARCH_EXPERIMENTS,
  RESEARCH_EXPERIMENTS_BY_ID,
  RESEARCH_NODES,
  RESEARCH_NODES_BY_ID,
  RESEARCH_SCHEMAS,
  RESEARCH_SCHEMAS_BY_ID,
  ResearchEffects,
  ResearchExperimentSpec,
  ResearchNodeSpec,
  ResearchSchemaSpec,
} from '../data/research';
import { ResearchBranchId, ResearchRuntimeState } from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export type AggregatedResearchModifiers = Required<ResearchEffects>;

export function createDefaultResearchState(): ResearchRuntimeState {
  return {
    notes: 0,
    researchHours: 0,
    unlockedNodeIds: [],
    lockedExclusiveIds: [],
    completedNodeDays: {},
    activeExperimentId: null,
    experimentsCompleted: [],
    unlockedSchemaIds: [],
    eurekaUnlockedIds: [],
    lastRespecDay: 0,
    larasMet: false,
    larasArcStage: 0,
    larasAffinity: 0,
    researchLevelPeak: 0,
  };
}

export function isResearchLabUnlocked(params: {
  day: number;
  level: number;
  showAllFeatures?: boolean;
}): boolean {
  if (params.showAllFeatures) return true;
  return (
    params.day >= RESEARCH_BALANCE.unlockDay ||
    params.level >= RESEARCH_BALANCE.unlockAltLevel
  );
}

export function computeResearchLevel(unlockedNodeIds: readonly string[]): number {
  const uniqueCount = new Set(unlockedNodeIds).size;
  return clamp(Math.floor(uniqueCount / 3), 0, 10);
}

export function aggregateResearchEffects(
  unlockedNodeIds: readonly string[]
): AggregatedResearchModifiers {
  const seen = new Set<string>();
  const raw: AggregatedResearchModifiers = {
    solderGoldZoneDelta: 0,
    solderSpeedDelta: 0,
    oscToleranceDelta: 0,
    coilWindingToleranceDelta: 0,
    falseReadingReduction: 0,
    symptomDetailDelta: 0,
    tinSaveDelta: 0,
    craftSellBonusDelta: 0,
    commissionBonusDelta: 0,
    commissionJelasBonus: 0,
    screwSpeedDelta: 0,
    brushCleanDelta: 0,
    rustScrubRadiusDelta: 0,
    focusDecayReduction: 0,
    patienceDelta: 0,
    secretMemoryChanceDelta: 0,
    scavengePrecisionDelta: 0,
  };

  for (const id of unlockedNodeIds) {
    if (seen.has(id)) continue;
    seen.add(id);
    const node = RESEARCH_NODES_BY_ID[id];
    if (!node) continue;
    const fx = node.effects;
    raw.solderGoldZoneDelta += fx.solderGoldZoneDelta ?? 0;
    raw.solderSpeedDelta += fx.solderSpeedDelta ?? 0;
    raw.oscToleranceDelta += fx.oscToleranceDelta ?? 0;
    raw.coilWindingToleranceDelta += fx.coilWindingToleranceDelta ?? 0;
    raw.falseReadingReduction += fx.falseReadingReduction ?? 0;
    raw.symptomDetailDelta += fx.symptomDetailDelta ?? 0;
    raw.tinSaveDelta += fx.tinSaveDelta ?? 0;
    raw.craftSellBonusDelta += fx.craftSellBonusDelta ?? 0;
    raw.commissionBonusDelta += fx.commissionBonusDelta ?? 0;
    raw.commissionJelasBonus += fx.commissionJelasBonus ?? 0;
    raw.screwSpeedDelta += fx.screwSpeedDelta ?? 0;
    raw.brushCleanDelta += fx.brushCleanDelta ?? 0;
    raw.rustScrubRadiusDelta += fx.rustScrubRadiusDelta ?? 0;
    raw.focusDecayReduction += fx.focusDecayReduction ?? 0;
    raw.patienceDelta += fx.patienceDelta ?? 0;
    raw.secretMemoryChanceDelta += fx.secretMemoryChanceDelta ?? 0;
    raw.scavengePrecisionDelta += fx.scavengePrecisionDelta ?? 0;
  }

  const cap = RESEARCH_BALANCE.maxStatContributionCap; // 0.2 (+20% keras)
  return {
    solderGoldZoneDelta: Math.round(clamp(raw.solderGoldZoneDelta, 0, cap) * 1000) / 1000,
    solderSpeedDelta: Math.round(clamp(raw.solderSpeedDelta, 0, cap) * 1000) / 1000,
    oscToleranceDelta: Math.round(clamp(raw.oscToleranceDelta, 0, cap) * 1000) / 1000,
    coilWindingToleranceDelta:
      Math.round(clamp(raw.coilWindingToleranceDelta, 0, cap * 0.5) * 1000) / 1000,
    falseReadingReduction: Math.round(clamp(raw.falseReadingReduction, 0, cap) * 1000) / 1000,
    symptomDetailDelta: clamp(Math.round(raw.symptomDetailDelta), 0, 1),
    tinSaveDelta: Math.round(clamp(raw.tinSaveDelta, 0, cap) * 1000) / 1000,
    craftSellBonusDelta: Math.round(clamp(raw.craftSellBonusDelta, 0, cap) * 1000) / 1000,
    commissionBonusDelta: Math.round(clamp(raw.commissionBonusDelta, 0, cap) * 1000) / 1000,
    commissionJelasBonus: clamp(Math.round(raw.commissionJelasBonus), 0, 10),
    screwSpeedDelta: Math.round(clamp(raw.screwSpeedDelta, 0, cap) * 1000) / 1000,
    brushCleanDelta: Math.round(clamp(raw.brushCleanDelta, 0, cap) * 1000) / 1000,
    rustScrubRadiusDelta: Math.round(clamp(raw.rustScrubRadiusDelta, 0, cap) * 1000) / 1000,
    focusDecayReduction: Math.round(clamp(raw.focusDecayReduction, 0, cap) * 1000) / 1000,
    patienceDelta: Math.round(clamp(raw.patienceDelta, 0, cap) * 1000) / 1000,
    secretMemoryChanceDelta: Math.round(clamp(raw.secretMemoryChanceDelta, 0, cap * 0.6) * 1000) / 1000,
    scavengePrecisionDelta: Math.round(clamp(raw.scavengePrecisionDelta, 0, cap * 0.6) * 1000) / 1000,
  };
}

export function canUnlockResearchNode(
  state: ResearchRuntimeState,
  nodeId: string,
  day: number,
  options?: { bypassMinDay?: boolean }
): { ok: boolean; reason?: string } {
  const node = RESEARCH_NODES_BY_ID[nodeId];
  if (!node) {
    return { ok: false, reason: 'Simpul riset tidak dikenal.' };
  }
  if (state.unlockedNodeIds.includes(nodeId)) {
    return { ok: false, reason: 'Simpul riset ini sudah terbuka.' };
  }
  if (
    state.lockedExclusiveIds.includes(nodeId) ||
    (node.exclusivePartnerId && state.unlockedNodeIds.includes(node.exclusivePartnerId))
  ) {
    const partner = node.exclusivePartnerId ? RESEARCH_NODES_BY_ID[node.exclusivePartnerId] : null;
    return {
      ok: false,
      reason: partner
        ? `Terkunci karena memilih pasangan "${partner.name}" (gunakan Riset Ulang gratis harian untuk menukar).`
        : 'Simpul berpasangan eksklusif terkunci.',
    };
  }
  if (!options?.bypassMinDay && day < node.minDay) {
    return {
      ok: false,
      reason: `Tersedia mulai Hari ${node.minDay}.`,
    };
  }
  if (node.prereqIds.length > 0) {
    const satisfied =
      node.prereqMode === 'ANY'
        ? node.prereqIds.some((pid) => state.unlockedNodeIds.includes(pid))
        : node.prereqIds.every((pid) => state.unlockedNodeIds.includes(pid));
    if (!satisfied) {
      return {
        ok: false,
        reason:
          node.prereqMode === 'ANY'
            ? 'Buka salah satu simpul prasyarat di tingkat sebelumnya dulu.'
            : 'Buka seluruh simpul prasyarat lebih dulu.',
      };
    }
  }
  if (state.notes < node.costNotes) {
    return {
      ok: false,
      reason: `Butuh ${node.costNotes} Catatan Riset (tersedia ${state.notes}).`,
    };
  }
  if (state.researchHours < node.costHours) {
    return {
      ok: false,
      reason: `Butuh ${node.costHours} Jam Riset (tersedia ${state.researchHours}).`,
    };
  }
  return { ok: true };
}

export function unlockResearchNode(
  state: ResearchRuntimeState,
  nodeId: string,
  day: number,
  options?: { bypassMinDay?: boolean }
): {
  unlocked: boolean;
  nextState: ResearchRuntimeState;
  unlockedSchema: ResearchSchemaSpec | null;
  unlockedEureka: EurekaDiscoverySpec | null;
  reason?: string;
} {
  const check = canUnlockResearchNode(state, nodeId, day, options);
  if (!check.ok) {
    return {
      unlocked: false,
      nextState: state,
      unlockedSchema: null,
      unlockedEureka: null,
      reason: check.reason,
    };
  }
  const node = RESEARCH_NODES_BY_ID[nodeId]!;
  const nextUnlocked = [...state.unlockedNodeIds, nodeId];
  const nextLocked =
    node.exclusivePartnerId && !state.lockedExclusiveIds.includes(node.exclusivePartnerId)
      ? [...state.lockedExclusiveIds, node.exclusivePartnerId]
      : state.lockedExclusiveIds;

  const unlockedSchema =
    node.unlockSchemaId && !state.unlockedSchemaIds.includes(node.unlockSchemaId)
      ? RESEARCH_SCHEMAS_BY_ID[node.unlockSchemaId] ?? null
      : null;
  const nextSchemas = unlockedSchema
    ? [...state.unlockedSchemaIds, unlockedSchema.id]
    : state.unlockedSchemaIds;

  const unlockedEureka =
    node.eurekaId && !state.eurekaUnlockedIds.includes(node.eurekaId)
      ? EUREKA_BY_ID[node.eurekaId] ?? null
      : null;
  const nextEureka = unlockedEureka
    ? [...state.eurekaUnlockedIds, unlockedEureka.id]
    : state.eurekaUnlockedIds;

  const nextLevelPeak = Math.max(state.researchLevelPeak, computeResearchLevel(nextUnlocked));

  return {
    unlocked: true,
    nextState: {
      ...state,
      notes: state.notes - node.costNotes,
      researchHours: state.researchHours - node.costHours,
      unlockedNodeIds: nextUnlocked,
      lockedExclusiveIds: nextLocked,
      completedNodeDays: {
        ...state.completedNodeDays,
        [nodeId]: day,
      },
      unlockedSchemaIds: nextSchemas,
      eurekaUnlockedIds: nextEureka,
      researchLevelPeak: nextLevelPeak,
    },
    unlockedSchema,
    unlockedEureka,
  };
}

export function canRespecResearch(
  state: ResearchRuntimeState,
  day: number
): { ok: boolean; reason?: string } {
  if (state.unlockedNodeIds.length === 0) {
    return { ok: false, reason: 'Belum ada simpul riset yang dibuka.' };
  }
  if (state.lastRespecDay >= day && RESEARCH_BALANCE.freeRespecsPerDay <= 1) {
    return {
      ok: false,
      reason: 'Riset Ulang gratis sudah dipakai hari ini. Coba lagi besok pagi.',
    };
  }
  return { ok: true };
}

export function respecResearchTree(
  state: ResearchRuntimeState,
  day: number
): {
  respecced: boolean;
  nextState: ResearchRuntimeState;
  refundedNotes: number;
  refundedHours: number;
  reason?: string;
} {
  const check = canRespecResearch(state, day);
  if (!check.ok) {
    return {
      respecced: false,
      nextState: state,
      refundedNotes: 0,
      refundedHours: 0,
      reason: check.reason,
    };
  }
  let refundedNotes = 0;
  let refundedHours = 0;
  for (const id of state.unlockedNodeIds) {
    const node = RESEARCH_NODES_BY_ID[id];
    if (!node) continue;
    refundedNotes += node.costNotes;
    refundedHours += node.costHours;
  }
  return {
    respecced: true,
    nextState: {
      ...state,
      notes: state.notes + refundedNotes,
      researchHours: state.researchHours + refundedHours,
      unlockedNodeIds: [],
      lockedExclusiveIds: [],
      completedNodeDays: {},
      lastRespecDay: day,
    },
    refundedNotes,
    refundedHours,
  };
}

export function pickNextEurekaDiscovery(params: {
  unlockedIds: readonly string[];
  branchHint?: ResearchBranchId;
  seed: number;
  day: number;
}): EurekaDiscoverySpec | null {
  const seen = new Set(params.unlockedIds);
  const branchCandidates = params.branchHint
    ? EUREKA_CATALOG.filter((e) => e.branchId === params.branchHint && !seen.has(e.id))
    : [];
  const pool =
    branchCandidates.length > 0
      ? branchCandidates
      : EUREKA_CATALOG.filter((e) => !seen.has(e.id));
  if (pool.length === 0) return null;
  const rng = createSeededRng(
    params.seed + params.day * 97 + params.unlockedIds.length * 17
  );
  const idx = Math.floor(rng() * pool.length);
  return pool[idx] ?? pool[0] ?? null;
}

export function awardResearchResources(
  state: ResearchRuntimeState,
  params: {
    notesDelta?: number;
    hoursDelta?: number;
    rollEureka?: boolean;
    branchHint?: ResearchBranchId;
    seed?: number;
    day?: number;
  }
): {
  nextState: ResearchRuntimeState;
  unlockedEureka: EurekaDiscoverySpec | null;
} {
  const notesGain = Math.max(0, Math.round(params.notesDelta ?? 0));
  const hoursGain = Math.max(0, Math.round(params.hoursDelta ?? 0));
  const unlockedEureka = params.rollEureka
    ? pickNextEurekaDiscovery({
        unlockedIds: state.eurekaUnlockedIds,
        branchHint: params.branchHint,
        seed: params.seed ?? 101,
        day: params.day ?? 1,
      })
    : null;
  const nextEureka =
    unlockedEureka && !state.eurekaUnlockedIds.includes(unlockedEureka.id)
      ? [...state.eurekaUnlockedIds, unlockedEureka.id]
      : state.eurekaUnlockedIds;
  return {
    nextState: {
      ...state,
      notes: state.notes + notesGain,
      researchHours: state.researchHours + hoursGain,
      eurekaUnlockedIds: nextEureka,
    },
    unlockedEureka,
  };
}

export function startResearchExperiment(
  state: ResearchRuntimeState,
  experimentId: string
): { started: boolean; nextState: ResearchRuntimeState; experiment: ResearchExperimentSpec | null } {
  const exp = RESEARCH_EXPERIMENTS_BY_ID[experimentId];
  if (!exp) {
    return { started: false, nextState: state, experiment: null };
  }
  return {
    started: true,
    nextState: {
      ...state,
      activeExperimentId: exp.id,
    },
    experiment: exp,
  };
}

export function completeResearchExperiment(
  state: ResearchRuntimeState,
  experimentId: string,
  accuracy: number,
  seed: number,
  day: number
): {
  completed: boolean;
  nextState: ResearchRuntimeState;
  notesEarned: number;
  hoursEarned: number;
  unlockedEureka: EurekaDiscoverySpec | null;
} {
  const exp = RESEARCH_EXPERIMENTS_BY_ID[experimentId];
  if (!exp) {
    return {
      completed: false,
      nextState: state,
      notesEarned: 0,
      hoursEarned: 0,
      unlockedEureka: null,
    };
  }
  // Fail-forward: akurasi berapa pun tetap memberi catatan belajar; akurasi >= 65 beri penuh
  const isStrong = accuracy >= 65;
  const notesEarned = isStrong ? exp.rewardNotes : Math.max(1, exp.rewardNotes - 1);
  const hoursEarned = isStrong ? exp.rewardHours : Math.max(1, exp.rewardHours);

  const primaryEureka = !state.eurekaUnlockedIds.includes(exp.eurekaId)
    ? EUREKA_BY_ID[exp.eurekaId] ?? null
    : pickNextEurekaDiscovery({
        unlockedIds: state.eurekaUnlockedIds,
        branchHint: exp.branchId,
        seed,
        day,
      });

  const nextEureka =
    primaryEureka && !state.eurekaUnlockedIds.includes(primaryEureka.id)
      ? [...state.eurekaUnlockedIds, primaryEureka.id]
      : state.eurekaUnlockedIds;

  const nextCompleted = state.experimentsCompleted.includes(exp.id)
    ? state.experimentsCompleted
    : [...state.experimentsCompleted, exp.id];

  return {
    completed: true,
    nextState: {
      ...state,
      notes: state.notes + notesEarned,
      researchHours: state.researchHours + hoursEarned,
      activeExperimentId:
        state.activeExperimentId === exp.id ? null : state.activeExperimentId,
      experimentsCompleted: nextCompleted,
      eurekaUnlockedIds: nextEureka,
    },
    notesEarned,
    hoursEarned,
    unlockedEureka: primaryEureka,
  };
}

export function validateResearchGraph(
  nodes: readonly ResearchNodeSpec[] = RESEARCH_NODES,
  schemas: readonly ResearchSchemaSpec[] = RESEARCH_SCHEMAS,
  experiments: readonly ResearchExperimentSpec[] = RESEARCH_EXPERIMENTS,
  eurekaCatalog: readonly EurekaDiscoverySpec[] = EUREKA_CATALOG
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const byId = new Map<string, ResearchNodeSpec>();
  for (const n of nodes) {
    if (byId.has(n.id)) errors.push(`ID simpul duplikat: ${n.id}`);
    byId.set(n.id, n);
  }

  if (
    nodes.length < RESEARCH_BALANCE.totalNodesTargetMin ||
    nodes.length > RESEARCH_BALANCE.totalNodesTargetMax
  ) {
    errors.push(
      `Jumlah simpul (${nodes.length}) di luar target ${RESEARCH_BALANCE.totalNodesTargetMin}–${RESEARCH_BALANCE.totalNodesTargetMax}.`
    );
  }
  if (RESEARCH_BRANCH_META.length !== RESEARCH_BALANCE.branchesCount) {
    errors.push(`Jumlah cabang harus ${RESEARCH_BALANCE.branchesCount}.`);
  }
  if (eurekaCatalog.length < RESEARCH_BALANCE.eurekaStringsMin) {
    errors.push(
      `Katalog Eureka (${eurekaCatalog.length}) kurang dari minimal ${RESEARCH_BALANCE.eurekaStringsMin}.`
    );
  }

  const schemaMap = new Map(schemas.map((s) => [s.id, s]));
  const eurekaMap = new Map(eurekaCatalog.map((e) => [e.id, e]));

  for (const n of nodes) {
    for (const pid of n.prereqIds) {
      if (!byId.has(pid)) errors.push(`Prasyarat tidak ditemukan pada ${n.id}: ${pid}`);
    }
    if (n.exclusivePartnerId) {
      const partner = byId.get(n.exclusivePartnerId);
      if (!partner) {
        errors.push(`Pasangan eksklusif tidak ditemukan pada ${n.id}: ${n.exclusivePartnerId}`);
      } else if (partner.exclusivePartnerId !== n.id) {
        errors.push(`Pasangan eksklusif tidak simetris antara ${n.id} dan ${partner.id}`);
      }
    }
    if (n.unlockSchemaId && !schemaMap.has(n.unlockSchemaId)) {
      errors.push(`Skema tidak ditemukan untuk ${n.id}: ${n.unlockSchemaId}`);
    }
    if (!eurekaMap.has(n.eurekaId)) {
      errors.push(`Eureka tidak ditemukan untuk ${n.id}: ${n.eurekaId}`);
    }
  }

  for (const exp of experiments) {
    if (!eurekaMap.has(exp.eurekaId)) {
      errors.push(`Eureka eksperimen tidak ditemukan untuk ${exp.id}: ${exp.eurekaId}`);
    }
  }

  // Deteksi siklus DAG dengan pewarnaan 3 status
  const color = new Map<string, 0 | 1 | 2>();
  const hasCycleFrom = (id: string): boolean => {
    const c = color.get(id) ?? 0;
    if (c === 1) return true;
    if (c === 2) return false;
    color.set(id, 1);
    const node = byId.get(id);
    if (node) {
      for (const pid of node.prereqIds) {
        if (hasCycleFrom(pid)) return true;
      }
    }
    color.set(id, 2);
    return false;
  };
  for (const n of nodes) {
    if (hasCycleFrom(n.id)) {
      errors.push(`Siklus DAG terdeteksi pada simpul ${n.id}.`);
      break;
    }
  }

  // Validasi keterjangkauan setiap simpul dalam <= 30 hari pada laju konservatif
  // Asumsi konservatif: mulai Hari 4 s/d Hari 30 (27 hari aktif), minimal 2 Catatan & 1.5 Jam per hari => 54 Catatan & 40 Jam
  const reachable = new Set<string>();
  const minCostChain = new Map<string, { notes: number; hours: number; minDay: number }>();

  const sortedByTier = [...nodes].sort((a, b) => a.tier - b.tier);
  for (const n of sortedByTier) {
    if (n.prereqIds.length === 0) {
      reachable.add(n.id);
      minCostChain.set(n.id, { notes: n.costNotes, hours: n.costHours, minDay: n.minDay });
      continue;
    }
    const parentChains = n.prereqIds
      .filter((pid) => reachable.has(pid))
      .map((pid) => minCostChain.get(pid)!);
    const ok =
      n.prereqMode === 'ANY'
        ? parentChains.length > 0
        : parentChains.length === n.prereqIds.length;
    if (!ok) {
      errors.push(`Simpul tidak terjangkau dari akar cabang: ${n.id}`);
      continue;
    }
    reachable.add(n.id);
    const bestParent =
      n.prereqMode === 'ANY'
        ? parentChains.reduce((a, b) =>
            a.notes + a.hours <= b.notes + b.hours ? a : b
          )
        : parentChains.reduce(
            (acc, cur) => ({
              notes: acc.notes + cur.notes,
              hours: acc.hours + cur.hours,
              minDay: Math.max(acc.minDay, cur.minDay),
            }),
            { notes: 0, hours: 0, minDay: 0 }
          );
    const totalNotes = bestParent.notes + n.costNotes;
    const totalHours = bestParent.hours + n.costHours;
    const effectiveDay = Math.max(n.minDay, bestParent.minDay);
    minCostChain.set(n.id, { notes: totalNotes, hours: totalHours, minDay: effectiveDay });
    // Estimasi hari selesai jalur minimal: unlockDay + ceil(max(totalNotes/2, totalHours/1.5))
    const estimatedDaysNeeded = RESEARCH_BALANCE.unlockDay + Math.ceil(Math.max(totalNotes / 2, totalHours / 1.5));
    if (estimatedDaysNeeded > 30 || effectiveDay > 30) {
      errors.push(
        `Simpul ${n.id} melebihi anggaran keterjangkauan 30 hari (estimasi hari ke-${estimatedDaysNeeded}).`
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function getBranchNodes(branchId: ResearchBranchId): ResearchNodeSpec[] {
  return RESEARCH_NODES.filter((n) => n.branchId === branchId).sort(
    (a, b) => a.tier - b.tier || a.id.localeCompare(b.id)
  );
}
