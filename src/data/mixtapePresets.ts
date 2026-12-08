import {
  GameState,
  MixtapeBassPattern,
  MixtapeDrumPattern,
  MixtapeInstrument,
  MixtapeMood,
  MixtapeParams,
  MixtapeStickerId,
} from '../types/game';

export const NOTE_NAMES: readonly string[] = [
  'C',
  'C#',
  'D',
  'D#',
  'E',
  'F',
  'F#',
  'G',
  'G#',
  'A',
  'A#',
  'B',
];

export const MOOD_SCALES: Record<
  MixtapeMood,
  { label: string; description: string; intervals: readonly number[] }
> = {
  HANGAT: {
    label: 'Hangat',
    description: 'Tangga nada mayor lembut untuk malam gerimis yang tenang.',
    intervals: [0, 2, 4, 5, 7, 9, 11],
  },
  SENDU: {
    label: 'Sendu',
    description: 'Tangga nada minor melankolis cocok dengan kaca jendela berembun.',
    intervals: [0, 2, 3, 5, 7, 8, 10],
  },
  CERIA: {
    label: 'Ceria',
    description: 'Nuansa Mixolydian ringan penuh harapan menjelang pagi.',
    intervals: [0, 2, 4, 5, 7, 9, 10],
  },
  MISTERIUS: {
    label: 'Misterius',
    description: 'Tangga nada Dorian berbayang untuk gelombang radio tengah malam.',
    intervals: [0, 2, 3, 5, 7, 9, 10],
  },
};

export const MIXTAPE_MOOD_ORDER: readonly MixtapeMood[] = [
  'HANGAT',
  'SENDU',
  'CERIA',
  'MISTERIUS',
];

export interface ProgressionPresetSpec {
  id: string;
  label: string;
  moodTag: MixtapeMood;
  /** Offset semitone relatif terhadap root dalam skala modal */
  degrees: readonly [number, number, number, number];
  unlockRule?: {
    label: string;
    minLevel?: number;
    minMemories?: number;
    minAchievements?: number;
  };
}

export const MIXTAPE_PROGRESSIONS: readonly ProgressionPresetSpec[] = [
  {
    id: 'prog_hujan_awal',
    label: 'Hujan Pertama (I - IV - V - I)',
    moodTag: 'HANGAT',
    degrees: [0, 3, 4, 0],
  },
  {
    id: 'prog_kopi_hangat',
    label: 'Kopi Tubruk (ii - V - I - vi)',
    moodTag: 'HANGAT',
    degrees: [1, 4, 0, 5],
  },
  {
    id: 'prog_malam_tenang',
    label: 'Teras Sepi (i - VI - III - VII)',
    moodTag: 'SENDU',
    degrees: [0, 5, 2, 6],
  },
  {
    id: 'prog_senja_dorian',
    label: 'Sinyal Gang (i - IV - i - v)',
    moodTag: 'MISTERIUS',
    degrees: [0, 3, 0, 4],
  },
  {
    id: 'prog_pasar_cerah',
    label: 'Lampu Pasar (I - V - vi - IV)',
    moodTag: 'CERIA',
    degrees: [0, 4, 5, 3],
    unlockRule: { label: 'Bengkel Level 2', minLevel: 2 },
  },
  {
    id: 'prog_subuh_blues',
    label: 'Jam 3 Pagi (i - iv - v - i)',
    moodTag: 'SENDU',
    degrees: [0, 3, 4, 0],
    unlockRule: { label: 'Kumpulkan 4 Kenangan', minMemories: 4 },
  },
  {
    id: 'prog_neon_maj9',
    label: 'Neon Basah (IV - V - iii - vi)',
    moodTag: 'HANGAT',
    degrees: [3, 4, 2, 5],
    unlockRule: { label: 'Bengkel Level 3', minLevel: 3 },
  },
  {
    id: 'prog_kenangan_lama',
    label: 'Pita Rekaman 84 (vi - IV - I - V)',
    moodTag: 'SENDU',
    degrees: [5, 3, 0, 4],
    unlockRule: { label: 'Kumpulkan 8 Kenangan', minMemories: 8 },
  },
  {
    id: 'prog_baut_melodi',
    label: 'Langkah Baut (I - iii - IV - ii)',
    moodTag: 'CERIA',
    degrees: [0, 2, 3, 1],
    unlockRule: { label: 'Buka 5 Lencana', minAchievements: 5 },
  },
  {
    id: 'prog_frekuensi_dalam',
    label: 'Gelombang Bawah (i - VII - VI - iv)',
    moodTag: 'MISTERIUS',
    degrees: [0, 6, 5, 3],
    unlockRule: { label: 'Bengkel Level 4', minLevel: 4 },
  },
];

export interface DrumPatternSpec {
  id: MixtapeDrumPattern;
  label: string;
  kicks: readonly number[];
  snares: readonly number[];
  hats: readonly number[];
  unlockRule?: {
    label: string;
    minLevel?: number;
    minMemories?: number;
  };
}

