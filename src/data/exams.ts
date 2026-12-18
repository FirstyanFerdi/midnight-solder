import { EXAM_BALANCE } from './balance';
import { REGISTERED_MINI_GAME_TYPES } from './balance';
import { FURNITURE_BY_ID } from './furniture';
import { ExamSpec, ExamTierId } from '../types/game';

/**
 * 5 Ujian Sertifikasi Teknisi ber-seed tetap di hadapan Pak Haji Teguh.
 * Kegagalan tidak pernah menghukum uang/reputasi dan dapat diulang kapan saja.
 */
export const EXAM_CATALOG: readonly ExamSpec[] = [
  {
    id: 'DASAR',
    orderIndex: 1,
    name: 'Ujian Dasar: Tangan Rapi & Dasar Komponen',
    grantedTitle: 'Pratama',
    unlockLevel: EXAM_BALANCE.unlockLevels.DASAR,
    fixedSeed: 13101,
    modules: [
      { moduleType: 'SOLDERING', variant: 'CLASSIC', difficulty: 1 },
      { moduleType: 'COMPONENT_SWAP', variant: 'CLASSIC', difficulty: 1 },
      { moduleType: 'COLOR_CODE', variant: 'RESISTOR', difficulty: 1 },
    ],
    rewardCertificateFurnitureId: 'furn_sertifikat_dasar',
    letterId: 'letter_exam_dasar',
  },
  {
    id: 'PRESISI',
    orderIndex: 2,
    name: 'Ujian Presisi: Kalibrasi & Panas Terkendali',
    grantedTitle: 'Madya',
    unlockLevel: EXAM_BALANCE.unlockLevels.PRESISI,
    fixedSeed: 13202,
    modules: [
      { moduleType: 'REFLOW', variant: 'CHIP_STANDAR', difficulty: 2 },
      { moduleType: 'GEAR_MESH', variant: 'CLASSIC', difficulty: 2 },
      { moduleType: 'OSCILLOSCOPE', variant: 'CLASSIC', difficulty: 2 },
    ],
    rewardCertificateFurnitureId: 'furn_sertifikat_presisi',
    rewardToolSkinId: 'skin_solder_brass',
    letterId: 'letter_exam_presisi',
  },
  {
    id: 'TELITI',
    orderIndex: 3,
    name: 'Ujian Ketelitian: Deduksi Jalur & Keselamatan',
    grantedTitle: 'Utama',
    unlockLevel: EXAM_BALANCE.unlockLevels.TELITI,
    fixedSeed: 13303,
    modules: [
      { moduleType: 'PROBE_HUNT', variant: 'CLASSIC', difficulty: 2 },
      { moduleType: 'CIRCUIT_ROUTE', variant: 'CLASSIC', difficulty: 2 },
      { moduleType: 'DISCHARGE', variant: 'CLASSIC', difficulty: 2 },
    ],
    includesMiniCase: true,
    rewardCertificateFurnitureId: 'furn_sertifikat_teliti',
    grantsExtraTechniqueSlot: true,
    letterId: 'letter_exam_teliti',
  },
  {
    id: 'WARISAN',
    orderIndex: 4,
    name: 'Ujian Warisan: Tabung Antik & Kumparan',
    grantedTitle: 'Ahli',
    unlockLevel: EXAM_BALANCE.unlockLevels.WARISAN,
    fixedSeed: 13404,
    modules: [
      { moduleType: 'RUST_SCRUB', variant: 'PLATES', difficulty: 3 },
      { moduleType: 'COIL_WINDING', variant: 'CLASSIC', difficulty: 3 },
      { moduleType: 'TUBE_WARMUP', variant: 'CLASSIC', difficulty: 3 },
    ],
    rewardCertificateFurnitureId: 'furn_sertifikat_warisan',
    rewardBlueprintId: 'bp_detektor_kucing',
    letterId: 'letter_exam_warisan',
  },
  {
    id: 'MASTER',
    orderIndex: 5,
    name: 'Ujian Master Gang Selatan: Ujian Paripurna',
    grantedTitle: 'Master',
    unlockLevel: EXAM_BALANCE.unlockLevels.MASTER,
    requireMastery3AllPrimary: true,
    fixedSeed: 13505,
    modules: [
      { moduleType: 'SOLDERING', variant: 'PRECISION', difficulty: 3 },
      { moduleType: 'PROBE_HUNT', variant: 'KEYPAD_MATRIX', difficulty: 3 },
      { moduleType: 'FLOW_TILES', variant: 'DUAL_SOURCE', difficulty: 3 },
      { moduleType: 'TUNER_DIAL', variant: 'CLASSIC', difficulty: 3 },
    ],
    includesMiniCase: true,
    rewardCertificateFurnitureId: 'furn_sertifikat_master',
    rewardToolSkinId: 'skin_multi_phosphor',
    grantsExtraTechniqueSlot: true,
    letterId: 'letter_exam_master',
  },
];

