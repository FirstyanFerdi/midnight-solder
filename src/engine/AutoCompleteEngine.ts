import { AUTO_COMPLETE_BALANCE, PART_QUALITY_SCORES } from '../data/balance';
import { clamp } from '../utils/math';
import { MiniGameType, QualityTier, RepairOrder } from '../types/game';
import { calculateQualityScore, classifyQualityTier } from './EconomyEngine';
import { computeModuleMasteryRank, MasteryStatEntry } from './MasteryEngine';

export interface AutoCompleteEligibilityInput {
  order: RepairOrder | null | undefined;
  masteryXp: Partial<Record<MiniGameType, number>> | undefined;
  autoCompleteEnabled?: boolean;
  isScenarioRun?: boolean;
}

export interface OrderQualityEstimate {
  minQ: number;
  maxQ: number;
  expectedQ: number;
  tierAtMin: QualityTier;
  tierAtMax: QualityTier;
  readyToTest: boolean;
}

/**
 * Syarat ketat Selesaikan Otomatis:
 * - Diaktifkan di Pengaturan
 * - Bukan dalam mode skenario Malam Lain
 * - Hanya Tier 1, bukan event cerita utama, bukan garansi ulang
 * - Semua modul belum selesai pada order memiliki Peringkat Penguasaan 5
 */
export function isOrderAutoCompleteEligible(input: AutoCompleteEligibilityInput): boolean {
  const { order, masteryXp, autoCompleteEnabled, isScenarioRun } = input;
  if (!autoCompleteEnabled || isScenarioRun || !order) return false;
  if (order.status !== 'IN_PROGRESS' || order.powerTested) return false;
  if (order.tier !== AUTO_COMPLETE_BALANCE.allowedTier) return false;
  if (order.storyEventId || order.isWarrantyReturn) return false;
  if (order.modules.length === 0) return false;

  const pendingModules = order.modules.filter((m) => !m.isCompleted);
  if (pendingModules.length === 0) return false;

  return pendingModules.every(
    (m) =>
      computeModuleMasteryRank(masteryXp?.[m.type] ?? 0) >=
      AUTO_COMPLETE_BALANCE.requiredMasteryRank
  );
}

/**
 * Akurasi otomatis = 0.95 x rata-rata 10 percobaan terakhir pada modul terkait
 * (atau turunan dari bestAccuracy bila riwayat lama belum tersedia), diclamp [65, 94].
 */
export function computeAutoCompleteModuleAccuracy(
  moduleType: MiniGameType,
  masteryStats: Partial<Record<MiniGameType, MasteryStatEntry>> | undefined
): number {
  const entry = masteryStats?.[moduleType];
  const recent = entry?.recentAccuracies;
  let baseline = 80;
  if (recent && recent.length > 0) {
    const window = recent.slice(-AUTO_COMPLETE_BALANCE.historySampleSize);
    baseline = window.reduce((sum, v) => sum + v, 0) / window.length;
  } else if (entry && entry.bestAccuracy > 0) {
    baseline = Math.max(70, Math.round(entry.bestAccuracy * 0.92));
  }
  const scaled = Math.round(baseline * AUTO_COMPLETE_BALANCE.accuracyFactor);
  return clamp(
    scaled,
    AUTO_COMPLETE_BALANCE.minAccuracyFloor,
    AUTO_COMPLETE_BALANCE.maxAccuracyCap
  );
}

/**
 * Pratinjau rentang skor kualitas Q sebelum Uji Nyala berdasarkan kondisi papan saat ini.
 */
export function estimateOrderQualityRange(order: RepairOrder | null | undefined): OrderQualityEstimate {
  if (!order) {
    return {
      minQ: 0,
      maxQ: 0,
      expectedQ: 0,
      tierAtMin: 'BOTCHED',
      tierAtMax: 'BOTCHED',
      readyToTest: false,
    };
  }
  const cleanliness = clamp(100 - order.dustLevel, 0, 100);
  const minAccs = order.modules.map((m) => (m.isCompleted ? m.accuracyScore : 65));
  const maxAccs = order.modules.map((m) => (m.isCompleted ? m.accuracyScore : 95));
  const expAccs = order.modules.map((m) => (m.isCompleted ? m.accuracyScore : 82));
  const partQualities = order.modules.map((m) => m.partQuality ?? PART_QUALITY_SCORES.original);

  const minQ = calculateQualityScore({
    cleanliness,
    moduleAccuracies: minAccs,
    partQualities,
    overheatCount: order.overheatCount,
  });
  const maxQ = calculateQualityScore({
    cleanliness,
    moduleAccuracies: maxAccs,
    partQualities,
    overheatCount: order.overheatCount,
  });
  const expectedQ = calculateQualityScore({
    cleanliness,
    moduleAccuracies: expAccs,
    partQualities,
    overheatCount: order.overheatCount,
  });

  return {
    minQ,
    maxQ,
    expectedQ,
    tierAtMin: classifyQualityTier(minQ),
    tierAtMax: classifyQualityTier(maxQ),
    readyToTest: order.modules.every((m) => m.isCompleted),
  };
}

/**
 * Mencari ID order berikutnya yang belum selesai uji nyala untuk lompatan cepat "Order Berikutnya".
 */
export function findNextPendingOrderId(
  activeOrders: readonly RepairOrder[],
  currentOrderId: string | null
): string | null {
  const candidates = activeOrders.filter(
    (o) =>
      o.orderId !== currentOrderId &&
      o.status === 'IN_PROGRESS' &&
      !o.powerTested
  );
  if (candidates.length > 0) return candidates[0].orderId;
  const readyCandidates = activeOrders.filter(
    (o) => o.orderId !== currentOrderId && o.status === 'IN_PROGRESS'
  );
  return readyCandidates[0]?.orderId ?? null;
}
