import { NIGHT_CARDS, NIGHT_CARDS_BY_ID } from '../data/nightCards';
import { NightCardDefinition, NightCardModifiers } from '../types/game';
import { createSeededRng } from '../utils/rng';

export function drawNightCardOffers(
  seed: number,
  day: number,
  count = 3
): NightCardDefinition[] {
  const rng = createSeededRng(seed + day * 1493 + 31);
  const pool = [...NIGHT_CARDS];
  const picked: NightCardDefinition[] = [];

  while (picked.length < count && pool.length > 0) {
    const idx = Math.floor(rng() * pool.length) % pool.length;
    picked.push(pool.splice(idx, 1)[0]);
  }
  return picked;
}

export function getNightCardModifiers(
  cardId: string | null | undefined
): Required<NightCardModifiers> {
  const mods = cardId ? NIGHT_CARDS_BY_ID[cardId]?.modifiers : undefined;
  return {
    tipMultiplierDelta: mods?.tipMultiplierDelta ?? 0,
    patienceMultiplierDelta: mods?.patienceMultiplierDelta ?? 0,
    junkExtraItems: mods?.junkExtraItems ?? 0,
    initialDustDelta: mods?.initialDustDelta ?? 0,
    customerCountDelta: mods?.customerCountDelta ?? 0,
    focusDecayMultiplier: mods?.focusDecayMultiplier ?? 1,
    servicePayMultiplierDelta: mods?.servicePayMultiplierDelta ?? 0,
    xpMultiplierDelta: mods?.xpMultiplierDelta ?? 0,
  };
}

/**
 * Simulasi keseimbangan sederhana per kartu malam:
 * menghitung nilai keuntungan vs nilai pengorbanan untuk memastikan tidak ada kartu dominan sepihak.
 */
export function simulateCardBalanceScore(card: NightCardDefinition): {
  upsideScore: number;
  downsideScore: number;
  netScore: number;
} {
  const m = card.modifiers;
  let upsideScore = 0;
  let downsideScore = 0;

  const evalMetric = (val: number) => {
    if (val > 0) upsideScore += val;
    else if (val < 0) downsideScore += Math.abs(val);
  };

  evalMetric((m.tipMultiplierDelta ?? 0) * 100);
  evalMetric((m.servicePayMultiplierDelta ?? 0) * 140);
  evalMetric((m.patienceMultiplierDelta ?? 0) * 80);
  evalMetric((m.xpMultiplierDelta ?? 0) * 70);
  evalMetric((m.customerCountDelta ?? 0) * 14);
  evalMetric((m.junkExtraItems ?? 0) * 12);
  evalMetric(-(m.initialDustDelta ?? 0) * 0.9);

  if (m.focusDecayMultiplier !== undefined && m.focusDecayMultiplier !== 1) {
    const focusBenefit = (1 - m.focusDecayMultiplier) * 55;
    evalMetric(focusBenefit);
  }

  return {
    upsideScore: Math.round(upsideScore * 10) / 10,
    downsideScore: Math.round(downsideScore * 10) / 10,
    netScore: Math.round((upsideScore - downsideScore) * 10) / 10,
  };
}
