import { MIXTAPE_BALANCE } from '../data/balance';
import {
  DEFAULT_MIXTAPE_PARAMS,
  MIXTAPE_BASS_PATTERNS,
  MIXTAPE_DRUM_PATTERNS,
  MIXTAPE_INSTRUMENTS,
  MIXTAPE_MOOD_ORDER,
  MIXTAPE_PROGRESSIONS,
  MOOD_SCALES,
} from '../data/mixtapePresets';
import {
  MixtapeBassPattern,
  MixtapeMood,
  MixtapeParams,
  TapeTasteProfile,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';
import { GeneratedDrumHit, GeneratedMusicBar, GeneratedNoteEvent } from './MusicGenerator';

export interface GeneratedMixtapeTrack {
  params: MixtapeParams;
  scalePitchClasses: number[];
  bars: GeneratedMusicBar[];
  stepsPerBar: number;
}

const CROCKFORD_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const CODE_VERSION = 1;
const PAYLOAD_BYTES = 8; // 7 data bytes + 1 CRC-8 = 64 bits -> 13 Base32 chars

export function getScalePitchClasses(keyRoot: number, mood: MixtapeMood): number[] {
  const root = ((Math.round(keyRoot) % 12) + 12) % 12;
  const intervals = MOOD_SCALES[mood].intervals;
  return intervals.map((step) => (root + step) % 12);
}

function snapMidiToScale(midi: number, scalePitchClasses: readonly number[]): number {
  const pc = ((midi % 12) + 12) % 12;
  if (scalePitchClasses.includes(pc)) return midi;
  for (let delta = 1; delta <= 6; delta += 1) {
    if (scalePitchClasses.includes((pc + delta) % 12)) return midi + delta;
    if (scalePitchClasses.includes((pc - delta + 12) % 12)) return midi - delta;
  }
  return midi;
}

function normalizeMixtapeParams(input: Partial<MixtapeParams>): MixtapeParams {
  const tempo = clamp(Math.round(input.tempo ?? DEFAULT_MIXTAPE_PARAMS.tempo), MIXTAPE_BALANCE.minTempo, MIXTAPE_BALANCE.maxTempo);
  const snappedTempo =
    MIXTAPE_BALANCE.minTempo +
    Math.round((tempo - MIXTAPE_BALANCE.minTempo) / MIXTAPE_BALANCE.tempoStep) *
      MIXTAPE_BALANCE.tempoStep;
  return {
    tempo: clamp(snappedTempo, MIXTAPE_BALANCE.minTempo, MIXTAPE_BALANCE.maxTempo),
    swing: clamp(Math.round(input.swing ?? DEFAULT_MIXTAPE_PARAMS.swing), 0, 40),
    mood: MIXTAPE_MOOD_ORDER.includes(input.mood ?? 'HANGAT')
      ? (input.mood as MixtapeMood)
      : 'HANGAT',
    keyRoot: ((Math.round(input.keyRoot ?? 0) % 12) + 12) % 12,
    progressionId: MIXTAPE_PROGRESSIONS.some((p) => p.id === input.progressionId)
      ? (input.progressionId as string)
      : MIXTAPE_PROGRESSIONS[0].id,
    instrument: MIXTAPE_INSTRUMENTS.some((i) => i.id === input.instrument)
      ? input.instrument!
      : 'RHODES',
    bassPattern: MIXTAPE_BASS_PATTERNS.some((b) => b.id === input.bassPattern)
      ? input.bassPattern!
      : 'WARM_ROOT',
    drumPattern: MIXTAPE_DRUM_PATTERNS.some((d) => d.id === input.drumPattern)
      ? input.drumPattern!
      : 'RAIN_BRUSH',
    melodyDensity: clamp(Math.round(input.melodyDensity ?? 2), 0, 3) as 0 | 1 | 2 | 3,
    chordDensity: clamp(Math.round(input.chordDensity ?? 2), 0, 3) as 0 | 1 | 2 | 3,
    barCount: input.barCount === 8 ? 8 : 4,
    rainLevel: clamp(Math.round(input.rainLevel ?? 2), 0, 3) as 0 | 1 | 2 | 3,
    vinylCrackle: clamp(Math.round(input.vinylCrackle ?? 1), 0, 3) as 0 | 1 | 2 | 3,
    tapeWobble: clamp(Math.round(input.tapeWobble ?? 1), 0, 3) as 0 | 1 | 2 | 3,
    reverbLevel: clamp(Math.round(input.reverbLevel ?? 2), 0, 3) as 0 | 1 | 2 | 3,
    hasMiraGuitarLayer: Boolean(input.hasMiraGuitarLayer),
  };
}

/**
 * Menghasilkan trek penuh (4 atau 8 bar) secara deterministik dan murni dalam tangga nada mood.
 */
export function generateTrack(
  rawParams: MixtapeParams,
  seedOffset = 0
): GeneratedMixtapeTrack {
  const params = normalizeMixtapeParams(rawParams);
  const scalePitchClasses = getScalePitchClasses(params.keyRoot, params.mood);
  const progSpec =
    MIXTAPE_PROGRESSIONS.find((p) => p.id === params.progressionId) ?? MIXTAPE_PROGRESSIONS[0];
  const drumSpec =
    MIXTAPE_DRUM_PATTERNS.find((d) => d.id === params.drumPattern) ?? MIXTAPE_DRUM_PATTERNS[0];

  const baseOctMidi = 60 + params.keyRoot; // C4..B4
  const stepsPerBar = 8;
  const bars: GeneratedMusicBar[] = [];
  let prevMelodyMidi = baseOctMidi + 7;

  const chordStepPlans: Record<0 | 1 | 2 | 3, number[]> = {
    0: [0], // Selalu ada akord lembut pembuka bar agar tidak sunyi > 2 bar
    1: [0],
    2: [0, 4],
    3: [0, 3, 6],
  };

  const melodyStepPools: Record<0 | 1 | 2 | 3, number[]> = {
    0: [0],
    1: [0, 4],
    2: [0, 2, 4, 6],
    3: [0, 1, 2, 4, 5, 6, 7],
  };

  for (let barIdx = 0; barIdx < params.barCount; barIdx += 1) {
    const degIdx = progSpec.degrees[barIdx % progSpec.degrees.length] % scalePitchClasses.length;
    const chordRootPc = scalePitchClasses[degIdx];
    const thirdPc = scalePitchClasses[(degIdx + 2) % scalePitchClasses.length];
    const fifthPc = scalePitchClasses[(degIdx + 4) % scalePitchClasses.length];
    const seventhPc = scalePitchClasses[(degIdx + 6) % scalePitchClasses.length];

    const rootBassMidi = snapMidiToScale(36 + chordRootPc, scalePitchClasses);
    const fifthBassMidi = snapMidiToScale(48 + fifthPc, scalePitchClasses);

    // 1. Akord
    const chordVoicing = [
      snapMidiToScale(baseOctMidi - (baseOctMidi % 12) + chordRootPc, scalePitchClasses),
      snapMidiToScale(baseOctMidi - (baseOctMidi % 12) + thirdPc, scalePitchClasses),
      snapMidiToScale(baseOctMidi - (baseOctMidi % 12) + fifthPc, scalePitchClasses),
    ];
    if (params.chordDensity >= 2) {
      chordVoicing.push(
        snapMidiToScale(baseOctMidi - (baseOctMidi % 12) + seventhPc + 12, scalePitchClasses)
      );
    }

    const chordNotes: GeneratedNoteEvent[] = [];
    for (const st of chordStepPlans[params.chordDensity]) {
      const vel = params.chordDensity === 0 ? 0.24 : 0.36;
      for (const midi of chordVoicing) {
        chordNotes.push({
          step: st,
          durationSteps: params.chordDensity === 3 ? 2 : 4,
          midi: snapMidiToScale(midi, scalePitchClasses),
          velocity: vel,
        });
      }
    }

    // 2. Bas sesuai pola
    const bassNotes: GeneratedNoteEvent[] = buildBassNotes(
      params.bassPattern,
      rootBassMidi,
      fifthBassMidi,
      scalePitchClasses
    );

    // 3. Drum sesuai pola
    const drumHits: GeneratedDrumHit[] = [];
    for (const k of drumSpec.kicks) drumHits.push({ step: k, kind: 'KICK', velocity: 0.52 });
    for (const s of drumSpec.snares) drumHits.push({ step: s, kind: 'SNARE', velocity: 0.4 });
    for (const h of drumSpec.hats) drumHits.push({ step: h, kind: 'HAT', velocity: 0.2 });

    // 4. Melodi dengan voice-leading ketat dalam tangga nada & rentang [root+12-5 .. root+12+12]
    const rng = createSeededRng(
      17 +
        seedOffset * 97 +
        barIdx * 401 +
        params.keyRoot * 31 +
        params.tempo * 13 +
        progSpec.id.length * 19
    );
    const melodyNotes: GeneratedNoteEvent[] = [];
    const lowBound = baseOctMidi + 12 - 5;
    const highBound = baseOctMidi + 12 + 12;
    const scaleOctaveCandidates: number[] = [];
    for (let m = lowBound; m <= highBound; m += 1) {
      if (scalePitchClasses.includes(((m % 12) + 12) % 12)) {
        scaleOctaveCandidates.push(m);
      }
    }

    const melSteps = melodyStepPools[params.melodyDensity];
    for (const st of melSteps) {
      if (params.melodyDensity === 0 && barIdx % 2 === 1) continue;
      if (st === 0 || rng() < 0.78) {
        // Pilih nada terdekat untuk voice leading mulus
        const near = scaleOctaveCandidates.filter(
          (m) => Math.abs(m - prevMelodyMidi) <= 7
        );
        const pool = near.length > 0 ? near : scaleOctaveCandidates;
        const picked =
          pool[Math.floor(rng() * pool.length) % Math.max(1, pool.length)] ??
          snapMidiToScale(baseOctMidi + 12, scalePitchClasses);
        prevMelodyMidi = picked;
        melodyNotes.push({
          step: st,
          durationSteps: params.melodyDensity >= 2 ? 2 : 3,
          midi: picked,
          velocity: params.melodyDensity === 0 ? 0.28 : 0.44,
        });
      }
    }

    bars.push({
      stepCount: stepsPerBar,
      chordNotes,
      bassNotes,
      drumHits,
      melodyNotes,
      densityGainMultiplier: 1,
    });
  }

  return { params, scalePitchClasses, bars, stepsPerBar };
}

function buildBassNotes(
  pattern: MixtapeBassPattern,
  rootMidi: number,
  fifthMidi: number,
  scalePitchClasses: readonly number[]
): GeneratedNoteEvent[] {
  const safeRoot = snapMidiToScale(rootMidi, scalePitchClasses);
  const safeFifth = snapMidiToScale(fifthMidi - 12, scalePitchClasses);
  const octUp = snapMidiToScale(safeRoot + 12, scalePitchClasses);
  const walkMid = snapMidiToScale(safeRoot + 4, scalePitchClasses);

  switch (pattern) {
    case 'WARM_ROOT':
      return [
        { step: 0, durationSteps: 4, midi: safeRoot, velocity: 0.5 },
        { step: 4, durationSteps: 3, midi: safeFifth, velocity: 0.42 },
      ];
    case 'WALKING':
      return [
        { step: 0, durationSteps: 2, midi: safeRoot, velocity: 0.5 },
        { step: 2, durationSteps: 2, midi: walkMid, velocity: 0.42 },
        { step: 4, durationSteps: 2, midi: safeFifth, velocity: 0.46 },
        { step: 6, durationSteps: 2, midi: octUp, velocity: 0.4 },
      ];
    case 'OCTAVE_PULSE':
      return [
        { step: 0, durationSteps: 2, midi: safeRoot, velocity: 0.52 },
        { step: 3, durationSteps: 2, midi: octUp, velocity: 0.4 },
        { step: 4, durationSteps: 2, midi: safeRoot, velocity: 0.48 },
        { step: 6, durationSteps: 2, midi: octUp, velocity: 0.38 },
      ];
    case 'SUB_HOLD':
    default:
      return [{ step: 0, durationSteps: 7, midi: safeRoot, velocity: 0.54 }];
  }
}

// ============================================================
// Kode Berbagi MSTAPE- (+ kompatibilitas KKTAPE-) — Crockford Base32 + CRC-8
// ============================================================
function crc8(bytes: readonly number[]): number {
  let crc = 0;
  for (const b of bytes) {
    crc ^= b & 0xff;
    for (let i = 0; i < 8; i += 1) {
      crc = (crc & 0x80) !== 0 ? ((crc << 1) ^ 0x07) & 0xff : (crc << 1) & 0xff;
    }
  }
  return crc;
}

export function encodeMixtapeCode(rawParams: MixtapeParams): string {
  const p = normalizeMixtapeParams(rawParams);
  const moodIdx = Math.max(0, MIXTAPE_MOOD_ORDER.indexOf(p.mood));
  const instIdx = Math.max(
    0,
    MIXTAPE_INSTRUMENTS.findIndex((i) => i.id === p.instrument)
  );
  const progIdx = Math.max(
    0,
    MIXTAPE_PROGRESSIONS.findIndex((pr) => pr.id === p.progressionId)
  );
  const bassIdx = Math.max(
    0,
    MIXTAPE_BASS_PATTERNS.findIndex((b) => b.id === p.bassPattern)
  );
  const drumIdx = Math.max(
    0,
    MIXTAPE_DRUM_PATTERNS.findIndex((d) => d.id === p.drumPattern)
  );

  const bytes = new Array<number>(PAYLOAD_BYTES).fill(0);
  bytes[0] = CODE_VERSION;
  bytes[1] =
    ((p.tempo - MIXTAPE_BALANCE.minTempo) & 0x1f) |
    (p.barCount === 8 ? 0x20 : 0) |
    (p.hasMiraGuitarLayer ? 0x40 : 0);
  bytes[2] = p.swing & 0x3f;
  bytes[3] = (moodIdx & 0x03) | ((p.keyRoot & 0x0f) << 2) | ((instIdx & 0x03) << 6);
  bytes[4] = (progIdx & 0x0f) | ((bassIdx & 0x03) << 4) | ((p.melodyDensity & 0x03) << 6);
  bytes[5] = (drumIdx & 0x0f) | ((p.chordDensity & 0x03) << 4);
  bytes[6] =
    (p.rainLevel & 0x03) |
    ((p.vinylCrackle & 0x03) << 2) |
    ((p.tapeWobble & 0x03) << 4) |
    ((p.reverbLevel & 0x03) << 6);
  bytes[7] = crc8(bytes.slice(0, 7));

  // Encode 64 bits -> 13 chars Base32 (5 bits/char, high-bit padded 0)
  let bitBuf = 0;
  let bitCount = 0;
  let encoded = '';
  for (const b of bytes) {
    bitBuf = (bitBuf << 8) | (b & 0xff);
    bitCount += 8;
    while (bitCount >= 5) {
      bitCount -= 5;
      encoded += CROCKFORD_ALPHABET[(bitBuf >> bitCount) & 0x1f];
    }
  }
  if (bitCount > 0) {
    encoded += CROCKFORD_ALPHABET[(bitBuf << (5 - bitCount)) & 0x1f];
  }

  return `MSTAPE-${encoded.slice(0, 5)}-${encoded.slice(5, 10)}-${encoded.slice(10, 13)}`;
}

export type DecodeMixtapeResult =
  | { ok: true; params: MixtapeParams }
  | { ok: false; error: string };

export function decodeMixtapeCode(rawInput: unknown): DecodeMixtapeResult {
  if (typeof rawInput !== 'string') {
    return { ok: false, error: 'Kode harus berupa teks.' };
  }
  const cleaned = rawInput.trim().toUpperCase();
  let matchedPrefix: 'MSTAPE-' | 'KKTAPE-' | null = null;
  if (cleaned.startsWith('MSTAPE-')) matchedPrefix = 'MSTAPE-';
  else if (cleaned.startsWith('KKTAPE-')) matchedPrefix = 'KKTAPE-';
  if (!matchedPrefix) {
    return { ok: false, error: 'Awali kode kaset dengan MSTAPE- atau KKTAPE-.' };
  }
  const body = cleaned.slice(matchedPrefix.length).replace(/-/g, '').replace(/\s+/g, '');
  if (body.length !== 13) {
    return { ok: false, error: 'Panjang kode kaset tidak sesuai.' };
  }

  let bitBuf = 0;
  let bitCount = 0;
  const bytes: number[] = [];
  for (const ch of body) {
    const val = CROCKFORD_ALPHABET.indexOf(ch);
    if (val === -1) {
      return { ok: false, error: `Karakter tidak valid dalam kode: "${ch}".` };
    }
    bitBuf = (bitBuf << 5) | val;
    bitCount += 5;
    if (bitCount >= 8) {
      bitCount -= 8;
      bytes.push((bitBuf >> bitCount) & 0xff);
    }
  }

  if (bytes.length !== PAYLOAD_BYTES || bitCount !== 1 || (bitBuf & 0x01) !== 0) {
    return { ok: false, error: 'Format bit kode rusak.' };
  }
  if (bytes[0] !== CODE_VERSION) {
    return { ok: false, error: 'Versi kode kaset tidak dikenali.' };
  }
  if (crc8(bytes.slice(0, 7)) !== bytes[7]) {
    return { ok: false, error: 'Checksum kode tidak cocok (ada salah ketik).' };
  }

  const tempoOffset = bytes[1] & 0x1f;
  const tempo = MIXTAPE_BALANCE.minTempo + tempoOffset;
  if (tempo < MIXTAPE_BALANCE.minTempo || tempo > MIXTAPE_BALANCE.maxTempo) {
    return { ok: false, error: 'Tempo di luar batas valid.' };
  }
  const barCount = (bytes[1] & 0x20) !== 0 ? 8 : 4;
  const hasMiraGuitarLayer = (bytes[1] & 0x40) !== 0;

  const swing = bytes[2] & 0x3f;
  if (swing > MIXTAPE_BALANCE.maxSwing) {
    return { ok: false, error: 'Swing di luar batas valid.' };
  }

  const moodIdx = bytes[3] & 0x03;
  const keyRoot = (bytes[3] >> 2) & 0x0f;
  const instIdx = (bytes[3] >> 6) & 0x03;
  if (keyRoot > 11 || instIdx >= MIXTAPE_INSTRUMENTS.length) {
    return { ok: false, error: 'Nada dasar atau instrumen tidak valid.' };
  }

  const progIdx = bytes[4] & 0x0f;
  const bassIdx = (bytes[4] >> 4) & 0x03;
  const melodyDensity = ((bytes[4] >> 6) & 0x03) as 0 | 1 | 2 | 3;
  if (progIdx >= MIXTAPE_PROGRESSIONS.length || bassIdx >= MIXTAPE_BASS_PATTERNS.length) {
    return { ok: false, error: 'Progresi atau pola bas tidak dikenali.' };
  }

  const drumIdx = bytes[5] & 0x0f;
  const chordDensity = ((bytes[5] >> 4) & 0x03) as 0 | 1 | 2 | 3;
  if (drumIdx >= MIXTAPE_DRUM_PATTERNS.length) {
    return { ok: false, error: 'Pola drum tidak dikenali.' };
  }

  const rainLevel = (bytes[6] & 0x03) as 0 | 1 | 2 | 3;
  const vinylCrackle = ((bytes[6] >> 2) & 0x03) as 0 | 1 | 2 | 3;
  const tapeWobble = ((bytes[6] >> 4) & 0x03) as 0 | 1 | 2 | 3;
  const reverbLevel = ((bytes[6] >> 6) & 0x03) as 0 | 1 | 2 | 3;

  return {
    ok: true,
    params: {
      tempo,
      swing,
      mood: MIXTAPE_MOOD_ORDER[moodIdx],
      keyRoot,
      progressionId: MIXTAPE_PROGRESSIONS[progIdx].id,
      instrument: MIXTAPE_INSTRUMENTS[instIdx].id,
      bassPattern: MIXTAPE_BASS_PATTERNS[bassIdx].id,
      drumPattern: MIXTAPE_DRUM_PATTERNS[drumIdx].id,
      melodyDensity,
      chordDensity,
      barCount,
      rainLevel,
      vinylCrackle,
      tapeWobble,
      reverbLevel,
      hasMiraGuitarLayer,
    },
  };
}

// ============================================================
// Pencocokan Selera Pelanggan & Sampul Kaset Prosedural
// ============================================================
export interface TapeTasteEvaluation {
  score: number; // 0..100
  affinityGain: number; // 1..4
  matchedTraits: string[];
}

export function evaluateTapeTasteMatch(
  params: MixtapeParams,
  taste: TapeTasteProfile
): TapeTasteEvaluation {
  let score = 0;
  const matchedTraits: string[] = [];

  // 1. Mood (maks 34 poin)
  if (taste.preferredMoods.includes(params.mood)) {
    score += 34;
    matchedTraits.push(`Nuansa ${MOOD_SCALES[params.mood].label}`);
  } else {
    score += 10;
  }

  // 2. Tempo range (maks 28 poin)
  const [minT, maxT] = taste.preferredTempoRange;
  if (params.tempo >= minT && params.tempo <= maxT) {
    score += 28;
    matchedTraits.push(`Tempo ${params.tempo} BPM`);
  } else {
    const dist = params.tempo < minT ? minT - params.tempo : params.tempo - maxT;
    score += Math.max(4, 28 - dist * 2);
  }

  // 3. Instrumen (maks 20 poin)
  if (taste.preferredInstruments.includes(params.instrument)) {
    score += 20;
    matchedTraits.push(`Suara ${params.instrument}`);
  } else {
    score += 6;
  }

  // 4. Tekstur hujan & wobble (maks 18 poin)
  let texPoints = 18;
  if (typeof taste.minRainLevel === 'number' && params.rainLevel < taste.minRainLevel) {
    texPoints -= (taste.minRainLevel - params.rainLevel) * 5;
  }
  if (typeof taste.maxRainLevel === 'number' && params.rainLevel > taste.maxRainLevel) {
    texPoints -= (params.rainLevel - taste.maxRainLevel) * 5;
  }
  if (taste.preferredWobbleRange) {
    const [minW, maxW] = taste.preferredWobbleRange;
    if (params.tapeWobble < minW || params.tapeWobble > maxW) {
      texPoints -= 5;
    }
  }
  score += clamp(texPoints, 2, 18);

  const clampedScore = clamp(Math.round(score), 0, 100);
  const affinityGain =
    clampedScore >= 82 ? 4 : clampedScore >= 65 ? 3 : clampedScore >= 45 ? 2 : 1;

  return {
    score: clampedScore,
    affinityGain,
    matchedTraits,
  };
}

export interface ProceduralCassetteCover {
  palette: [string, string, string];
  grid: number[][]; // 4 baris x 6 kolom indeks palette (0..2)
  stripeDirection: 'HORIZONTAL' | 'DIAGONAL' | 'CHECKER';
}

export function computeProceduralCoverPattern(
  params: MixtapeParams
): ProceduralCassetteCover {
  const moodPalettes: Record<MixtapeMood, [string, string, string]> = {
    HANGAT: ['#2B1D17', '#F5A623', '#EAE4D3'],
    SENDU: ['#121B2E', '#4EF0D0', '#8EA6C9'],
    CERIA: ['#1B2D26', '#8FD694', '#F5D67B'],
    MISTERIUS: ['#1B1329', '#C89CE8', '#E05A47'],
  };
  const palette = moodPalettes[params.mood];
  const seed =
    params.keyRoot * 37 +
    params.tempo * 11 +
    params.rainLevel * 19 +
    params.instrument.length * 7;
  const rng = createSeededRng(seed);
  const grid: number[][] = [];
  for (let r = 0; r < 4; r += 1) {
    const row: number[] = [];
    for (let c = 0; c < 6; c += 1) {
      const v = rng();
      row.push(v < 0.55 ? 0 : v < 0.85 ? 1 : 2);
    }
    grid.push(row);
  }
  const stripeDirection =
    params.instrument === 'RHODES'
      ? 'HORIZONTAL'
      : params.instrument === 'PLUCK'
        ? 'DIAGONAL'
        : 'CHECKER';
  return { palette, grid, stripeDirection };
}
