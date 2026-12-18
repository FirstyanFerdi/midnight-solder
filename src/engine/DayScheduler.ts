import { COMMISSION_BALANCE, STORY_BALANCE, TIME_BALANCE, WEEKEND_BALANCE } from '../data/balance';
import { COMMISSIONS_BY_ID, COMMISSIONS_CATALOG } from '../data/commissions';
import {
  GENERIC_CUSTOMERS,
  getCustomerProfile,
  NOSTALGIA_CUSTOMER_PROFILE,
} from '../data/customers';
import {
  DEVICES,
  TIER_1_DEVICE_IDS,
  TIER_2_DEVICE_IDS,
  TIER_3_DEVICE_IDS,
} from '../data/devices';
import { STORY_CALENDAR } from '../data/storyCalendar';
import { STORY_FLAGS } from '../data/storyFlags';
import {
  GameState,
  QueueCustomer,
  RepairModule,
  RepairOrder,
  ScheduledArrival,
  ShoddyReturnEntry,
  StoryCalendarEntry,
  Tier,
  ViewMode,
  WeatherType,
} from '../types/game';
import { createSeededRng, pickRandom, randomInt } from '../utils/rng';
import { clamp } from '../utils/math';
import { evaluateAdaptiveDifficulty } from './AdaptiveEngine';
import { getNightCardModifiers } from './CardEngine';
import { selectVariedModulesForOrder, VarietySelectionContext } from './VarietyDirector';
import {
  getCustomerTraitModifiers,
  pickCustomerWeightedByLoyalty,
} from './LoyaltyEngine';
import { getDeviceMissingMemoryCount } from './MemoryEngine';
import { getScheduledStoryOrders } from './StoryEngine';
import { getCustomerCountRange, isWeekendNight } from './WeatherEngine';

/**
 * Menentukan tier perangkat secara deterministik sesuai progresi hari dan cuaca.
 * Pada THUNDERSTORM, peluang barang korsleting Tier 2–3 meningkat.
 */
export function selectDeviceTierForDay(
  day: number,
  rng: () => number,
  weather: WeatherType = 'DRIZZLE',
  tier3Bias = 0
): Tier {
  const roll = clamp(rng() + (tier3Bias < 0 ? tier3Bias : 0), 0, 0.9999);
  const boostRoll = clamp(rng() - Math.max(0, tier3Bias), 0, 0.9999);
  const effectiveRoll = tier3Bias > 0 ? boostRoll : roll;
  const isStorm = weather === 'THUNDERSTORM';

  if (day <= 1) {
    return 1;
  }
  if (day <= 3) {
    return effectiveRoll < (isStorm ? 0.65 : 0.85) ? 1 : 2;
  }
  if (day <= 7) {
    if (isStorm) {
      if (effectiveRoll < 0.2) return 1;
      if (effectiveRoll < 0.85) return 2;
      return 3;
    }
    return effectiveRoll < 0.4 ? 1 : 2;
  }

  if (isStorm) {
    if (effectiveRoll < 0.1) return 1;
    if (effectiveRoll < 0.45) return 2;
    return 3;
  }
  if (effectiveRoll < 0.2) return 1;
  if (effectiveRoll < 0.65) return 2;
  return 3;
}

