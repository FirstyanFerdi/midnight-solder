import { useState } from 'react';
import { Recycle } from 'lucide-react';
import { COMPONENT_CATALOG } from '../../data/components';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { ComponentKey } from '../../types/game';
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

function ShapeGlyph({
  symbol,
  color,
}: {
  symbol: 'circle' | 'triangle' | 'square' | 'diamond' | 'coil';
  color: string;
}) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" className="shrink-0" aria-hidden="true">
      {symbol === 'circle' && <circle cx="8" cy="8" r="5.5" fill={color} />}
      {symbol === 'square' && <rect x="3" y="3" width="10" height="10" rx="1.5" fill={color} />}
      {symbol === 'triangle' && <polygon points="8,2 14,13 2,13" fill={color} />}
      {symbol === 'diamond' && <polygon points="8,2 14,8 8,14 2,8" fill={color} />}
      {symbol === 'coil' && (
        <path
          d="M3 11 Q5 4 8 8 Q11 12 13 5"
          fill="none"
          stroke={color}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function ComponentDrawer() {
  const inventory = useGameStore((s) => s.inventory);
  const rareParts = useGameStore((s) => s.rareParts);
  const ownedJunkCount = useGameStore((s) => s.ownedJunkItems.length);
  const activeOrders = useGameStore((s) => s.activeOrders);
  const selectedOrderId = useGameStore((s) => s.selectedOrderId);
  const selectOrder = useGameStore((s) => s.selectOrder);
  const [junkOpen, setJunkOpen] = useState(false);

  const workableOrders = activeOrders.filter(
    (o) => o.status === 'IN_PROGRESS' || o.status === 'READY'
  );

  return (
    <aside className="w-64 shrink-0 border-l border-[#EAE4D3]/15 bg-[#0F1423]/90 p-4 flex flex-col gap-4">
      <div>
        <div className="text-xs font-mono uppercase tracking-wider text-[#F5A623] mb-2">
          {ID_STRINGS.workbench.drawerTitle}
        </div>
        <div className="space-y-2">
          {DISPLAY_KEYS.map((key) => {
            const meta = COMPONENT_CATALOG[key];
            const count = inventory[key];
            return (
              <div
                key={key}
                className={`px-3 py-2 rounded-lg border flex items-center justify-between text-xs ${
                  count > 0
                    ? 'bg-[#1A3B3A]/55 border-[#EAE4D3]/15'
                    : 'bg-[#E05A47]/15 border-[#E05A47]/50'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <ShapeGlyph symbol={meta.symbol} color={meta.colorHex} />
                  <span className="font-medium truncate text-[#EAE4D3]">{meta.shortName}</span>
                </div>
                <span
                  className={`font-mono font-bold ${
                    count > 0 ? 'text-[#4EF0D0]' : 'text-[#E05A47]'
                  }`}
                >
                  {count}x
                </span>
              </div>
            );
          })}
          <div
            className={`px-3 py-2 rounded-lg border flex items-center justify-between text-xs ${
              rareParts > 0
                ? 'bg-[#1E5631]/60 border-[#F5A623]/60'
                : 'bg-[#1A3B3A]/35 border-[#EAE4D3]/10 opacity-70'
            }`}
          >
            <span className="font-medium text-[#F5A623]">Komponen Langka (K=100)</span>
            <span className="font-mono font-bold text-[#F5A623]">{rareParts}x</span>
          </div>

          <button
            type="button"
            onClick={() => setJunkOpen(true)}
            className="w-full px-3 py-2 rounded-lg border border-[#4EF0D0]/45 bg-[#1A3B3A]/75 hover:bg-[#1E5631] text-xs font-semibold flex items-center justify-between transition-colors"
          >
            <span className="inline-flex items-center gap-1.5 text-[#4EF0D0]">
              <Recycle className="w-3.5 h-3.5" />
              <span>Bongkar Rongsokan</span>
            </span>
            <span className="font-mono text-[#F5A623]">{ownedJunkCount}</span>
          </button>
        </div>
      </div>

      <div className="border-t border-[#EAE4D3]/15 pt-3 flex-1 overflow-y-auto">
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
                  className={`w-full text-left p-2.5 rounded-lg border transition-colors ${
                    selected
                      ? 'bg-[#1E5631]/70 border-[#F5A623]'
                      : 'bg-[#1A3B3A]/40 border-[#EAE4D3]/15 hover:border-[#4EF0D0]/50'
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
