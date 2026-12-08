import { describe, expect, it, beforeEach } from 'vitest';
import {
  DEFAULT_MIXTAPE_PARAMS,
  isDrumPatternUnlocked,
  isProgressionUnlocked,
  MIXTAPE_DRUM_PATTERNS,
  MIXTAPE_PROGRESSIONS,
} from '../src/data/mixtapePresets';
import { useGameStore } from '../src/store/useGameStore';
import { getTapeTasteProfile, MAIN_CAST_TASTE_PROFILES } from '../src/data/tapeTaste';
import {
  computeProceduralCoverPattern,
  decodeMixtapeCode,
  encodeMixtapeCode,
  evaluateTapeTasteMatch,
  generateTrack,
  getScalePitchClasses,
} from '../src/engine/MixtapeEngine';
import { MixtapeParams } from '../src/types/game';

describe('MixtapeEngine, Taste Matching & KKTAPE Codec', () => {
  it('generates identical deterministic tracks strictly snapped to the selected mood scale with zero silent bars', () => {
    const custom: MixtapeParams = {
      ...DEFAULT_MIXTAPE_PARAMS,
      mood: 'MISTERIUS',
      keyRoot: 5, // F Dorian
      progressionId: MIXTAPE_PROGRESSIONS[3].id,
      drumPattern: MIXTAPE_DRUM_PATTERNS[2].id,
      barCount: 8,
      melodyDensity: 3,
      chordDensity: 2,
    };

    const trackA = generateTrack(custom, 42);
    const trackB = generateTrack(custom, 42);
    expect(trackA).toEqual(trackB);
    expect(trackA.bars).toHaveLength(8);

    const scaleSet = new Set(getScalePitchClasses(5, 'MISTERIUS'));
    for (const bar of trackA.bars) {
      // Tidak boleh ada bar hening total
      expect(bar.chordNotes.length + bar.bassNotes.length + bar.melodyNotes.length).toBeGreaterThan(0);

      for (const note of [...bar.chordNotes, ...bar.bassNotes, ...bar.melodyNotes]) {
        const pc = ((note.midi % 12) + 12) % 12;
        expect(scaleSet.has(pc)).toBe(true);
      }
    }
  });

  it('round-trips KKTAPE share codes losslessly across diverse parameter combinations', () => {
    const cases: MixtapeParams[] = [
      DEFAULT_MIXTAPE_PARAMS,
      {
        tempo: 68,
        swing: 0,
        mood: 'SENDU',
        keyRoot: 11,
        progressionId: MIXTAPE_PROGRESSIONS[7].id,
        instrument: 'PAD',
        bassPattern: 'SUB_HOLD',
        drumPattern: MIXTAPE_DRUM_PATTERNS[6].id,
        melodyDensity: 0,
        chordDensity: 3,
        barCount: 8,
        rainLevel: 3,
        vinylCrackle: 3,
        tapeWobble: 3,
        reverbLevel: 3,
        hasMiraGuitarLayer: true,
      },
      {
        tempo: 92,
        swing: 40,
        mood: 'CERIA',
        keyRoot: 4,
        progressionId: MIXTAPE_PROGRESSIONS[8].id,
        instrument: 'PLUCK',
        bassPattern: 'OCTAVE_PULSE',
        drumPattern: MIXTAPE_DRUM_PATTERNS[7].id,
        melodyDensity: 3,
        chordDensity: 1,
        barCount: 4,
        rainLevel: 0,
        vinylCrackle: 0,
        tapeWobble: 0,
        reverbLevel: 1,
        hasMiraGuitarLayer: false,
      },
    ];

    for (const original of cases) {
      const code = encodeMixtapeCode(original);
      expect(code.startsWith('KKTAPE-')).toBe(true);
      // Tanpa karakter membingungkan I, L, O, U di payload
      const payloadPart = code.slice('KKTAPE-'.length).replace(/-/g, '');
      expect(payloadPart).not.toMatch(/[ILOU]/);

      const decoded = decodeMixtapeCode(code.toLowerCase());
      expect(decoded.ok).toBe(true);
      if (decoded.ok) {
        expect(decoded.params).toEqual(original);
      }
    }
  });

  it('never throws on 1200+ corrupted/fuzzed share code strings and rejects bad checksums cleanly', () => {
    const valid = encodeMixtapeCode(DEFAULT_MIXTAPE_PARAMS);
    // Flip 1 karakter pada payload untuk uji checksum
    const tampered =
      valid.slice(0, -1) + (valid.endsWith('A') ? 'B' : 'A');
    const resTampered = decodeMixtapeCode(tampered);
    expect(resTampered.ok).toBe(false);

    const weirdInputs: unknown[] = [
      '',
      'KKTAPE',
      'KKTAPE-123',
      'NOT-KKTAPE-12345-12345-123',
      'KKTAPE-IIIII-LLLLL-OOO',
      'KKTAPE-🎵🎶-🎧🔥-💫',
      null,
      undefined,
      12345,
    ];
    for (const inp of weirdInputs) {
      const r = decodeMixtapeCode(inp);
      expect(r.ok).toBe(false);
    }

    // 1200 mutasi acak terukur pada string valid
    for (let i = 0; i < 1200; i += 1) {
      const pos = 7 + (i % (valid.length - 7));
      const ch = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%'[(i * 7) % 41];
      const mutated =
        i % 3 === 0
          ? valid.slice(0, pos) + ch
          : valid.slice(0, pos) + ch + valid.slice(pos + 1);
      if (mutated === valid) continue;
      const decoded = decodeMixtapeCode(mutated);
      expect(decoded.ok).toBe(false);
    }
  });

  it('scores customer tape taste match monotonically within [0, 100] and generates procedural cover patterns', () => {
    const miraProfile = MAIN_CAST_TASTE_PROFILES.char_mira;
    const miraPerfect: MixtapeParams = {
      ...DEFAULT_MIXTAPE_PARAMS,
      mood: 'HANGAT',
      tempo: 80,
      instrument: 'PLUCK',
      tapeWobble: 1,
    };
    const miraMismatch: MixtapeParams = {
      ...DEFAULT_MIXTAPE_PARAMS,
      mood: 'MISTERIUS',
      tempo: 92,
      instrument: 'PAD',
      tapeWobble: 3,
    };

    const perfectEval = evaluateTapeTasteMatch(miraPerfect, miraProfile);
    const badEval = evaluateTapeTasteMatch(miraMismatch, miraProfile);

    expect(perfectEval.score).toBeGreaterThanOrEqual(85);
    expect(perfectEval.score).toBeLessThanOrEqual(100);
    expect(perfectEval.affinityGain).toBe(4);
    expect(badEval.score).toBeLessThan(perfectEval.score);
    expect(badEval.score).toBeGreaterThanOrEqual(0);
    expect(badEval.affinityGain).toBeGreaterThanOrEqual(1);

    // Generic fallback
    const genProfile = getTapeTasteProfile('gen_1');
    expect(evaluateTapeTasteMatch(DEFAULT_MIXTAPE_PARAMS, genProfile).score).toBeGreaterThan(0);

    const cover = computeProceduralCoverPattern(miraPerfect);
    expect(cover.grid).toHaveLength(4);
    expect(cover.grid[0]).toHaveLength(6);
  });
});

