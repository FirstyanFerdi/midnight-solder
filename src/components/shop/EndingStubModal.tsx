import { Sparkles } from 'lucide-react';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { formatRupiah } from '../../utils/format';

export function EndingStubModal() {
  const ending = useGameStore((s) => s.ending) ?? 'B_PROFESSIONAL';
  const money = useGameStore((s) => s.money);
  const reputation = useGameStore((s) => s.reputation);
  const debt = useGameStore((s) => s.debt);
  const customers = useGameStore((s) => s.customers);
  const enterEndlessMode = useGameStore((s) => s.enterEndlessMode);

  const completedArcs = Object.values(customers).filter(
    (c) => c.isMainCast && c.arcStage >= 3
  ).length;

  const title = ID_STRINGS.ending.titles[ending];
  const lines = ID_STRINGS.ending.bodies[ending];

  return (
    <div className="flex-1 bg-[#0F1423] px-8 py-8 flex items-center justify-center">
      <div className="w-full max-w-2xl rounded-2xl border-2 border-[#F5A623] bg-[#161B2C] p-8 shadow-2xl animate-pop-in space-y-5">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
            {ID_STRINGS.ending.subtitle}
          </div>
          <h2 className="text-2xl font-black text-[#F5A623] mt-1">{title}</h2>
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-[#EAE4D3] border-y border-[#EAE4D3]/15 py-4">
          {lines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

        <div className="grid grid-cols-4 gap-3 text-center font-mono text-xs">
          <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3">
            <div className="text-[#EAE4D3]/65">Kas Akhir</div>
            <div className="text-sm font-bold text-[#F5A623] mt-0.5">{formatRupiah(money)}</div>
          </div>
          <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3">
            <div className="text-[#EAE4D3]/65">Reputasi</div>
            <div className="text-sm font-bold text-[#4EF0D0] mt-0.5">{reputation}</div>
          </div>
          <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3">
            <div className="text-[#EAE4D3]/65">Arc Tuntas</div>
            <div className="text-sm font-bold text-[#4EF0D0] mt-0.5">{completedArcs} / 5</div>
          </div>
          <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3">
            <div className="text-[#EAE4D3]/65">Sisa Utang</div>
            <div className="text-sm font-bold text-[#E05A47] mt-0.5">{formatRupiah(debt)}</div>
          </div>
        </div>

        <button
          type="button"
          onClick={enterEndlessMode}
          className="w-full py-3 rounded-xl bg-[#4EF0D0] text-[#0F1423] font-bold text-sm hover:brightness-110 inline-flex items-center justify-center gap-2 transition-transform active:scale-95"
        >
          <Sparkles className="w-4 h-4" />
          <span>{ID_STRINGS.ending.continueEndlessButton}</span>
        </button>
      </div>
    </div>
  );
}
