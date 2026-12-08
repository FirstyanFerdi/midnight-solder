import { beforeEach, describe, expect, it } from 'vitest';
import {
  RADIO_SEGMENTS,
  RADIO_STATIONS,
  validateRadioRegistry,
} from '../src/data/radio/segments';
import { DEFAULT_MIXTAPE_PARAMS } from '../src/data/mixtapePresets';
import { STORY_FLAGS } from '../src/data/storyFlags';
import {
  isRadioStationAvailable,
  selectNextRadioSegment,
} from '../src/engine/RadioEngine';
import { useGameStore } from '../src/store/useGameStore';

describe('Radio Gang (RadioEngine & 120+ Segmen)', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame('NORMAL');
  });

  it('memvalidasi katalog radio (minimal 120 segmen dan min 20 segmen per stasiun)', () => {
    const check = validateRadioRegistry();
    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
    expect(RADIO_SEGMENTS.length).toBeGreaterThanOrEqual(120);
    expect(Object.keys(RADIO_STATIONS).length).toBe(3);
  });

  it('Frekuensi K hanya tersedia saat badai petir atau setelah flag K_TRUSTED_HIGH aktif', () => {
    expect(isRadioStationAvailable('GANG_FM', 'DRIZZLE', {})).toBe(true);
    expect(isRadioStationAvailable('STASIUN_HENDRA', 'DRIZZLE', {})).toBe(true);
    expect(isRadioStationAvailable('FREKUENSI_K', 'DRIZZLE', {})).toBe(false);
    expect(isRadioStationAvailable('FREKUENSI_K', 'THUNDERSTORM', {})).toBe(true);
    expect(
      isRadioStationAvailable('FREKUENSI_K', 'DRIZZLE', {
        [STORY_FLAGS.K_TRUSTED_HIGH]: true,
      })
    ).toBe(true);
  });

  it('memilih segmen tanpa langsung mengulang segmen sebelumnya dan merespons bendera cerita', () => {
    const seg1 = selectNextRadioSegment({
      stationId: 'STASIUN_HENDRA',
      day: 6,
      seed: 123,
      weather: 'THUNDERSTORM',
      storyFlags: { [STORY_FLAGS.HENDRA_LEGAL]: true },
      totalWarmth: 12,
      lastSegmentId: null,
      tickBucket: 0,
    });
    const seg2 = selectNextRadioSegment({
      stationId: 'STASIUN_HENDRA',
      day: 6,
      seed: 123,
      weather: 'THUNDERSTORM',
      storyFlags: { [STORY_FLAGS.HENDRA_LEGAL]: true },
      totalWarmth: 12,
      lastSegmentId: seg1.id,
      tickBucket: 1,
    });
    expect(seg2.id).not.toBe(seg1.id);
  });

  it('Store menyalakan radio, mengganti stasiun, dan mencatat telemetri segmen', () => {
    useGameStore.getState().toggleRadioActive();
    let st = useGameStore.getState();
    expect(st.radioState.active).toBe(true);
    expect(st.radioState.lastSegmentId).not.toBeNull();
    expect(st.featureTelemetry.radioSegmentsPlayed).toBe(1);

    const switched = useGameStore.getState().selectRadioStation('STASIUN_HENDRA');
    expect(switched).toBe(true);
    useGameStore.getState().advanceRadioSegment();
    st = useGameStore.getState();
    expect(st.radioState.stationId).toBe('STASIUN_HENDRA');
    expect(st.featureTelemetry.radioSegmentsPlayed).toBe(3);
  });

  it('memutar segmen Kiriman Pendengar saat pemain memiliki kaset kustom dan menghadiahkannya ke Hendra', () => {
    const customTape = useGameStore.getState().saveCustomMixtape({
      title: 'Senja Ujung Rel',
      labelColor: '#F5A623',
      stickerId: 'BAUT_PAW',
      params: { ...DEFAULT_MIXTAPE_PARAMS, mood: 'SENDU', tempo: 72 },
    })!;

    let sawCustomSegment = false;
    for (let b = 0; b < 40; b += 1) {
      const seg = selectNextRadioSegment({
        stationId: 'STASIUN_HENDRA',
        day: 8,
        seed: 77,
        weather: 'DRIZZLE',
        storyFlags: { [STORY_FLAGS.HENDRA_CUSTOM_TAPE_RADIO]: true },
        totalWarmth: 8,
        lastSegmentId: null,
        tickBucket: b,
        customTapes: [customTape],
      });
      if (seg.id.startsWith('rad_custom_') && seg.text.includes('Senja Ujung Rel')) {
        sawCustomSegment = true;
        break;
      }
    }
    expect(sawCustomSegment).toBe(true);
  });
});
