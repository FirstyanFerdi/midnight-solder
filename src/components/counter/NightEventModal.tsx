import { useRef } from 'react';
import { Bell, CheckCircle2, CloudRain, Sparkles } from 'lucide-react';
import { NIGHT_EVENTS_BY_ID } from '../../data/nightEvents';
import { useGameStore } from '../../store/useGameStore';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

export function NightEventModal() {
  const activeNightEventId = useGameStore((s) => s.activeNightEventId);
  const activeNightEventStage = useGameStore((s) => s.activeNightEventStage);
  const activeNightEventOutcomeText = useGameStore((s) => s.activeNightEventOutcomeText);
  const resolveNightEventChoice = useGameStore((s) => s.resolveNightEventChoice);
  const dismissNightEvent = useGameStore((s) => s.dismissNightEvent);

  const modalRef = useRef<HTMLDivElement | null>(null);
  const isOpen = Boolean(activeNightEventId);
  useModalFocusTrap(isOpen, modalRef, () => {
    if (activeNightEventStage === 'RESULT') {
      dismissNightEvent();
    } else if (activeNightEventId) {
      const ev = NIGHT_EVENTS_BY_ID[activeNightEventId];
      if (ev?.choices[0]) resolveNightEventChoice(ev.choices[0].id);
    }
  });

  if (!activeNightEventId) return null;
  const ev = NIGHT_EVENTS_BY_ID[activeNightEventId];
  if (!ev) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Kejadian Malam: ${ev.title}`}
        className="w-full max-w-lg rounded-xl border-2 border-[#F5A623] bg-[#0F1423] shadow-2xl p-5 space-y-4 animate-pop-in"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#4EF0D0]">
              {ev.category === 'CUACA' ? (
                <CloudRain className="w-3.5 h-3.5" aria-hidden="true" />
              ) : ev.positive ? (
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Bell className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>Kejadian Gang Malam · {ev.category}</span>
            </div>
            <h2 className="text-lg font-bold text-[#F5A623] font-pixel-heading mt-0.5">
              {ev.title}
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded bg-[#161B2C] border border-[#EAE4D3]/20 text-[10px] font-mono text-[#EAE4D3]/75">
            Jam Berhenti Sejenak
          </span>
        </div>

        <p className="text-sm text-[#EAE4D3]/90 leading-relaxed bg-[#161B2C] rounded-lg border border-[#EAE4D3]/15 p-3.5">
          {ev.description}
        </p>

        {activeNightEventStage === 'RESULT' ? (
          <div className="space-y-3">
            <div className="rounded-lg border border-[#4EF0D0]/45 bg-[#1E5631]/40 p-3.5 text-sm text-[#EAE4D3] flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#4EF0D0] shrink-0 mt-0.5" />
              <p className="leading-relaxed">{activeNightEventOutcomeText}</p>
            </div>
            <button
              type="button"
              onClick={dismissNightEvent}
              className="w-full py-2.5 px-4 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-sm hover:brightness-110"
            >
              Lanjutkan Jaga Bengkel
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {ev.choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => resolveNightEventChoice(ch.id)}
                className="w-full text-left px-3.5 py-2.5 rounded-lg border border-[#4EF0D0]/45 bg-[#161B2C] hover:bg-[#1A3B3A] hover:border-[#F5A623] transition-colors text-xs text-[#EAE4D3] space-y-0.5"
              >
                <div className="font-bold text-[#EAE4D3]">{ch.label}</div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
