import { COMMISSION_BALANCE, COMPONENT_PACK_SIZE, COMPONENT_PRICES } from '../data/balance';
import {
  COMMISSION_ADDONS,
  COMMISSION_ADDONS_BY_ID,
  COMMISSION_CASINGS,
  COMMISSION_CASINGS_BY_ID,
  COMMISSION_CORE_COMPONENTS,
  COMMISSION_CORES_BY_KEY,
  COMMISSION_MODULES,
  COMMISSION_MODULES_BY_TYPE,
  COMMISSION_PART_GRADE_MULTIPLIER,
} from '../data/commissionParts';
import {
  CommissionBriefSpec,
  CommissionDesignDraft,
  CommissionOrder,
  ComponentKey,
  MiniGameType,
  ProductAttributeKey,
  ProductAttributes,
} from '../types/game';
import { clamp } from '../utils/math';

const ATTR_KEYS: readonly ProductAttributeKey[] = [
  'DAYA',
  'TAHAN',
  'JELAS',
  'MUDAH',
  'GAYA',
];

export function createZeroAttributes(): ProductAttributes {
  return {
    DAYA: 0,
    TAHAN: 0,
    JELAS: 0,
    MUDAH: 0,
    GAYA: 0,
  };
}

export interface CommissionAttrEvalOptions {
  jelasBonus?: number;
  moduleAccuracyFactor?: number;
}

/**
 * Menghitung pratinjau atribut rancangan (asumsi pengerjaan modul 100% sebelum dirakit).
 */
export function previewCommissionAttributes(
  design: CommissionDesignDraft,
  options: CommissionAttrEvalOptions = {}
): ProductAttributes {
  const result = createZeroAttributes();
  const casing = COMMISSION_CASINGS_BY_ID[design.casingId];
  const core = COMMISSION_CORES_BY_KEY[design.coreComponent];
  const gradeMult = COMMISSION_PART_GRADE_MULTIPLIER[design.qualityTierUsed] ?? 1.0;
  const modFactor = options.moduleAccuracyFactor ?? 1.0;

  if (casing) {
    for (const k of ATTR_KEYS) result[k] += casing.attrs[k];
  }

  if (core) {
    for (const k of ATTR_KEYS) result[k] += Math.round(core.attrs[k] * gradeMult);
  }

  for (const modType of design.selectedModules) {
    const mod = COMMISSION_MODULES_BY_TYPE[modType];
    if (!mod) continue;
    for (const k of ATTR_KEYS) {
      result[k] += Math.round(mod.attrs[k] * modFactor);
    }
  }

  for (const addonId of design.selectedAddons) {
    const addon = COMMISSION_ADDONS_BY_ID[addonId];
    if (!addon) continue;
    for (const k of ATTR_KEYS) {
      result[k] += addon.attrs[k];
    }
  }

  if (options.jelasBonus && options.jelasBonus > 0) {
    result.JELAS += options.jelasBonus;
  }

  for (const k of ATTR_KEYS) {
    result[k] = clamp(result[k], 0, 100);
  }
  return result;
}

/**
 * Menghitung atribut akhir berdasarkan rata-rata akurasi mini-game perakitan.
 */
export function evaluateCommissionModulesOutcome(
  design: CommissionDesignDraft,
  moduleAccuracies: Record<string, number>,
  jelasBonus = 0
): { finalAttrs: ProductAttributes; avgAccuracy: number } {
  const vals = design.selectedModules.map((m, idx) => {
    const byKey = moduleAccuracies[`${m}_${idx}`] ?? moduleAccuracies[m];
    return typeof byKey === 'number' ? clamp(byKey, 0, 100) : 75;
  });
  const avgAccuracy =
    vals.length > 0 ? vals.reduce((sum, v) => sum + v, 0) / vals.length : 75;
  // Skala lembut (fail-forward): akurasi 0% tetap menyisakan 55% potensi modul
  const moduleAccuracyFactor = 0.55 + 0.45 * (avgAccuracy / 100);
  const finalAttrs = previewCommissionAttributes(design, {
    jelasBonus,
    moduleAccuracyFactor,
  });
  return { finalAttrs, avgAccuracy: Math.round(avgAccuracy) };
}

export interface CommissionSatisfactionResult {
  stars: 1 | 2 | 3 | 4 | 5;
  requiredMetCount: number;
  requiredTotal: number;
  bonusMetCount: number;
  bonusTotal: number;
  reputationDelta: number;
  feedbackText: string;
}

