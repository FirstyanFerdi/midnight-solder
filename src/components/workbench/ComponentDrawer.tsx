import { useState } from 'react';
import { ChevronDown, ChevronRight, Recycle } from 'lucide-react';
import { SpriteDefinition } from '../../art/SpriteFactory';
import { PART_RESISTOR_SPRITE } from '../../art/sprites/foundationSprites';
import {
  PART_BATTERY_BELT_SPRITE,
  PART_CAPACITOR_SPRITE,
  PART_COPPER_WIRE_SPRITE,
  PART_IC_CHIP_SPRITE,
  PART_RARE_SPRITE,
  PART_SCRAP_SPRITE,
  PART_SOLDER_TIN_SPRITE,
} from '../../art/sprites/workbenchSprites';
import { PART_QUALITY_SCORES } from '../../data/balance';
import { COMPONENT_CATALOG } from '../../data/components';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { ComponentKey } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { SpriteIcon } from '../common/SpriteIcon';
import { JunkBinModal } from '../shop/JunkBinModal';

const DISPLAY_KEYS: ComponentKey[] = [
  'solderTin',
  'resistor',
  'capacitor',
  'copperWire',
  'icChip',
  'batteryBelt',
  'scrapPart',
];

const PART_SPRITES: Record<ComponentKey, SpriteDefinition> = {
  solderTin: PART_SOLDER_TIN_SPRITE,
  resistor: PART_RESISTOR_SPRITE,
  capacitor: PART_CAPACITOR_SPRITE,
  copperWire: PART_COPPER_WIRE_SPRITE,
  icChip: PART_IC_CHIP_SPRITE,
  batteryBelt: PART_BATTERY_BELT_SPRITE,
  scrapPart: PART_SCRAP_SPRITE,
};

