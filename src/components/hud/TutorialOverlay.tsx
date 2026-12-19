import { useEffect, useState } from 'react';
import { ArrowUpRight, HelpCircle, X } from 'lucide-react';
import { TUTORIAL_STEPS, evaluateTutorialProgress } from '../../engine/TutorialEngine';
import { useGameStore } from '../../store/useGameStore';
import { Z_LAYERS } from '../../ui/tokens';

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
      className="fixed top-[72px] left-1/2 -translate-x-1/2 w-[min(28rem,calc(100vw-2rem))] pointer-events-none"
      style={{ zIndex: Z_LAYERS.tutorialOverlay }}
    >
      <div className="pointer-events-auto ms-panel space-y-1.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 ms-text-caption font-mono text-[#4EF0D0] font-bold">
            <ArrowUpRight className="w-4 h-4 text-[#F5A623]" aria-hidden="true" />
            <span>
              TUTORIAL {activeStep.order}/{TUTORIAL_STEPS.length} · {activeStep.title}
            </span>
          </div>
          <button
            type="button"
            onClick={skipTutorial}
            className="ms-btn ms-btn-ghost ms-text-caption font-mono inline-flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" />
            <span>Lewati</span>
          </button>
        </div>

        <p className="ms-text-body leading-snug text-[#EAE4D3]">{activeStep.line}</p>

        {showLostHint && (
          <div className="rounded ms-tone-info border px-3 py-1.5 ms-text-caption font-mono flex items-start gap-1.5 animate-pop-in">
            <HelpCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{activeStep.lostHint}</span>
          </div>
        )}
      </div>
    </div>
  );
}
