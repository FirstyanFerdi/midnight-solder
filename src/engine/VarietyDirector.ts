import { VARIETY_BALANCE } from '../data/balance';
import {
  ALL_WORKBENCH_MODULE_TYPES,
  CLASSIC_MODULE_TYPES,
  DEVICE_MODULE_PROFILES,
  DeviceModuleOption,
  FALLBACK_MODULE_POOL,
} from '../data/deviceModules';
import type { DeviceModuleBlueprint } from '../data/devices';
import { MiniGameType, RepairModule } from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export interface VarietySelectionContext {
  seed: number;
  day: number;
  orderNumber: number;
  endlessMode?: boolean;
  workshopLevel?: number;
  modulesSeen?: readonly string[];
  variantsSeen?: readonly string[];
  varietyHistory?: readonly string[];
  adaptiveModuleDifficulty?: boolean;
  moduleConsecutiveResults?: Record<
    string,
    { streakFail: number; streakFlawless: number; offset: number }
  >;
  specialModulesTonight?: number;
  allowedTypes?: ReadonlySet<MiniGameType>;
}

const BATCH_1_TYPES: ReadonlySet<MiniGameType> = new Set([
  'PROBE_HUNT',
  'COLOR_CODE',
  'FLOW_TILES',
]);

const BATCH_2_TYPES: ReadonlySet<MiniGameType> = new Set([
  'BELT_PULLEY',
  'GEAR_MESH',
  'TUNER_DIAL',
]);

/**
 * Menentukan apakah jenis modul sudah terbuka berdasarkan kemajuan hari / mode Endless.
 * Hari 1-3: 4 modul klasik.
 * Hari 4-6: +3 modul baru (Probe Hunt, Color Code, Flow Tiles).
 * Hari 7-9: +3 modul (Belt Pulley, Gear Mesh, Tuner Dial).
 * Hari 10+: semua modul terbuka.
 */
export function isModuleUnlockedForDay(
  type: MiniGameType,
  day: number,
  endlessMode = false,
  workshopLevel = 1
): boolean {
  if (CLASSIC_MODULE_TYPES.has(type)) return true;
  if (endlessMode) return true;
  if (day <= VARIETY_BALANCE.dayUnlockSchedule.classicOnlyMaxDay) {
    return false;
  }
  if (BATCH_1_TYPES.has(type)) {
    return day >= VARIETY_BALANCE.dayUnlockSchedule.batchOneMinDay || workshopLevel >= 3;
  }
  if (BATCH_2_TYPES.has(type)) {
    return day >= VARIETY_BALANCE.dayUnlockSchedule.batchTwoMinDay || workshopLevel >= 5;
  }
  return day >= VARIETY_BALANCE.dayUnlockSchedule.batchThreeMinDay || workshopLevel >= 7;
}

export function getUnlockedTypesForContext(
  ctx: Pick<VarietySelectionContext, 'day' | 'endlessMode' | 'workshopLevel' | 'allowedTypes'>
): MiniGameType[] {
  return ALL_WORKBENCH_MODULE_TYPES.filter((t) => {
    if (ctx.allowedTypes && !ctx.allowedTypes.has(t)) return false;
    return isModuleUnlockedForDay(t, ctx.day, ctx.endlessMode, ctx.workshopLevel);
  });
}

function getPoolForDevice(
  deviceId: string,
  unlockedTypes: ReadonlySet<MiniGameType>,
  baseModules: readonly DeviceModuleBlueprint[]
): DeviceModuleOption[] {
  const profile = DEVICE_MODULE_PROFILES[deviceId];
  const primaryPool = profile ? profile.pool : [];
  const candidates: DeviceModuleOption[] = [];
  const seenTypes = new Set<MiniGameType>();

  for (const opt of primaryPool) {
    if (unlockedTypes.has(opt.type) && !seenTypes.has(opt.type)) {
      candidates.push(opt);
      seenTypes.add(opt.type);
    }
  }

  for (const bm of baseModules) {
    if (unlockedTypes.has(bm.type) && !seenTypes.has(bm.type)) {
      candidates.push({
        type: bm.type,
        weight: 1.0,
        variants: ['CLASSIC'],
        label: bm.label,
        requiredPart: bm.requiredPart,
      });
      seenTypes.add(bm.type);
    }
  }

  for (const fb of FALLBACK_MODULE_POOL) {
    if (unlockedTypes.has(fb.type) && !seenTypes.has(fb.type)) {
      candidates.push({ ...fb, weight: 0.45 });
      seenTypes.add(fb.type);
    }
  }

  return candidates;
}

function resolveDifficulty(
  option: DeviceModuleOption,
  baseDiff: 1 | 2 | 3,
  ctx: VarietySelectionContext,
  seenSet: ReadonlySet<string>
): 1 | 2 | 3 {
  if (!seenSet.has(option.type)) {
    return VARIETY_BALANCE.firstEncounterDifficulty as 1 | 2 | 3;
  }
  if (!ctx.adaptiveModuleDifficulty || !ctx.moduleConsecutiveResults) {
    return baseDiff;
  }
  const offset = ctx.moduleConsecutiveResults[option.type]?.offset ?? 0;
  return clamp(baseDiff + offset, 1, 3) as 1 | 2 | 3;
}

