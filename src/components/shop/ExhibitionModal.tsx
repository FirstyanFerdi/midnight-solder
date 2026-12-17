import { Award, Camera, Check, Sparkles, Star, Trash2, Users, X } from 'lucide-react';
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { EXHIBITION_BALANCE } from '../../data/balance';
import { EXHIBITION_THEMES } from '../../data/exhibitionTaste';
import { collectEligibleExhibitionItems } from '../../engine/ExhibitionEngine';
import { useGameStore } from '../../store/useGameStore';
import { ExhibitionResultEntry, ExhibitionSlotItem } from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

const PhotoModeModal = lazy(() =>
  import('../common/PhotoModeModal').then((m) => ({ default: m.PhotoModeModal }))
);

interface ExhibitionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ExhibitionModal({ isOpen, onClose }: ExhibitionModalProps) {
  const day = useGameStore((s) => s.day);
  const seed = useGameStore((s) => s.seed);
  const money = useGameStore((s) => s.money);
  const debt = useGameStore((s) => s.debt);
  const reputation = useGameStore((s) => s.reputation);
  const focus = useGameStore((s) => s.focus);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const craftedItems = useGameStore((s) => s.craftedItems);
  const heirlooms = useGameStore((s) => s.heirlooms);
  const etalaseHeirloomIds = useGameStore((s) => s.etalaseHeirloomIds);
  const tapesOwned = useGameStore((s) => s.tapesOwned);
  const activeTapeId = useGameStore((s) => s.activeTapeId);
  const commissionHistory = useGameStore((s) => s.commissionHistory);
  const customers = useGameStore((s) => s.customers);
  const shopTheme = useGameStore((s) => s.shopTheme);
  const photoAlbum = useGameStore((s) => s.photoAlbum);
  const exhibitionState = useGameStore((s) => s.exhibitionState);
  const holdGangExhibition = useGameStore((s) => s.holdGangExhibition);

