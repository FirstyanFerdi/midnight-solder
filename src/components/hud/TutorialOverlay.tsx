import { useEffect, useState } from 'react';
import { ArrowUpRight, HelpCircle, X } from 'lucide-react';
import { TUTORIAL_STEPS, evaluateTutorialProgress } from '../../engine/TutorialEngine';
import { useGameStore } from '../../store/useGameStore';

export function TutorialOverlay() {
  const state = useGameStore((s) => s);
  const syncTutorialProgress = useGameStore((s) => s.syncTutorialProgress);
  const skipTutorial = useGameStore((s) => s.skipTutorial);

  const [idleSeconds, setIdleSeconds] = useState(0);

  const evaluated = evaluateTutorialProgress(state);
  const activeStep = evaluated.activeStep;

  useEffect(() => {
    if (
      evaluated.nextProgress.currentStepIndex !== state.tutorialProgress.currentStepIndex ||
      evaluated.nextProgress.completed !== state.tutorialProgress.completed
    ) {
      syncTutorialProgress(evaluated.nextProgress);
    }
  }, [
    evaluated.nextProgress,
    state.tutorialProgress.completed,
    state.tutorialProgress.currentStepIndex,
    syncTutorialProgress,
  ]);

  // Reset idle counter tiap berpindah langkah tutorial; munculkan petunjuk "tersesat?" setelah 20 detik
  useEffect(() => {
    setIdleSeconds(0);
    if (!activeStep) return;
    const id = window.setInterval(() => {
      setIdleSeconds((sec) => sec + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeStep?.id]);

  if (!activeStep) return null;

  const showLostHint = idleSeconds >= 20;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-[72px] left-1/2 -translate-x-1/2 z-30 w-[min(28rem,calc(100vw-2rem))] pointer-events-none"
    >
      <div className="pointer-events-auto retro-panel rounded-xl px-4 py-2.5 space-y-1.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs font-mono text-[#4EF0D0] font-bold">
            <ArrowUpRight className="w-4 h-4 text-[#F5A623]" aria-hidden="true" />
            <span>
              TUTORIAL {activeStep.order}/{TUTORIAL_STEPS.length} · {activeStep.title}
            </span>
          </div>
          <button
            type="button"
            onClick={skipTutorial}
            className="px-2 py-0.5 rounded border border-[#EAE4D3]/25 text-[11px] font-mono text-[#EAE4D3]/80 hover:border-[#F5A623] hover:text-[#F5A623] inline-flex items-center gap-1"
          >
            <X className="w-3 h-3" />
            <span>Lewati</span>
          </button>
        </div>

        <p className="text-xs sm:text-sm leading-snug text-[#EAE4D3]">{activeStep.line}</p>

        {showLostHint && (
          <div className="rounded bg-[#1A3B3A] border border-[#4EF0D0]/50 px-2.5 py-1.5 text-[11px] font-mono text-[#4EF0D0] flex items-start gap-1.5 animate-pop-in">
            <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{activeStep.lostHint}</span>
          </div>
        )}
      </div>
    </div>
  );
}
