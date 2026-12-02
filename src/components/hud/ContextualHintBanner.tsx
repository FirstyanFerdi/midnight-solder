import { Lightbulb, X } from 'lucide-react';
import {
  ContextualHintDef,
  pickPendingContextualHint,
} from '../../engine/TutorialEngine';
import { useGameStore } from '../../store/useGameStore';

export function ContextualHintBanner({
  hintId,
  className = '',
}: {
  hintId: ContextualHintDef['id'];
  className?: string;
}) {
  const state = useGameStore((s) => s);
  const markHintSeen = useGameStore((s) => s.markHintSeen);

  const hint = pickPendingContextualHint(state, hintId);
  if (!hint) return null;

  return (
    <div
      role="note"
      className={`rounded-lg border border-[#4EF0D0]/70 bg-[#1A3B3A]/95 px-3 py-2 text-xs font-mono text-[#EAE4D3] flex items-start justify-between gap-3 shadow-md animate-pop-in ${className}`}
    >
      <div className="flex items-start gap-2">
        <Lightbulb className="w-4 h-4 text-[#F5A623] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <span className="font-bold text-[#4EF0D0]">{hint.title}: </span>
          <span>{hint.body}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={() => markHintSeen(hint.id)}
        aria-label={`Tutup petunjuk ${hint.title}`}
        className="px-2 py-0.5 rounded bg-[#0F1423] border border-[#4EF0D0]/40 text-[11px] text-[#4EF0D0] hover:border-[#F5A623] shrink-0 inline-flex items-center gap-1"
      >
        <X className="w-3 h-3" />
        <span>Mengerti</span>
      </button>
    </div>
  );
}
