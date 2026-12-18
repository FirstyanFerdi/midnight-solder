import { useRef, useState } from 'react';
import { CheckCircle2, Disc3, Lock, Sparkles, Star, X } from 'lucide-react';
import { DECOR_SPRITE_BY_ID } from '../../art/sprites/decorSprites';
import { DECOR_BALANCE } from '../../data/balance';
import { DECOR_ITEMS, DECOR_SLOT_LABELS, PRESTIGE_SHOP_ITEMS } from '../../data/decorations';
import { SHOP_THEMES, SHOP_THEMES_BY_ID } from '../../data/themes';
import { computeDecorBuffs } from '../../engine/DecorEngine';
import { useGameStore } from '../../store/useGameStore';
import { DecorSlot } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { SpriteIcon } from '../common/SpriteIcon';

interface DecorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLayoutEditor?: () => void;
}

const SLOTS: readonly DecorSlot[] = [
  'WALL_SHELF',
  'SIDE_TABLE',
  'WINDOW',
  'FLOOR',
  'CEILING',
  'COUNTER',
];

export function DecorModal({ isOpen, onClose, onOpenLayoutEditor }: DecorModalProps) {
  const money = useGameStore((s) => s.money);
  const ownedDecor = useGameStore((s) => s.ownedDecor);
  const decorSlots = useGameStore((s) => s.decorSlots);
  const shopTheme = useGameStore((s) => s.shopTheme);
  const setShopTheme = useGameStore((s) => s.setShopTheme);
  const starsWorkshop = useGameStore((s) => s.starsWorkshop);
  const unlockedPrestigeItems = useGameStore((s) => s.unlockedPrestigeItems);
  const phase = useGameStore((s) => s.phase);
  const nightSubState = useGameStore((s) => s.nightSubState);
  const buyAndEquipDecor = useGameStore((s) => s.buyAndEquipDecor);
  const equipDecorToSlot = useGameStore((s) => s.equipDecorToSlot);
  const buyPrestigeItem = useGameStore((s) => s.buyPrestigeItem);

  const [viewTab, setViewTab] = useState<'SLOTS' | 'PRESTIGE'>('SLOTS');
  const [activeSlot, setActiveSlot] = useState<DecorSlot>('WALL_SHELF');
  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  if (!isOpen) return null;

  const isBusyServing = phase === 'NIGHT_SHIFT' && nightSubState !== 'COUNTER_IDLE';
  const buffs = computeDecorBuffs(decorSlots);
  const slotItems = DECOR_ITEMS.filter((d) => d.slot === activeSlot);
  const equippedInSlot = decorSlots[activeSlot] ?? null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="decor-modal-title"
        className="w-full max-w-5xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#F5A623] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#EAE4D3]/15">
          <div>
            <h2
              id="decor-modal-title"
              className="text-lg font-bold text-[#F5A623] font-pixel-heading inline-flex items-center gap-2"
            >
              <Sparkles className="w-5 h-5 text-[#4EF0D0]" aria-hidden="true" />
              <span>Dekorasi Toko ({ownedDecor.length}/24)</span>
            </h2>
            <p className="text-xs font-mono text-[#EAE4D3]/70 mt-0.5">
              Pilih slot ruangan lalu beli atau pasang dekorasi. Kas tersedia: {formatRupiah(money)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Dekorasi Toko"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Ringkasan buff dekorasi & tab Toko Bintang Bengkel */}
        <div className="px-6 py-2.5 bg-[#161B2C] border-b border-[#EAE4D3]/10 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-lg border border-[#EAE4D3]/20 overflow-hidden">
              <button
                type="button"
                onClick={() => setViewTab('SLOTS')}
                className={`px-3 py-1.5 text-xs ${
                  viewTab === 'SLOTS'
                    ? 'bg-[#4EF0D0] text-[#0F1423] font-bold'
                    : 'bg-[#0F1423] text-[#EAE4D3]/75'
                }`}
              >
                6 Slot Toko
              </button>
              <button
                type="button"
                onClick={() => setViewTab('PRESTIGE')}
                className={`px-3 py-1.5 text-xs inline-flex items-center gap-1 ${
                  viewTab === 'PRESTIGE'
                    ? 'bg-[#F5A623] text-[#0F1423] font-bold'
                    : 'bg-[#0F1423] text-[#F5A623]'
                }`}
              >
                <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>Toko Bintang (★ {starsWorkshop})</span>
              </button>
            </div>
            {onOpenLayoutEditor && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenLayoutEditor();
                }}
                className="px-3 py-1.5 rounded-lg bg-[#1E5631] border border-[#4EF0D0] text-[#4EF0D0] font-bold text-xs hover:brightness-110"
              >
                📐 Buka Mode Tata (Denah)
              </button>
            )}

            <span className="text-[#4EF0D0]">
              Bonus Fokus Awal: +{buffs.startingFocusBonus} / +{DECOR_BALANCE.maxStartingFocusBonus}
            </span>
            <span className="text-[#F5A623]">
              Bonus Kesabaran: +{Math.round(buffs.patienceBonus * 100)}% / +
              {Math.round(DECOR_BALANCE.maxPatienceBonus * 100)}%
            </span>
          </div>
          {isBusyServing && (
            <span className="text-[#E05A47]">
              Selesaikan interaksi/perbaikan aktif di konter sebelum menata ulang!
            </span>
          )}
        </div>

        {viewTab === 'SLOTS' && (
          <div className="px-6 py-2 bg-[#0F1423]/90 border-b border-[#EAE4D3]/10 flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono text-[#EAE4D3]/70">Tema Toko:</span>
            {SHOP_THEMES.map((t) => {
              const active = shopTheme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setShopTheme(t.id)}
                  className={`px-2.5 py-1 rounded border text-[11px] font-mono transition-colors ${
                    active
                      ? 'bg-[#1E5631]/75 border-[#4EF0D0] text-[#EAE4D3] font-bold'
                      : 'bg-[#161B2C] border-[#EAE4D3]/20 text-[#EAE4D3]/75 hover:border-[#F5A623]'
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        )}

        {viewTab === 'PRESTIGE' ? (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="rounded-lg bg-[#1A3B3A]/60 border border-[#F5A623]/40 p-3.5 text-xs font-mono flex flex-wrap items-center justify-between gap-2">
              <span className="text-[#EAE4D3]/85">
                Bintang Bengkel (★) diperoleh tiap sewa mingguan Endless terbayar. Hadiah bersifat kosmetik &amp; audio permanen.
              </span>
              <span className="text-[#F5A623] font-bold">Saldo: ★ {starsWorkshop}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {PRESTIGE_SHOP_ITEMS.map((item) => {
                const owned = unlockedPrestigeItems.includes(item.id);
                const canAfford = starsWorkshop >= item.costStars;
                const sprite = item.kind === 'DECOR' ? DECOR_SPRITE_BY_ID[item.rewardId] : null;
                return (
                  <div
                    key={item.id}
                    className={`rounded-lg border p-4 flex flex-col justify-between gap-3 ${
                      owned
                        ? 'bg-[#1E5631]/40 border-[#4EF0D0]'
                        : 'bg-[#161B2C] border-[#EAE4D3]/15'
                    }`}
                  >
                    <div className="flex gap-3 items-start">
                      <div className="p-2 rounded bg-[#080B14] border border-[#EAE4D3]/20 shrink-0 w-12 h-12 flex items-center justify-center">
                        {sprite ? (
                          <SpriteIcon sprite={sprite} scale={2} />
                        ) : (
                          <Disc3 className="w-6 h-6 text-[#4EF0D0]" aria-hidden="true" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-[#EAE4D3]">{item.name}</span>
                          <span className="px-1.5 py-0.5 rounded bg-[#0F1423] text-[10px] font-mono text-[#F5A623]">
                            ★ {item.costStars}
                          </span>
                        </div>
                        <p className="text-xs text-[#EAE4D3]/75 mt-1">{item.description}</p>
                      </div>
                    </div>

                    {owned ? (
                      <div className="w-full min-h-[34px] py-1.5 px-3 rounded bg-[#4EF0D0]/20 border border-[#4EF0D0] text-[#4EF0D0] font-bold text-xs inline-flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Sudah Dimiliki</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => buyPrestigeItem(item.id)}
                        className="w-full min-h-[34px] py-1.5 px-3 rounded bg-[#F5A623] text-[#0F1423] font-bold text-xs disabled:opacity-40"
                      >
                        Tukar ★ {item.costStars} Bintang
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
        <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-[230px_1fr] gap-5">
          {/* Daftar 6 Slot */}
          <div className="space-y-2" role="tablist" aria-label="Slot Dekorasi">
            {SLOTS.map((slot) => {
              const meta = DECOR_SLOT_LABELS[slot];
              const equippedId = decorSlots[slot];
              const isSelected = activeSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveSlot(slot)}
                  className={`w-full text-left p-3 rounded-lg border text-xs transition-colors ${
                    isSelected
                      ? 'bg-[#1E5631]/75 border-[#4EF0D0] text-[#EAE4D3]'
                      : 'bg-[#161B2C] border-[#EAE4D3]/15 hover:border-[#F5A623]'
                  }`}
                >
                  <div className="font-bold text-sm">{meta.name}</div>
                  <div className="text-[11px] font-mono text-[#EAE4D3]/65 mt-0.5">
                    {meta.posHint}
                  </div>
                  <div className="text-[11px] font-mono text-[#4EF0D0] mt-1">
                    {equippedId ? 'Terpasang ✓' : 'Kosong'}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Item dalam Slot terpilih */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F5A623]">
                Slot: {DECOR_SLOT_LABELS[activeSlot].name}
              </h3>
              {equippedInSlot && (
                <button
                  type="button"
                  disabled={isBusyServing}
                  onClick={() => equipDecorToSlot(activeSlot, null)}
                  className="min-h-[32px] px-3 py-1 rounded border border-[#EAE4D3]/30 text-xs font-mono hover:border-[#E05A47] disabled:opacity-40"
                >
                  Kosongkan Slot
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {slotItems.map((item) => {
                const owned = ownedDecor.includes(item.id);
                const equipped = equippedInSlot === item.id;
                const sprite = DECOR_SPRITE_BY_ID[item.id];
                const canAfford = money >= item.cost;

                return (
                  <div
                    key={item.id}
                    className={`rounded-lg border p-3.5 flex flex-col justify-between gap-3 ${
                      equipped
                        ? 'bg-[#1E5631]/40 border-[#4EF0D0]'
                        : 'bg-[#161B2C] border-[#EAE4D3]/15'
                    }`}
                  >
                    <div className="flex gap-3 items-start">
                      <div className="p-2 rounded bg-[#080B14] border border-[#EAE4D3]/20 shrink-0">
                        {sprite && <SpriteIcon sprite={sprite} scale={2} />}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-[#EAE4D3]">{item.name}</div>
                        <p className="text-xs text-[#EAE4D3]/75 mt-0.5">{item.description}</p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] font-mono">
                          <span
                            className={`px-1.5 py-0.5 rounded bg-[#0F1423] border ${
                              item.themeTag === shopTheme
                                ? 'border-[#4EF0D0]/50 text-[#4EF0D0]'
                                : 'border-[#EAE4D3]/15 text-[#EAE4D3]/65'
                            }`}
                          >
                            {SHOP_THEMES_BY_ID[item.themeTag]?.name ?? item.themeTag}
                          </span>
                          {item.focusBonus && (
                            <span className="px-1.5 py-0.5 rounded bg-[#0F1423] text-[#4EF0D0]">
                              +{item.focusBonus} Fokus Awal
                            </span>
                          )}
                          {item.patienceBonus && (
                            <span className="px-1.5 py-0.5 rounded bg-[#0F1423] text-[#F5A623]">
                              +{Math.round(item.patienceBonus * 100)}% Kesabaran
                            </span>
                          )}
                          {!item.focusBonus && !item.patienceBonus && (
                            <span className="px-1.5 py-0.5 rounded bg-[#0F1423] text-[#EAE4D3]/60">
                              Kosmetik Hangat
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {owned ? (
                      <button
                        type="button"
                        disabled={equipped || isBusyServing}
                        onClick={() => equipDecorToSlot(activeSlot, item.id)}
                        className="w-full min-h-[34px] py-1.5 px-3 rounded bg-[#4EF0D0] text-[#0F1423] font-bold text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-45"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{equipped ? 'Sedang Terpasang' : 'Pasang di Slot Ini'}</span>
                      </button>
                    ) : item.cost > 0 ? (
                      <button
                        type="button"
                        disabled={!canAfford || isBusyServing}
                        onClick={() => buyAndEquipDecor(item.id)}
                        className="w-full min-h-[34px] py-1.5 px-3 rounded bg-[#F5A623] text-[#0F1423] font-bold text-xs disabled:opacity-40"
                      >
                        Beli & Pasang ({formatRupiah(item.cost)})
                      </button>
                    ) : (
                      <div className="px-2.5 py-1.5 rounded bg-[#080B14] border border-[#EAE4D3]/15 text-[11px] font-mono text-[#EAE4D3]/65 inline-flex items-center gap-1.5">
                        <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{item.unlockSourceLabel}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
