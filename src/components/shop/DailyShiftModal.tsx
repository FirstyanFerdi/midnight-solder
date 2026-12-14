import { useRef, useState } from 'react';
import { CalendarCheck, CheckCircle2, CloudRain, Copy, Layers, Play, Trophy, X } from 'lucide-react';
import { DAILY_SHIFT_BALANCE, WEEKLY_SHIFT_BALANCE } from '../../data/balance';
import { NIGHT_CARDS_BY_ID } from '../../data/nightCards';
import {
  buildDailyShiftSetup,
  buildWeeklyShiftSetup,
  formatDateKey,
  formatWeekKey,
} from '../../engine/DailyShiftEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface DailyShiftModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DailyShiftModal({ isOpen, onClose }: DailyShiftModalProps) {
  const dailyHistory = useGameStore((s) => s.dailyHistory);
  const weeklyHistory = useGameStore((s) => s.weeklyHistory);
  const startDailyShift = useGameStore((s) => s.startDailyShift);
  const pushFeedback = useGameStore((s) => s.pushFeedback);

  const [modeTab, setModeTab] = useState<'DAILY' | 'WEEKLY'>('DAILY');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  if (!isOpen) return null;

  const todayKey = formatDateKey();
  const weekKey = formatWeekKey();
  const isWeeklyTab = modeTab === 'WEEKLY';
  const dailySetup = buildDailyShiftSetup(todayKey);
  const weeklySetup = buildWeeklyShiftSetup(weekKey);
  const activeSetup = isWeeklyTab ? weeklySetup : dailySetup;
  const activeHistory = isWeeklyTab ? weeklyHistory : dailyHistory;
  const featuredCard = NIGHT_CARDS_BY_ID[activeSetup.featuredCardId];

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      pushFeedback(`Kode skor disalin: ${code}`, 'success');
    } catch {
      pushFeedback(`Kode skor Anda: ${code}`, 'info');
    }
  };

  const handleStart = () => {
    onClose();
    if (isWeeklyTab) {
      startDailyShift(weekKey, 'WEEKLY');
    } else {
      startDailyShift(todayKey, 'DAILY');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="daily-shift-title"
        className="w-full max-w-2xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE4D3]/15">
          <div>
            <h2
              id="daily-shift-title"
              className="text-lg font-bold text-[#4EF0D0] font-pixel-heading inline-flex items-center gap-2"
            >
              <CalendarCheck className="w-5 h-5 text-[#F5A623]" aria-hidden="true" />
              <span>
                {isWeeklyTab ? ID_STRINGS.shiftMode.weeklyTitle : ID_STRINGS.shiftMode.dailyTitle}
              </span>
            </h2>
            <p className="text-xs font-mono text-[#EAE4D3]/70 mt-0.5">
              {isWeeklyTab ? `Pekan ${weekKey}` : `Tanggal ${todayKey}`} · Seed #{activeSetup.seed} ·{' '}
              {ID_STRINGS.shiftMode.offlineSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Shift Harian & Mingguan"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 px-6 pt-3 pb-1 border-b border-[#EAE4D3]/10">
          <button
            type="button"
            onClick={() => setModeTab('DAILY')}
            className={`px-3 py-1.5 rounded-t text-xs font-mono font-bold border-b-2 transition-colors ${
              !isWeeklyTab
                ? 'border-[#4EF0D0] text-[#4EF0D0] bg-[#161B2C]'
                : 'border-transparent text-[#EAE4D3]/65 hover:text-[#EAE4D3]'
            }`}
          >
            Shift Harian ({todayKey})
          </button>
          <button
            type="button"
            onClick={() => setModeTab('WEEKLY')}
            className={`px-3 py-1.5 rounded-t text-xs font-mono font-bold border-b-2 transition-colors ${
              isWeeklyTab
                ? 'border-[#F5A623] text-[#F5A623] bg-[#161B2C]'
                : 'border-transparent text-[#EAE4D3]/65 hover:text-[#EAE4D3]'
            }`}
          >
            Shift Mingguan ({weekKey})
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div className="rounded-lg bg-[#161B2C] border border-[#EAE4D3]/15 p-4 space-y-3">
            {isWeeklyTab && (
              <div className="rounded bg-[#0F1423] border border-[#F5A623]/40 p-2.5 text-xs font-mono">
                <div className="text-[#F5A623] font-bold">{weeklySetup.theme.title}</div>
                <div className="text-[#EAE4D3]/80 mt-0.5">{weeklySetup.theme.ruleText}</div>
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-[#F5A623] font-bold">
                Aturan Tetap: {activeSetup.nightsCount} Malam · Modal{' '}
                {formatRupiah(activeSetup.startingMoney)}
              </span>
              <span className="text-[#4EF0D0]">{ID_STRINGS.shiftMode.saveProtectedNote}</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs font-mono">
              {activeSetup.weatherSequence.map((w, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded bg-[#0F1423] border border-[#EAE4D3]/15 flex items-center gap-1.5"
                >
                  <CloudRain className="w-3.5 h-3.5 text-[#4EF0D0] shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    M{idx + 1}: {ID_STRINGS.weather[w]}
                  </span>
                </div>
              ))}
            </div>

            {featuredCard && (
              <div className="p-2.5 rounded bg-[#1A3B3A]/60 border border-[#F5A623]/40 text-xs">
                <div className="font-bold text-[#F5A623] inline-flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kartu Malam Unggulan Malam 1: {featuredCard.name}</span>
                </div>
                <div className="text-[11px] font-mono text-[#EAE4D3]/80 mt-0.5">
                  + {featuredCard.upsideText} | - {featuredCard.downsideText}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleStart}
              className="w-full py-3 px-4 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-sm hover:brightness-110 inline-flex items-center justify-center gap-2 transition-transform active:scale-95"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>
                {isWeeklyTab
                  ? `Mulai Shift Mingguan (${weekKey})`
                  : `Mulai Shift Harian (${todayKey})`}
              </span>
            </button>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-[#F5A623] uppercase tracking-wider inline-flex items-center gap-1.5 font-bold">
                <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  Rekor Pribadi {isWeeklyTab ? 'Mingguan' : 'Harian'} Top{' '}
                  {isWeeklyTab
                    ? WEEKLY_SHIFT_BALANCE.maxHistoryEntries
                    : DAILY_SHIFT_BALANCE.maxHistoryEntries}
                </span>
              </span>
              <span className="text-[#EAE4D3]/60">{activeHistory.length} catatan</span>
            </div>

            {activeHistory.length === 0 ? (
              <div className="rounded-lg bg-[#161B2C]/70 border border-[#EAE4D3]/15 p-4 text-xs font-mono text-[#EAE4D3]/65 text-center">
                {isWeeklyTab
                  ? 'Belum ada rekor Shift Mingguan. Mainkan 3 malam mingguan untuk mencetak kode MSW- pertamamu!'
                  : 'Belum ada rekor Shift Harian. Mainkan 3 malam cepat untuk mencetak kode skor pertamamu!'}
              </div>
            ) : (
              <div className="space-y-1.5">
                {activeHistory.map((entry, idx) => (
                  <div
                    key={`${entry.code}_${idx}`}
                    className="rounded-lg bg-[#161B2C] border border-[#EAE4D3]/15 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="text-[#F5A623] font-bold w-5">#{idx + 1}</span>
                      <div>
                        <div className="text-[#EAE4D3] font-bold">
                          Skor {entry.score.toLocaleString('id-ID')} · {entry.dateKey}
                        </div>
                        <div className="text-[11px] text-[#EAE4D3]/65">
                          Kas {formatRupiah(entry.finalMoney)} · Avg Q {entry.avgQuality} · Tantangan{' '}
                          {entry.challengesCompleted}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(entry.code)}
                      className="px-2.5 py-1 min-h-[30px] rounded bg-[#0F1423] border border-[#4EF0D0]/45 text-[#4EF0D0] inline-flex items-center gap-1 hover:bg-[#1E5631]/60"
                    >
                      {copiedCode === entry.code ? (
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>{entry.code}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
