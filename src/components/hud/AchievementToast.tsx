import { useEffect } from 'react';
import { Trophy, X } from 'lucide-react';
import { AchievementDefinition } from '../../data/achievements';

interface AchievementToastProps {
  achievement: AchievementDefinition | null;
  reduceMotion: boolean;
  onDismiss: () => void;
}

export function AchievementToast({
  achievement,
  reduceMotion,
  onDismiss,
}: AchievementToastProps) {
  useEffect(() => {
    if (!achievement) return;
    const t = window.setTimeout(onDismiss, 4500);
    return () => window.clearTimeout(t);
  }, [achievement, onDismiss]);

  if (!achievement) return null;

  return (
    <div
      className={`fixed bottom-16 right-5 z-50 w-80 rounded-lg border-2 border-[#4EF0D0] bg-[#0F1423] p-3 shadow-2xl ${
        reduceMotion ? '' : 'animate-pop-in'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <Trophy className="w-5 h-5 text-[#F5A623] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#4EF0D0]">
              Lencana Terbuka!
            </div>
            <div className="text-sm font-bold text-[#F5A623]">{achievement.name}</div>
            <p className="text-xs text-[#EAE4D3]/80">{achievement.description}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Tutup notifikasi lencana"
          className="min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded hover:bg-[#EAE4D3]/10"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
