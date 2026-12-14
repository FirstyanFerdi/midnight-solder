import { useRef } from 'react';
import { RotateCcw, Sparkles, Wrench, X } from 'lucide-react';
import { PERKS, PERK_BRANCH_LABELS } from '../../data/perks';
import { getXpProgressInLevel } from '../../engine/LevelEngine';
import { useGameStore } from '../../store/useGameStore';
import { PerkBranch } from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface SpecializationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const BRANCH_ORDER: readonly PerkBranch[] = ['TANGAN', 'MATA', 'HATI'];

export function SpecializationModal({ isOpen, onClose }: SpecializationModalProps) {
  const xp = useGameStore((s) => s.xp);
  const level = useGameStore((s) => s.level);
  const skillPoints = useGameStore((s) => s.skillPoints);
  const perks = useGameStore((s) => s.perks);
  const phase = useGameStore((s) => s.phase);
  const upgradePerk = useGameStore((s) => s.upgradePerk);
  const respecPerks = useGameStore((s) => s.respecPerks);

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);
  if (!isOpen) return null;

  const progress = getXpProgressInLevel(xp);
  const canRespec = phase === 'MORNING_PREP';
  const hasAnySpent = Object.values(perks).some((v) => typeof v === 'number' && v > 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="spec-modal-title"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className="w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl animate-pop-in"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h2
              id="spec-modal-title"
              className="text-lg font-bold text-[#F5A623] font-pixel-heading inline-flex items-center gap-2"
            >
              <Wrench className="w-5 h-5 text-[#4EF0D0]" aria-hidden="true" />
              <span>Level Bengkel & Spesialisasi</span>
            </h2>
            <p className="text-xs font-mono text-[#EAE4D3]/70 mt-0.5">
              Perbaiki perangkat untuk menaikkan level. Respec gratis tersedia setiap Persiapan Pagi.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={respecPerks}
              disabled={!canRespec || !hasAnySpent}
              title={
                canRespec
                  ? 'Reset seluruh spesialisasi secara gratis'
                  : 'Respec tersedia saat Persiapan Pagi (Morning Prep)'
              }
              className="min-h-[34px] px-3 py-1.5 rounded border border-[#F5A623]/60 bg-[#1A3B3A] text-xs font-mono text-[#F5A623] hover:bg-[#1E5631] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Respec Gratis</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Spesialisasi"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">

        {/* Bar Level & Poin Keahlian */}
        <div className="rounded-lg bg-[#161B2C] border border-[#EAE4D3]/15 p-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex-1 min-w-[240px] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#4EF0D0] font-bold">Level Bengkel {level} / 10</span>
              <span className="text-[#EAE4D3]/75">
                {progress.nextLevelXp !== null
                  ? `XP: ${xp} / ${progress.nextLevelXp} (kurang ${progress.xpNeededForNext})`
                  : `XP Maksimal (${xp})`}
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-[#080B14] overflow-hidden border border-[#4EF0D0]/30">
              <div
                className="h-full bg-[#4EF0D0] transition-all duration-300"
                style={{ width: `${Math.round(progress.progressRatio * 100)}%` }}
              />
            </div>
          </div>

          <div className="px-3.5 py-2 rounded-lg bg-[#1A3B3A] border border-[#F5A623]/55 text-xs font-mono">
            <span className="text-[#EAE4D3]/80">Poin Keahlian Tersedia: </span>
            <span className="text-base font-bold text-[#F5A623]">{skillPoints}</span>
          </div>
        </div>

        {/* 3 Cabang Spesialisasi */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {BRANCH_ORDER.map((branch) => {
            const meta = PERK_BRANCH_LABELS[branch];
            const branchPerks = PERKS.filter((p) => p.branch === branch);
            return (
              <section
                key={branch}
                className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C]/85 p-3.5 space-y-3"
              >
                <div className="border-b border-[#EAE4D3]/10 pb-2">
                  <h3 className="text-sm font-bold" style={{ color: meta.colorHex }}>
                    {meta.title}
                  </h3>
                  <p className="text-[11px] font-mono text-[#EAE4D3]/65">{meta.subtitle}</p>
                </div>

                <div className="space-y-2.5">
                  {branchPerks.map((perk) => {
                    const currentRank = perks[perk.id] ?? 0;
                    const maxed = currentRank >= perk.maxRank;
                    const canUpgrade = !maxed && skillPoints > 0;
                    const nextRank = Math.min(perk.maxRank, currentRank + 1);

                    return (
                      <div
                        key={perk.id}
                        className="rounded-lg border border-[#EAE4D3]/15 bg-[#0F1423]/90 p-3 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-bold text-[#EAE4D3]">{perk.name}</div>
                            <p className="text-[11px] text-[#EAE4D3]/70 leading-snug">
                              {perk.summary}
                            </p>
                          </div>
                          <span className="px-2 py-0.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/35 text-[11px] font-mono text-[#4EF0D0] shrink-0">
                            {currentRank}/{perk.maxRank}
                          </span>
                        </div>

                        <div className="text-[11px] font-mono space-y-0.5 bg-[#080B14]/70 rounded p-2">
                          <div className="text-[#EAE4D3]/80">
                            Saat ini:{' '}
                            <span className="text-[#4EF0D0]">
                              {currentRank > 0
                                ? perk.effectPerRankText(currentRank)
                                : 'Belum aktif'}
                            </span>
                          </div>
                          {!maxed && (
                            <div className="text-[#EAE4D3]/60">
                              Rank {nextRank}:{' '}
                              <span className="text-[#F5A623]">
                                {perk.effectPerRankText(nextRank)}
                              </span>
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => upgradePerk(perk.id)}
                          disabled={!canUpgrade}
                          className="w-full min-h-[34px] py-1.5 px-3 rounded bg-[#F5A623] text-[#0F1423] font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {maxed
                              ? 'Rank Maksimal'
                              : skillPoints > 0
                                ? `Tingkatkan ke Rank ${nextRank} (1 Poin)`
                                : 'Butuh Poin Keahlian'}
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
        </div>
      </div>
    </div>
  );
}
