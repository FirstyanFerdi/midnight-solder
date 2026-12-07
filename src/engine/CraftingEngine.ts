import { CRAFTING_BALANCE } from '../data/balance';
import { BLUEPRINTS, BLUEPRINTS_BY_ID, CraftBlueprint } from '../data/blueprints';
import {
  ComponentKey,
  ComponentStock,
  CraftModId,
  CraftQualityTier,
  CraftedItem,
  CustomerState,
  DisplayShelfEntry,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export function isBlueprintUnlockableNow(
  bp: CraftBlueprint,
  params: {
    level: number;
    memoriesUnlockedCount: number;
    customers: Record<string, CustomerState>;
  }
): boolean {
  const r = bp.unlockRule;
  if (r.kind === 'DEFAULT') return true;
  if (r.kind === 'LEVEL') return params.level >= (r.level ?? 1);
  if (r.kind === 'MEMORIES') return params.memoriesUnlockedCount >= (r.memoriesCount ?? 0);
  if (r.kind === 'VENDOR_OR_LEVEL') {
    return typeof r.level === 'number' && params.level >= r.level;
  }
  if (r.kind === 'AFFINITY_OR_LEVEL') {
    const aff = r.customerId ? params.customers[r.customerId]?.affinity ?? 0 : 0;
    const hitAff = aff >= (r.affinity ?? 99);
    const hitLvl = typeof r.level === 'number' && params.level >= r.level;
    return hitAff || hitLvl;
  }
  return false;
}

export function computeUnlockedBlueprints(
  currentUnlocked: readonly string[],
  params: {
    level: number;
    memoriesUnlockedCount: number;
    customers: Record<string, CustomerState>;
  }
): string[] {
  const nextSet = new Set(currentUnlocked);
  for (const bp of BLUEPRINTS) {
    if (isBlueprintUnlockableNow(bp, params)) {
      nextSet.add(bp.id);
    }
  }
  return Array.from(nextSet);
}

export function hasMaterialsForBlueprint(
  bp: CraftBlueprint,
  inventory: ComponentStock,
  rareParts: number
): boolean {
  for (const [k, qty] of Object.entries(bp.materials)) {
    const key = k as ComponentKey;
    if ((inventory[key] ?? 0) < (qty ?? 0)) {
      return false;
    }
  }
  if ((bp.rarePartsRequired ?? 0) > rareParts) {
    return false;
  }
  return true;
}

export function consumeMaterialsForBlueprint(
  bp: CraftBlueprint,
  inventory: ComponentStock,
  rareParts: number
): { nextInventory: ComponentStock; nextRareParts: number } | null {
  if (!hasMaterialsForBlueprint(bp, inventory, rareParts)) return null;
  const nextInventory: ComponentStock = { ...inventory };
  for (const [k, qty] of Object.entries(bp.materials)) {
    const key = k as ComponentKey;
    nextInventory[key] = Math.max(0, (nextInventory[key] ?? 0) - (qty ?? 0));
  }
  const nextRareParts = Math.max(0, rareParts - (bp.rarePartsRequired ?? 0));
  return { nextInventory, nextRareParts };
}

export function computeCraftQualityTier(score: number): CraftQualityTier {
  if (score >= CRAFTING_BALANCE.qualityThresholds.ISTIMEWA) return 'ISTIMEWA';
  if (score >= CRAFTING_BALANCE.qualityThresholds.BAGUS) return 'BAGUS';
  return 'BIASA';
}

export function evaluateCraftOutcome(params: {
  blueprint: CraftBlueprint;
  moduleAccuracies: readonly number[];
  day: number;
  uid: string;
}): CraftedItem {
  const avg =
    params.moduleAccuracies.length > 0
      ? params.moduleAccuracies.reduce((a, b) => a + b, 0) / params.moduleAccuracies.length
      : 70;
  const score = Math.round(clamp(avg, 0, 100));
  const tier = computeCraftQualityTier(score);
  const mult = CRAFTING_BALANCE.sellMultiplierByTier[tier];
  const sellPrice = Math.max(
    10_000,
    Math.round((params.blueprint.baseSellPrice * mult) / 500) * 500
  );

  return {
    uid: params.uid,
    blueprintId: params.blueprint.id,
    name: params.blueprint.name,
    qualityScore: score,
    qualityTier: tier,
    sellPrice,
    createdDay: params.day,
  };
}

export function placeItemOnDisplayShelf(
  shelf: readonly DisplayShelfEntry[],
  craftedUid: string
): DisplayShelfEntry[] {
  const filtered = shelf.filter((e) => e.craftedUid !== craftedUid);
  if (filtered.length >= CRAFTING_BALANCE.maxDisplayShelfSlots) {
    // Ganti slot terakhir jika penuh agar intuitif dan tidak menolak keras
    const withoutLast = filtered.slice(0, CRAFTING_BALANCE.maxDisplayShelfSlots - 1);
    const usedSlots = new Set(withoutLast.map((e) => e.slotIdx));
    let slot = 0;
    while (usedSlots.has(slot)) slot += 1;
    return [...withoutLast, { slotIdx: slot, craftedUid }];
  }

  const used = new Set(filtered.map((e) => e.slotIdx));
  let freeSlot = 0;
  while (used.has(freeSlot) && freeSlot < CRAFTING_BALANCE.maxDisplayShelfSlots) {
    freeSlot += 1;
  }
  return [...filtered, { slotIdx: freeSlot, craftedUid }];
}

export function removeItemFromDisplayShelf(
  shelf: readonly DisplayShelfEntry[],
  craftedUid: string
): DisplayShelfEntry[] {
  return shelf.filter((e) => e.craftedUid !== craftedUid);
}

export function pickDisplayShelfBuyerMatch(params: {
  shelf: readonly DisplayShelfEntry[];
  craftedItems: readonly CraftedItem[];
  customerId: string;
  traitLabel?: string;
  day: number;
  seed: number;
  alreadySoldTonight: number;
}): CraftedItem | null {
  if (params.alreadySoldTonight >= CRAFTING_BALANCE.maxDisplaySalesPerNight) return null;
  if (params.shelf.length === 0) return null;

  const shelfItems = params.shelf
    .map((entry) => params.craftedItems.find((it) => it.uid === entry.craftedUid))
    .filter((it): it is CraftedItem => Boolean(it));
  if (shelfItems.length === 0) return null;

  const rng = createSeededRng(
    params.seed + params.day * 743 + params.customerId.length * 41 + params.alreadySoldTonight * 17
  );

  // Peluang dasar pelanggan tertarik lirik rak pajangan: 45% (lebih tinggi jika cocok favorit/sifat)
  const preferred = shelfItems.find((it) => {
    const bp = BLUEPRINTS_BY_ID[it.blueprintId];
    if (!bp) return false;
    const mainMatch = bp.favoriteOfMainIds.includes(params.customerId);
    const traitMatch = Boolean(params.traitLabel && bp.favoriteTraitLabels.includes(params.traitLabel));
    return mainMatch || traitMatch;
  });

  if (preferred && rng() < 0.72) {
    return preferred;
  }

  if (rng() < 0.35) {
    return shelfItems[Math.floor(rng() * shelfItems.length)] ?? null;
  }
  return null;
}

export function isBlueprintFavoriteForCustomer(
  blueprintId: string,
  customerId: string,
  traitLabel?: string
): boolean {
  const bp = BLUEPRINTS_BY_ID[blueprintId];
  if (!bp) return false;
  if (bp.favoriteOfMainIds.includes(customerId)) return true;
  return Boolean(traitLabel && bp.favoriteTraitLabels.includes(traitLabel));
}

export function computeEquippedCraftBuffs(
  activeBuffIds: readonly string[],
  craftedItems: readonly CraftedItem[]
): {
  focusStartBonus: number;
  blackoutExtraSeconds: number;
  patienceBonusRate: number;
  autoDiagnosisHint: boolean;
} {
  let focusStartBonus = 0;
  let blackoutExtraSeconds = 0;
  let patienceBonusRate = 0;
  let autoDiagnosisHint = false;

  // Maksimal 2 item aktif (hanya jika itemnya masih dimiliki pemain)
  const ownedBps = new Set(craftedItems.map((it) => it.blueprintId));
  for (const id of activeBuffIds.slice(0, 2)) {
    if (!ownedBps.has(id)) continue;
    const bp = BLUEPRINTS_BY_ID[id];
    const buff = bp?.benchBuff;
    if (!buff) continue;
    if (buff.kind === 'FOCUS_START') {
      focusStartBonus += buff.value;
    } else if (buff.kind === 'BLACKOUT_HELP') {
      blackoutExtraSeconds += buff.value;
    } else if (buff.kind === 'PATIENCE_TINY') {
      patienceBonusRate += buff.value;
    } else if (buff.kind === 'DIAGNOSIS_HINT') {
      autoDiagnosisHint = true;
    }
  }

  // Tetap dibatasi ketat supaya saldo fokus/kesabaran tetap sehat
  return {
    focusStartBonus: Math.min(6, focusStartBonus),
    blackoutExtraSeconds: Math.min(6, blackoutExtraSeconds),
    patienceBonusRate: Math.min(0.08, patienceBonusRate),
    autoDiagnosisHint,
  };
}

export const CRAFT_MOD_CATALOG: Record<
  CraftModId,
  { id: CraftModId; name: string; badge: string; description: string }
> = {
  LED_WARNA: {
    id: 'LED_WARNA',
    name: 'LED Indikator Hangat',
    badge: 'LED',
    description: 'Menambah pijar LED jingga/cyan hangat pada bodi rakitan.',
  },
  STIKER_KUSTOM: {
    id: 'STIKER_KUSTOM',
    name: 'Stiker Kaleng & Kucing',
    badge: 'STIKER',
    description: 'Stiker tempel gambar Baut dan slogan kecil bengkel.',
  },
  BIP_KUSTOM: {
    id: 'BIP_KUSTOM',
    name: 'Nada Bip 8-Bit',
    badge: 'BIP',
    description: 'Mengganti suara klik awal dengan nada piezo dua nada.',
  },
};

export function applyCosmeticModToItem(item: CraftedItem, mod: CraftModId): CraftedItem {
  return {
    ...item,
    mod,
  };
}

export function toggleCraftBuffSelection(
  activeBuffIds: readonly string[],
  blueprintId: string
): string[] {
  const bp = BLUEPRINTS_BY_ID[blueprintId];
  if (!bp?.benchBuff) return [...activeBuffIds];
  if (activeBuffIds.includes(blueprintId)) {
    return activeBuffIds.filter((id) => id !== blueprintId);
  }
  if (activeBuffIds.length >= 2) {
    return [activeBuffIds[1], blueprintId];
  }
  return [...activeBuffIds, blueprintId];
}

export interface CraftGiftOutcome {
  loved: boolean;
  affinityDelta: number;
  reactionNodeId?: string;
  reactionLine: string;
}

export function evaluateCraftGiftOutcome(params: {
  craftedItem: CraftedItem;
  customerId: string;
  customerName: string;
  traitLabel?: string;
}): CraftGiftOutcome {
  const loved = isBlueprintFavoriteForCustomer(
    params.craftedItem.blueprintId,
    params.customerId,
    params.traitLabel
  );
  const affinityDelta = loved
    ? CRAFTING_BALANCE.giftAffinityBonus.favorite
    : CRAFTING_BALANCE.giftAffinityBonus.normal;

  const mainNodeByCustomer: Record<string, string> = {
    char_sari: 'gift_sari_loved',
    char_hendra: 'gift_hendra_loved',
    char_mira: 'gift_mira_loved',
    char_raka: 'gift_raka_loved',
    char_k: 'gift_k_loved',
  };

  if (loved && mainNodeByCustomer[params.customerId]) {
    return {
      loved: true,
      affinityDelta,
      reactionNodeId: mainNodeByCustomer[params.customerId],
      reactionLine: `${params.customerName} sangat menyukai ${params.craftedItem.name}! (+${affinityDelta} Affinity)`,
    };
  }

  return {
    loved,
    affinityDelta,
    reactionLine: loved
      ? `"Wah, pas banget nih buatku! Makasih banyak buat ${params.craftedItem.name}!" (+${affinityDelta} Affinity)`
      : `"Eh, repot-repot banget kasih ${params.craftedItem.name}. Makasih ya!" (+${affinityDelta} Affinity)`,
  };
}