export function computeCommissionSatisfaction(
  brief: CommissionBriefSpec,
  finalAttrs: ProductAttributes,
  avgAccuracy: number
): CommissionSatisfactionResult {
  let requiredMetCount = 0;
  let maxDeficit = 0;
  let surplusSum = 0;

  for (const req of brief.requiredAttrs) {
    const actual = finalAttrs[req.attr];
    if (actual >= req.min) {
      requiredMetCount += 1;
      surplusSum += actual - req.min;
    } else {
      maxDeficit = Math.max(maxDeficit, req.min - actual);
    }
  }

  let bonusMetCount = 0;
  for (const bonus of brief.bonusDesires) {
    if (finalAttrs[bonus.attr] >= bonus.min) {
      bonusMetCount += 1;
    }
  }

  const reqTotal = brief.requiredAttrs.length;
  const allReqMet = requiredMetCount === reqTotal;
  const minorMiss = requiredMetCount >= Math.max(0, reqTotal - 1) && maxDeficit <= 5;

  let stars: 1 | 2 | 3 | 4 | 5;
  if (
    allReqMet &&
    avgAccuracy >= 82 &&
    ((brief.bonusDesires.length > 0 && bonusMetCount >= 1) ||
      (brief.bonusDesires.length === 0 && surplusSum >= reqTotal * 6))
  ) {
    stars = 5;
  } else if (allReqMet && avgAccuracy >= 62) {
    stars = 4;
  } else if (allReqMet || (minorMiss && avgAccuracy >= 65)) {
    stars = 3;
  } else if (requiredMetCount >= Math.max(1, reqTotal - 1) && maxDeficit <= 14) {
    stars = 2;
  } else {
    stars = 1;
  }

  const reputationDelta = COMMISSION_BALANCE.reputationGainByStars[stars] ?? 0;

  let feedbackText = '';
  if (stars === 5) {
    feedbackText = 'Tepat seperti bayangan mereka — bahkan lebih nyaman dari rancangan awal.';
  } else if (stars === 4) {
    feedbackText = 'Semua kebutuhan utama terpenuhi dengan rapi. Pelanggan tersenyum puas.';
  } else if (stars === 3) {
    feedbackText = 'Berfungsi baik untuk dipakai malam ini, meski masih ada detail yang bisa diperhalus.';
  } else if (stars === 2) {
    feedbackText = 'Ada satu bagian penting yang belum pas. Kamu bisa menawarkan 1x revisi gratis.';
  } else {
    feedbackText = 'Alatnya masih jauh dari kebutuhan utama pelanggan — cocok untuk diperbaiki lewat revisi gratis.';
  }

  return {
    stars,
    requiredMetCount,
    requiredTotal: reqTotal,
    bonusMetCount,
    bonusTotal: brief.bonusDesires.length,
    reputationDelta,
    feedbackText,
  };
}

export interface CommissionCostBreakdown {
  casingCost: number;
  addonsCost: number;
  cashCost: number;
  coreEstimatedValue: number;
  totalEstimatedCost: number;
}

export function calculateDesignCost(design: CommissionDesignDraft): CommissionCostBreakdown {
  const casingCost = COMMISSION_CASINGS_BY_ID[design.casingId]?.cost ?? 0;
  const addonsCost = design.selectedAddons.reduce(
    (sum, id) => sum + (COMMISSION_ADDONS_BY_ID[id]?.cost ?? 0),
    0
  );
  const cashCost = casingCost + addonsCost;

  let coreEstimatedValue = 0;
  if (design.qualityTierUsed === 'ORIGINAL') {
    const packPrice = COMPONENT_PRICES[design.coreComponent] ?? 0;
    const packSize = COMPONENT_PACK_SIZE[design.coreComponent] ?? 1;
    coreEstimatedValue = Math.round(packPrice / Math.max(1, packSize));
  }

  return {
    casingCost,
    addonsCost,
    cashCost,
    coreEstimatedValue,
    totalEstimatedCost: cashCost + coreEstimatedValue,
  };
}

export interface CommissionPayoutBreakdown {
  baseGross: number;
  onTimeBonus: number;
  starTip: number;
  grossTotal: number;
  cashMaterialCost: number;
  netCashDelta: number;
  onTime: boolean;
}

