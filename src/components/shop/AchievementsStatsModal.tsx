import { useRef, useState } from 'react';
import { Award, BarChart3, Lock, Trophy, X } from 'lucide-react';
import { ACHIEVEMENTS } from '../../data/achievements';
import { MEMORY_FRAGMENTS } from '../../data/memories';
import { useGameStore } from '../../store/useGameStore';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface AchievementsStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
  embedded?: boolean;
  searchQuery?: string;
}

function formatPlayTime(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const hrs = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hrs > 0) return `${hrs}j ${remMins}m`;
  return `${remMins}m ${Math.floor(totalSec % 60)}d`;
}

export function AchievementsStatsModal({
  isOpen,
  onClose,
  embedded = false,
  searchQuery = '',
}: AchievementsStatsModalProps) {
  const achievements = useGameStore((s) => s.achievements);
  const stats = useGameStore((s) => s.stats);
  const level = useGameStore((s) => s.level);
  const xp = useGameStore((s) => s.xp);
  const memoriesUnlocked = useGameStore((s) => s.memoriesUnlocked);
  const unlockedTracks = useGameStore((s) => s.unlockedTracks);
  const ownedDecor = useGameStore((s) => s.ownedDecor);
  const seenEndings = useGameStore((s) => s.seenEndings);
  const starsWorkshop = useGameStore((s) => s.starsWorkshop);

  const [tab, setTab] = useState<'ACHIEVEMENTS' | 'STATS'>('ACHIEVEMENTS');
  const [catFilter, setCatFilter] = useState<string>('ALL');

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen && !embedded, modalRef, onClose);

  if (!isOpen) return null;

  const unlockedSet = new Set(achievements);
  const totalAch = ACHIEVEMENTS.length;
  const unlockedCount = achievements.length;
  const pct = Math.round((unlockedCount / Math.max(1, totalAch)) * 100);
  const masterworkRate =
    stats.totalRepairs > 0
      ? Math.round((stats.masterworkCount / stats.totalRepairs) * 100)
      : 0;

  const qLower = searchQuery.trim().toLowerCase();
  const filteredAch = ACHIEVEMENTS.filter((a) => {
    if (catFilter !== 'ALL' && a.category !== catFilter) return false;
    if (qLower) {
      return `${a.name} ${a.description} ${a.category}`.toLowerCase().includes(qLower);
    }
    return true;
  });

  const body = (
    <div
      ref={embedded ? undefined : modalRef}
      role={embedded ? undefined : 'dialog'}
      aria-modal={embedded ? undefined : 'true'}
      aria-labelledby={embedded ? undefined : 'ach-stats-title'}
      className={
        embedded
          ? 'flex-1 flex flex-col min-h-0 overflow-hidden'
          : 'w-full max-w-5xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden'
      }
    >
      {!embedded && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#EAE4D3]/15">
          <div>
            <h2
              id="ach-stats-title"
              className="text-lg font-bold text-[#F5A623] font-pixel-heading inline-flex items-center gap-2"
            >
              <Trophy className="w-5 h-5 text-[#4EF0D0]" aria-hidden="true" />
              <span>Lencana & Statistik Bengkel</span>
            </h2>
            <p className="text-xs font-mono text-[#EAE4D3]/70 mt-0.5">
              Terbuka {unlockedCount}/{totalAch} lencana ({pct}%) · 100% lokal di save Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Lencana dan Statistik"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

        <div className="px-6 py-2.5 bg-[#161B2C] border-b border-[#EAE4D3]/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'ACHIEVEMENTS'}
              onClick={() => setTab('ACHIEVEMENTS')}
              className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
                tab === 'ACHIEVEMENTS'
                  ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                  : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
              }`}
            >
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Lencana ({unlockedCount}/{totalAch})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'STATS'}
              onClick={() => setTab('STATS')}
              className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
                tab === 'STATS'
                  ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                  : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Statistik Seumur Hidup</span>
            </button>
          </div>

          {tab === 'ACHIEVEMENTS' && (
            <div className="flex flex-wrap gap-1.5 text-xs font-mono">
              {['ALL', 'BENGKEL', 'KOLEKSI', 'CERITA', 'UNIK'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCatFilter(c)}
                  className={`min-h-[30px] px-2.5 py-0.5 rounded border ${
                    catFilter === c
                      ? 'bg-[#4EF0D0]/20 border-[#4EF0D0] text-[#4EF0D0]'
                      : 'bg-[#0F1423] border-[#EAE4D3]/20 text-[#EAE4D3]/70'
                  }`}
                >
                  {c === 'ALL' ? 'Semua' : c}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'ACHIEVEMENTS' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredAch.map((ach) => {
                const open = unlockedSet.has(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`rounded-lg border p-3.5 space-y-1.5 ${
                      open
                        ? 'bg-[#1E5631]/40 border-[#4EF0D0] text-[#EAE4D3]'
                        : 'bg-[#161B2C]/75 border-[#EAE4D3]/15 text-[#EAE4D3]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[#F5A623]">
                        {ach.name}
                      </span>
                      {open ? (
                        <Trophy className="w-4 h-4 text-[#4EF0D0] shrink-0" aria-hidden="true" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-[#EAE4D3]/45 shrink-0" aria-hidden="true" />
                      )}
                    </div>
                    <p className="text-xs leading-snug">{ach.description}</p>
                    <div className="text-[10px] font-mono uppercase opacity-70">
                      Kategori: {ach.category} · {open ? 'TERBUKA' : 'TERKUNCI'}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-sm font-mono">
              {[
                { label: 'Total Perbaikan', value: `${stats.totalRepairs} unit` },
                { label: 'Rasio Masterwork', value: `${masterworkRate}% (${stats.masterworkCount})` },
                { label: 'Masterwork Beruntun Terbaik', value: `${stats.bestMasterworkStreak}×` },
                { label: 'Rekor Aliran (Flow)', value: `${stats.maxFlowStreak} / 5` },
                { label: 'Total Pendapatan', value: formatRupiah(stats.totalRevenue) },
                { label: 'Total Tip Diterima', value: formatRupiah(stats.totalTips) },
                { label: 'Total Jam Bermain', value: formatPlayTime(stats.playTimeSeconds) },
                { label: 'Level & XP Bengkel', value: `Lv.${level} (${xp} XP)` },
                {
                  label: 'Kenangan Terkumpul',
                  value: `${memoriesUnlocked.length} / ${MEMORY_FRAGMENTS.length}`,
                },
                { label: 'Tantangan Diselesaikan', value: `${stats.totalChallengesCompleted}` },
                { label: 'Barang Loak Dibongkar', value: `${stats.junkDisassembledCount}` },
                { label: 'Elusan Kucing Baut', value: `${stats.catPetsTotal}×` },
                { label: 'Dekorasi Dimiliki', value: `${ownedDecor.length} / 24` },
                { label: 'Kaset Musik Terbuka', value: `${unlockedTracks.length} / 4` },
                { label: 'Ending Diraih & Bintang', value: `${seenEndings.length}/3 · ★${starsWorkshop}` },
              ].map((row) => (
                <div
                  key={row.label}
                  className="rounded-lg bg-[#161B2C] border border-[#EAE4D3]/15 p-3.5 space-y-1"
                >
                  <div className="text-xs text-[#EAE4D3]/65">{row.label}</div>
                  <div className="text-base font-bold text-[#4EF0D0]">{row.value}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
  );

  if (embedded) return body;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      {body}
    </div>
  );
}
