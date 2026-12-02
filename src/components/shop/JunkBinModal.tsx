import { useRef, useState } from 'react';
import { Clock, Package, Recycle, Sparkles, Wrench, X } from 'lucide-react';
import { COMPONENT_CATALOG } from '../../data/components';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { JunkItem, RepairModule } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { ContextualHintBanner } from '../hud/ContextualHintBanner';
import { MiniGameShell } from '../minigames/core/MiniGameShell';
import { TweezerSalvageMiniGameDef } from '../minigames/TweezerSalvageGame';

interface JunkBinModalProps {
  isOpen: boolean;
  mode: 'SHOP' | 'WORKBENCH';
  onClose: () => void;
}

export function JunkBinModal({ isOpen, mode, onClose }: JunkBinModalProps) {
  const money = useGameStore((s) => s.money);
  const junkBinItems = useGameStore((s) => s.junkBinItems);
  const ownedJunkItems = useGameStore((s) => s.ownedJunkItems);
  const queueCount = useGameStore((s) => s.queue.length);
  const buyJunkItem = useGameStore((s) => s.buyJunkItem);
  const disassembleOwnedJunk = useGameStore((s) => s.disassembleOwnedJunk);
  const [salvagingJunk, setSalvagingJunk] = useState<JunkItem | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen && !salvagingJunk, modalRef, onClose);

  if (!isOpen) return null;

  const salvageModule: RepairModule | null = salvagingJunk
    ? {
        id: `junk_salvage_${salvagingJunk.id}`,
        label: `Pinset · ${salvagingJunk.name}`,
        type: 'TWEEZER_SALVAGE',
        variant:
          salvagingJunk.tier >= 3
            ? 'MAGNET_TRAY'
            : salvagingJunk.tier === 2
              ? 'STICKY_FLUX'
              : 'CLASSIC',
        moduleSeed:
          salvagingJunk.id
            .split('')
            .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) * 31 +
          salvagingJunk.tier * 97,
        position: { x: 50, y: 50 },
        difficulty: salvagingJunk.tier,
        isDiagnosed: true,
        isCompleted: false,
        accuracyScore: 0,
      }
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={ID_STRINGS.junk.title}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#F5A623] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h3 className="text-lg font-bold text-[#F5A623] flex items-center gap-2 font-pixel-heading">
              <Recycle className="w-5 h-5 text-[#4EF0D0]" />
              {ID_STRINGS.junk.title}
            </h3>
            <p className="text-xs text-[#EAE4D3]/75 mt-0.5">{ID_STRINGS.junk.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
            aria-label={ID_STRINGS.junk.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
        <ContextualHintBanner hintId="junk_bin" />

        {mode === 'SHOP' && (
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-[#4EF0D0] uppercase">Stok Pasar Loak Hari Ini</span>
              <span className="text-[#F5A623] font-bold">
                {ID_STRINGS.hud.moneyLabel}: {formatRupiah(money)}
              </span>
            </div>

            {junkBinItems.length === 0 ? (
              <p className="text-xs font-mono text-[#EAE4D3]/60 py-4 text-center">
                {ID_STRINGS.junk.emptyShop}
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2.5">
                {junkBinItems.map((item) => {
                  const canAfford = money >= item.price;
                  return (
                    <div
                      key={item.id}
                      className="rounded-lg border border-[#EAE4D3]/15 bg-[#1A3B3A]/60 p-3 flex items-center justify-between gap-4"
                    >
                      <div>
                        <div className="font-semibold text-sm text-[#EAE4D3]">
                          {item.name}{' '}
                          <span className="text-[11px] font-mono text-[#4EF0D0]">
                            (Tier {item.tier})
                          </span>
                        </div>
                        <p className="text-xs text-[#EAE4D3]/70">{item.description}</p>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono font-bold text-sm text-[#F5A623]">
                          {formatRupiah(item.price)}
                        </span>
                        <button
                          type="button"
                          disabled={!canAfford}
                          onClick={() => buyJunkItem(item.id)}
                          className={`px-3 py-1.5 rounded font-bold text-xs ${
                            canAfford
                              ? 'bg-[#F5A623] text-[#0F1423] hover:brightness-110'
                              : 'bg-[#2C353D] text-[#EAE4D3]/40 cursor-not-allowed'
                          }`}
                        >
                          {ID_STRINGS.junk.buyJunk}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="border-t border-[#EAE4D3]/15 pt-3 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#F5A623] uppercase flex items-center gap-1.5">
              <Package className="w-3.5 h-3.5" />
              {ID_STRINGS.junk.ownedTitle} ({ownedJunkItems.length})
            </span>
            {mode === 'WORKBENCH' && queueCount > 0 && (
              <span className="text-[#E05A47]">{ID_STRINGS.junk.blockedByQueue}</span>
            )}
          </div>

          {ownedJunkItems.length === 0 ? (
            <p className="text-xs text-[#EAE4D3]/55">{ID_STRINGS.junk.emptyOwned}</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {ownedJunkItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-sm text-[#EAE4D3]">{item.name}</div>
                    <div className="text-[11px] font-mono text-[#4EF0D0]/80 flex items-center gap-1 mt-0.5">
                      <Sparkles className="w-3 h-3" />
                      <span>Potensi 2–4 komponen bekas + peluang komponen langka</span>
                    </div>
                  </div>

                  {mode === 'WORKBENCH' ? (
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={queueCount > 0}
                        onClick={() => setSalvagingJunk(item)}
                        className={`px-3 py-1.5 rounded font-bold text-xs inline-flex items-center gap-1.5 ${
                          queueCount === 0
                            ? 'bg-[#F5A623] text-[#0F1423] hover:brightness-110'
                            : 'bg-[#2C353D] text-[#EAE4D3]/40 cursor-not-allowed'
                        }`}
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Pinset (+Bonus)</span>
                      </button>
                      <button
                        type="button"
                        disabled={queueCount > 0}
                        onClick={() => {
                          const res = disassembleOwnedJunk(item.id);
                          if (res) {
                            const names = res.parts
                              .map((k) => COMPONENT_CATALOG[k].shortName)
                              .join(', ');
                            void names;
                          }
                        }}
                        className={`px-3 py-1.5 rounded font-bold text-xs inline-flex items-center gap-1.5 ${
                          queueCount === 0
                            ? 'bg-[#4EF0D0] text-[#0F1423] hover:brightness-110'
                            : 'bg-[#2C353D] text-[#EAE4D3]/40 cursor-not-allowed'
                        }`}
                      >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{ID_STRINGS.junk.disassembleButton}</span>
                      </button>
                    </div>
                  ) : (
                    <span className="text-[11px] font-mono text-[#EAE4D3]/65">
                      Bongkar di Meja Kerja
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        </div>

        <div className="px-6 py-3 border-t border-[#EAE4D3]/15 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-4 py-1.5 rounded bg-[#F5A623] text-[#0F1423] font-bold text-sm"
          >
            {ID_STRINGS.junk.close}
          </button>
        </div>
      </div>

      {salvagingJunk && salvageModule && (
        <MiniGameShell
          definition={TweezerSalvageMiniGameDef}
          module={salvageModule}
          isPractice={true}
          onComplete={(res) => {
            disassembleOwnedJunk(salvagingJunk.id, {
              accuracy: res.accuracy,
              flawless: res.flawless,
              skipped: res.skipped,
            });
          }}
          onClose={() => setSalvagingJunk(null)}
        />
      )}
    </div>
  );
}
