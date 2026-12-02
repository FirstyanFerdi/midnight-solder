import { GenericCustomerProfile, getCustomerProfile } from '../data/customers';
import { MICRO_STORIES } from '../data/dialogue/microStories';
import {
  ComponentKey,
  CustomerState,
  QualityTier,
  RepairOrder,
} from '../types/game';
import { clamp } from '../utils/math';

export interface TraitOrderModifiers {
  patienceMultiplier: number;
  extraTipMultiplier: number;
  extraAffinityOnSuccess: number;
}

export function getCustomerTraitModifiers(
  customerId: string,
  order?: RepairOrder,
  resultTier?: QualityTier
): TraitOrderModifiers {
  const profile = getCustomerProfile(customerId);
  const trait = profile.trait;

  let patienceMultiplier = 1;
  let extraTipMultiplier = 0;
  let extraAffinityOnSuccess = 0;

  switch (trait) {
    case 'REWEL':
      patienceMultiplier = 0.8;
      if (resultTier === 'MASTERWORK') extraTipMultiplier = 0.22;
      break;
    case 'DERMAWAN':
      if (resultTier === 'FUNCTIONAL' || resultTier === 'MASTERWORK') {
        extraTipMultiplier = 0.1;
      }
      break;
    case 'TELITI':
      if (
        order &&
        order.dustLevel <= 5 &&
        (resultTier === 'FUNCTIONAL' || resultTier === 'MASTERWORK')
      ) {
        extraTipMultiplier = 0.1;
      }
      break;
    case 'TERBURU':
      patienceMultiplier = 0.85;
      extraAffinityOnSuccess = 1;
      break;
    case 'SANTAI':
      patienceMultiplier = 1.18;
      break;
    case 'NOSTALGIA':
      if (resultTier === 'MASTERWORK') extraTipMultiplier = 0.12;
      break;
    case 'TUKANG_CERITA':
      patienceMultiplier = 1.1;
      break;
    case 'LOYAL':
      extraAffinityOnSuccess = 1;
      break;
    case 'PEMALU':
      patienceMultiplier = 1.05;
      break;
    case 'HEMAT':
      if (order && order.overheatCount === 0 && resultTier !== 'BOTCHED') {
        extraTipMultiplier = 0.05;
      }
      break;
    default:
      break;
  }

  return {
    patienceMultiplier,
    extraTipMultiplier,
    extraAffinityOnSuccess,
  };
}

export interface LoyaltyGiftReward {
  kind: 'PART' | 'COFFEE_BUFF';
  partKey?: ComponentKey;
  amount: number;
  message: string;
}

export interface LoyaltyProgressResult {
  nextAffinity: number;
  giftAt5: LoyaltyGiftReward | null;
  microStoryEntryNodeId: string | null;
  microStoryId: string | null;
  microStoryTitle: string | null;
}

const LOYALTY_GIFTS: readonly LoyaltyGiftReward[] = [
  { kind: 'PART', partKey: 'resistor', amount: 2, message: 'Hadiah Langganan: +2 Resistor bersih!' },
  { kind: 'PART', partKey: 'capacitor', amount: 1, message: 'Hadiah Langganan: +1 Kapasitor cadangan!' },
  { kind: 'COFFEE_BUFF', amount: 1, message: 'Hadiah Langganan: Kopi hangat spesial (+1 hari buff Fokus)!' },
  { kind: 'PART', partKey: 'solderTin', amount: 3, message: 'Hadiah Langganan: +3 Timah Solder!' },
];

export function evaluateGenericCustomerLoyalty(input: {
  customerId: string;
  customerState: CustomerState | undefined;
  resultTier: QualityTier;
  microStoriesSeen: readonly string[];
}): LoyaltyProgressResult {
  const prev = input.customerState;
  if (!prev || prev.isMainCast) {
    return {
      nextAffinity: prev?.affinity ?? 0,
      giftAt5: null,
      microStoryEntryNodeId: null,
      microStoryId: null,
      microStoryTitle: null,
    };
  }

  const traitMods = getCustomerTraitModifiers(input.customerId, undefined, input.resultTier);
  let delta = 0;
  if (input.resultTier === 'MASTERWORK') {
    delta = 2 + traitMods.extraAffinityOnSuccess;
  } else if (input.resultTier === 'FUNCTIONAL') {
    delta = 1 + traitMods.extraAffinityOnSuccess;
  } else if (input.resultTier === 'BOTCHED') {
    delta = -1;
  }

  const nextAffinity = clamp(prev.affinity + delta, 0, 10);
  const giftClaimed = Boolean(prev.flags['loyalty_gift_5']);
  let giftAt5: LoyaltyGiftReward | null = null;

  if (!giftClaimed && nextAffinity >= 5) {
    const hash = input.customerId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    giftAt5 = LOYALTY_GIFTS[hash % LOYALTY_GIFTS.length];
  }

  let microStoryEntryNodeId: string | null = null;
  let microStoryId: string | null = null;
  let microStoryTitle: string | null = null;
  if (
    nextAffinity >= 10 &&
    (input.resultTier === 'FUNCTIONAL' || input.resultTier === 'MASTERWORK')
  ) {
    const eligible = MICRO_STORIES.find(
      (ms) => ms.customerId === input.customerId && !input.microStoriesSeen.includes(ms.id)
    );
    if (eligible) {
      microStoryEntryNodeId = eligible.entryNodeId;
      microStoryId = eligible.id;
      microStoryTitle = eligible.title;
    }
  }

  return {
    nextAffinity,
    giftAt5,
    microStoryEntryNodeId,
    microStoryId,
    microStoryTitle,
  };
}

export function pickCustomerWeightedByLoyalty(
  pool: readonly GenericCustomerProfile[],
  customersState: Record<string, CustomerState> | undefined,
  rng: () => number
): GenericCustomerProfile {
  if (!customersState) {
    return pool[Math.floor(rng() * pool.length) % pool.length];
  }

  const weights = pool.map((c) => {
    const aff = Math.max(0, customersState[c.id]?.affinity ?? 0);
    // Pelanggan langganan (affinity tinggi) makin sering kembali
    return 1 + Math.floor(aff / 2);
  });
  const total = weights.reduce((s, w) => s + w, 0);
  if (total <= 0) return pool[0];

  let roll = rng() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}
