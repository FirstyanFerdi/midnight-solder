import { DECOR_BALANCE } from '../data/balance';
import { DECOR_BY_ID, DECOR_ITEMS } from '../data/decorations';
import { DecorSlot, DecorSlotsState } from '../types/game';
import { clamp } from '../utils/math';

export interface ComputedDecorBuffs {
  startingFocusBonus: number;
  patienceBonus: number;
}

/**
 * Menghitung bonus pasif total dari dekorasi yang sedang terpasang di 6 slot,
 * dengan batas maksimum agar keseimbangan ekonomi tetap aman.
 */
export function computeDecorBuffs(slots: DecorSlotsState): ComputedDecorBuffs {
  let rawFocus = 0;
  let rawPatience = 0;

  for (const itemId of Object.values(slots)) {
    if (!itemId) continue;
    const item = DECOR_BY_ID[itemId];
    if (!item) continue;
    rawFocus += item.focusBonus ?? 0;
    rawPatience += item.patienceBonus ?? 0;
  }

  return {
    startingFocusBonus: clamp(rawFocus, 0, DECOR_BALANCE.maxStartingFocusBonus),
    patienceBonus: Math.round(clamp(rawPatience, 0, DECOR_BALANCE.maxPatienceBonus) * 1000) / 1000,
  };
}

export function equipDecorItem(
  slots: DecorSlotsState,
  ownedDecor: readonly string[],
  itemId: string | null,
  targetSlot: DecorSlot
): { ok: boolean; nextSlots: DecorSlotsState; error?: string } {
  if (itemId === null) {
    return {
      ok: true,
      nextSlots: { ...slots, [targetSlot]: null },
    };
  }

  const item = DECOR_BY_ID[itemId];
  if (!item) {
    return { ok: false, nextSlots: slots, error: 'Item dekorasi tidak dikenal.' };
  }
  if (item.slot !== targetSlot) {
    return { ok: false, nextSlots: slots, error: 'Item ini tidak cocok untuk slot tersebut.' };
  }
  if (!ownedDecor.includes(itemId)) {
    return { ok: false, nextSlots: slots, error: 'Item dekorasi belum dimiliki.' };
  }

  return {
    ok: true,
    nextSlots: {
      ...slots,
      [targetSlot]: itemId,
    },
  };
}

export function validateDecorRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (DECOR_ITEMS.length < 24) {
    errors.push(`Jumlah dekorasi minimal 24, saat ini ${DECOR_ITEMS.length}.`);
  }
  const ids = new Set<string>();
  for (const item of DECOR_ITEMS) {
    if (ids.has(item.id)) errors.push(`ID dekorasi duplikat: ${item.id}`);
    ids.add(item.id);
    if (!item.name.trim() || !item.description.trim()) {
      errors.push(`Dekorasi ${item.id} memiliki teks kosong.`);
    }
  }
  return { valid: errors.length === 0, errors };
}