describe('Mixtape Store Integration & Unlocks', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame('NORMAL');
  });

  it('unlocks progressions and drums via workshop progression without FOMO', () => {
    const progLv3 = MIXTAPE_PROGRESSIONS.find((p) => p.unlockRule?.minLevel === 3)!;
    const drumMem4 = MIXTAPE_DRUM_PATTERNS.find((d) => d.unlockRule?.minMemories === 4)!;

    expect(isProgressionUnlocked(progLv3, { level: 1, memoriesUnlocked: [], achievements: [] })).toBe(false);
    expect(isProgressionUnlocked(progLv3, { level: 3, memoriesUnlocked: [], achievements: [] })).toBe(true);

    expect(isDrumPatternUnlocked(drumMem4, { level: 1, memoriesUnlocked: ['a', 'b'] })).toBe(false);
    expect(isDrumPatternUnlocked(drumMem4, { level: 1, memoriesUnlocked: ['a', 'b', 'c', 'd'] })).toBe(true);
  });

  it('saves, selects, imports via KKTAPE code, enforces max 12 tapes, and deletes safely', () => {
    const store = useGameStore.getState();
    const saved = store.saveCustomMixtape({
      title: 'Gerimis Jam 1 Pagi',
      labelColor: '#F5A623',
      stickerId: 'BAUT_PAW',
      params: { ...DEFAULT_MIXTAPE_PARAMS, tempo: 80 },
    });
    expect(saved).not.toBeNull();
    expect(useGameStore.getState().activeTapeId).toBe(saved!.id);
    expect(useGameStore.getState().featureTelemetry.tapesCreated).toBe(1);

    const badImport = useGameStore.getState().importMixtapeFromCode('KKTAPE-SALAH');
    expect(badImport.ok).toBe(false);

    const goodImport = useGameStore.getState().importMixtapeFromCode(
      saved!.shareCode,
      'Impor Sahabat'
    );
    expect(goodImport.ok).toBe(true);
    expect(useGameStore.getState().tapesOwned).toHaveLength(2);

    // Isi hingga 12 dan pastikan ke-13 ditolak rapi
    for (let i = 2; i < 12; i += 1) {
      useGameStore.getState().saveCustomMixtape({
        title: `Kaset #${i + 1}`,
        labelColor: '#4EF0D0',
        stickerId: 'NONE',
        params: DEFAULT_MIXTAPE_PARAMS,
      });
    }
    expect(useGameStore.getState().tapesOwned).toHaveLength(12);
    const overCap = useGameStore.getState().saveCustomMixtape({
      title: 'Kaset Ke-13',
      labelColor: '#4EF0D0',
      stickerId: 'NONE',
      params: DEFAULT_MIXTAPE_PARAMS,
    });
    expect(overCap).toBeNull();

    // Hapus kaset aktif harus mengembalikan activeTapeId ke null
    const currActive = useGameStore.getState().activeTapeId!;
    useGameStore.getState().deleteCustomMixtape(currActive);
    expect(useGameStore.getState().activeTapeId).toBeNull();
  });
});