export function calculateCommissionPayout(
  order: CommissionOrder,
  stars: 1 | 2 | 3 | 4 | 5,
  completedDay: number
): CommissionPayoutBreakdown {
  const onTime = completedDay <= order.dueDay;
  const payRatio = stars >= 3 ? 1.0 : stars === 2 ? 0.72 : 0.45;
  const baseGross = Math.round(order.agreedPay * payRatio);

  const onTimeRaw = Math.round(order.agreedPay * COMMISSION_BALANCE.onTimeBonusRate);
  const onTimeBonus =
    stars >= 3
      ? onTime
        ? onTimeRaw
        : Math.round(onTimeRaw * COMMISSION_BALANCE.lateTipMultiplier)
      : 0;

  const starTip =
    stars === 5
      ? Math.round(order.agreedPay * COMMISSION_BALANCE.fiveStarTipRate)
      : stars === 4
        ? Math.round(order.agreedPay * COMMISSION_BALANCE.fourStarTipRate)
        : 0;

  const grossTotal = baseGross + onTimeBonus + starTip;
  const cashMaterialCost = order.design ? calculateDesignCost(order.design).cashCost : 0;

  return {
    baseGross,
    onTimeBonus,
    starTip,
    grossTotal,
    cashMaterialCost,
    netCashDelta: grossTotal - cashMaterialCost,
    onTime,
  };
}

export function createRevisionOrder(order: CommissionOrder): CommissionOrder | null {
  if (order.stars > 2 || order.revisionUsed) return null;
  return {
    ...order,
    status: 'DESIGNING',
    revisionUsed: true,
    stepIndex: 0,
    moduleAccuracies: {},
    lastFeedbackText: 'Revisi gratis dimulai: sesuaikan rancangan agar syarat utama tercapai.',
  };
}

export interface SolverOptions {
  currentDay?: number;
  avgAccuracy?: number;
  allowedCores?: ComponentKey[];
  minTargetStars?: 3 | 4 | 5;
}

export interface SolverSolution {
  design: CommissionDesignDraft;
  attrs: ProductAttributes;
  satisfaction: CommissionSatisfactionResult;
  estimatedCost: number;
}

/**
 * Solver deterministik untuk memverifikasi bahwa setiap brief memiliki >= 1 kombinasi rancangan
 * yang dapat memenuhi kebutuhan pelanggan pada hari terawal ia bisa muncul.
 */
export function findAchievableSolutionForBrief(
  brief: CommissionBriefSpec,
  options: SolverOptions = {}
): SolverSolution | null {
  const day = options.currentDay ?? brief.unlockDay;
  const avgAccuracy = options.avgAccuracy ?? 84;
  const minTargetStars = options.minTargetStars ?? 4;
  const availableCasings = COMMISSION_CASINGS.filter((c) => c.unlockDay <= day);
  const coresToTest: ComponentKey[] =
    options.allowedCores ?? COMMISSION_CORE_COMPONENTS.map((c) => c.key);

  const moduleTypes = COMMISSION_MODULES.map((m) => m.type);
  const moduleCombos: MiniGameType[][] = [];
  // 2 modul & 3 modul kombinasi tanpa duplikat modul yang sama
  for (let i = 0; i < moduleTypes.length; i += 1) {
    for (let j = i + 1; j < moduleTypes.length; j += 1) {
      moduleCombos.push([moduleTypes[i], moduleTypes[j]]);
      for (let k = j + 1; k < moduleTypes.length; k += 1) {
        moduleCombos.push([moduleTypes[i], moduleTypes[j], moduleTypes[k]]);
      }
    }
  }

  const addonCombos: string[][] = [[]];
  for (let i = 0; i < COMMISSION_ADDONS.length; i += 1) {
    addonCombos.push([COMMISSION_ADDONS[i].id]);
    for (let j = i + 1; j < COMMISSION_ADDONS.length; j += 1) {
      addonCombos.push([COMMISSION_ADDONS[i].id, COMMISSION_ADDONS[j].id]);
    }
  }

  let best: SolverSolution | null = null;
  const accFactor = 0.55 + 0.45 * (clamp(avgAccuracy, 0, 100) / 100);

  for (const casing of availableCasings) {
    for (const coreKey of coresToTest) {
      for (const mods of moduleCombos) {
        for (const addons of addonCombos) {
          const design: CommissionDesignDraft = {
            casingId: casing.id,
            coreComponent: coreKey,
            selectedModules: mods,
            selectedAddons: addons,
            qualityTierUsed: 'ORIGINAL',
          };
          const attrs = previewCommissionAttributes(design, {
            moduleAccuracyFactor: accFactor,
          });
          const sat = computeCommissionSatisfaction(brief, attrs, avgAccuracy);
          if (sat.stars >= minTargetStars) {
            const cost = calculateDesignCost(design).totalEstimatedCost;
            if (
              !best ||
              sat.stars > best.satisfaction.stars ||
              (sat.stars === best.satisfaction.stars && cost < best.estimatedCost)
            ) {
              best = { design, attrs, satisfaction: sat, estimatedCost: cost };
            }
          }
        }
      }
    }
  }

  return best;
}
