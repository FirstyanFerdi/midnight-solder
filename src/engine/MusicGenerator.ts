import { MUSIC_CASSETTES_BY_ID } from '../data/musicTracks';
import { MusicTrackId, WeatherType } from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';
import { getFlowMusicLayer } from './FlowEngine';

export interface MusicProgression {
  trackId: MusicTrackId;
  tempoBpm: number;
  swingRatio: number;
  rootMidi: number;
  scalePitchClasses: number[]; // nilai 0..11 absolut (mod 12)
  bars: number[][]; // 4 bar masing-masing berisi daftar MIDI chord
}

export interface GeneratedDrumHit {
  step: number; // 0..7
  kind: 'KICK' | 'SNARE' | 'HAT';
  velocity: number;
}

export interface GeneratedNoteEvent {
  step: number; // 0..7
  durationSteps: number;
  midi: number;
  velocity: number;
}

export interface GeneratedMusicBar {
  stepCount: number;
  chordNotes: GeneratedNoteEvent[];
  bassNotes: GeneratedNoteEvent[];
  drumHits: GeneratedDrumHit[];
  melodyNotes: GeneratedNoteEvent[];
  densityGainMultiplier: number;
}

const MAJOR_PROGRESSIONS: readonly (readonly number[])[] = [
  [1, 4, 0, 5], // ii - V - I - vi
  [0, 5, 1, 4], // I - vi - ii - V
  [3, 2, 1, 0], // IV - iii - ii - I
];

const MINOR_PROGRESSIONS: readonly (readonly number[])[] = [
  [0, 5, 2, 6], // i - VI - III - VII
  [1, 4, 0, 5], // ii - v - i - VI
  [0, 3, 4, 0], // i - iv - v - i
];

function snapDegreeToScale(
  rootMidi: number,
  intervals: readonly number[],
  degreeOffset: number
): number {
  const len = intervals.length;
  const octaveOffset = Math.floor(degreeOffset / len);
  const idx = ((degreeOffset % len) + len) % len;
  return rootMidi + octaveOffset * 12 + intervals[idx];
}

export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * Menghasilkan progresi akord 4-bar deterministik dari seed, kaset & cuaca.
 * Tanpa dependensi Web Audio agar bisa di-test murni di Vitest.
 */
export function generateProgression(
  seed: number,
  trackId: MusicTrackId,
  weather: WeatherType
): MusicProgression {
  const spec = MUSIC_CASSETTES_BY_ID[trackId] ?? MUSIC_CASSETTES_BY_ID.hujan_pertama;
  const isStorm = weather === 'THUNDERSTORM';
  const intervals = isStorm ? spec.minorScale : spec.majorScale;
  const rootPc = ((spec.rootMidi % 12) + 12) % 12;
  const scalePitchClasses = intervals.map((iv) => (rootPc + iv) % 12);

  const trackHash = trackId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const rng = createSeededRng(seed + trackHash * 131 + (isStorm ? 77 : 13));

  const templatePool =
    isStorm ||
    trackId === 'neon_basah' ||
    trackId === 'jam_3_pagi' ||
    trackId === 'jam_2_pagi' ||
    trackId === 'fest_panen_hujan'
      ? MINOR_PROGRESSIONS
      : MAJOR_PROGRESSIONS;
  const chosenTemplate = templatePool[Math.floor(rng() * templatePool.length) % templatePool.length];

  // Bangun voicing akord 7th (root, 3rd, 5th, 7th) seluruhnya di dalam tangga nada
  const bars: number[][] = chosenTemplate.map((deg) => [
    snapDegreeToScale(spec.rootMidi, intervals, deg),
    snapDegreeToScale(spec.rootMidi, intervals, deg + 2),
    snapDegreeToScale(spec.rootMidi, intervals, deg + 4),
    snapDegreeToScale(spec.rootMidi, intervals, deg + 6),
  ]);

  const weatherTempoDelta = isStorm ? -5 : weather === 'HEAVY_RAIN' ? -2 : 0;
  const jitter = Math.floor(rng() * 3) - 1;
  const tempoBpm = clamp(spec.baseBpm + weatherTempoDelta + jitter, 68, 82);

  return {
    trackId: spec.id,
    tempoBpm,
    swingRatio: spec.swingRatio,
    rootMidi: spec.rootMidi,
    scalePitchClasses,
    bars,
  };
}

