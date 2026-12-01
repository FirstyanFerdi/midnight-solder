import { ClipboardList, Newspaper, Power } from 'lucide-react';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { SupplierCatalog } from './SupplierCatalog';

export function MorningPrepModal() {
  const day = useGameStore((s) => s.day);
  const activeOrders = useGameStore((s) => s.activeOrders);
  const openShopNightShift = useGameStore((s) => s.openShopNightShift);

  const noteIndex = Math.min(day - 1, ID_STRINGS.prep.bulletinNotes.length - 1);
  const bulletinText = ID_STRINGS.prep.bulletinNotes[noteIndex] ?? ID_STRINGS.prep.bulletinNotes[0];

  const carryOverOrders = activeOrders.filter(
    (o) => o.isCarryOver && (o.status === 'IN_PROGRESS' || o.status === 'READY')
  );

  return (
    <div className="flex-1 bg-[#0F1423] px-8 py-6 flex items-center justify-center">
      <div className="w-full max-w-5xl grid grid-cols-[340px_1fr] gap-6 items-start">
        {/* Kiri: Koran/Catatan Tempel + Order Titipan + Sakelar Buka */}
        <div className="space-y-4">
          <div className="rounded-xl border border-[#F5A623]/40 bg-[#161B2C] p-5 space-y-3">
            <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
              {ID_STRINGS.prep.heading}
            </div>

            <div className="rounded-lg bg-[#F5D67B] text-[#1D1B16] p-3.5 shadow border-l-4 border-[#B88218]">
              <div className="font-bold text-xs flex items-center gap-1.5 uppercase tracking-wide">
                <Newspaper className="w-4 h-4" />
                {ID_STRINGS.prep.bulletinTitle}
              </div>
              <p className="mt-1.5 text-sm leading-snug">{bulletinText}</p>
            </div>

            <div className="pt-2 border-t border-[#EAE4D3]/15">
              <div className="text-xs font-mono text-[#EAE4D3]/80 flex items-center gap-1.5 mb-2">
                <ClipboardList className="w-3.5 h-3.5 text-[#F5A623]" />
                {ID_STRINGS.prep.carryOverTitle}
              </div>
              {carryOverOrders.length === 0 ? (
                <p className="text-xs text-[#EAE4D3]/55">{ID_STRINGS.prep.carryOverEmpty}</p>
              ) : (
                <ul className="space-y-1.5 text-xs font-mono">
                  {carryOverOrders.map((o) => (
                    <li
                      key={o.orderId}
                      className="px-2.5 py-1.5 rounded bg-[#1A3B3A]/70 border border-[#EAE4D3]/15 flex justify-between"
                    >
                      <span className="truncate">{o.deviceName}</span>
                      <span className={o.status === 'READY' ? 'text-[#4EF0D0]' : 'text-[#F5A623]'}>
                        {o.status === 'READY' ? 'SIAP' : 'BELUM'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={openShopNightShift}
            className="w-full py-4 px-5 rounded-xl border-2 border-[#4EF0D0] bg-[#1E5631] hover:bg-[#256B3D] text-[#EAE4D3] font-bold text-base shadow-[0_0_24px_rgba(78,240,208,0.25)] transition-all active:scale-95 flex flex-col items-center gap-1"
          >
            <div className="flex items-center gap-2 text-[#4EF0D0]">
              <Power className="w-5 h-5" />
              <span>{ID_STRINGS.prep.openShopButton}</span>
            </div>
            <span className="text-[11px] font-mono font-normal text-[#EAE4D3]/80">
              {ID_STRINGS.prep.openShopHint}
            </span>
          </button>
        </div>

        {/* Kanan: Katalog Supplier */}
        <SupplierCatalog />
      </div>
    </div>
  );
}
