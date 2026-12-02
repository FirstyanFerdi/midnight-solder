import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  HandCoins,
  Home,
} from 'lucide-react';
import { ICON_POWER_SPRITE } from '../../art/sprites/foundationSprites';
import { ECONOMY_BALANCE, TIME_BALANCE } from '../../data/balance';
import {
  calculateDailyNetProfit,
  calculateLandlordLoanDebt,
  calculateRentDue,
  findAdvanceHelpCandidate,
} from '../../engine/EconomyEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { formatRupiah } from '../../utils/format';
import { SpriteIcon } from '../common/SpriteIcon';

export function LedgerModal() {
  const day = useGameStore((s) => s.day);
  const money = useGameStore((s) => s.money);
  const debt = useGameStore((s) => s.debt);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const rentPaidDay7 = useGameStore((s) => s.rentPaidDay7);
  const rentSettledForDay = useGameStore((s) => s.rentSettledForDay);
  const advanceHelpUsed = useGameStore((s) => s.advanceHelpUsed);
  const customers = useGameStore((s) => s.customers);
  const dailyStats = useGameStore((s) => s.dailyStats);

  const payRentNormal = useGameStore((s) => s.payRentNormal);
  const takeLandlordLoan = useGameStore((s) => s.takeLandlordLoan);
  const acceptCustomerAdvanceHelp = useGameStore((s) => s.acceptCustomerAdvanceHelp);
  const failDay14Rent = useGameStore((s) => s.failDay14Rent);
  const finishDay14ToEnding = useGameStore((s) => s.finishDay14ToEnding);
  const proceedToNextDay = useGameStore((s) => s.proceedToNextDay);

  const netProfit = calculateDailyNetProfit(dailyStats);
  const rentDue = calculateRentDue(day, debt, endlessMode);
  const isRentDay = rentDue > 0;
  const isRentSettled =
    !isRentDay ||
    (day === 7 && rentPaidDay7) ||
    rentSettledForDay === day;

  const targetRentDisplay =
    day < 7 ? ECONOMY_BALANCE.rentDay7 : ECONOMY_BALANCE.rentDay14 + debt;
  const rentProgress = Math.min(100, Math.round((money / Math.max(1, targetRentDisplay)) * 100));
  const mvpReached = day >= TIME_BALANCE.mvpTargetDays && day < 7;
  const advanceCandidate = findAdvanceHelpCandidate(customers, advanceHelpUsed);
  const shortfall = Math.max(0, rentDue - money);
  const loanDebtAdded = calculateLandlordLoanDebt(shortfall);

  return (
    <div className="flex-1 bg-[#0F1423] px-8 py-6 flex items-center justify-center">
      <div className="w-full max-w-xl rounded-xl border-2 border-[#F5A623] bg-[#161B2C] p-6 shadow-2xl animate-pop-in space-y-4">
        <div className="flex items-center justify-between border-b border-[#EAE4D3]/15 pb-3">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
              {ID_STRINGS.hud.dayLabel} {day} · {ID_STRINGS.ledger.dayFinished}
              {endlessMode ? ` · ${ID_STRINGS.ledger.endlessBadge}` : ''}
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

        <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-4 space-y-2 text-sm font-mono">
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
          <div className="flex justify-between items-center">
            <span className="text-[#EAE4D3]/75 inline-flex items-center gap-1.5">
              <SpriteIcon sprite={ICON_POWER_SPRITE} scale={1} />
              <span>{ID_STRINGS.ledger.electricity}</span>
            </span>
            <span className="text-[#E05A47]">-{formatRupiah(dailyStats.electricityCost)}</span>
          </div>

          <div className="border-t border-[#EAE4D3]/15 pt-2 flex justify-between text-base font-bold">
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

          {debt > 0 && (
            <div className="flex justify-between items-center text-xs font-mono text-[#E05A47]">
              <span>{ID_STRINGS.ledger.debtCarriedLabel}</span>
              <span>{formatRupiah(debt)}</span>
            </div>
          )}

          {!isRentDay && (
            <div>
              <div className="flex justify-between text-xs font-mono text-[#EAE4D3]/70 mb-1">
                <span>{day < 7 ? ID_STRINGS.ledger.rentProgress : 'Progres Sewa Berikutnya'}</span>
                <span>
                  {formatRupiah(money)} / {formatRupiah(targetRentDisplay)} ({rentProgress}%)
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[#0F1423] overflow-hidden">
                <div
                  className="h-full bg-[#F5A623] transition-all duration-300"
                  style={{ width: `${rentProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Tagihan Sewa Hari 7, Hari 14, & Mingguan Endless */}
        {isRentDay && (
          <div className="rounded-lg border-2 border-[#F5A623] bg-[#0F1423]/95 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#F5A623] flex items-center gap-2">
                <Home className="w-4 h-4" />
                {ID_STRINGS.ledger.rentTitle} ({ID_STRINGS.hud.dayLabel} {day})
              </span>
              <span className="font-mono font-bold text-base text-[#EAE4D3]">
                {formatRupiah(rentDue)}
              </span>
            </div>

            {isRentSettled ? (
              <div className="text-xs font-mono text-[#4EF0D0] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{ID_STRINGS.ledger.rentPaidBadge}</span>
              </div>
            ) : money >= rentDue ? (
              <button
                type="button"
                onClick={payRentNormal}
                className="w-full py-2.5 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-sm hover:brightness-110"
              >
                {ID_STRINGS.ledger.rentPayButton} ({formatRupiah(rentDue)})
              </button>
            ) : day === 14 && !endlessMode ? (
              <div className="space-y-2">
                <p className="text-xs font-mono text-[#E05A47] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Kas tidak mencukupi sewa Hari 14 (kurang {formatRupiah(shortfall)}).</span>
                </p>
                <button
                  type="button"
                  onClick={failDay14Rent}
                  className="w-full py-2.5 rounded-lg bg-[#E05A47] text-[#0F1423] font-bold text-sm hover:brightness-110"
                >
                  {ID_STRINGS.ledger.rentFailedDay14Button}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-mono text-[#E05A47] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Kas kurang {formatRupiah(shortfall)}. Pilih opsi gagal lunak:</span>
                </p>

                <button
                  type="button"
                  onClick={takeLandlordLoan}
                  className="w-full py-2 px-3 rounded-lg bg-[#3D2E15] border border-[#F5A623] text-[#F5A623] font-bold text-xs hover:brightness-110 flex items-center justify-between"
                >
                  <span>{ID_STRINGS.ledger.rentLoanButton}</span>
                  <span className="font-mono">+{formatRupiah(loanDebtAdded)}</span>
                </button>

                {advanceCandidate && (
                  <button
                    type="button"
                    onClick={acceptCustomerAdvanceHelp}
                    className="w-full py-2 px-3 rounded-lg bg-[#1E5631] border border-[#4EF0D0] text-[#4EF0D0] font-bold text-xs hover:brightness-110 flex items-center justify-center gap-1.5"
                  >
                    <HandCoins className="w-4 h-4" />
                    <span>
                      {ID_STRINGS.ledger.rentAdvanceButton} {advanceCandidate.name} (Affinity{' '}
                      {advanceCandidate.affinity})
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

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

          {day === 14 && !endlessMode ? (
            <button
              type="button"
              disabled={!isRentSettled}
              onClick={finishDay14ToEnding}
              className="px-5 py-2.5 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-sm hover:brightness-110 disabled:opacity-40 inline-flex items-center gap-2"
            >
              <span>{ID_STRINGS.ledger.finishDay14Button}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!isRentSettled}
              onClick={proceedToNextDay}
              className="px-5 py-2.5 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-sm hover:brightness-110 disabled:opacity-40 inline-flex items-center gap-2 transition-transform active:scale-95"
            >
              <span>{ID_STRINGS.ledger.nextDayButton}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