export function pickDeviceIdByTier(
  tier: Tier,
  rng: () => number,
  unlockedMemoryIds?: readonly string[]
): string {
  const pool =
    tier === 1
      ? TIER_1_DEVICE_IDS
      : tier === 2
        ? TIER_2_DEVICE_IDS
        : TIER_3_DEVICE_IDS;

  if (!unlockedMemoryIds) {
    return pickRandom(rng, pool);
  }

  const weights = pool.map(
    (id) => 1 + getDeviceMissingMemoryCount(id, unlockedMemoryIds)
  );
  const totalWeight = weights.reduce((sum, w) => sum + w, 0);
  if (totalWeight <= 0) return pickRandom(rng, pool);

  let roll = rng() * totalWeight;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export interface DailyScheduleOptions {
  state?: GameState;
  calendar?: readonly StoryCalendarEntry[];
}

export function generateDailyArrivals(
  day: number,
  seed: number,
  shoddyReturns: readonly ShoddyReturnEntry[] = [],
  options?: DailyScheduleOptions
): ScheduledArrival[] {
  const rng = createSeededRng(seed + day * 7919);
  const state = options?.state;
  const calendar = options?.calendar ?? STORY_CALENDAR;
  const weather: WeatherType = state?.weather ?? 'DRIZZLE';
  const weekend = state ? isWeekendNight(day, state.endlessMode) : false;

  const [minCust, maxCust] = getCustomerCountRange(weather, weekend);
  let totalTargetCount = randomInt(rng, minCust, maxCust);

  // Buff Bu Sari (Sari_ShopThriving): arus pelanggan +15% peluang tambahan
  if (state?.storyFlags?.[STORY_FLAGS.SARI_SHOP_THRIVING]) {
    if (rng() < STORY_BALANCE.sariShopThrivingFlowBonus) {
      totalTargetCount += 1;
    }
  }
  if (state?.activeNightCardId) {
    const cardMods = getNightCardModifiers(state.activeNightCardId);
    totalTargetCount = Math.max(2, totalTargetCount + cardMods.customerCountDelta);
  }
  const adaptive = state ? evaluateAdaptiveDifficulty(state) : null;

  const arrivals: ScheduledArrival[] = [];
  const dueReturns = shoddyReturns.filter((r) => r.returnDay === day);

  for (let idx = 0; idx < dueReturns.length; idx++) {
    const ret = dueReturns[idx];
    arrivals.push({
      minute: 12 + idx * 18,
      customerId: ret.customerId,
      deviceId: ret.deviceId,
      spawned: false,
      isWarrantyReturn: true,
    });
  }

  // Pelanggan cerita terjadwal menggantikan slot pelanggan generik pada hari tersebut
  const storyEntries =
    state && !state.dailyShiftState?.active
      ? getScheduledStoryOrders(day, state, calendar)
      : [];

  for (const entry of storyEntries) {
    const minute = randomInt(rng, entry.minMinute, entry.maxMinute);
    arrivals.push({
      minute,
      customerId: entry.customerId,
      deviceId: entry.deviceId,
      spawned: false,
      isStoryCustomer: true,
      requiresSameNight: weekend && entry.customerId !== 'char_k',
      storyEventId: entry.id,
      introNodeId: entry.introNodeId,
      handoverNodePrefix: entry.handoverNodePrefix,
    });
  }

  const baseGenericPool = state?.nostalgiaCustomerUnlocked
    ? [...GENERIC_CUSTOMERS, NOSTALGIA_CUSTOMER_PROFILE]
    : GENERIC_CUSTOMERS;
  const preVisited = new Set(
    state?.dayPhase && state.dayPhase.day === day
      ? state.dayPhase.preVisitedCustomerIdsTonight
      : []
  );
  const filteredPool = baseGenericPool.filter((c) => !preVisited.has(c.id));
  const genericPool = filteredPool.length >= 2 ? filteredPool : baseGenericPool;
  const daytimeDeliveryCount =
    state?.dayPhase && state.dayPhase.day === day
      ? state.dayPhase.deliveriesDoneToday.length
      : 0;
  const genericSlots = Math.max(
    storyEntries.length === 0 ? 2 : 0,
    totalTargetCount - storyEntries.length - Math.min(1, daytimeDeliveryCount)
  );

  if (genericSlots > 0) {
    // Cek kelayakan menawarkan maks 1 Pesanan Khusus mulai Hari 5 tanpa menggeser slot cerita
    let chosenCommissionBriefId: string | null = null;
    if (
      state &&
      day >= COMMISSION_BALANCE.unlockDay &&
      !state.dailyShiftState?.active &&
      (state.activeCommissions?.length ?? 0) < COMMISSION_BALANCE.maxActiveCommissions
    ) {
      const activeBriefIds = new Set((state.activeCommissions ?? []).map((c) => c.briefId));
      const completedMainIds = new Set(
        (state.commissionHistory ?? [])
          .filter((h) => COMMISSIONS_BY_ID[h.briefId]?.isMainCast)
          .map((h) => h.briefId)
      );
      const eligibleBriefs = COMMISSIONS_CATALOG.filter((b) => {
        if (b.unlockDay > day) return false;
        if (activeBriefIds.has(b.id)) return false;
        if (b.isMainCast) {
          if (completedMainIds.has(b.id)) return false;
          const cust = state.customers?.[b.customerId];
          if (!cust || cust.arcStage < b.requiredArcStage) return false;
        }
        return true;
      });
      const offerChance = day === COMMISSION_BALANCE.unlockDay ? 1 : 0.6;
      if (eligibleBriefs.length > 0 && rng() < offerChance) {
        // Prioritaskan brief pelanggan utama yang baru terbuka atau belum dikerjakan
        const mainEligible = eligibleBriefs.filter((b) => b.isMainCast);
        const poolBriefs =
          mainEligible.length > 0 && rng() < 0.65 ? mainEligible : eligibleBriefs;
        chosenCommissionBriefId = pickRandom(rng, poolBriefs).id;
      }
    }

    const slotWindow = Math.floor(300 / genericSlots);
    const commissionSlotIdx =
      chosenCommissionBriefId !== null ? Math.min(genericSlots - 1, 1) : -1;
    for (let i = 0; i < genericSlots; i++) {
      const slotStart = 8 + i * slotWindow;
      const slotEnd = Math.min(318, slotStart + Math.max(6, slotWindow - 6));
      const minute = randomInt(rng, slotStart, Math.max(slotStart, slotEnd));
      const commBrief =
        i === commissionSlotIdx && chosenCommissionBriefId
          ? COMMISSIONS_BY_ID[chosenCommissionBriefId]
          : undefined;
      const customer = commBrief
        ? null
        : pickCustomerWeightedByLoyalty(genericPool, state?.customers, rng);
      const tier = selectDeviceTierForDay(day, rng, weather, adaptive?.tier3Bias ?? 0);
      const deviceId = pickDeviceIdByTier(tier, rng, state?.memoriesUnlocked);
      const requiresSameNight =
        !commBrief && weekend && rng() < WEEKEND_BALANCE.sameNightProbability;

      arrivals.push({
        minute,
        customerId: commBrief ? commBrief.customerId : customer!.id,
        deviceId,
        spawned: false,
        isWarrantyReturn: false,
        requiresSameNight,
        commissionBriefId: commBrief?.id,
      });
    }
  }

  return arrivals.sort((a, b) => a.minute - b.minute);
}

export function createQueueCustomer(
  arrival: ScheduledArrival,
  day: number,
  seed: number,
  index: number,
  carryOverOrder?: RepairOrder,
  patienceMultiplier = 1,
  isWeekend = false
): QueueCustomer {
  const rng = createSeededRng(seed + day * 101 + index * 37);
  const commBrief = arrival.commissionBriefId
    ? COMMISSIONS_BY_ID[arrival.commissionBriefId]
    : undefined;
  const profile = getCustomerProfile(arrival.customerId);

  let greetingLine: string;
  if (carryOverOrder) {
    greetingLine = pickRandom(rng, profile.pickupLines);
  } else if (commBrief) {
    greetingLine = `Malam! Saya mau ajukan pesanan khusus: ${commBrief.title}.`;
  } else if (arrival.isWarrantyReturn) {
    greetingLine =
      'Maaf mampir lagi, barang kemarin agak kumat lagi nih. Boleh servis ulang garansi?';
  } else {
    greetingLine = pickRandom(rng, profile.greetings);
  }

  const weekendPatienceFactor = isWeekend ? WEEKEND_BALANCE.patienceMultiplier : 1;
  const traitPatienceFactor = getCustomerTraitModifiers(arrival.customerId).patienceMultiplier;
  const maxPatience = Math.round(
    TIME_BALANCE.defaultPatienceSeconds *
      patienceMultiplier *
      weekendPatienceFactor *
      traitPatienceFactor
  );

  return {
    queueId: `q_d${day}_${index}_${arrival.customerId}`,
    customerId: profile.id,
    customerName: commBrief ? commBrief.customerName : profile.name,
    deviceId: carryOverOrder ? carryOverOrder.deviceId : arrival.deviceId,
    patience: maxPatience,
    maxPatience,
    arrivalMinute: arrival.minute,
    greetingLine,
    isPickup: Boolean(carryOverOrder),
    carryOverOrderId: carryOverOrder?.orderId,
    isWarrantyReturn: Boolean(arrival.isWarrantyReturn),
    isStoryCustomer: Boolean(arrival.isStoryCustomer),
    requiresSameNight: Boolean(arrival.requiresSameNight),
    storyEventId: arrival.storyEventId,
    introNodeId: arrival.introNodeId,
    handoverNodePrefix: arrival.handoverNodePrefix,
    commissionBriefId: arrival.commissionBriefId,
  };
}

export function createOrderFromDevice(params: {
  orderId: string;
  customerId: string;
  customerName: string;
  deviceId: string;
  dueDay: number;
  isDiscounted?: boolean;
  discountRate?: number;
  isCarryOver?: boolean;
  isWarrantyReturn?: boolean;
  isStormPayBonus?: boolean;
  storyEventId?: string;
  initialDustDelta?: number;
  varietyContext?: VarietySelectionContext;
}): RepairOrder {
  const blueprint = DEVICES[params.deviceId] ?? Object.values(DEVICES)[0];

  const modules: RepairModule[] = params.varietyContext
    ? selectVariedModulesForOrder({
        deviceId: blueprint.id,
        baseModules: blueprint.modules,
        context: params.varietyContext,
      })
    : blueprint.modules.map((mod) => ({
        id: mod.id,
        label: mod.label,
        type: mod.type,
        position: { ...mod.position },
        requiredPart: mod.requiredPart,
        difficulty: mod.difficulty,
        isDiagnosed: false,
        isCompleted: false,
        accuracyScore: 0,
      }));

  const partSet = new Set(blueprint.estimatedParts);
  for (const mod of modules) {
    if (mod.requiredPart) partSet.add(mod.requiredPart);
  }

  return {
    orderId: params.orderId,
    customerId: params.customerId,
    customerName: params.customerName,
    deviceId: blueprint.id,
    deviceName: blueprint.name,
    tier: blueprint.tier,
    basePay: params.isWarrantyReturn ? 0 : blueprint.basePay,
    dueDay: params.dueDay,
    screwsTotal: blueprint.screwsTotal,
    screwsRemoved: 0,
    dustLevel: clamp(blueprint.initialDust + (params.initialDustDelta ?? 0), 0, 100),
    overheatCount: 0,
    modules,
    status: 'IN_PROGRESS',
    symptomText: blueprint.symptomText,
    estimatedParts: Array.from(partSet),
    partsUsed: [],
    isDiscounted: Boolean(params.isDiscounted),
    discountRate: params.discountRate,
    isCarryOver: Boolean(params.isCarryOver),
    isWarrantyReturn: Boolean(params.isWarrantyReturn),
    isStormPayBonus: Boolean(params.isStormPayBonus),
    storyEventId: params.storyEventId,
    powerTested: false,
  };
}

export function getGameMinutesPerRealSecond(viewMode: ViewMode, zenMode: boolean): number {
  if (viewMode === 'WORKBENCH' && zenMode) {
    return 0;
  }
  const counterRate = 60 / TIME_BALANCE.realSecondsPerGameHourCounter;
  if (viewMode === 'WORKBENCH') {
    return counterRate * TIME_BALANCE.workbenchTimeScale;
  }
  return counterRate;
}

export function canEnqueueCustomer(queue: readonly QueueCustomer[]): boolean {
  return queue.length < TIME_BALANCE.maxQueueSize;
}

export function tickPatienceQueue(
  queue: readonly QueueCustomer[],
  deltaRealSeconds: number,
  viewMode: ViewMode,
  zenMode: boolean,
  freezeQueueId?: string | null
): {
  nextQueue: QueueCustomer[];
  timedOutCount: number;
} {
  if (zenMode || queue.length === 0 || deltaRealSeconds <= 0) {
    return {
      nextQueue: [...queue],
      timedOutCount: 0,
    };
  }

  const rate = viewMode === 'WORKBENCH' ? TIME_BALANCE.workbenchTimeScale : 1;
  const nextQueue: QueueCustomer[] = [];
  let timedOutCount = 0;

  for (const cust of queue) {
    if (freezeQueueId && cust.queueId === freezeQueueId) {
      nextQueue.push(cust);
      continue;
    }
    const nextPatience = cust.patience - deltaRealSeconds * rate;
    if (nextPatience <= 0) {
      timedOutCount += 1;
    } else {
      nextQueue.push({
        ...cust,
        patience: nextPatience,
      });
    }
  }

  return { nextQueue, timedOutCount };
}
