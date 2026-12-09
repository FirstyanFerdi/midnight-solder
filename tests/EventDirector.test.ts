import { beforeEach, describe, expect, it } from 'vitest';
import { NIGHT_EVENTS, validateNightEventsRegistry } from '../src/data/nightEvents';
import {
  pickNextNightEvent,
  resolveNightEventChoice,
  shouldTriggerNightEventNow,
} from '../src/engine/EventDirector';
import { useGameStore } from '../src/store/useGameStore';

describe('EventDirector & 36 Kejadian Malam (Midnight Solder)', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame('NORMAL');
  });

  it('memvalidasi 36+ kejadian malam tanpa hukuman berat atau FOMO keras', () => {
    const check = validateNightEventsRegistry();
    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
    expect(NIGHT_EVENTS.length).toBeGreaterThanOrEqual(36);
  });

  it('tidak memicu kejadian saat blackout atau STORY_SCENE dan membatasi maks 2/malam', () => {
    expect(
      shouldTriggerNightEventNow({
        clockMinutes: 120,
        nightSubState: 'STORY_SCENE',
        activeNightEventId: null,
        blackoutActive: false,
        nightEventsShownTonight: 0,
        day: 2,
        seed: 42,
      })
    ).toBe(false);

    expect(
      shouldTriggerNightEventNow({
        clockMinutes: 250,
        nightSubState: 'COUNTER_IDLE',
        activeNightEventId: null,
        blackoutActive: false,
        nightEventsShownTonight: 2,
        day: 2,
        seed: 42,
      })
    ).toBe(false);
  });

  it('simulasi 30 malam Endless tidak mengulang kejadian yang sama berturut-turut', () => {
    const history: string[] = [];
    let lastId: string | null = null;
    for (let day = 1; day <= 30; day++) {
      const ev1 = pickNextNightEvent({
        day,
        seed: 2026,
        weather: day % 5 === 0 ? 'THUNDERSTORM' : 'DRIZZLE',
        isWeekendRush: day % 7 === 6,
        nightEventsShownTonight: 0,
        lastNightEventId: lastId,
        nightEventHistory: history,
        positiveBias: 0.05,
      });
      expect(ev1.id).not.toBe(lastId);
      lastId = ev1.id;
      if (!history.includes(ev1.id)) history.push(ev1.id);
    }
    expect(history.length).toBeGreaterThanOrEqual(24);
  });

  it('Store memproses pilihan Kejadian Malam dan memperbarui histori serta telemetri', () => {
    useGameStore.setState({
      phase: 'NIGHT_SHIFT',
      activeNightEventId: 'ev_tukang_pos_hujan',
      activeNightEventStage: 'DIALOGUE',
      money: 100_000,
    });
    const resolved = resolveNightEventChoice('ev_tukang_pos_hujan', 'teh');
    expect(resolved).not.toBeNull();

    useGameStore.getState().resolveNightEventChoice('teh');
    const st = useGameStore.getState();
    expect(st.activeNightEventStage).toBe('RESULT');
    expect(st.money).toBe(95_000);
    expect(st.nightEventHistory).toContain('ev_tukang_pos_hujan');
    expect(st.featureTelemetry.nightEventsResolved).toBe(1);

    useGameStore.getState().dismissNightEvent();
    expect(useGameStore.getState().activeNightEventId).toBeNull();
  });
});
