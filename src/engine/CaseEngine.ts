import { MYSTERY_CASE_BALANCE } from '../data/balance';
import { getCustomerProfile } from '../data/customers';
import { ALL_WORKBENCH_MODULE_TYPES } from '../data/deviceModules';
import { DEVICES } from '../data/devices';
import { CASE_AUDIO_BY_ID } from '../data/cases/audioLibrary';
import {
  ActiveMysteryCaseState,
  CaseAudioHintId,
  CaseEvidenceSpec,
  CaseHypothesisSpec,
  CaseToolId,
  ComponentKey,
  GameState,
  GangSpotId,
  MiniGameType,
  MysteryCaseSpec,
  PerkRanks,
  SolvedMysteryCaseRecord,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';
import { getTotalGangWarmth } from './NeighborhoodEngine';

export const CASE_DETECTIVE_TITLES: readonly string[] = [
  'Pemeriksa Kabel',
  'Pelacak Sinyal',
  'Pembaca Skema',
  'Penyelidik Gang',
  'Detektif Midnight Solder',
];

export const CASE_TOOL_META: Record<
  CaseToolId,
  { id: CaseToolId; label: string; shortAction: string; description: string }
> = {
  INTERVIEW: {
    id: 'INTERVIEW',
    label: 'Wawancara Kasus',
    shortAction: 'Tanya Pemilik',
    description: 'Menggali kronologi pemakaian dan kejadian sebelum perangkat mogok.',
  },
  AUDIO_SMELL: {
    id: 'AUDIO_SMELL',
    label: 'Telinga & Hidung',
    shortAction: 'Cek Bunyi & Bau',
    description: 'Mendengar sinyal akustik internal dan mencocokkannya dengan Pustaka Bunyi.',
  },
  ISOLATION_TEST: {
    id: 'ISOLATION_TEST',
    label: 'Tes Isolasi',
    shortAction: 'Uji Blok Bertahap',
    description: 'Melepas subsistem satu per satu untuk mengeliminasi hipotesis yang tidak relevan.',
  },
  SCHEMATIC: {
    id: 'SCHEMATIC',
    label: 'Skema Lusuh',
    shortAction: 'Baca Skema',
    description: 'Menyelesaikan puzzle Skema untuk memastikan bukti jalur yang sebenarnya.',
  },
  HISTORY: {
    id: 'HISTORY',
    label: 'Arsip & Riwayat',
    shortAction: 'Cek Catatan Lama',
    description: 'Menyandingkan nota servis lama, surat, atau Kenangan pemilik perangkat.',
  },
};

export interface CaseConstraintSolveResult {
  caseId: string;
  valid: boolean;
  errors: string[];
  uniqueSolutionId: string | null;
  consistentHypothesisIds: string[];
  minNonDecoyEvidenceToIsolate: number;
  toolsAvailable: CaseToolId[];
}

export interface EvidenceRelationTag {
  relation: 'SUPPORTS' | 'WEAKENS' | 'ELIMINATES' | 'NEUTRAL';
  iconText: string;
  label: string;
}

const VALID_CASE_TOOLS: ReadonlySet<CaseToolId> = new Set([
  'INTERVIEW',
  'AUDIO_SMELL',
  'ISOLATION_TEST',
  'SCHEMATIC',
  'HISTORY',
]);

const VALID_SCHEMATIC_MODULES: ReadonlySet<MiniGameType> = new Set([
  'PROBE_HUNT',
  'FLOW_TILES',
  'COLOR_CODE',
]);

const VALID_COMPONENTS: ReadonlySet<ComponentKey> = new Set([
  'solderTin',
  'resistor',
  'capacitor',
  'copperWire',
  'icChip',
  'batteryBelt',
  'scrapPart',
]);

const WORKBENCH_SET: ReadonlySet<MiniGameType> = new Set(ALL_WORKBENCH_MODULE_TYPES);

/**
 * Mengembalikan peran sebuah Kartu Bukti terhadap satu Hipotesis secara eksplisit (ikon + teks),
 * tidak pernah bergantung pada warna saja.
 */
export function getEvidenceHypothesisRelation(
  evidence: CaseEvidenceSpec,
  hypothesisId: string
): EvidenceRelationTag {
  if (evidence.eliminatesIds.includes(hypothesisId)) {
    return {
      relation: 'ELIMINATES',
      iconText: '[X]',
      label: 'Mencoret',
    };
  }
  if (evidence.supportsIds.includes(hypothesisId)) {
    return {
      relation: 'SUPPORTS',
      iconText: '[+]',
      label: 'Menguatkan',
    };
  }
  if (evidence.weakensIds.includes(hypothesisId)) {
    return {
      relation: 'WEAKENS',
      iconText: '[-]',
      label: 'Melemahkan',
    };
  }
  return {
    relation: 'NEUTRAL',
    iconText: '[.]',
    label: 'Netral',
  };
}

/**
 * Solver kendala deterministik untuk satu MysteryCaseSpec.
 * Memastikan:
 * - Hipotesis berjumlah 4..6 dan tepat satu solusi konsisten dengan bukti.
 * - Tidak ada kontradiksi terhadap jawaban benar pada bukti pasti maupun pengecoh.
 * - Tidak ada satu bukti tunggal pun yang langsung membocorkan/mengisolasi jawaban tanpa deduksi.
 * - Seluruh bukti dapat diperoleh lewat alat valid yang beragam (>= 3 jenis alat).
 */
export function solveCaseConstraints(spec: MysteryCaseSpec): CaseConstraintSolveResult {
  const errors: string[] = [];

  if (spec.hypotheses.length < 4 || spec.hypotheses.length > 6) {
    errors.push(`Kasus ${spec.id}: jumlah hipotesis harus 4–6 (saat ini ${spec.hypotheses.length}).`);
  }

  const hypothesisIds = new Set<string>();
  for (const hyp of spec.hypotheses) {
    if (!hyp.id.trim() || !hyp.label.trim()) {
      errors.push(`Kasus ${spec.id}: hipotesis ${hyp.id || '(kosong)'} tidak lengkap.`);
    }
    if (hypothesisIds.has(hyp.id)) {
      errors.push(`Kasus ${spec.id}: ID hipotesis duplikat (${hyp.id}).`);
    }
    hypothesisIds.add(hyp.id);
  }

  if (!hypothesisIds.has(spec.correctHypothesisId)) {
    errors.push(
      `Kasus ${spec.id}: correctHypothesisId "${spec.correctHypothesisId}" tidak ditemukan di daftar hipotesis.`
    );
  }

  if (spec.symptoms.length < 3 || spec.symptoms.length > 4) {
    errors.push(`Kasus ${spec.id}: gejala wajib 3–4 baris (saat ini ${spec.symptoms.length}).`);
  }

  if (spec.evidencePool.length < 3) {
    errors.push(`Kasus ${spec.id}: evidencePool minimal 3 kartu bukti.`);
  }

  const correctHyp = spec.hypotheses.find((h) => h.id === spec.correctHypothesisId);
  const normalizedAnswerLabel = (correctHyp?.label ?? '').trim().toLowerCase();
  for (const sym of spec.symptoms) {
    if (
      normalizedAnswerLabel.length > 6 &&
      sym.toLowerCase().includes(normalizedAnswerLabel)
    ) {
      errors.push(`Kasus ${spec.id}: gejala membocorkan label jawaban secara langsung.`);
    }
  }

  const evidenceIds = new Set<string>();
  const toolsUsed = new Set<CaseToolId>();
  const eliminatedByAll = new Set<string>();

  for (const ev of spec.evidencePool) {
    if (!ev.id.trim() || !ev.title.trim() || !ev.detailText.trim()) {
      errors.push(`Kasus ${spec.id}: bukti "${ev.id}" punya teks kosong.`);
    }
    if (evidenceIds.has(ev.id)) {
      errors.push(`Kasus ${spec.id}: ID bukti duplikat (${ev.id}).`);
    }
    evidenceIds.add(ev.id);

    if (!VALID_CASE_TOOLS.has(ev.tool)) {
      errors.push(`Kasus ${spec.id}: alat bukti "${ev.tool}" tidak dikenal pada ${ev.id}.`);
    } else {
      toolsUsed.add(ev.tool);
    }

    if (ev.tool === 'SCHEMATIC') {
      const mod = ev.requiresSchematicModule ?? 'PROBE_HUNT';
      if (!VALID_SCHEMATIC_MODULES.has(mod)) {
        errors.push(`Kasus ${spec.id}: modul skema ${mod} pada ${ev.id} tidak valid.`);
      }
    }

    if (ev.audioClueId && !CASE_AUDIO_BY_ID[ev.audioClueId]) {
      errors.push(`Kasus ${spec.id}: audioClueId "${ev.audioClueId}" tidak ada di library.`);
    }

    if (
      normalizedAnswerLabel.length > 6 &&
      (ev.detailText.toLowerCase().includes(normalizedAnswerLabel) ||
        ev.title.toLowerCase().includes(normalizedAnswerLabel))
    ) {
      errors.push(
        `Kasus ${spec.id}: bukti "${ev.id}" membocorkan label jawaban "${correctHyp?.label}" secara harfiah.`
      );
    }

    const sup = new Set(ev.supportsIds);
    const weak = new Set(ev.weakensIds);
    const elim = new Set(ev.eliminatesIds);

    for (const refId of [...ev.supportsIds, ...ev.weakensIds, ...ev.eliminatesIds]) {
      if (!hypothesisIds.has(refId)) {
        errors.push(
          `Kasus ${spec.id}: bukti "${ev.id}" merujuk hipotesis tak dikenal "${refId}".`
        );
      }
    }

    for (const hId of ev.supportsIds) {
      if (elim.has(hId) || weak.has(hId)) {
        errors.push(
          `Kasus ${spec.id}: bukti "${ev.id}" bertentangan sendiri terhadap hipotesis "${hId}".`
        );
      }
    }

    if (elim.has(spec.correctHypothesisId)) {
      errors.push(
        `Kasus ${spec.id}: bukti "${ev.id}" mencoret hipotesis yang benar (${spec.correctHypothesisId}).`
      );
    }
    if (!ev.isDecoy && weak.has(spec.correctHypothesisId)) {
      errors.push(
        `Kasus ${spec.id}: bukti pasti "${ev.id}" melemahkan hipotesis yang benar (${spec.correctHypothesisId}).`
      );
    }

    if (!ev.isDecoy) {
      const survivorsAfterSingleCard = spec.hypotheses.filter((h) => !elim.has(h.id));
      if (survivorsAfterSingleCard.length <= 1) {
        errors.push(
          `Kasus ${spec.id}: bukti tunggal "${ev.id}" sudah mencoret semua opsi salah (membocorkan terlalu dini).`
        );
      }
    } else if (sup.size === 0 && weak.size === 0 && elim.size > 0) {
      // Pengecoh hanya menyesatkan permukaan, tidak boleh menyisakan solusi salah sendirian
      const wrongLeft = spec.hypotheses.filter(
        (h) => !elim.has(h.id) && h.id !== spec.correctHypothesisId
      );
      if (wrongLeft.length === 0) {
        errors.push(`Kasus ${spec.id}: pengecoh "${ev.id}" menyelesaikan eliminasi sendiri.`);
      }
    }

    for (const eId of ev.eliminatesIds) {
      eliminatedByAll.add(eId);
    }
  }

  if (toolsUsed.size < 3) {
    errors.push(
      `Kasus ${spec.id}: harus melibatkan minimal 3 alat selidik berbeda (saat ini ${toolsUsed.size}).`
    );
  }

  const consistentIds = spec.hypotheses
    .map((h) => h.id)
    .filter((id) => !eliminatedByAll.has(id));

  if (consistentIds.length === 0) {
    errors.push(`Kasus ${spec.id}: seluruh hipotesis tercoret (jalan buntu / kontradiksi).`);
  } else if (consistentIds.length > 1) {
    errors.push(
      `Kasus ${spec.id}: solusi tidak tunggal, tersisa ${consistentIds.length} hipotesis (${consistentIds.join(', ')}).`
    );
  } else if (consistentIds[0] !== spec.correctHypothesisId) {
    errors.push(
      `Kasus ${spec.id}: solusi konsisten (${consistentIds[0]}) tidak cocok dengan correctHypothesisId (${spec.correctHypothesisId}).`
    );
  }

  // Hitung minimal kartu non-pengecoh yang dibutuhkan untuk mengisolasi solusi tunggal (greedy set cover)
  const wrongIds = spec.hypotheses
    .map((h) => h.id)
    .filter((id) => id !== spec.correctHypothesisId);
  const uncovered = new Set(wrongIds);
  let minCards = 0;
  const nonDecoys = spec.evidencePool.filter((e) => !e.isDecoy);
  const poolRemaining = [...nonDecoys];
  while (uncovered.size > 0 && poolRemaining.length > 0) {
    let bestIdx = -1;
    let bestCover = 0;
    for (let i = 0; i < poolRemaining.length; i += 1) {
      let cover = 0;
      for (const eid of poolRemaining[i].eliminatesIds) {
        if (uncovered.has(eid)) cover += 1;
      }
      if (cover > bestCover) {
        bestCover = cover;
        bestIdx = i;
      }
    }
    if (bestIdx === -1 || bestCover === 0) break;
    const chosen = poolRemaining.splice(bestIdx, 1)[0];
    for (const eid of chosen.eliminatesIds) uncovered.delete(eid);
    minCards += 1;
  }

  return {
    caseId: spec.id,
    valid: errors.length === 0,
    errors,
    uniqueSolutionId: consistentIds.length === 1 ? consistentIds[0] : null,
    consistentHypothesisIds: consistentIds,
    minNonDecoyEvidenceToIsolate: uncovered.size === 0 ? minCards : -1,
    toolsAvailable: Array.from(toolsUsed),
  };
}

/**
 * Validasi seluruh katalog kasus beserta referensi perangkat, pelanggan, komponen, dan aturan tier.
 */
export function validateCasesCatalog(
  catalog: readonly MysteryCaseSpec[],
  expectedCounts?: { minStandard?: number; minCold?: number }
): { valid: boolean; errors: string[]; results: CaseConstraintSolveResult[] } {
  const errors: string[] = [];
  const results: CaseConstraintSolveResult[] = [];
  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const seenMemoryIds = new Set<string>();

  let standardCount = 0;
  let coldCount = 0;

  for (const spec of catalog) {
    if (seenIds.has(spec.id)) {
      errors.push(`ID kasus duplikat: ${spec.id}`);
    }
    seenIds.add(spec.id);

    const normTitle = spec.title.trim().toLowerCase();
    if (seenTitles.has(normTitle)) {
      errors.push(`Judul kasus duplikat: ${spec.title}`);
    }
    seenTitles.add(normTitle);

    if (!DEVICES[spec.deviceId]) {
      errors.push(`Kasus ${spec.id}: deviceId "${spec.deviceId}" tidak ditemukan di DEVICES.`);
    }

    const prof = getCustomerProfile(spec.customerId);
    if (!prof || prof.id !== spec.customerId) {
      errors.push(`Kasus ${spec.id}: customerId "${spec.customerId}" tidak valid.`);
    }

    if (!VALID_COMPONENTS.has(spec.recommendedPart)) {
      errors.push(`Kasus ${spec.id}: recommendedPart "${spec.recommendedPart}" tidak valid.`);
    }

    if (!WORKBENCH_SET.has(spec.recommendedModule)) {
      errors.push(`Kasus ${spec.id}: recommendedModule "${spec.recommendedModule}" tidak valid.`);
    }

    if (!spec.closingStory.trim() || spec.closingStory.trim().length < 25) {
      errors.push(`Kasus ${spec.id}: closingStory terlalu pendek/kosong.`);
    }

    if (!spec.rewardMemoryId.trim()) {
      errors.push(`Kasus ${spec.id}: rewardMemoryId wajib diisi.`);
    } else {
      if (seenMemoryIds.has(spec.rewardMemoryId)) {
        errors.push(`Kasus ${spec.id}: rewardMemoryId duplikat (${spec.rewardMemoryId}).`);
      }
      seenMemoryIds.add(spec.rewardMemoryId);
    }

    if (spec.tier === 3 && !spec.isColdCase && spec.minLevel < MYSTERY_CASE_BALANCE.tier3MinLevel) {
      errors.push(
        `Kasus ${spec.id}: Kasus Tingkat 3 wajib mensyaratkan minLevel >= ${MYSTERY_CASE_BALANCE.tier3MinLevel}.`
      );
    }

    if (spec.isColdCase) {
      coldCount += 1;
    } else {
      standardCount += 1;
    }

    const solved = solveCaseConstraints(spec);
    results.push(solved);
    errors.push(...solved.errors);
  }

  if (expectedCounts?.minStandard !== undefined && standardCount < expectedCounts.minStandard) {
    errors.push(
      `Minimal ${expectedCounts.minStandard} kasus standar diperlukan (saat ini ${standardCount}).`
    );
  }
  if (expectedCounts?.minCold !== undefined && coldCount < expectedCounts.minCold) {
    errors.push(
      `Minimal ${expectedCounts.minCold} Kasus Dingin diperlukan (saat ini ${coldCount}).`
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    results,
  };
}

export function computeDetectiveRank(detectiveXp: number): number {
  const thresholds = MYSTERY_CASE_BALANCE.detectiveRankThresholds;
  let rank = 1;
  for (let i = 0; i < thresholds.length; i += 1) {
    if (detectiveXp >= thresholds[i]) {
      rank = i + 1;
    }
  }
  return clamp(rank, 1, 5);
}

export function getDetectiveRankTitle(rank: number): string {
  const idx = clamp(Math.floor(rank) - 1, 0, CASE_DETECTIVE_TITLES.length - 1);
  return CASE_DETECTIVE_TITLES[idx];
}

export function areColdCasesUnlocked(
  casesSolved: readonly SolvedMysteryCaseRecord[],
  catalog: readonly MysteryCaseSpec[]
): boolean {
  const tier12Standard = catalog.filter((c) => !c.isColdCase && c.tier <= 2);
  if (tier12Standard.length === 0) return false;
  const solvedSet = new Set(casesSolved.map((r) => r.caseId));
  return tier12Standard.every((c) => solvedSet.has(c.id));
}

export function createActiveMysteryCase(
  spec: MysteryCaseSpec,
  currentDay: number
): ActiveMysteryCaseState {
  return {
    caseId: spec.id,
    receivedDay: currentDay,
    collectedEvidenceIds: [],
    eliminatedHypothesisIds: [],
    pinnedHypothesisIds: [],
    wrongGuessCount: 0,
    hintRevealed: false,
    completedTools: [],
    schematicResult: 'NONE',
    status: 'OPEN',
  };
}

export interface BoardEvaluationSummary {
  autoEliminatedIds: string[];
  manualEliminatedIds: string[];
  effectiveEliminatedIds: string[];
  supportScoreByHypId: Record<string, number>;
  weakenScoreByHypId: Record<string, number>;
  survivingHypotheses: CaseHypothesisSpec[];
  deducedUniqueId: string | null;
}

export function evaluateActiveCaseBoard(
  spec: MysteryCaseSpec,
  active: ActiveMysteryCaseState
): BoardEvaluationSummary {
  const collected = spec.evidencePool.filter((e) =>
    active.collectedEvidenceIds.includes(e.id)
  );
  const autoElimSet = new Set<string>();
  const supportScoreByHypId: Record<string, number> = {};
  const weakenScoreByHypId: Record<string, number> = {};

  for (const h of spec.hypotheses) {
    supportScoreByHypId[h.id] = 0;
    weakenScoreByHypId[h.id] = 0;
  }

  for (const ev of collected) {
    for (const id of ev.eliminatesIds) autoElimSet.add(id);
    for (const id of ev.supportsIds) {
      supportScoreByHypId[id] = (supportScoreByHypId[id] ?? 0) + 1;
    }
    for (const id of ev.weakensIds) {
      weakenScoreByHypId[id] = (weakenScoreByHypId[id] ?? 0) + 1;
    }
  }

  const manualElimSet = new Set(active.eliminatedHypothesisIds);
  const surviving = spec.hypotheses.filter((h) => !autoElimSet.has(h.id));

  return {
    autoEliminatedIds: Array.from(autoElimSet),
    manualEliminatedIds: Array.from(manualElimSet),
    effectiveEliminatedIds: Array.from(new Set([...autoElimSet, ...manualElimSet])),
    supportScoreByHypId,
    weakenScoreByHypId,
    survivingHypotheses: surviving,
    deducedUniqueId: surviving.length === 1 ? surviving[0].id : null,
  };
}

export function togglePinHypothesis(
  active: ActiveMysteryCaseState,
  hypothesisId: string
): ActiveMysteryCaseState {
  const exists = active.pinnedHypothesisIds.includes(hypothesisId);
  return {
    ...active,
    pinnedHypothesisIds: exists
      ? active.pinnedHypothesisIds.filter((id) => id !== hypothesisId)
      : [...active.pinnedHypothesisIds, hypothesisId],
  };
}

export function toggleEliminateHypothesis(
  active: ActiveMysteryCaseState,
  hypothesisId: string
): ActiveMysteryCaseState {
  const exists = active.eliminatedHypothesisIds.includes(hypothesisId);
  return {
    ...active,
    eliminatedHypothesisIds: exists
      ? active.eliminatedHypothesisIds.filter((id) => id !== hypothesisId)
      : [...active.eliminatedHypothesisIds, hypothesisId],
  };
}

export interface InvestigateToolResult {
  nextCase: ActiveMysteryCaseState;
  newEvidence: CaseEvidenceSpec[];
  minutesSpent: number;
  feedbackText: string;
  bonusPerkHintText?: string;
}

export function investigateCaseWithTool(params: {
  spec: MysteryCaseSpec;
  active: ActiveMysteryCaseState;
  tool: CaseToolId;
  seed: number;
  perks?: PerkRanks;
  schematicMasteryRank?: number;
  schematicSucceeded?: boolean;
}): InvestigateToolResult {
  const { spec, active, tool, seed, perks = {}, schematicMasteryRank = 1 } = params;
  const collectedSet = new Set(active.collectedEvidenceIds);
  const candidates = spec.evidencePool.filter(
    (ev) => ev.tool === tool && !collectedSet.has(ev.id)
  );

  if (candidates.length === 0) {
    return {
      nextCase: active,
      newEvidence: [],
      minutesSpent: 0,
      feedbackText: 'Semua petunjuk dari alat ini sudah dicatat di Papan Bukti.',
    };
  }

  const rng = createSeededRng(
    seed + active.collectedEvidenceIds.length * 41 + tool.length * 17
  );

  let chosen: CaseEvidenceSpec | undefined;
  let extraFeedback = '';
  let nextSchematicResult = active.schematicResult ?? 'NONE';

  if (tool === 'SCHEMATIC') {
    const definitive = candidates.find((c) => !c.isDecoy) ?? candidates[0];
    const fuzzy = candidates.find((c) => c.isDecoy);
    if (params.schematicSucceeded === false) {
      chosen = fuzzy ?? {
        ...definitive,
        id: `${definitive.id}__fuzzy`,
        eliminatesIds: definitive.eliminatesIds.slice(0, 1),
        weakensIds: definitive.eliminatesIds.slice(1),
        detailText:
          'Pembacaan skema masih kabur sebagian; hanya satu jalur yang dipastikan bukan biang kerok.',
      };
      nextSchematicResult = 'FUZZY';
      extraFeedback = 'Skema belum terbaca mulus, tetapi catatan parsial tetap membantu.';
    } else {
      chosen = definitive;
      nextSchematicResult = 'SUCCESS';
      extraFeedback =
        schematicMasteryRank >= 3
          ? 'Berkat kemahiran Skema, pembacaan jalur terasa cepat dan tajam.'
          : 'Jalur skema berhasil dibaca — Kartu Bukti terpasang.';
    }
  } else {
    // Urutkan agar bukti pasti tidak tertahan tanpa alasan namun tetap terasa organik
    const nonDecoys = candidates.filter((c) => !c.isDecoy);
    const pickPool = nonDecoys.length > 0 && (candidates.length === 1 || rng() < 0.72)
      ? nonDecoys
      : candidates;
    chosen = pickPool[Math.floor(rng() * pickPool.length)] ?? candidates[0];
  }

  const unlockedList: CaseEvidenceSpec[] = [];
  if (!collectedSet.has(chosen.id)) {
    collectedSet.add(chosen.id);
    unlockedList.push(chosen);
  }

  // Spesialisasi Pembaca Gejala (rank >= 1) atau Telinga Multimeter (rank >= 1) memberi petunjuk ekstra
  let bonusPerkHintText: string | undefined;
  const pembacaRank = perks.pembaca_gejala ?? 0;
  const telingaRank = perks.telinga_multimeter ?? 0;

  if (pembacaRank >= 1 && (tool === 'INTERVIEW' || tool === 'ISOLATION_TEST')) {
    const extraNonDecoy = spec.evidencePool.find(
      (ev) =>
        !ev.isDecoy &&
        ev.tool !== 'SCHEMATIC' &&
        !collectedSet.has(ev.id) &&
        ev.id !== chosen.id
    );
    if (extraNonDecoy && pembacaRank >= 2) {
      collectedSet.add(extraNonDecoy.id);
      unlockedList.push(extraNonDecoy);
      bonusPerkHintText = `Pembaca Gejala mengungkap bukti tambahan: ${extraNonDecoy.title}.`;
    } else {
      const sampleWrong = spec.hypotheses.find(
        (h) =>
          h.id !== spec.correctHypothesisId &&
          !active.eliminatedHypothesisIds.includes(h.id) &&
          !chosen.eliminatesIds.includes(h.id)
      );
      if (sampleWrong) {
        bonusPerkHintText = `Pembaca Gejala memberi catatan samar: "${sampleWrong.label}" tampak kurang selaras dengan gejala utama.`;
      }
    }
  } else if (telingaRank >= 1 && tool === 'AUDIO_SMELL' && chosen.audioClueId) {
    const clue = CASE_AUDIO_BY_ID[chosen.audioClueId];
    if (clue) {
      bonusPerkHintText = `Telinga Multimeter mengenali pola akustik: ${clue.name}.`;
    }
  }

  const completedTools = Array.from(new Set([...active.completedTools, tool]));
  const minutesSpent = Math.max(
    1,
    chosen.costMinutes - (pembacaRank >= 1 && tool === 'INTERVIEW' ? 1 : 0)
  );

  return {
    nextCase: {
      ...active,
      collectedEvidenceIds: Array.from(collectedSet),
      completedTools,
      schematicResult: nextSchematicResult,
    },
    newEvidence: unlockedList,
    minutesSpent,
    feedbackText: extraFeedback || `Kartu Bukti "${chosen.title}" ditambahkan ke Papan Bukti.`,
    bonusPerkHintText,
  };
}

export function matchCaseAudioClue(
  active: ActiveMysteryCaseState,
  spec: MysteryCaseSpec,
  selectedAudioId: CaseAudioHintId
): {
  matched: boolean;
  nextCase: ActiveMysteryCaseState;
  feedbackText: string;
} {
  const audioEv = spec.evidencePool.find((e) => e.tool === 'AUDIO_SMELL' && e.audioClueId);
  if (!audioEv || !audioEv.audioClueId) {
    return {
      matched: true,
      nextCase: { ...active, audioMatchedId: selectedAudioId },
      feedbackText: 'Telinga & Hidung tidak mendeteksi pola frekuensi khusus pada perangkat ini.',
    };
  }

  if (audioEv.audioClueId === selectedAudioId) {
    const nextEvidence = active.collectedEvidenceIds.includes(audioEv.id)
      ? active.collectedEvidenceIds
      : [...active.collectedEvidenceIds, audioEv.id];
    const nextTools = active.completedTools.includes('AUDIO_SMELL')
      ? active.completedTools
      : [...active.completedTools, 'AUDIO_SMELL' as CaseToolId];
    const specClue = CASE_AUDIO_BY_ID[selectedAudioId];
    return {
      matched: true,
      nextCase: {
        ...active,
        audioMatchedId: selectedAudioId,
        collectedEvidenceIds: nextEvidence,
        completedTools: nextTools,
      },
      feedbackText: `Cocok! ${specClue?.name ?? selectedAudioId} mengonfirmasi petunjuk di Papan Bukti.`,
    };
  }

  return {
    matched: false,
    nextCase: active,
    feedbackText:
      'Pola bunyi belum cocok dengan suara perangkat — bandingkan lagi di Pustaka Bunyi tanpa penalti.',
  };
}

export interface SubmitDeductionOutcome {
  isCorrect: boolean;
  nextCase: ActiveMysteryCaseState;
  repairPath: 'EFFICIENT' | 'PENDING';
  xpReward: number;
  bonusQ: number;
  freePart?: ComponentKey;
  revealedSoftHintText?: string;
  message: string;
}

export function submitCaseDeduction(
  active: ActiveMysteryCaseState,
  spec: MysteryCaseSpec,
  guessedHypothesisId: string
): SubmitDeductionOutcome {
  if (guessedHypothesisId === spec.correctHypothesisId) {
    return {
      isCorrect: true,
      nextCase: {
        ...active,
        status: 'SOLVED_DEDUCTION',
      },
      repairPath: 'EFFICIENT',
      xpReward: MYSTERY_CASE_BALANCE.deductionXpReward,
      bonusQ: MYSTERY_CASE_BALANCE.deductionBonusQ,
      freePart: spec.recommendedPart,
      message: `Tepat sasaran! Jalur perbaikan efisien terbuka (komponen ${spec.recommendedPart} tersedia gratis, +${MYSTERY_CASE_BALANCE.deductionBonusQ} Q, +${MYSTERY_CASE_BALANCE.deductionXpReward} XP).`,
    };
  }

  const nextWrong = active.wrongGuessCount + 1;
  const shouldRevealHint = nextWrong >= MYSTERY_CASE_BALANCE.maxFreeWrongGuesses;
  let softHintText: string | undefined;
  let nextElim = [...active.eliminatedHypothesisIds];

  if (!nextElim.includes(guessedHypothesisId)) {
    nextElim.push(guessedHypothesisId);
  }

  if (shouldRevealHint) {
    const anotherWrong = spec.hypotheses.find(
      (h) => h.id !== spec.correctHypothesisId && !nextElim.includes(h.id)
    );
    if (anotherWrong) {
      nextElim = [...nextElim, anotherWrong.id];
      softHintText = `Petunjuk lembut: bukan "${anotherWrong.label}" juga — periksa lagi kartu bukti yang belum terkumpul atau gunakan jalur Trial & Error.`;
    } else {
      softHintText =
        'Petunjuk lembut: pilihanmu tinggal menyisakan kandidat utama di Papan Bukti.';
    }
  }

  return {
    isCorrect: false,
    nextCase: {
      ...active,
      wrongGuessCount: nextWrong,
      hintRevealed: active.hintRevealed || shouldRevealHint,
      eliminatedHypothesisIds: nextElim,
    },
    repairPath: 'PENDING',
    xpReward: 0,
    bonusQ: 0,
    revealedSoftHintText: softHintText,
    message: shouldRevealHint
      ? softHintText ?? 'Belum tepat, namun tidak ada penalti — satu petunjuk lembut diberikan.'
      : `Belum tepat (percobaan ke-${nextWrong}, nol penalti). Kamu bisa meneliti ulang atau memilih Jalur Trial & Error.`,
  };
}

export function activateTrialAndErrorFallback(
  active: ActiveMysteryCaseState
): ActiveMysteryCaseState {
  return {
    ...active,
    status: 'SOLVED_TRIAL',
  };
}

export function rollCaseOfferForNight(params: {
  state: Pick<
    GameState,
    | 'day'
    | 'level'
    | 'seed'
    | 'activeCases'
    | 'casesSolved'
    | 'lastCaseOfferDay'
    | 'neighborhoodWarmth'
    | 'endlessMode'
  >;
  catalog: readonly MysteryCaseSpec[];
  hasMainStoryArcTonight: boolean;
}): MysteryCaseSpec | null {
  const { state, catalog, hasMainStoryArcTonight } = params;
  if (hasMainStoryArcTonight) return null;
  if (state.day < MYSTERY_CASE_BALANCE.unlockDay && !state.endlessMode) return null;
  if (state.activeCases.length >= MYSTERY_CASE_BALANCE.maxActiveCases) return null;

  const daysSince = state.day - state.lastCaseOfferDay;
  if (state.lastCaseOfferDay > 0 && daysSince < MYSTERY_CASE_BALANCE.cooldownNightsMin) {
    return null;
  }

  const solvedSet = new Set(state.casesSolved.map((r) => r.caseId));
  const activeSet = new Set(state.activeCases.map((c) => c.caseId));
  const coldUnlocked = areColdCasesUnlocked(state.casesSolved, catalog);

  const eligible = catalog.filter((c) => {
    if (solvedSet.has(c.id) || activeSet.has(c.id)) return false;
    if (!state.endlessMode && state.day < c.minDay) return false;
    if (state.level < c.minLevel) return false;
    if (c.isColdCase && !coldUnlocked) return false;
    return true;
  });

  if (eligible.length === 0) return null;

  const rng = createSeededRng(state.seed + state.day * 733 + solvedSet.size * 53);
  const totalWarmth = getTotalGangWarmth(state.neighborhoodWarmth as Record<GangSpotId, number>);
  const warmthBoost = clamp(totalWarmth / 45, 0, 1) * 0.25;
  const forceOffer =
    state.lastCaseOfferDay > 0 && daysSince >= MYSTERY_CASE_BALANCE.cooldownNightsMax;
  const offerChance = 0.55 + warmthBoost;

  if (!forceOffer && rng() > offerChance) {
    return null;
  }

  // Bobot ekstra bagi pelanggan yang terhubung ke titik gang hangat
  const weights = eligible.map((c) => {
    const prof = getCustomerProfile(c.customerId);
    const spotWarmth = prof.gangSpotId ? (state.neighborhoodWarmth[prof.gangSpotId] ?? 0) : 1;
    return 1 + spotWarmth * 0.35 + (c.isColdCase ? 0.5 : 0);
  });
  const totalWeight = weights.reduce((s, w) => s + w, 0);
  let roll = rng() * totalWeight;
  for (let i = 0; i < eligible.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return eligible[i];
  }
  return eligible[eligible.length - 1];
}
