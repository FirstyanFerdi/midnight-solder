import { useRef } from 'react';
import { Flame, Lightbulb, Palette, Sparkles, X } from 'lucide-react';
import { SHOP_THEMES, SHOP_THEMES_BY_ID } from '../../data/themes';
import { evaluateShopAmbience } from '../../engine/AmbienceEngine';
import { useGameStore } from '../../store/useGameStore';
import { ShopThemeId } from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface AmbiencePanelModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AmbiencePanelModal({ isOpen, onClose }: AmbiencePanelModalProps) {
  const state = useGameStore((s) => s);
  const setShopTheme = useGameStore((s) => s.setShopTheme);
  const modalRef = useRef<HTMLDivElement | null>(null);

  useModalFocusTrap(isOpen, modalRef, onClose);

  if (!isOpen) return null;

  const activeCustomTape = state.activeTapeId
    ? state.tapesOwned.find((t) => t.id === state.activeTapeId) ?? null
    : null;

  const evalRes = evaluateShopAmbience({
    shopTheme: state.shopTheme,
    decorSlots: state.decorSlots,
    equippedCosmetics: state.equippedCosmetics,
    selectedTrack: state.selectedTrack,
    activeCustomTape,
    hasLofiPlayer: state.ownedUpgrades.includes('pemutar_lofi'),
    weather: state.weather,
    clockMinutes: state.clockMinutes,
    hasCatBaut: state.ownedUpgrades.includes('kucing_baut'),
    catState: state.catState,
    neighborhoodWarmth: state.neighborhoodWarmth,
    etalaseHeirloomIds: state.etalaseHeirloomIds,
    activeHeirloomIds: state.activeHeirloomIds,
    heirlooms: state.heirlooms,
    lastOrderCleanliness: state.lastOrderCleanliness,
    flow: state.flow,
    displayShelf: state.displayShelf,
    zenMode: state.settings.zenMode,
  });

  const activeTheme = SHOP_THEMES_BY_ID[state.shopTheme] ?? SHOP_THEMES[0];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Kenapa Suasana Segini?"
        className="w-full max-w-2xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#F5A623] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EAE4D3]/15">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#F5A623] font-pixel-heading inline-flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#F5A623]" aria-hidden="true" />
              <span>Kenapa Suasana Segini? ({evalRes.score}/100)</span>
            </h2>
            <p className="text-xs font-mono text-[#4EF0D0] mt-0.5">
              Tingkat: {evalRes.tierLabel} · Tema Aktif: {activeTheme.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Panel Suasana Toko"
            className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Manfaat Aktif */}
          <div className="rounded-lg bg-[#161B2C] border border-[#4EF0D0]/30 p-3 space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Efek Suasana Tingkat {evalRes.tierLabel}</span>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-mono">
              <span className="px-2 py-1 rounded bg-[#0F1423] border border-[#F5A623]/40 text-[#F5A623]">
                {state.settings.zenMode
                  ? 'Tip +0% (Zen Mode)'
                  : `Tip +${Math.round(evalRes.tipBonusRate * 100)}%`}
              </span>
              <span className="px-2 py-1 rounded bg-[#0F1423] border border-[#4EF0D0]/40 text-[#4EF0D0]">
                Sabar +{Math.round(evalRes.patienceBonusRate * 100)}%
              </span>
              <span className="px-2 py-1 rounded bg-[#0F1423] border border-[#EAE4D3]/20 text-[#EAE4D3]">
                Peluang Kejadian Baik +{Math.round(evalRes.positiveEventChanceBonus * 100)}%
              </span>
              <span className="px-2 py-1 rounded bg-[#0F1423] border border-[#EAE4D3]/20 text-[#EAE4D3]">
                {evalRes.unlocksSpecialNyamanLayer ? 'Musik Lapisan Nyaman Aktif ✓' : 'Musik Dasar'}
              </span>
            </div>
            <div className="rounded bg-[#1A3B3A]/60 border border-[#4EF0D0]/30 px-2.5 py-1.5 text-xs font-mono text-[#EAE4D3] flex items-center gap-2">
              <Lightbulb className="w-3.5 h-3.5 text-[#F5A623] shrink-0" aria-hidden="true" />
              <span>Saran: {evalRes.oneLineSuggestion}</span>
            </div>
          </div>

          {/* 9 Faktor Penyumbang Transparan */}
          <div className="space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-[#F5A623]">
              Rincian Penyumbang (Berbatas Ketat)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {evalRes.contributors.map((c) => {
                const pct = Math.min(100, Math.round((c.score / Math.max(1, c.maxScore)) * 100));
                return (
                  <div
                    key={c.key}
                    className="rounded-lg bg-[#161B2C] border border-[#EAE4D3]/15 p-2.5 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between font-mono">
                      <span className="font-bold text-[#EAE4D3]">{c.label}</span>
                      <span className="text-[#4EF0D0]">
                        {c.score}/{c.maxScore}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#0F1423] overflow-hidden">
                      <div
                        className="h-full bg-[#F5A623]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="text-[11px] text-[#EAE4D3]/70">{c.detail}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pilihan 6 Tema Toko */}
          <div className="space-y-2 pt-2 border-t border-[#EAE4D3]/15">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="uppercase tracking-wider text-[#4EF0D0] inline-flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tema Toko (Bebas Ganti Kapan Saja)</span>
              </span>
              <span className="text-[11px] text-[#EAE4D3]/65">Mencampur tema tetap aman!</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {SHOP_THEMES.map((t) => {
                const isActive = state.shopTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setShopTheme(t.id as ShopThemeId)}
                    className={`p-2.5 rounded-lg border text-left transition-colors ${
                      isActive
                        ? 'bg-[#1E5631]/70 border-[#4EF0D0] text-[#EAE4D3]'
                        : 'bg-[#161B2C] border-[#EAE4D3]/15 hover:border-[#F5A623]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span style={{ color: t.accentHex }}>{t.name}</span>
                      {isActive && <span className="text-[10px] font-mono text-[#4EF0D0]">Aktif</span>}
                    </div>
                    <p className="text-[11px] text-[#EAE4D3]/75 mt-0.5">{t.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