export const EXAM_BY_ID: Record<ExamTierId, ExamSpec> = Object.fromEntries(
  EXAM_CATALOG.map((e) => [e.id, e])
) as Record<ExamTierId, ExamSpec>;

export interface ExamMiniCasePuzzle {
  examId: ExamTierId;
  prompt: string;
  symptoms: string[];
  options: Array<{ id: string; label: string }>;
  correctOptionId: string;
  explanation: string;
}

export const EXAM_MINI_CASES: Partial<Record<ExamTierId, ExamMiniCasePuzzle>> = {
  TELITI: {
    examId: 'TELITI',
    prompt: 'Pak Haji Teguh menaruh radio bengkel: mati total saat dingin, mendengung 60Hz bila disentuh jarum tes, lalu beraroma cuka tajam.',
    symptoms: [
      'Tegangan DC bergoyang hebat sebelum trafo menghangat',
      'Cairan lengket tipis terlihat mengering di kaki elko catu daya',
      'Sekering utama masih menyambung utuh',
    ],
    options: [
      { id: 'cap_dry', label: 'Kapasitor filter catu daya mengering/bocor' },
      { id: 'speaker_torn', label: 'Daun speaker sobek di pinggir' },
      { id: 'switch_dust', label: 'Debu biasa pada tuas daya' },
    ],
    correctOptionId: 'cap_dry',
    explanation: 'Dengung 60Hz + riak tegangan + aroma elektrolit menunjuk jelas pada kapasitor filter yang mengering.',
  },
  MASTER: {
    examId: 'MASTER',
    prompt: 'Amplifier tua bergetar hanya di saluran kanan, jarum sinyal melompat tiap tombol volume diketuk pelan, namun tabung pemanas menyala rata.',
    symptoms: [
      'Suara hilang timbul saat bodi digoyangkan perlahan',
      'Ketika kabel sinyal diganti, gejala tepat sama tetap muncul di kaki potensio',
      'Suhu seluruh tabung berada dalam batas seimbang',
    ],
    options: [
      { id: 'cold_joint', label: 'Sambungan solder dingin pada kaki potensio volume' },
      { id: 'tube_dead', label: 'Filamen tabung kanan putus total' },
      { id: 'fuse_blown', label: 'Sekering sekunder putus' },
    ],
    correctOptionId: 'cold_joint',
    explanation: 'Gejala mekanis (berubah saat diketuk) dengan tabung menyala normal selalu mengarah ke solder dingin/retak jalur.',
  },
};

export function validateExamsCatalog(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (EXAM_CATALOG.length !== 5) {
    errors.push(`Diharapkan tepat 5 tingkat ujian, saat ini ${EXAM_CATALOG.length}.`);
  }
  const registeredSet = new Set<string>(REGISTERED_MINI_GAME_TYPES);
  const seenSeed = new Set<number>();
  for (const exam of EXAM_CATALOG) {
    if (seenSeed.has(exam.fixedSeed)) {
      errors.push(`Ujian ${exam.id} memiliki fixedSeed duplikat.`);
    }
    seenSeed.add(exam.fixedSeed);
    if (exam.modules.length < 3) {
      errors.push(`Ujian ${exam.id} minimal memiliki 3 modul berurutan.`);
    }
    for (const m of exam.modules) {
      if (!registeredSet.has(m.moduleType)) {
        errors.push(`Ujian ${exam.id} memakai modul tidak terdaftar: ${m.moduleType}`);
      }
    }
    if (!FURNITURE_BY_ID[exam.rewardCertificateFurnitureId]) {
      errors.push(
        `Ujian ${exam.id} merujuk sertifikat denah yang tidak ada: ${exam.rewardCertificateFurnitureId}`
      );
    }
    if (exam.includesMiniCase && !EXAM_MINI_CASES[exam.id]) {
      errors.push(`Ujian ${exam.id} mengaktifkan includesMiniCase tanpa soal kasus.`);
    }
  }
  return { valid: errors.length === 0, errors };
}