  const [selectedThemeId, setSelectedThemeId] = useState(EXHIBITION_THEMES[0].id);
  const [selectedSlots, setSelectedSlots] = useState<ExhibitionSlotItem[]>([]);
  const [resultEntry, setResultEntry] = useState<ExhibitionResultEntry | null>(null);
  const [photoOpen, setPhotoOpen] = useState(false);

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen && !photoOpen, modalRef, onClose);

  useEffect(() => {
    if (!isOpen) {
      setResultEntry(null);
      setSelectedSlots([]);
    }
  }, [isOpen]);

  const candidates = useMemo(() => {
    const partialState = {
      day,
      seed,
      money,
      debt,
      reputation,
      focus,
      endlessMode,
      craftedItems,
      heirlooms,
      etalaseHeirloomIds,
      tapesOwned,
      activeTapeId,
      commissionHistory,
      customers,
      shopTheme,
      exhibitionState,
    } as Parameters<typeof collectEligibleExhibitionItems>[0];
    return collectEligibleExhibitionItems(partialState, photoAlbum);
  }, [
    activeTapeId,
    commissionHistory,
    craftedItems,
    customers,
    day,
    debt,
    endlessMode,
    etalaseHeirloomIds,
    exhibitionState,
    focus,
    heirlooms,
    money,
    photoAlbum,
    reputation,
    seed,
    shopTheme,
    tapesOwned,
  ]);

  if (!isOpen) return null;

  const activeTheme =
    EXHIBITION_THEMES.find((t) => t.id === selectedThemeId) ?? EXHIBITION_THEMES[0];

  const isSelected = (refId: string, kind: ExhibitionSlotItem['kind']) =>
    selectedSlots.some((s) => s.refId === refId && s.kind === kind);

  const toggleCandidate = (item: ExhibitionSlotItem) => {
    setSelectedSlots((prev) => {
      const exists = prev.some((s) => s.refId === item.refId && s.kind === item.kind);
      if (exists) {
        return prev
          .filter((s) => !(s.refId === item.refId && s.kind === item.kind))
          .map((s, idx) => ({ ...s, slotIndex: idx }));
      }
      if (prev.length >= EXHIBITION_BALANCE.maxSlots) return prev;
      return [...prev, { ...item, slotIndex: prev.length }];
    });
  };

  const handleLaunchExhibition = () => {
    if (selectedSlots.length === 0) return;
    const outcome = holdGangExhibition(selectedThemeId, selectedSlots);
    if (outcome) {
      setResultEntry(outcome);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-label="Pameran Gang Midnight Solder"
          className="w-full max-w-4xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#F5A623] bg-[#0F1423] shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EAE4D3]/15 shrink-0">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#F5A623] flex items-center gap-2 font-pixel-heading">
                <Award className="w-5 h-5 text-[#4EF0D0]" aria-hidden="true" />
                Pameran Gang · Kurasi 6 Karya Terbaik
              </h2>
              <p className="text-xs text-[#EAE4D3]/75 mt-0.5 font-mono">
                Pamerkan Rakitan, Pusaka, Kaset, Foto &amp; Pesanan · Digelar kapan saja tanpa tekanan
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Pameran Gang"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#F5A623] text-[#EAE4D3]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {!resultEntry ? (
              <>
                {/* 1. Pilih Tema */}
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="font-bold text-[#F5A623]">1. Pilih Tema Malam Pameran</span>
                    <button
                      type="button"
                      onClick={() => setPhotoOpen(true)}
                      className="px-2.5 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/60 text-[#4EF0D0] text-[11px] font-bold inline-flex items-center gap-1.5"
                    >
                      <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Buka Mode Foto</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {EXHIBITION_THEMES.map((th) => {
                      const active = th.id === selectedThemeId;
                      return (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => setSelectedThemeId(th.id)}
                          className={`rounded-lg border p-2.5 text-left text-xs transition-colors ${
                            active
                              ? 'bg-[#1D2B3D] border-[#4EF0D0] text-[#EAE4D3]'
                              : 'bg-[#141A2C] border-[#EAE4D3]/15 text-[#EAE4D3]/80 hover:border-[#F5A623]'
                          }`}
                        >
                          <div className="font-bold text-[#F5A623]">{th.title}</div>
                          <div className="text-[11px] opacity-80 mt-0.5 line-clamp-2">
                            {th.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Panel 6 Slot Pameran */}
                <div className="rounded-lg border border-[#4EF0D0]/35 bg-[#121D2D] p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="font-bold text-[#4EF0D0]">
                      2. Panel Pajangan ({selectedSlots.length}/{EXHIBITION_BALANCE.maxSlots} Slot)
                    </span>
                    <span className="text-[11px] text-[#EAE4D3]/70">
                      Tag tema: {activeTheme.preferredTags.slice(0, 5).join(', ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Array.from({ length: EXHIBITION_BALANCE.maxSlots }).map((_, idx) => {
                      const item = selectedSlots[idx];
                      return (
                        <div
                          key={idx}
                          className={`min-h-[64px] rounded border p-2 text-xs font-mono flex flex-col justify-between ${
                            item
                              ? 'bg-[#1A293A] border-[#F5A623]/70 text-[#EAE4D3]'
                              : 'bg-[#0F1423] border-dashed border-[#EAE4D3]/20 text-[#EAE4D3]/45'
                          }`}
                        >
                          {item ? (
                            <>
                              <div className="flex items-start justify-between gap-1">
                                <span className="font-bold text-[#F5A623] truncate">
                                  #{idx + 1} · {item.title}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => toggleCandidate(item)}
                                  aria-label={`Kosongkan slot ${idx + 1}`}
                                  className="text-[#E05A47] hover:bg-[#E05A47]/20 rounded p-0.5"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              <div className="text-[10px] text-[#4EF0D0]">
                                {item.kind} · Skor Dasar {item.baseQualityScore}
                              </div>
                            </>
                          ) : (
                            <div className="m-auto text-[11px]">Slot Pamer {idx + 1}</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Kandidat Karya Milik Pemain */}
                <div className="space-y-2">
                  <div className="text-xs font-mono font-bold text-[#F5A623]">
                    3. Pilih Karya Dari Bengkel ({candidates.length} Tersedia)
                  </div>
                  {candidates.length === 0 ? (
                    <div className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-4 text-xs text-[#EAE4D3]/75">
                      Belum ada karya siap pamer. Kamu bisa langsung jepret foto lewat <strong>Mode Foto</strong>, merakit gadget di Bangku Proyek, merekam kaset di Tape Deck, atau memugar Pusaka!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto">
                      {candidates.map((item) => {
                        const picked = isSelected(item.refId, item.kind);
                        const matchingTags = item.tags.filter((t) =>
                          activeTheme.preferredTags.includes(t)
                        ).length;
                        return (
                          <button
                            key={`${item.kind}_${item.refId}`}
                            type="button"
                            onClick={() => toggleCandidate(item)}
                            className={`rounded border p-2.5 text-left text-xs font-mono flex items-center justify-between gap-2 transition-colors ${
                              picked
                                ? 'bg-[#1E5631]/65 border-[#4EF0D0] text-[#EAE4D3]'
                                : 'bg-[#141A2C] border-[#EAE4D3]/15 text-[#EAE4D3] hover:border-[#F5A623]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="font-bold truncate">{item.title}</div>
                              <div className="text-[10px] text-[#EAE4D3]/70">
                                {item.kind} · Skor {item.baseQualityScore} · Cocok tema:{' '}
                                <span className="text-[#4EF0D0]">{matchingTags} tag</span>
                              </div>
                            </div>
                            {picked && <Check className="w-4 h-4 text-[#4EF0D0] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-[#EAE4D3]/15">
                  <button
                    type="button"
                    disabled={selectedSlots.length === 0}
                    onClick={handleLaunchExhibition}
                    className={`min-h-[40px] px-5 py-2 rounded-lg font-bold text-xs inline-flex items-center gap-2 ${
                      selectedSlots.length > 0
                        ? 'bg-[#F5A623] text-[#0F1423] hover:bg-[#ffc057]'
                        : 'bg-[#262E45] text-[#EAE4D3]/45 cursor-not-allowed'
                    }`}
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>Gelar Pameran Gang ({selectedSlots.length} Karya)</span>
                  </button>
                </div>
              </>
            ) : (
              /* Hasil Pameran & Komentar Tamu */
              <div className="space-y-4" aria-live="polite">
                <div className="rounded-xl border-2 border-[#4EF0D0]/60 bg-[#12262E] p-4 text-center space-y-1.5">
                  <Award className="w-8 h-8 text-[#F5A623] mx-auto" aria-hidden="true" />
                  <h3 className="text-lg font-bold text-[#F5A623] font-pixel-heading">
                    {resultEntry.ribbonLabel} · Nilai Rata-rata {resultEntry.avgScore}
                  </h3>
                  <div className="text-xs font-mono text-[#4EF0D0] flex items-center justify-center gap-1.5">
                    <Users className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tamu Hadir: {resultEntry.guestsNames.join(', ')}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {resultEntry.slotReviews.map((rev) => (
                    <div
                      key={rev.slotIndex}
                      className="rounded-lg border border-[#EAE4D3]/15 bg-[#161D2F] p-3 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono font-bold text-[#F5A623]">
                        <span className="truncate">{rev.title}</span>
                        <span className="inline-flex items-center gap-0.5 text-[#4EF0D0] shrink-0">
                          {rev.stars}
                          <Star className="w-3 h-3 fill-[#4EF0D0]" aria-hidden="true" />
                        </span>
                      </div>
                      <div className="text-[11px] font-mono text-[#4EF0D0]">
                        Komentar {rev.guestName}:
                      </div>
                      <p className="text-xs text-[#EAE4D3]/85 italic">"{rev.comment}"</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg border border-[#F5A623]/40 bg-[#261D0E] p-3 text-xs font-mono text-[#EAE4D3]">
                  <div className="font-bold text-[#F5A623]">Apresiasi Pameran (Non-Moneter):</div>
                  <div>{resultEntry.rewardLabel}</div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-xs"
                  >
                    Tutup Pameran
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {photoOpen && (
        <Suspense fallback={null}>
          <PhotoModeModal isOpen={photoOpen} onClose={() => setPhotoOpen(false)} initialAngle="ETALASE" />
        </Suspense>
      )}
    </>
  );
}