export const MIXTAPE_DRUM_PATTERNS: readonly DrumPatternSpec[] = [
  {
    id: 'RAIN_BRUSH',
    label: 'Sapu Rintik',
    kicks: [0, 3],
    snares: [4],
    hats: [0, 2, 4, 6],
  },
  {
    id: 'DUSTY_BOOM',
    label: 'Ketuk Debu',
    kicks: [0, 5],
    snares: [4],
    hats: [0, 1, 2, 4, 5, 6, 7],
  },
  {
    id: 'VINYL_SHUFFLE',
    label: 'Ayun Piringan',
    kicks: [0, 3, 6],
    snares: [4, 7],
    hats: [0, 2, 3, 4, 6],
  },
  {
    id: 'MINIMAL_TICK',
    label: 'Detak Halus',
    kicks: [0],
    snares: [4],
    hats: [2, 6],
  },
  {
    id: 'MIDNIGHT_TRIP',
    label: 'Tengah Malam',
    kicks: [0, 2, 5],
    snares: [4],
    hats: [1, 3, 5, 7],
    unlockRule: { label: 'Bengkel Level 2', minLevel: 2 },
  },
  {
    id: 'BENGKEL_PULSE',
    label: 'Detak Solder',
    kicks: [0, 4, 6],
    snares: [2, 6],
    hats: [0, 2, 4, 6],
    unlockRule: { label: 'Kumpulkan 4 Kenangan', minMemories: 4 },
  },
  {
    id: 'QUIET_HEART',
    label: 'Sunyi Kedai',
    kicks: [0, 4],
    snares: [],
    hats: [2, 6],
    unlockRule: { label: 'Bengkel Level 3', minLevel: 3 },
  },
  {
    id: 'PASAR_MALAM_SWING',
    label: 'Ayun Pasar Malam',
    kicks: [0, 3, 5],
    snares: [2, 4, 7],
    hats: [0, 1, 3, 4, 6, 7],
    unlockRule: { label: 'Kumpulkan 6 Kenangan', minMemories: 6 },
  },
];

export const MIXTAPE_BASS_PATTERNS: readonly {
  id: MixtapeBassPattern;
  label: string;
}[] = [
  { id: 'WARM_ROOT', label: 'Akar Hangat' },
  { id: 'WALKING', label: 'Bas Berjalan' },
  { id: 'OCTAVE_PULSE', label: 'Denyut Oktaf' },
  { id: 'SUB_HOLD', label: 'Sub Panjang' },
];

export const MIXTAPE_INSTRUMENTS: readonly {
  id: MixtapeInstrument;
  label: string;
}[] = [
  { id: 'RHODES', label: 'Rhodes Hangat' },
  { id: 'PLUCK', label: 'Petik Lo-Fi' },
  { id: 'PAD', label: 'Pad Kaca Kabut' },
];

export const MIXTAPE_LABEL_COLORS: readonly string[] = [
  '#F5A623',
  '#4EF0D0',
  '#E05A47',
  '#8FD694',
  '#C89CE8',
  '#E8D7A5',
];

export const MIXTAPE_STICKERS: readonly { id: MixtapeStickerId; label: string }[] = [
  { id: 'NONE', label: 'Polos' },
  { id: 'BAUT_PAW', label: 'Jejak Baut' },
  { id: 'RAIN_DROP', label: 'Rintik Hujan' },
  { id: 'SOLDER_STAR', label: 'Bintang Timah' },
  { id: 'KEDAI_CUP', label: 'Cangkir Kedai' },
  { id: 'TOWER_SIGNAL', label: 'Menara Sinyal' },
  { id: 'CASSETTE_HEART', label: 'Pita Hati' },
];

export const DEFAULT_MIXTAPE_PARAMS: MixtapeParams = {
  tempo: 76,
  swing: 16,
  mood: 'HANGAT',
  keyRoot: 0,
  progressionId: 'prog_hujan_awal',
  instrument: 'RHODES',
  bassPattern: 'WARM_ROOT',
  drumPattern: 'RAIN_BRUSH',
  melodyDensity: 2,
  chordDensity: 2,
  barCount: 4,
  rainLevel: 2,
  vinylCrackle: 1,
  tapeWobble: 1,
  reverbLevel: 2,
  hasMiraGuitarLayer: false,
};

export function isProgressionUnlocked(
  prog: ProgressionPresetSpec,
  state?: Pick<GameState, 'level' | 'memoriesUnlocked' | 'achievements'>
): boolean {
  if (!prog.unlockRule || !state) return !prog.unlockRule;
  if (prog.unlockRule.minLevel && state.level < prog.unlockRule.minLevel) return false;
  if (
    prog.unlockRule.minMemories &&
    state.memoriesUnlocked.length < prog.unlockRule.minMemories
  ) {
    return false;
  }
  if (
    prog.unlockRule.minAchievements &&
    state.achievements.length < prog.unlockRule.minAchievements
  ) {
    return false;
  }
  return true;
}

export function isDrumPatternUnlocked(
  drum: DrumPatternSpec,
  state?: Pick<GameState, 'level' | 'memoriesUnlocked'>
): boolean {
  if (!drum.unlockRule || !state) return !drum.unlockRule;
  if (drum.unlockRule.minLevel && state.level < drum.unlockRule.minLevel) return false;
  if (
    drum.unlockRule.minMemories &&
    state.memoriesUnlocked.length < drum.unlockRule.minMemories
  ) {
    return false;
  }
  return true;
}
