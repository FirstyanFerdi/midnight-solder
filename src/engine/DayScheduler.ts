import { TIME_BALANCE } from '../data/balance';
import { GENERIC_CUSTOMERS, getCustomerProfile } from '../data/customers';
import { DEVICES, TIER_1_DEVICE_IDS } from '../data/devices';
import {
  QueueCustomer,
  RepairModule,
  RepairOrder,
  ScheduledArrival,
  ViewMode,
} from '../types/game';
import { createSeededRng, pickRandom, randomInt } from '../utils/rng';

export function generateDailyArrivals(day: number, seed: number): ScheduledArrival[] {
  const rng = createSeededRng(seed + day * 7919);
  const count = randomInt(
    rng,
    TIME_BALANCE.customersMinPerNight,
    TIME_BALANCE.customersMaxPerNight
  );

  const arrivals: ScheduledArrival[] = [];
  const slotWindow = Math.floor(300 / count); // rentang 0..300 menit (21:00..02:00)

  for (let i = 0; i < count; i++) {
    const slotStart = 8 + i * slotWindow;
    const slotEnd = Math.min(315, slotStart + slotWindow - 12);
    const minute = randomInt(rng, slotStart, Math.max(slotStart, slotEnd));
    const customer = pickRandom(rng, GENERIC_CUSTOMERS);
    const deviceId = pickRandom(rng, TIER_1_DEVICE_IDS);

    arrivals.push({
      minute,
      customerId: customer.id,
      deviceId,
      spawned: false,
    });
  }

  return arrivals.sort((a, b) => a.minute - b.minute);
}

export function createQueueCustomer(
  arrival: ScheduledArrival,
  day: number,
  seed: number,
  index: number,
  carryOverOrder?: RepairOrder
): QueueCustomer {
  const rng = createSeededRng(seed + day * 101 + index * 37);
  const profile = getCustomerProfile(arrival.customerId);
  const greetingLine = carryOverOrder
    ? pickRandom(rng, profile.pickupLines)
    : pickRandom(rng, profile.greetings);

  return {
    queueId: `q_d${day}_${index}_${arrival.customerId}`,
    customerId: profile.id,
    customerName: profile.name,
    deviceId: carryOverOrder ? carryOverOrder.deviceId : arrival.deviceId,
    patience: TIME_BALANCE.defaultPatienceSeconds,
    maxPatience: TIME_BALANCE.defaultPatienceSeconds,
    arrivalMinute: arrival.minute,
    greetingLine,
    isPickup: Boolean(carryOverOrder),
    carryOverOrderId: carryOverOrder?.orderId,
  };
}

export function createOrderFromDevice(params: {
  orderId: string;
  customerId: string;
  customerName: string;
  deviceId: string;
  dueDay: number;
  isDiscounted?: boolean;
  isCarryOver?: boolean;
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
    basePay: blueprint.basePay,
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
    isCarryOver: Boolean(params.isCarryOver),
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