function resolveVariant(
  option: DeviceModuleOption,
  difficulty: 1 | 2 | 3,
  seenSet: ReadonlySet<string>,
  variantsSeen: ReadonlySet<string>,
  rng: () => number
): string {
  if (!seenSet.has(option.type) || difficulty <= 1 || option.variants.length <= 1) {
    return option.variants[0] ?? 'CLASSIC';
  }
  const unseenVariants = option.variants.filter(
    (v) => !variantsSeen.has(`${option.type}:${v}`)
  );
  if (unseenVariants.length > 0) {
    return unseenVariants[Math.floor(rng() * unseenVariants.length)];
  }
  return option.variants[Math.floor(rng() * option.variants.length)];
}

/**
 * VarietyDirector (murni, deterministik per seed + day + orderNumber):
 * Memilih kombinasi modul & varian per order agar tidak monoton, menghormati jadwal buka hari,
 * mencegah pengulangan berturut-turut, menjamin keragaman >= 3 jenis per 5 order,
 * dan menjaga aturan pertemuan pertama kesulitan 1.
 */
export function selectVariedModulesForOrder(params: {
  deviceId: string;
  baseModules: readonly DeviceModuleBlueprint[];
  context: VarietySelectionContext;
}): RepairModule[] {
  const { deviceId, baseModules, context } = params;
  const rng = createSeededRng(
    context.seed + context.day * 7919 + context.orderNumber * 313 + deviceId.length * 17
  );

  const unlockedList = getUnlockedTypesForContext(context);
  const unlockedSet = new Set<MiniGameType>(unlockedList);
  const pool = getPoolForDevice(deviceId, unlockedSet, baseModules);

  const seenSet = new Set(context.modulesSeen ?? []);
  const variantsSeenSet = new Set(context.variantsSeen ?? []);
  const history = (context.varietyHistory ?? []).slice(-12);
  const recentWindow = history.slice(-8);
  const recentTypesSet = new Set(recentWindow);
  const recentCounts = new Map<string, number>();
  for (const t of recentWindow) {
    recentCounts.set(t, (recentCounts.get(t) ?? 0) + 1);
  }

  let lastPickedType: string | undefined =
    history.length > 0 ? history[history.length - 1] : undefined;
  const pickedInThisOrder = new Set<MiniGameType>();
  let specialsLeft =
    context.day >= VARIETY_BALANCE.dayUnlockSchedule.batchOneMinDay &&
    (context.specialModulesTonight ?? 0) === 0
      ? 1
      : 0;

  const selected: RepairModule[] = [];

  for (let idx = 0; idx < baseModules.length; idx++) {
    const slot = baseModules[idx];
    const nonConsecutiveExists = pool.some(
      (opt) => opt.type !== lastPickedType && !pickedInThisOrder.has(opt.type)
    );
    const notUsedInOrderExists = pool.some((opt) => !pickedInThisOrder.has(opt.type));

    const distinctInRecentAndCurrent = new Set<string>([
      ...recentWindow,
      ...pickedInThisOrder,
    ]);
    const needsDiversityBoost =
      distinctInRecentAndCurrent.size < VARIETY_BALANCE.minTypesPerFiveOrders;

    const weightedCandidates = pool.map((opt) => {
      if (nonConsecutiveExists && opt.type === lastPickedType) {
        return { opt, weight: 0 };
      }
      if (notUsedInOrderExists && pickedInThisOrder.has(opt.type)) {
        return { opt, weight: 0.001 };
      }

      let w = opt.weight;

      // Peluruhan kesegaran: jika muncul di 3 order terakhir, bobot turun drastis
      const count = recentCounts.get(opt.type) ?? 0;
      if (count > 0) {
        w *= Math.pow(VARIETY_BALANCE.freshDecayPenalty, count);
      } else {
        w *= 1.8;
      }

      // Dorong keras modul yang belum pernah ditemui sama sekali dalam run ini
      if (!seenSet.has(opt.type)) {
        w *= 4.5;
      }

      // Dorong keragaman jika jendela 5-order terakhir masih < 3 tipe unik
      if (needsDiversityBoost && !recentTypesSet.has(opt.type) && !pickedInThisOrder.has(opt.type)) {
        w *= 12;
      }

      // Dorong minimal 1 modul spesial (non-klasik) per malam sejak Hari 4+
      if (specialsLeft > 0 && !CLASSIC_MODULE_TYPES.has(opt.type)) {
        w *= 5.0;
      }

      return { opt, weight: Math.max(0.0001, w) };
    });

    const totalWeight = weightedCandidates.reduce((sum, item) => sum + item.weight, 0);
    let pickRoll = rng() * Math.max(0.0001, totalWeight);
    let chosen = weightedCandidates[0].opt;
    for (const item of weightedCandidates) {
      pickRoll -= item.weight;
      if (pickRoll <= 0) {
        chosen = item.opt;
        break;
      }
    }

    const difficulty = resolveDifficulty(chosen, slot.difficulty, context, seenSet);
    const variant = resolveVariant(chosen, difficulty, seenSet, variantsSeenSet, rng);

    lastPickedType = chosen.type;
    pickedInThisOrder.add(chosen.type);
    if (!CLASSIC_MODULE_TYPES.has(chosen.type)) {
      specialsLeft = Math.max(0, specialsLeft - 1);
    }
    seenSet.add(chosen.type);

    selected.push({
      id: `${slot.id}_${idx}`,
      label: chosen.label || slot.label,
      type: chosen.type,
      variant,
      moduleSeed: context.seed + context.day * 997 + context.orderNumber * 73 + idx * 19,
      position: { ...slot.position },
      requiredPart: chosen.requiredPart ?? slot.requiredPart,
      difficulty,
      isDiagnosed: false,
      isCompleted: false,
      accuracyScore: 0,
    });
  }

  return selected;
}