export function ComponentDrawer() {
  const inventory = useGameStore((s) => s.inventory);
  const rareParts = useGameStore((s) => s.rareParts);
  const ownedJunkCount = useGameStore((s) => s.ownedJunkItems.length);
  const activeOrders = useGameStore((s) => s.activeOrders);
  const selectedOrderId = useGameStore((s) => s.selectedOrderId);
  const marketPriceMultiplier = useGameStore((s) => s.marketPriceMultiplier);
  const selectOrder = useGameStore((s) => s.selectOrder);

  const [junkOpen, setJunkOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(true);

  const workableOrders = activeOrders.filter(
    (o) => o.status === 'IN_PROGRESS' || o.status === 'READY'
  );

  return (
    <aside
      aria-label="Laci komponen dan daftar order"
      className="w-64 xl:w-72 shrink-0 min-h-0 overflow-y-auto border-l-2 border-[#080B14] bg-[#0F1423]/95 p-3 xl:p-4 flex flex-col gap-3 shadow-xl"
    >
      <div>
        <button
          type="button"
          onClick={() => setDrawerOpen((o) => !o)}
          aria-expanded={drawerOpen}
          className="w-full flex items-center justify-between text-xs font-mono uppercase tracking-wider text-[#F5A623] mb-2 px-1 py-1 rounded hover:bg-[#19223B]"
        >
          <span>{ID_STRINGS.workbench.drawerTitle}</span>
          {drawerOpen ? (
            <ChevronDown className="w-4 h-4 text-[#4EF0D0]" />
          ) : (
            <ChevronRight className="w-4 h-4 text-[#4EF0D0]" />
          )}
        </button>

        <div
          className={`space-y-1.5 overflow-hidden transition-all duration-200 ${
            drawerOpen ? 'max-h-[460px] opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          {DISPLAY_KEYS.map((key) => {
            const meta = COMPONENT_CATALOG[key];
            const count = inventory[key];
            const isScrap = key === 'scrapPart';
            const mult = marketPriceMultiplier[key] ?? 1;
            const unitPrice = Math.round(meta.price * mult);

            return (
              <div
                key={key}
                className={`px-2.5 py-1.5 rounded-lg border-2 flex items-center justify-between text-xs shadow-[2px_2px_0_#080B14] ${
                  count > 0
                    ? 'bg-[#1A3B3A]/65 border-[#28365C]'
                    : 'bg-[#E05A47]/15 border-[#E05A47]/60'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded bg-[#080B14]/85 border border-[#28365C] flex items-center justify-center shrink-0">
                    <SpriteIcon sprite={PART_SPRITES[key]} scale={1} />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold truncate text-[#EAE4D3] flex items-center gap-1">
                      <span>{isScrap ? '◆' : '●'}</span>
                      <span>{meta.shortName}</span>
                    </div>
                    <div className="text-[10px] font-mono text-[#EAE4D3]/65">
                      {isScrap
                        ? `Scrap K=${PART_QUALITY_SCORES.scrap}`
                        : `Ori K=100 · ${formatRupiah(unitPrice)}`}
                    </div>
                  </div>
                </div>
                <span
                  className={`font-mono font-bold text-xs px-1.5 py-0.5 rounded bg-[#080B14] ${
                    count > 0 ? 'text-[#4EF0D0]' : 'text-[#E05A47]'
                  }`}
                >
                  {count}x
                </span>
              </div>
            );
          })}

          <div
            className={`px-2.5 py-1.5 rounded-lg border-2 flex items-center justify-between text-xs shadow-[2px_2px_0_#080B14] ${
              rareParts > 0
                ? 'bg-[#1E5631]/70 border-[#F5A623]/70'
                : 'bg-[#1A3B3A]/35 border-[#28365C] opacity-75'
            }`}
          >
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-[#080B14]/85 border border-[#F5A623]/40 flex items-center justify-center shrink-0">
                <SpriteIcon sprite={PART_RARE_SPRITE} scale={1} />
              </div>
              <div>
                <div className="font-semibold text-[#F5A623]">★ Langka</div>
                <div className="text-[10px] font-mono text-[#EAE4D3]/65">K=100 · Bonus</div>
              </div>
            </div>
            <span className="font-mono font-bold text-[#F5A623]">{rareParts}x</span>
          </div>

          <button
            type="button"
            onClick={() => setJunkOpen(true)}
            className="w-full px-3 py-2 rounded-lg border-2 border-[#4EF0D0]/50 bg-[#1A3B3A]/80 hover:bg-[#1E5631] text-xs font-semibold flex items-center justify-between transition-colors shadow-[2px_2px_0_#080B14]"
          >
            <span className="inline-flex items-center gap-1.5 text-[#4EF0D0]">
              <Recycle className="w-3.5 h-3.5" />
              <span>Bongkar Rongsokan</span>
            </span>
            <span className="font-mono text-[#F5A623]">{ownedJunkCount}</span>
          </button>
        </div>
      </div>

      <div className="border-t border-[#EAE4D3]/15 pt-3 flex-1 min-h-[120px] overflow-y-auto">
        <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0] mb-2">
          {ID_STRINGS.workbench.selectOrderLabel} ({workableOrders.length})
        </div>

        {workableOrders.length === 0 ? (
          <p className="text-xs text-[#EAE4D3]/60">Belum ada order di meja.</p>
        ) : (
          <div className="space-y-2">
            {workableOrders.map((order) => {
              const selected = order.orderId === selectedOrderId;
              return (
                <button
                  key={order.orderId}
                  type="button"
                  onClick={() => selectOrder(order.orderId)}
                  className={`w-full text-left p-2.5 rounded-lg border-2 transition-colors shadow-[2px_2px_0_#080B14] ${
                    selected
                      ? 'bg-[#1E5631]/80 border-[#F5A623]'
                      : 'bg-[#1A3B3A]/45 border-[#28365C] hover:border-[#4EF0D0]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-semibold text-xs text-[#EAE4D3] truncate">
                      {order.deviceName}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        order.status === 'READY'
                          ? 'bg-[#4EF0D0]/20 text-[#4EF0D0]'
                          : 'bg-[#F5A623]/20 text-[#F5A623]'
                      }`}
                    >
                      {order.status === 'READY' ? 'SIAP' : 'PROSES'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#EAE4D3]/65 mt-0.5">
                    {order.customerName}
                    {order.isCarryOver ? ' · Titipan' : ''}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <JunkBinModal isOpen={junkOpen} mode="WORKBENCH" onClose={() => setJunkOpen(false)} />
    </aside>
  );
}
