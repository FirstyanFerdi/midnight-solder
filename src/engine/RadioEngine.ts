import { RADIO_SEGMENTS, RADIO_STATIONS, RadioSegment } from '../data/radio/segments';
import { STORY_FLAGS, StoryFlag } from '../data/storyFlags';
import { RadioStationId, WeatherType } from '../types/game';
import { createSeededRng } from '../utils/rng';

export function isRadioStationAvailable(
  stationId: RadioStationId,
  weather: WeatherType,
  storyFlags: Partial<Record<StoryFlag, boolean>>
): boolean {
  if (stationId === 'GANG_FM' || stationId === 'STASIUN_HENDRA') return true;
  if (stationId === 'FREKUENSI_K') {
    return (
      weather === 'THUNDERSTORM' ||
      Boolean(storyFlags[STORY_FLAGS.K_TRUSTED_HIGH]) ||
      Boolean(storyFlags[STORY_FLAGS.K_RESPECTED])
    );
  }
  return false;
}

export function getAvailableRadioStations(
  weather: WeatherType,
  storyFlags: Partial<Record<StoryFlag, boolean>>
): RadioStationId[] {
  return (Object.keys(RADIO_STATIONS) as RadioStationId[]).filter((id) =>
    isRadioStationAvailable(id, weather, storyFlags)
  );
}

export function selectNextRadioSegment(params: {
  stationId: RadioStationId;
  day: number;
  seed: number;
  weather: WeatherType;
  storyFlags: Partial<Record<StoryFlag, boolean>>;
  totalWarmth: number;
  lastSegmentId: string | null;
  tickBucket: number;
}): RadioSegment {
  const pool = RADIO_SEGMENTS.filter((seg) => {
    if (seg.stationId !== params.stationId) return false;
    if (seg.minDay && params.day < seg.minDay) return false;
    if (seg.minWarmth && params.totalWarmth < seg.minWarmth) return false;
    if (seg.weatherFilter && !seg.weatherFilter.includes(params.weather)) return false;
    if (seg.requiredFlag && !params.storyFlags[seg.requiredFlag]) return false;
    return true;
  });

  const nonRepeat = pool.filter((seg) => seg.id !== params.lastSegmentId);
  const candidates =
    nonRepeat.length > 0
      ? nonRepeat
      : RADIO_SEGMENTS.filter((seg) => seg.stationId === params.stationId);

  // Prioritaskan segmen reaktif terhadap flag cerita atau cuaca aktif secara halus
  const reactive = candidates.filter((seg) => Boolean(seg.requiredFlag || seg.weatherFilter));
  const rng = createSeededRng(
    params.seed + params.day * 2011 + params.tickBucket * 131 + params.stationId.length * 17
  );

  if (reactive.length > 0 && rng() < 0.38) {
    return reactive[Math.floor(rng() * reactive.length)] ?? candidates[0];
  }
  return candidates[Math.floor(rng() * candidates.length)] ?? RADIO_SEGMENTS[0];
}

export function formatRadioCaption(segment: RadioSegment): string {
  const meta = RADIO_STATIONS[segment.stationId];
  return `[${meta.name} · ${segment.hostLabel}] ${segment.text}`;
}
