import { Radio, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { RADIO_SEGMENTS, RADIO_STATIONS } from '../../data/radio/segments';
import { isRadioStationAvailable } from '../../engine/RadioEngine';
import { useGameStore } from '../../store/useGameStore';
import { RadioStationId } from '../../types/game';

export function RadioWidget() {
  const radioState = useGameStore((s) => s.radioState);
  const weather = useGameStore((s) => s.weather);
  const storyFlags = useGameStore((s) => s.storyFlags);
  const toggleRadioActive = useGameStore((s) => s.toggleRadioActive);
  const selectRadioStation = useGameStore((s) => s.selectRadioStation);
  const advanceRadioSegment = useGameStore((s) => s.advanceRadioSegment);

  const currentSegment = radioState.lastSegmentId
    ? RADIO_SEGMENTS.find((seg) => seg.id === radioState.lastSegmentId)
    : undefined;
  const stationMeta = RADIO_STATIONS[radioState.stationId] ?? RADIO_STATIONS.GANG_FM;

  return (
    <div className="pointer-events-auto flex flex-col gap-1.5 max-w-md">
      <div className="flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#EAE4D3]/20 bg-[#0F1423]/88 backdrop-blur-sm shadow-lg">
        <button
          type="button"
          onClick={toggleRadioActive}
          aria-pressed={radioState.active}
          title={radioState.active ? 'Matikan Radio Gang' : 'Nyalakan Radio Gang'}
          className={`min-h-[26px] px-2 py-0.5 rounded text-[11px] font-mono inline-flex items-center gap-1 border transition-colors ${
            radioState.active
              ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0] font-bold'
              : 'bg-[#161B2C] border-[#EAE4D3]/20 text-[#EAE4D3]/75 hover:border-[#F5A623]'
          }`}
        >
          {radioState.active ? (
            <Volume2 className="w-3 h-3" aria-hidden="true" />
          ) : (
            <VolumeX className="w-3 h-3" aria-hidden="true" />
          )}
          <Radio className="w-3 h-3" aria-hidden="true" />
          <span>{radioState.active ? 'Radio ON' : 'Radio'}</span>
        </button>

        {(['GANG_FM', 'STASIUN_HENDRA', 'FREKUENSI_K'] as RadioStationId[]).map((sid) => {
          const st = RADIO_STATIONS[sid];
          const available = isRadioStationAvailable(sid, weather, storyFlags);
          const selected = radioState.stationId === sid;
          return (
            <button
              key={sid}
              type="button"
              disabled={!available}
              onClick={() => selectRadioStation(sid)}
              title={available ? `${st.name} (${st.freqLabel})` : st.tagline}
              className={`min-h-[26px] px-2 py-0.5 rounded text-[10px] font-mono border transition-colors ${
                selected && radioState.active
                  ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                  : available
                    ? 'bg-[#161B2C] text-[#EAE4D3]/80 border-[#EAE4D3]/15 hover:border-[#4EF0D0]'
                    : 'bg-[#080B14]/60 text-[#EAE4D3]/30 border-[#EAE4D3]/10 cursor-not-allowed'
              }`}
            >
              {st.freqLabel}
            </button>
          );
        })}

        {radioState.active && (
          <button
            type="button"
            onClick={advanceRadioSegment}
            title="Putar segmen radio berikutnya"
            aria-label="Segmen Radio Berikutnya"
            className="min-h-[26px] px-1.5 py-0.5 rounded bg-[#161B2C] border border-[#EAE4D3]/20 hover:border-[#4EF0D0] text-[#4EF0D0]"
          >
            <SkipForward className="w-3 h-3" />
          </button>
        )}
      </div>

      {radioState.active && currentSegment && (
        <div
          aria-live="polite"
          className="px-3 py-1.5 rounded-lg border bg-[#0F1423]/92 backdrop-blur-sm text-[11px] leading-snug shadow-md animate-pop-in"
          style={{ borderColor: `${stationMeta.colorHex}55` }}
        >
          <span
            className="font-mono font-bold mr-1.5"
            style={{ color: stationMeta.colorHex }}
          >
            [{stationMeta.freqLabel} · {currentSegment.hostLabel}]
          </span>
          <span className="text-[#EAE4D3]/90">"{currentSegment.text}"</span>
        </div>
      )}
    </div>
  );
}
