import { beforeEach, describe, expect, it } from 'vitest';
import { SEASON_BALANCE } from '../src/data/balance';
import { SEASONS_CATALOG, validateSeasonsRegistry } from '../src/data/seasons';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import {
  advanceSeasonAfterNight,
  getSeasonStoryNodeForNight,
  getSeasonWeatherForNight,
  isSeasonsModeUnlocked,
  startSeasonRun,
} from '../src/engine/SeasonEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { useGameStore } from '../src/store/useGameStore';

describe('Cerita Samping 3 Musim Gang (SeasonEngine)', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame('NORMAL');
  });

  it('memvalidasi 3 musim dengan masing-masing 7 malam, 4 tamu tema, dan dialog StoryEngine valid', () => {
    const check = validateSeasonsRegistry();
    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
    expect(SEASONS_CATALOG.length).toBe(3);

    for (const s of SEASONS_CATALOG) {
      expect(STORY_DIALOGUES[s.storyNodes.openerId]).toBeDefined();
      expect(STORY_DIALOGUES[s.storyNodes.act2Id]).toBeDefined();
      expect(STORY_DIALOGUES[s.storyNodes.finaleId]).toBeDefined();
    }
  });

  it('bisa dimainkan dalam urutan bebas setelah Hari 14 atau Endless Mode tanpa kunci tanggal', () => {
    expect(
      isSeasonsModeUnlocked({ day: 5, endlessMode: false, ngPlusCount: 0, seenEndings: [] })
    ).toBe(false);
    expect(
      isSeasonsModeUnlocked({ day: 15, endlessMode: true, ngPlusCount: 0, seenEndings: [] })
    ).toBe(true);

    const base = createInitialGameState(123);
    // Mulai HUJAN_ABADI dulu, bukan harus urutan ke-1
    let prog = startSeasonRun(base.seasonsProgress, 'HUJAN_ABADI');
    expect(prog.activeSeasonId).toBe('HUJAN_ABADI');
    expect(prog.seasonDay).toBe(1);
    expect(getSeasonStoryNodeForNight(prog)).toBe('season_hujan_open');
    expect(getSeasonWeatherForNight(prog)).toBe('HEAVY_RAIN');

    for (let d = 1; d < SEASON_BALANCE.nightsPerSeason; d++) {
      const adv = advanceSeasonAfterNight(prog);
      prog = adv.nextProgress;
      expect(adv.completedSeasonId).toBeNull();
    }
    expect(prog.seasonDay).toBe(7);
    expect(getSeasonStoryNodeForNight(prog)).toBe('season_hujan_end');

    const fin = advanceSeasonAfterNight(prog);
    expect(fin.completedSeasonId).toBe('HUJAN_ABADI');
    expect(fin.nextProgress.activeSeasonId).toBeNull();
    expect(fin.nextProgress.completedSeasons).toContain('HUJAN_ABADI');
  });

  it('Store memulai musim dan memberi hadiah dekorasi/kaset saat 7 malam selesai', () => {
    useGameStore.setState({
      day: 16,
      endlessMode: true,
    });
    const ok = useGameStore.getState().startSeason('PASAR_MALAM');
    expect(ok).toBe(true);
    expect(useGameStore.getState().seasonsProgress.activeSeasonId).toBe('PASAR_MALAM');

    // Simulasikan malam ke-7 selesai menuju hari berikutnya -> klaim hadiah musim
    useGameStore.setState((s) => ({
      seasonsProgress: {
        ...s.seasonsProgress,
        activeSeasonId: 'PASAR_MALAM',
        seasonDay: 7,
      },
    }));
    useGameStore.getState().proceedToNextDay();
    const st = useGameStore.getState();
    expect(st.seasonsProgress.completedSeasons).toContain('PASAR_MALAM');
    expect(st.ownedDecor).toContain('decor_lampion_gang');
    expect(st.unlockedTracks).toContain('neon_basah');
  });
});
