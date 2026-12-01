import { STORY_BALANCE, TIME_BALANCE } from '../data/balance';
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
} from '../types/game';
import { createSeededRng, pickRandom, randomInt } from '../utils/rng';
import { getScheduledStoryOrders } from './StoryEngine';

/**
 * Menentukan tier perangkat secara deterministik sesuai progresi hari:
 * - Hari 1–3: mayoritas Tier 1 (Hari 1 = 100% T1, Hari 2–3 = 85% T1 / 15% T2)
 * - Hari 4–7: campuran Tier 1–2 (40% T1, 60% T2)
 * - Hari 8+: muncul Tier 3 (20% T1, 45% T2, 35% T3)
 */
export function selectDeviceTierForDay(day: number, rng: () => number): Tier {
  const roll = rng();
  if (day <= 1) {
    return 1;
  }
  if (day <= 3) {
    return roll < 0.85 ? 1 : 2;
  }
  if (day <= 7) {
    return roll < 0.4 ? 1 : 2;
  }
  if (roll < 0.2) return 1;
  if (roll < 0.65) return 2;
  return 3;
}

export function pickDeviceIdByTier(tier: Tier, rng: () => number): string {
  if (tier === 1) return pickRandom(rng, TIER_1_DEVICE_IDS);
  if (tier === 2) return pickRandom(rng, TIER_2_DEVICE_IDS);
  return pickRandom(rng, TIER_3_DEVICE_IDS);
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

  let totalTargetCount = randomInt(
    rng,
    TIME_BALANCE.customersMinPerNight,
    TIME_BALANCE.customersMaxPerNight
  );

  // Buff Bu Sari (Sari_ShopThriving): arus pelanggan +15% peluang tambahan
  if (state?.storyFlags?.[STORY_FLAGS.SARI_SHOP_THRIVING]) {
    if (rng() < STORY_BALANCE.sariShopThrivingFlowBonus) {
      totalTargetCount += 1;
    }
  }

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
  const storyEntries = state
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
      storyEventId: entry.id,
      introNodeId: entry.introNodeId,
      handoverNodePrefix: entry.handoverNodePrefix,
    });
  }

  const genericSlots = Math.max(0, totalTargetCount - storyEntries.length);
  const genericPool = state?.nostalgiaCustomerUnlocked
    ? [...GENERIC_CUSTOMERS, NOSTALGIA_CUSTOMER_PROFILE]
    : GENERIC_CUSTOMERS;

  if (genericSlots > 0) {
    const slotWindow = Math.floor(290 / genericSlots);
    for (let i = 0; i < genericSlots; i++) {
      const slotStart = 10 + i * slotWindow;
      const slotEnd = Math.min(310, slotStart + slotWindow - 10);
      const minute = randomInt(rng, slotStart, Math.max(slotStart, slotEnd));
      const customer = pickRandom(rng, genericPool);
      const tier = selectDeviceTierForDay(day, rng);
      const deviceId = pickDeviceIdByTier(tier, rng);

      arrivals.push({
        minute,
        customerId: customer.id,
        deviceId,
        spawned: false,
        isWarrantyReturn: false,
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
  patienceMultiplier = 1
): QueueCustomer {
  const rng = createSeededRng(seed + day * 101 + index * 37);
  const profile = getCustomerProfile(arrival.customerId);

  let greetingLine: string;
  if (carryOverOrder) {
    greetingLine = pickRandom(rng, profile.pickupLines);
  } else if (arrival.isWarrantyReturn) {
    greetingLine =
      'Maaf mampir lagi, barang kemarin agak kumat lagi nih. Boleh servis ulang garansi?';
  } else {
    greetingLine = pickRandom(rng, profile.greetings);
  }

  const maxPatience = Math.round(TIME_BALANCE.defaultPatienceSeconds * patienceMultiplier);

  return {
    queueId: `q_d${day}_${index}_${arrival.customerId}`,
    customerId: profile.id,
    customerName: profile.name,
    deviceId: carryOverOrder ? carryOverOrder.deviceId : arrival.deviceId,
    patience: maxPatience,
    maxPatience,
    arrivalMinute: arrival.minute,
    greetingLine,
    isPickup: Boolean(carryOverOrder),
    carryOverOrderId: carryOverOrder?.orderId,
    isWarrantyReturn: Boolean(arrival.isWarrantyReturn),
    isStoryCustomer: Boolean(arrival.isStoryCustomer),
    storyEventId: arrival.storyEventId,
    introNodeId: arrival.introNodeId,
    handoverNodePrefix: arrival.handoverNodePrefix,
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
  storyEventId?: string;
}): RepairOrder {
  const blueprint = DEVICES[params.deviceId] ?? Object.values(DEVICES)[0];

  const modules: RepairModule[] = blueprint.modules.map((mod) => ({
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
    dustLevel: blueprint.initialDust,
    overheatCount: 0,
    modules,
    status: 'IN_PROGRESS',
    symptomText: blueprint.symptomText,
    estimatedParts: [...blueprint.estimatedParts],
    partsUsed: [],
    isDiscounted: Boolean(params.isDiscounted),
    discountRate: params.discountRate,
    isCarryOver: Boolean(params.isCarryOver),
    isWarrantyReturn: Boolean(params.isWarrantyReturn),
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
  zenMode: boolean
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
