import { ArrowRight, Award, BookOpen, CheckCircle2 } from 'lucide-react';
import { ECONOMY_BALANCE, TIME_BALANCE } from '../../data/balance';
import { calculateDailyNetProfit } from '../../engine/EconomyEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { formatRupiah } from '../../utils/format';

export function LedgerModal() {
  const day = useGameStore((s) => s.day);
  const money = useGameStore((s) => s.money);
  const dailyStats = useGameStore((s) => s.dailyStats);
  const proceedToNextDay = useGameStore((s) => s.proceedToNextDay);

  const netProfit = calculateDailyNetProfit(dailyStats);
  const rentProgress = Math.min(100, Math.round((money / ECONOMY_BALANCE.rentDay7) * 100));
  const mvpReached = day >= TIME_BALANCE.mvpTargetDays;

  return (
    <div className="flex-1 bg-[#0F1423] px-8 py-6 flex items-center justify-center">
      <div className="w-full max-w-xl rounded-xl border-2 border-[#F5A623] bg-[#161B2C] p-6 shadow-2xl animate-pop-in space-y-5">
        <div className="flex items-center justify-between border-b border-[#EAE4D3]/15 pb-3">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
              {ID_STRINGS.hud.dayLabel} {day} · {ID_STRINGS.ledger.dayFinished}
            </div>
            <h2 className="text-xl font-bold text-[#F5A623] flex items-center gap-2 mt-0.5">
              <BookOpen className="w-5 h-5" />
              {ID_STRINGS.ledger.title}
            </h2>
          </div>
          <div className="text-right font-mono text-xs text-[#EAE4D3]/75">
            <div>{ID_STRINGS.ledger.repairsCount}</div>
            <div className="text-lg font-bold text-[#4EF0D0]">{dailyStats.repairsCompleted}</div>
          </div>
        </div>

        <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-4 space-y-2.5 text-sm font-mono">
          <div className="flex justify-between">
            <span className="text-[#EAE4D3]/75">{ID_STRINGS.ledger.revenue}</span>
            <span className="text-[#4EF0D0]">+{formatRupiah(dailyStats.revenue)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#EAE4D3]/75">{ID_STRINGS.ledger.tips}</span>
            <span className="text-[#4EF0D0]">+{formatRupiah(dailyStats.tips)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#EAE4D3]/75">{ID_STRINGS.ledger.expenses}</span>
            <span className="text-[#E05A47]">-{formatRupiah(dailyStats.expenses)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#EAE4D3]/75">{ID_STRINGS.ledger.electricity}</span>
            <span className="text-[#E05A47]">-{formatRupiah(dailyStats.electricityCost)}</span>
          </div>

          <div className="border-t border-[#EAE4D3]/15 pt-2.5 flex justify-between text-base font-bold">
            <span>{ID_STRINGS.ledger.netProfit}</span>
            <span className={netProfit >= 0 ? 'text-[#4EF0D0]' : 'text-[#E05A47]'}>
              {netProfit >= 0 ? '+' : ''}
              {formatRupiah(netProfit)}
            </span>
          </div>
        </div>

        <div className="rounded-lg bg-[#1A3B3A]/60 border border-[#4EF0D0]/30 p-4 space-y-2">
          <div className="flex justify-between items-center text-sm font-mono">
            <span className="text-[#EAE4D3]/80">{ID_STRINGS.ledger.currentMoney}</span>
            <span className="text-lg font-bold text-[#F5A623]">{formatRupiah(money)}</span>
          </div>

          <div>
            <div className="flex justify-between text-xs font-mono text-[#EAE4D3]/70 mb-1">
              <span>{ID_STRINGS.ledger.rentProgress}</span>
              <span>
                {formatRupiah(money)} / {formatRupiah(ECONOMY_BALANCE.rentDay7)} ({rentProgress}%)
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-[#0F1423] overflow-hidden">
              <div
                className="h-full bg-[#F5A623] transition-all duration-300"
                style={{ width: `${rentProgress}%` }}
              />
            </div>
          </div>
        </div>

        {mvpReached && (
          <div className="rounded-lg bg-[#1E5631]/65 border border-[#4EF0D0] p-3.5 flex items-start gap-2.5 text-xs">
            <Award className="w-5 h-5 text-[#4EF0D0] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[#4EF0D0]">{ID_STRINGS.ledger.mvpSummaryTitle}</div>
              <p className="text-[#EAE4D3]/85 mt-0.5">{ID_STRINGS.ledger.mvpSummaryDesc}</p>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-xs font-mono text-[#4EF0D0]/85 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {ID_STRINGS.ledger.autoSaveNote}
          </span>

          <button
            type="button"
            onClick={proceedToNextDay}
            className="px-5 py-2.5 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-sm hover:brightness-110 inline-flex items-center gap-2 transition-transform active:scale-95"
          >
            <span>{ID_STRINGS.ledger.nextDayButton}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
