import { describe, expect, it } from 'vitest';
import { MUSIC_CASSETTES } from '../src/data/musicTracks';
import { generateBar, generateProgression } from '../src/engine/MusicGenerator';

describe('MusicGenerator (Lo-Fi Pure Engine)', () => {
  it('provides 5 distinct music cassettes including Jam 2 Pagi', () => {
    expect(MUSIC_CASSETTES.length).toBe(5);
    expect(MUSIC_CASSETTES[0].id).toBe('hujan_pertama');
    expect(MUSIC_CASSETTES.some((c) => c.id === 'jam_2_pagi')).toBe(true);
  });

  it('produces deterministic progressions and all chord/melody/bass notes strictly inside the track scale', () => {
    for (const cassette of MUSIC_CASSETTES) {
      const p1 = generateProgression(2026, cassette.id, 'DRIZZLE');
      const p2 = generateProgression(2026, cassette.id, 'DRIZZLE');
      expect(p1).toEqual(p2);
      expect(p1.tempoBpm).toBeGreaterThanOrEqual(68);
      expect(p1.tempoBpm).toBeLessThanOrEqual(82);

      for (let b = 0; b < 4; b++) {
        const bar = generateBar({
          seed: 2026,
          barIndex: b,
          chordMidi: p1.bars[b],
          scalePitchClasses: p1.scalePitchClasses,
          rootMidi: p1.rootMidi,
          flowLevel: 5,
          weather: 'DRIZZLE',
          clockMinutes: 60,
        });

        // Tidak ada celah tanpa suara (minimal akord & bass ada di setiap bar)
        expect(bar.chordNotes.length).toBeGreaterThanOrEqual(3);
        expect(bar.bassNotes.length).toBeGreaterThanOrEqual(1);

        // Semua nada dalam tangga nada
        for (const ev of [...bar.chordNotes, ...bar.bassNotes, ...bar.melodyNotes]) {
          const pc = ((ev.midi % 12) + 12) % 12;
          expect(p1.scalePitchClasses).toContain(pc);
        }
      }
    }
  });

  it('activates drums at Flow >= 2 and melody at Flow >= 4, and slows/shifts minor during THUNDERSTORM', () => {
    const drizzleProg = generateProgression(555, 'hujan_pertama', 'DRIZZLE');
    const stormProg = generateProgression(555, 'hujan_pertama', 'THUNDERSTORM');

    expect(stormProg.tempoBpm).toBeLessThanOrEqual(drizzleProg.tempoBpm);
    expect(stormProg.scalePitchClasses).not.toEqual(drizzleProg.scalePitchClasses);

    const flow0 = generateBar({
      seed: 555,
      barIndex: 0,
      chordMidi: drizzleProg.bars[0],
      scalePitchClasses: drizzleProg.scalePitchClasses,
      rootMidi: drizzleProg.rootMidi,
      flowLevel: 0,
      weather: 'DRIZZLE',
      clockMinutes: 30,
    });
    expect(flow0.drumHits.length).toBe(0);
    expect(flow0.melodyNotes.length).toBe(0);

    const flow2 = generateBar({
      seed: 555,
      barIndex: 0,
      chordMidi: drizzleProg.bars[0],
      scalePitchClasses: drizzleProg.scalePitchClasses,
      rootMidi: drizzleProg.rootMidi,
      flowLevel: 2,
      weather: 'DRIZZLE',
      clockMinutes: 30,
    });
    expect(flow2.drumHits.length).toBeGreaterThan(0);
    expect(flow2.melodyNotes.length).toBe(0);

    const flow5 = generateBar({
      seed: 555,
      barIndex: 0,
      chordMidi: drizzleProg.bars[0],
      scalePitchClasses: drizzleProg.scalePitchClasses,
      rootMidi: drizzleProg.rootMidi,
      flowLevel: 5,
      weather: 'DRIZZLE',
      clockMinutes: 30,
    });
    expect(flow5.drumHits.length).toBeGreaterThan(0);
    expect(flow5.melodyNotes.length).toBeGreaterThan(0);
  });

  it('reduces late-night density and volume multiplier near 03:00', () => {
    const prog = generateProgression(777, 'hujan_pertama', 'DRIZZLE');
    const early = generateBar({
      seed: 777,
      barIndex: 1,
      chordMidi: prog.bars[1],
      scalePitchClasses: prog.scalePitchClasses,
      rootMidi: prog.rootMidi,
      flowLevel: 4,
      weather: 'DRIZZLE',
      clockMinutes: 30,
    });
    const late = generateBar({
      seed: 777,
      barIndex: 1,
      chordMidi: prog.bars[1],
      scalePitchClasses: prog.scalePitchClasses,
      rootMidi: prog.rootMidi,
      flowLevel: 4,
      weather: 'DRIZZLE',
      clockMinutes: 340,
    });
    expect(late.densityGainMultiplier).toBeLessThan(early.densityGainMultiplier);
    expect(late.drumHits.length).toBeLessThan(early.drumHits.length);
  });
});
