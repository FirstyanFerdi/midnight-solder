import { PackagePlus, ShoppingBag } from 'lucide-react';
import { MVP_SHOP_COMPONENTS } from '../../data/components';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { formatRupiah } from '../../utils/format';

export function SupplierCatalog() {
  const money = useGameStore((s) => s.money);
  const inventory = useGameStore((s) => s.inventory);
  const buyComponent = useGameStore((s) => s.buyComponent);

  return (
    <div className="rounded-xl border border-[#EAE4D3]/20 bg-[#0F1423]/90 p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-[#EAE4D3]/15 pb-2.5">
        <h2 className="text-base font-bold text-[#F5A623] flex items-center gap-2">
          <ShoppingBag className="w-4 h-4 text-[#4EF0D0]" />
          {ID_STRINGS.prep.catalogTitle}
        </h2>
        <span className="font-mono text-xs text-[#EAE4D3]/70">
          {ID_STRINGS.hud.moneyLabel}: <strong className="text-[#F5A623]">{formatRupiah(money)}</strong>
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {MVP_SHOP_COMPONENTS.map((item) => {
          const canAfford = money >= item.price;
          const currentStock = inventory[item.key];
          return (
            <div
              key={item.key}
              className="rounded-lg border border-[#EAE4D3]/15 bg-[#1A3B3A]/55 p-3.5 flex flex-col justify-between gap-2.5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="font-semibold text-sm text-[#EAE4D3]">{item.name}</div>
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#0F1423] text-[#4EF0D0] shrink-0">
                    {ID_STRINGS.prep.stockLabel}: {currentStock}
                  </span>
                </div>
                <p className="text-xs text-[#EAE4D3]/70 mt-1">{item.description}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#EAE4D3]/10">
                <span className="font-mono font-bold text-sm text-[#F5A623]">
                  {formatRupiah(item.price)}
                </span>
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => buyComponent(item.key)}
                  className={`px-3 py-1.5 rounded font-bold text-xs inline-flex items-center gap-1.5 transition-transform active:scale-95 ${
                    canAfford
                      ? 'bg-[#F5A623] text-[#0F1423] hover:brightness-110'
                      : 'bg-[#2C353D] text-[#EAE4D3]/40 cursor-not-allowed'
                  }`}
                >
                  <PackagePlus className="w-3.5 h-3.5" />
                  <span>
                    {ID_STRINGS.prep.buyButton} (+{item.packSize})
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
