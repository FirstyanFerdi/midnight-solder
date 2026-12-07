import { useMemo, useRef, useState } from 'react';
import { Check, Palette, RotateCcw, Shirt, Sparkles, X } from 'lucide-react';
import {
  COSMETICS_CATALOG,
  COSMETIC_COLOR_SWATCHES,
} from '../../data/cosmetics';
import { buildTechnicianPortraitSprite } from '../../engine/CosmeticEngine';
import { useGameStore } from '../../store/useGameStore';
import { CosmeticCategory } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { SpriteIcon } from '../common/SpriteIcon';

interface TechnicianStyleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: readonly { id: CosmeticCategory; label: string }[] = [
  { id: 'HAIR', label: 'Rambut' },
  { id: 'JACKET', label: 'Jaket' },
  { id: 'HAT', label: 'Topi' },
  { id: 'ACCESSORY', label: 'Aksesori' },
];

export function TechnicianStyleModal({ isOpen, onClose }: TechnicianStyleModalProps) {
  const money = useGameStore((s) => s.money);
  const cosmeticsUnlocked = useGameStore((s) => s.cosmeticsUnlocked);
  const equippedCosmetics = useGameStore((s) => s.equippedCosmetics);
  const buyOrEquipCosmetic = useGameStore((s) => s.buyOrEquipCosmetic);
  const updateCosmeticColor = useGameStore((s) => s.updateCosmeticColor);
  const resetToolLayout = useGameStore((s) => s.resetToolLayout);

  const [tab, setTab] = useState<CosmeticCategory>('HAIR');
  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  const portraitSprite = useMemo(
    () => buildTechnicianPortraitSprite(equippedCosmetics),
    [equippedCosmetics]
  );

  if (!isOpen) return null;

  const items = COSMETICS_CATALOG.filter((c) => c.category === tab);
  const currentEquippedId =
    tab === 'HAIR'
      ? equippedCosmetics.hair
      : tab === 'JACKET'
        ? equippedCosmetics.jacket
        : tab === 'HAT'
          ? equippedCosmetics.hat
          : equippedCosmetics.accessory;

  const colorKey: 'hairColor' | 'jacketColor' | 'hatColor' | null =
    tab === 'HAIR'
      ? 'hairColor'
      : tab === 'JACKET'
        ? 'jacketColor'
        : tab === 'HAT'
          ? 'hatColor'
          : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Kustomisasi Gaya Teknisi & Meja"
        className="w-full max-w-3xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#F5A623] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#F5A623] font-pixel-heading flex items-center gap-2">
              <Shirt className="w-5 h-5 text-[#4EF0D0]" />
              Gaya Teknisi &amp; Susunan Meja
            </h2>
            <p className="text-xs text-[#EAE4D3]/75 mt-0.5">
              Semua pakaian, aksesori, dan warna bersifat kosmetik murni ({COSMETICS_CATALOG.length} item tersedia).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Panel Gaya Teknisi"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4">
          {/* Cermin Potret Teknisi */}
          <div className="rounded-xl border border-[#4EF0D0]/35 bg-[#161B2C] p-4 flex flex-col items-center gap-3 text-center">
            <div className="w-28 h-28 rounded-xl bg-[#080B14] border-2 border-[#F5A623]/60 flex items-center justify-center shadow-inner">
              <SpriteIcon sprite={portraitSprite} scale={4} />
            </div>
            <div className="space-y-0.5">
              <div className="text-xs font-mono font-bold text-[#4EF0D0] inline-flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Potret Teknisi</span>
              </div>
              <p className="text-[11px] text-[#EAE4D3]/70">
                Kas: {formatRupiah(money)} · Terbuka: {cosmeticsUnlocked.length}/{COSMETICS_CATALOG.length}
              </p>
            </div>

            {colorKey && (
              <div className="w-full pt-2 border-t border-[#EAE4D3]/10 space-y-1.5 text-left">
                <div className="text-[11px] font-mono text-[#F5A623] inline-flex items-center gap-1">
                  <Palette className="w-3 h-3" />
                  <span>Warna Pilihan:</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {COSMETIC_COLOR_SWATCHES.map((sw) => {
                    const active = equippedCosmetics[colorKey] === sw.hex;
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        title={sw.label}
                        aria-label={`Warna ${sw.label}`}
                        onClick={() => updateCosmeticColor(colorKey, sw.hex)}
                        className={`w-6 h-6 rounded border-2 ${
                          active ? 'border-white scale-110' : 'border-black/50'
                        }`}
                        style={{ backgroundColor: sw.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={resetToolLayout}
              className="mt-auto w-full py-1.5 px-2.5 rounded bg-[#0F1423] border border-[#EAE4D3]/20 text-[11px] font-mono text-[#EAE4D3]/80 hover:border-[#4EF0D0] inline-flex items-center justify-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Urutan Alat Meja</span>
            </button>
          </div>

          {/* Katalog Kosmetik */}
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setTab(c.id)}
                  className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border ${
                    tab === c.id
                      ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                      : 'bg-[#161B2C] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {items.map((item) => {
                const unlocked = cosmeticsUnlocked.includes(item.id);
                const equipped = currentEquippedId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-lg border p-3 flex flex-col justify-between gap-2 ${
                      equipped
                        ? 'bg-[#1A3B3A] border-[#4EF0D0]'
                        : 'bg-[#161B2C] border-[#EAE4D3]/15'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-xs font-bold text-[#EAE4D3]">{item.name}</span>
                        {equipped && <Check className="w-4 h-4 text-[#4EF0D0] shrink-0" />}
                      </div>
                      <p className="text-[11px] text-[#EAE4D3]/70 mt-1">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={equipped}
                      onClick={() => buyOrEquipCosmetic(item.id)}
                      className={`w-full py-1.5 rounded text-xs font-bold ${
                        equipped
                          ? 'bg-[#1E5631]/60 text-[#4EF0D0] border border-[#4EF0D0]/40'
                          : unlocked
                            ? 'bg-[#4EF0D0] text-[#0F1423] hover:brightness-110'
                            : 'bg-[#F5A623] text-[#0F1423] hover:brightness-110'
                      }`}
                    >
                      {equipped
                        ? 'Sedang Dipakai'
                        : unlocked
                          ? 'Pakai'
                          : `Buka (${formatRupiah(item.price)})`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