export interface GenerateBarInput {
  seed: number;
  barIndex: number;
  chordMidi: readonly number[];
  scalePitchClasses: readonly number[];
  rootMidi: number;
  flowLevel: number;
  weather: WeatherType;
  clockMinutes: number; // 0..360
}

/**
 * Menghasilkan event satu bar (8 langkah per 8th note) secara deterministik.
 * Menjamin seluruh nada berada di tangga nada dan tidak ada celah hening total.
 */
export function generateBar(input: GenerateBarInput): GeneratedMusicBar {
  const stepCount = 8;
  const rng = createSeededRng(input.seed + input.barIndex * 977 + Math.floor(input.flowLevel) * 19);
  const layer = getFlowMusicLayer(input.flowLevel);
  const isStorm = input.weather === 'THUNDERSTORM';

  // Menjelang 03:00 (clockMinutes 240..360), musik makin jarang dan pelan
  const lateFactor =
    input.clockMinutes <= 240
      ? 1
      : clamp(1 - ((input.clockMinutes - 240) / 120) * 0.45, 0.55, 1);

  // 1. Akord Rhodes selalu mengisi penuh bar agar tidak ada celah tanpa suara
  const safeChord = input.chordMidi.length >= 3 ? input.chordMidi : [input.rootMidi, input.rootMidi + 3, input.rootMidi + 7];
  const chordNotes: GeneratedNoteEvent[] = safeChord.map((midi) => ({
    step: 0,
    durationSteps: 8,
    midi,
    velocity: 0.42 * lateFactor,
  }));

  // 2. Bass sine di ketukan 1 (step 0) dan opsional ketukan 3 (step 4)
  const bassRoot = safeChord[0] - 12;
  const bassFifth = safeChord[2] - 12;
  const bassNotes: GeneratedNoteEvent[] = [
    { step: 0, durationSteps: 4, midi: bassRoot, velocity: 0.62 * lateFactor },
  ];
  if (input.clockMinutes < 315) {
    bassNotes.push({
      step: 4,
      durationSteps: 4,
      midi: bassFifth,
      velocity: 0.52 * lateFactor,
    });
  }

  // 3. Drum aktif mulai Aliran tingkat 2-3 (berkurang saat badai / larut malam)
  const drumHits: GeneratedDrumHit[] = [];
  if (layer === 'DRUMS' || layer === 'MELODY') {
    drumHits.push({ step: 0, kind: 'KICK', velocity: 0.55 * lateFactor });
    if (!isStorm) {
      drumHits.push({ step: 4, kind: 'SNARE', velocity: 0.42 * lateFactor });
    } else if (input.barIndex % 2 === 1) {
      drumHits.push({ step: 4, kind: 'SNARE', velocity: 0.3 * lateFactor });
    }
    if (input.clockMinutes < 300) {
      for (let s = 0; s < stepCount; s += isStorm ? 2 : 1) {
        if (s % 2 === 0 || rng() > 0.35) {
          drumHits.push({ step: s, kind: 'HAT', velocity: 0.22 * lateFactor });
        }
      }
    }
  }

  // 4. Melodi Rhodes aktif mulai Aliran tingkat 4-5; tiap nada dijamin anggota scalePitchClasses
  const melodyNotes: GeneratedNoteEvent[] = [];
  if (layer === 'MELODY') {
    const scaleNotesHigh: number[] = [];
    const baseOct = input.rootMidi + 12;
    for (let m = baseOct - 5; m <= baseOct + 12; m++) {
      const pc = ((m % 12) + 12) % 12;
      if (input.scalePitchClasses.includes(pc)) {
        scaleNotesHigh.push(m);
      }
    }
    const candidateSteps = input.clockMinutes >= 300 ? [0, 5] : [0, 2, 3, 5, 6];
    for (const st of candidateSteps) {
      if (st === 0 || rng() < (isStorm ? 0.5 : 0.72)) {
        const picked =
          scaleNotesHigh[Math.floor(rng() * scaleNotesHigh.length) % Math.max(1, scaleNotesHigh.length)] ??
          input.rootMidi + 12;
        melodyNotes.push({
          step: st,
          durationSteps: 2,
          midi: picked,
          velocity: 0.45 * lateFactor,
        });
      }
    }
  }

  return {
    stepCount,
    chordNotes,
    bassNotes,
    drumHits,
    melodyNotes,
    densityGainMultiplier: lateFactor,
  };
}
