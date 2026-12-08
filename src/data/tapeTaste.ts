import { TapeTasteProfile } from '../types/game';

export const MAIN_CAST_TASTE_PROFILES: Record<string, TapeTasteProfile> = {
  char_sari: {
    targetId: 'char_sari',
    preferredMoods: ['HANGAT', 'CERIA'],
    preferredTempoRange: [74, 84],
    preferredInstruments: ['RHODES', 'PLUCK'],
    minRainLevel: 1,
    preferredWobbleRange: [0, 2],
    hintText: 'Bu Sari menyukai kaset bertempo sedang-hangat dengan nuansa kedai kopi sore.',
  },
  char_hendra: {
    targetId: 'char_hendra',
    preferredMoods: ['SENDU', 'HANGAT'],
    preferredTempoRange: [68, 76],
    preferredInstruments: ['RHODES', 'PAD'],
    minRainLevel: 1,
    preferredWobbleRange: [1, 3],
    hintText: 'Pak Hendra menyukai tempo lambat penuh nostalgia vinyl dan gema studio lama.',
  },
  char_mira: {
    targetId: 'char_mira',
    preferredMoods: ['HANGAT', 'SENDU'],
    preferredTempoRange: [76, 86],
    preferredInstruments: ['PLUCK', 'RHODES'],
    preferredWobbleRange: [1, 2],
    hintText: 'Mira jatuh hati pada petikan lo-fi akustik dengan swing halus buat menemani skripsi.',
  },
  char_raka: {
    targetId: 'char_raka',
    preferredMoods: ['CERIA', 'MISTERIUS'],
    preferredTempoRange: [80, 92],
    preferredInstruments: ['PLUCK', 'RHODES'],
    maxRainLevel: 2,
    preferredWobbleRange: [0, 1],
    hintText: 'Raka lebih cocok dengan ketukan cepat bertenaga dan minim distorsi kaset.',
  },
  char_k: {
    targetId: 'char_k',
    preferredMoods: ['MISTERIUS', 'SENDU'],
    preferredTempoRange: [68, 78],
    preferredInstruments: ['PAD'],
    minRainLevel: 2,
    preferredWobbleRange: [1, 3],
    hintText: 'K menyukai harmoni Dorian berkabut, hujan deras, dan synth pad atmosferik.',
  },
};

export const GENERIC_TASTE_ARCHETYPES: Record<string, TapeTasteProfile> = {
  WARM: {
    targetId: 'WARM',
    preferredMoods: ['HANGAT', 'CERIA'],
    preferredTempoRange: [74, 86],
    preferredInstruments: ['RHODES', 'PLUCK'],
    hintText: 'Suka irama hangat ramah telinga.',
  },
  RAINY: {
    targetId: 'RAINY',
    preferredMoods: ['SENDU', 'MISTERIUS'],
    preferredTempoRange: [68, 78],
    preferredInstruments: ['PAD', 'RHODES'],
    minRainLevel: 2,
    hintText: 'Suka suara hujan deras dan nada pelan.',
  },
};

export function getTapeTasteProfile(customerId: string): TapeTasteProfile {
  if (MAIN_CAST_TASTE_PROFILES[customerId]) {
    return MAIN_CAST_TASTE_PROFILES[customerId];
  }
  const hash = customerId
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return hash % 2 === 0
    ? GENERIC_TASTE_ARCHETYPES.WARM
    : GENERIC_TASTE_ARCHETYPES.RAINY;
}
