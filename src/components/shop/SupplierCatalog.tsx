import { useState } from 'react';
import { CheckCircle2, PackagePlus, ShoppingBag, Sparkles } from 'lucide-react';
import { MARKET_BALANCE } from '../../data/balance';
import { MVP_SHOP_COMPONENTS } from '../../data/components';
import { UPGRADES } from '../../data/upgrades';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { formatRupiah } from '../../utils/format';
import { ContextualHintBanner } from '../hud/ContextualHintBanner';

export function SupplierCatalog() {
  const money = useGameStore((s) => s.money);
  const inventory = useGameStore((s) => s.inventory);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const marketPriceMultiplier = useGameStore((s) => s.marketPriceMultiplier);
  const icChipBoughtToday = useGameStore((s) => s.icChipBoughtToday);
  const buyComponent = useGameStore((s) => s.buyComponent);
  const buyUpgrade = useGameStore((s) => s.buyUpgrade);

  const [tab, setTab] = useState<'COMPONENTS' | 'UPGRADES'>('COMPONENTS');

  return (
    <div className="rounded-xl border border-[#EAE4D3]/20 bg-[#0F1423]/90 p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b border-[#EAE4D3]/15 pb-2.5 gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('COMPONENTS')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
              tab === 'COMPONENTS'
                ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0]'
                : 'bg-[#1A3B3A]/50 border-[#EAE4D3]/15 text-[#EAE4D3]/75 hover:border-[#4EF0D0]/50'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{ID_STRINGS.prep.tabComponents}</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('UPGRADES')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 border transition-colors ${
              tab === 'UPGRADES'
                ? 'bg-[#3D2E15] border-[#F5A623] text-[#F5A623]'
                : 'bg-[#1A3B3A]/50 border-[#EAE4D3]/15 text-[#EAE4D3]/75 hover:border-[#F5A623]/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {ID_STRINGS.prep.tabUpgrades} ({ownedUpgrades.length}/{UPGRADES.length})
            </span>
          </button>
        </div>

        <span className="font-mono text-xs text-[#EAE4D3]/70">
          {ID_STRINGS.hud.moneyLabel}:{' '}
          <strong className="text-[#F5A623]">{formatRupiah(money)}</strong>
        </span>
      </div>

      {tab === 'UPGRADES' && <ContextualHintBanner hintId="upgrades" />}

      {tab === 'COMPONENTS' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[520px] overflow-y-auto pr-1">
          {MVP_SHOP_COMPONENTS.map((item) => {
            const mult = marketPriceMultiplier[item.key] ?? 1;
            const effectivePrice = Math.round(item.price * mult);
            const deltaPct = Math.round((mult - 1) * 100);
            const isIcCapped =
              item.key === 'icChip' &&
              icChipBoughtToday >= MARKET_BALANCE.icChipDailyLimit;
            const canAfford = money >= effectivePrice && !isIcCapped;
            const currentStock = inventory[item.key];

            return (
              <div
                key={item.key}
                className="rounded-lg border border-[#EAE4D3]/15 bg-[#1A3B3A]/55 p-3.5 flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-sm text-[#EAE4D3]">
                      {item.name}
                    </div>
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#0F1423] text-[#4EF0D0] shrink-0">
                      {ID_STRINGS.prep.stockLabel}: {currentStock}
                    </span>
                  </div>
                  <p className="text-xs text-[#EAE4D3]/70 mt-1">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#EAE4D3]/10">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-sm text-[#F5A623]">
                      {formatRupiah(effectivePrice)}
                    </span>
                    {deltaPct !== 0 && (
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          deltaPct > 0
                            ? 'bg-[#E05A47]/20 text-[#E05A47]'
                            : 'bg-[#4EF0D0]/20 text-[#4EF0D0]'
                        }`}
                      >
                        {deltaPct > 0 ? `+${deltaPct}%` : `${deltaPct}%`}
                      </span>
                    )}
                  </div>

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
                      {isIcCapped
                        ? 'Batas 3/hari'
                        : `${ID_STRINGS.prep.buyButton} (+${item.packSize})`}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
          {UPGRADES.map((upg) => {
            const owned = ownedUpgrades.includes(upg.id);
            const canAfford = money >= upg.cost && !owned;
            return (
              <div
                key={upg.id}
                className={`rounded-lg border p-3.5 flex flex-col justify-between gap-2.5 ${
                  owned
                    ? 'bg-[#1E5631]/45 border-[#4EF0D0]/60'
                    : 'bg-[#1A3B3A]/55 border-[#EAE4D3]/15'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-sm text-[#EAE4D3]">
                      {upg.name}
                    </div>
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#0F1423] text-[#4EF0D0]">
                      {upg.category}
                    </span>
                  </div>
                  <p className="text-xs text-[#EAE4D3]/75 mt-1">{upg.effectText}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#EAE4D3]/10">
                  <span className="font-mono font-bold text-sm text-[#F5A623]">
                    {formatRupiah(upg.cost)}
                  </span>
                  {owned ? (
                    <span className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#4EF0D0]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {ID_STRINGS.prep.upgradeOwned}
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => buyUpgrade(upg.id)}
                      className={`px-3 py-1.5 rounded font-bold text-xs transition-transform active:scale-95 ${
                        canAfford
                          ? 'bg-[#F5A623] text-[#0F1423] hover:brightness-110'
                          : 'bg-[#2C353D] text-[#EAE4D3]/40 cursor-not-allowed'
                      }`}
                    >
                      {ID_STRINGS.prep.buyButton}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
