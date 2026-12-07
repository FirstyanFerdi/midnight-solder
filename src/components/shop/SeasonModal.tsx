import { useRef } from 'react';
import { Calendar, CheckCircle2, CloudRain, Lock, Play, Sparkles, X } from 'lucide-react';
import { SEASONS_CATALOG } from '../../data/seasons';
import { isSeasonsModeUnlocked } from '../../engine/SeasonEngine';
import { useGameStore } from '../../store/useGameStore';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface SeasonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SeasonModal({ isOpen, onClose }: SeasonModalProps) {
  const day = useGameStore((s) => s.day);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const ngPlusCount = useGameStore((s) => s.ngPlusCount);
  const seenEndings = useGameStore((s) => s.seenEndings);
  const seasonsProgress = useGameStore((s) => s.seasonsProgress);
  const startSeason = useGameStore((s) => s.startSeason);

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  if (!isOpen) return null;

  const unlocked = isSeasonsModeUnlocked({ day, endlessMode, ngPlusCount, seenEndings });

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Cerita Samping: 3 Musim Gang"
        className="w-full max-w-3xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#F5A623] font-pixel-heading flex items-center gap-2">
              <CloudRain className="w-5 h-5 text-[#4EF0D0]" />
              Cerita Samping: 3 Musim Gang
            </h2>
            <p className="text-xs text-[#EAE4D3]/75 mt-0.5">
              Pilih musim mana saja (7 malam bertema) dalam urutan bebas setelah Hari 14 atau Mode Santai — tanpa batasan tanggal asli.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Panel Musim Gang"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {!unlocked && (
            <div className="rounded-lg border border-[#F5A623]/40 bg-[#161B2C] p-3 text-xs font-mono text-[#F5A623] flex items-center gap-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>
                Musim Gang terbuka otomatis setelah menyelesaikan cerita 14 hari, Mode Santai, atau New Game+.
              </span>
            </div>
          )}

          {SEASONS_CATALOG.map((season) => {
            const isRunning = seasonsProgress.activeSeasonId === season.id;
            const isCompleted = seasonsProgress.completedSeasons.includes(season.id);
            return (
              <div
                key={season.id}
                className="rounded-xl border border-[#EAE4D3]/20 bg-[#161B2C] p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div
                      className="text-[11px] font-mono font-bold flex items-center gap-1.5"
                      style={{ color: season.themeColorHex }}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{season.subtitle}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#EAE4D3] mt-0.5">{season.title}</h3>
                  </div>

                  {isRunning ? (
                    <span className="px-2.5 py-1 rounded bg-[#1E5631] border border-[#4EF0D0] text-xs font-mono text-[#4EF0D0] font-bold">
                      Aktif: Malam {seasonsProgress.seasonDay}/7
                    </span>
                  ) : isCompleted ? (
                    <span className="px-2.5 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40 text-xs font-mono text-[#4EF0D0] inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Selesai (Bisa Diulang)</span>
                    </span>
                  ) : null}
                </div>

                <p className="text-xs text-[#EAE4D3]/85 leading-relaxed">{season.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {season.guestSpotlights.map((g, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-[#0F1423] border border-[#EAE4D3]/15 text-[10px] font-mono text-[#EAE4D3]/80"
                    >
                      {g.name}: {g.itemHint}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAE4D3]/10">
                  <span className="text-[11px] font-mono text-[#4EF0D0] inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Hadiah: {season.rewardLabel}</span>
                  </span>

                  <button
                    type="button"
                    disabled={!unlocked || isRunning}
                    onClick={() => {
                      if (startSeason(season.id)) {
                        onClose();
                      }
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 ${
                      !unlocked || isRunning
                        ? 'bg-[#2C353D] text-[#EAE4D3]/45 cursor-not-allowed'
                        : 'bg-[#F5A623] text-[#0F1423] hover:brightness-110'
                    }`}
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>
                      {isRunning
                        ? 'Sedang Berlangsung'
                        : isCompleted
                          ? 'Mainkan Ulang Musim Ini'
                          : 'Mulai Musim (7 Malam)'}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
