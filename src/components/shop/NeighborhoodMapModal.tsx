import { Suspense, lazy, useRef, useState } from 'react';
import { Flame, HeartHandshake, MapPin, MessageCircle, Sparkles, Swords, X } from 'lucide-react';
import { GANG_SPOTS, GANG_SPOTS_BY_ID } from '../../data/neighborhood';
import {
  computeNeighborhoodBonuses,
  getTotalGangWarmth,
  getWarmthFlavorForSpot,
} from '../../engine/NeighborhoodEngine';
import {
  composeJarotAtmosphereReaction,
  pickNextJarotArcNode,
} from '../../engine/RivalEngine';
import { useGameStore } from '../../store/useGameStore';
import { GangSpotId } from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

const RivalMatchModal = lazy(() =>
  import('./RivalMatchModal').then((m) => ({ default: m.RivalMatchModal }))
);

interface NeighborhoodMapModalProps {
  isOpen: boolean;
  onClose: () => void;
  embedded?: boolean;
}

export function NeighborhoodMapModal({
  isOpen,
  onClose,
  embedded = false,
}: NeighborhoodMapModalProps) {
  const neighborhoodWarmth = useGameStore((s) => s.neighborhoodWarmth);
  const gangInteractionsToday = useGameStore((s) => s.gangInteractionsToday);
  const interactNeighborhoodSpot = useGameStore((s) => s.interactNeighborhoodSpot);
  const rivalState = useGameStore((s) => s.rivalState);
  const storyFlags = useGameStore((s) => s.storyFlags);
  const ambienceScore = useGameStore((s) => s.ambienceScore);
  const etalaseCount = useGameStore((s) => s.etalaseHeirloomIds.length);
  const triggerJarotArcIfPending = useGameStore((s) => s.triggerJarotArcIfPending);
  const [selectedId, setSelectedId] = useState<GangSpotId>('kedai_sari');
  const [rivalModalOpen, setRivalModalOpen] = useState(false);

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen && !embedded && !rivalModalOpen, modalRef, onClose);

  if (!isOpen) return null;

  const bonuses = computeNeighborhoodBonuses(neighborhoodWarmth);
  const spot = GANG_SPOTS_BY_ID[selectedId] ?? GANG_SPOTS[0];
  const curWarmth = neighborhoodWarmth[spot.id] ?? 0;
  const visitedToday = gangInteractionsToday.includes(spot.id);
  const visitsLeft = Math.max(0, 3 - gangInteractionsToday.length);

  const content = (
    <div
      ref={embedded ? undefined : modalRef}
      role={embedded ? undefined : 'dialog'}
      aria-modal={embedded ? undefined : 'true'}
      aria-label={embedded ? undefined : 'Peta Gang & Kehangatan Tetangga'}
      className={
        embedded
          ? 'flex-1 flex flex-col min-h-0 overflow-hidden'
          : 'w-full max-w-4xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden'
      }
    >
      {!embedded && (
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#F5A623] flex items-center gap-2 font-pixel-heading">
              <MapPin className="w-5 h-5 text-[#4EF0D0]" />
              Peta Gang &amp; Kehangatan Sekitar
            </h2>
            <p className="text-xs text-[#EAE4D3]/75 mt-0.5">
              {GANG_SPOTS.length} sudut gang hidup dengan tingkat kehangatan 0–5 · Sisa sapaan hari ini: {visitsLeft}/3 (opsional)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Peta Gang"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

        <div className="px-6 py-2.5 bg-[#161B2C] border-b border-[#EAE4D3]/10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono shrink-0">
          <span className="text-[#4EF0D0] font-bold">
            Total Kehangatan: {bonuses.totalWarmth}/{bonuses.maxPossibleWarmth}
          </span>
          <div className="flex flex-wrap gap-2 text-[11px] text-[#EAE4D3]/85">
            <span className="px-2 py-0.5 rounded bg-[#0F1423] border border-[#EAE4D3]/15">
              Diskon Warung: -{Math.round(bonuses.warungDiscountRate * 100)}%
            </span>
            <span className="px-2 py-0.5 rounded bg-[#0F1423] border border-[#EAE4D3]/15">
              Sabar Antrean: +{Math.round(bonuses.extraPatienceRate * 100)}%
            </span>
            <span className="px-2 py-0.5 rounded bg-[#0F1423] border border-[#EAE4D3]/15">
              Lampu Jendela Gang: {bonuses.litWindowsCount}/{GANG_SPOTS.length}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-4">
          {/* Kanvas Peta Interaktif Gang */}
          <div className="relative min-h-[300px] rounded-xl border border-[#F5A623]/35 bg-[#090E1B] overflow-hidden p-3">
            {/* Jalan gang & parit hujan SVG */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full opacity-40 pointer-events-none"
              aria-hidden="true"
            >
              <path d="M 10 50 L 90 50" stroke="#2D4A53" strokeWidth="10" />
              <path d="M 50 10 L 50 90" stroke="#2D4A53" strokeWidth="7" />
              <circle cx="50" cy="50" r="6" fill="#F5A623" fillOpacity="0.45" />
            </svg>

            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded bg-[#F5A623] text-[#0F1423] font-mono text-[10px] font-bold shadow-lg"
              style={{ left: '50%', top: '50%' }}
            >
              Midnight Solder
            </div>

            {GANG_SPOTS.map((sp) => {
              const w = neighborhoodWarmth[sp.id] ?? 0;
              const isSelected = sp.id === spot.id;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSelectedId(sp.id)}
                  style={{ left: `${sp.mapPos.x}%`, top: `${sp.mapPos.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-lg border text-left transition-transform ${
                    isSelected
                      ? 'scale-105 bg-[#1A3B3A] border-[#4EF0D0] z-10 shadow-lg'
                      : w >= 3
                        ? 'bg-[#2B2214]/95 border-[#F5A623]/70 hover:scale-105'
                        : 'bg-[#161B2C]/95 border-[#EAE4D3]/25 hover:border-[#4EF0D0]'
                  }`}
                >
                  <div className="text-[10px] font-bold text-[#EAE4D3] whitespace-nowrap">
                    {sp.name}
                  </div>
                  <div className="flex items-center gap-0.5 mt-0.5">
                    {[1, 2, 3, 4, 5].map((lv) => (
                      <span
                        key={lv}
                        className={`h-1.5 w-2.5 rounded-xs ${
                          lv <= w ? 'bg-[#F5A623]' : 'bg-[#EAE4D3]/15'
                        }`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Panel Detail Titik Gang */}
          <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-4 flex flex-col justify-between gap-3">
            <div className="space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono text-[#4EF0D0]">
                    {spot.resident} · {spot.distanceLabel}
                  </div>
                  <h3 className="text-base font-bold text-[#F5A623]">{spot.name}</h3>
                </div>
                <span className="px-2 py-0.5 rounded bg-[#0F1423] border border-[#F5A623]/40 text-xs font-mono text-[#F5A623] inline-flex items-center gap-1">
                  <Flame className="w-3 h-3" />
                  <span>{curWarmth}/5</span>
                </span>
              </div>

              <p className="text-xs text-[#EAE4D3]/85 leading-relaxed">{spot.shortDesc}</p>

              <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3 text-xs space-y-1">
                <div className="font-mono text-[11px] text-[#4EF0D0] flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Suasana Saat Ini:</span>
                </div>
                <p className="italic text-[#EAE4D3]/80">
                  "{getWarmthFlavorForSpot(spot.id, curWarmth)}"
                </p>
              </div>

              {spot.id === 'bengkel_jarot' && (
                <div className="rounded-lg bg-[#1A1628] border border-[#F5A623]/40 p-3 text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                    <span className="text-[#F5A623] font-bold">Rekor Lomba Servis</span>
                    <span className="text-[#4EF0D0]">
                      {rivalState.matchesWon}M - {rivalState.matchesLost}K
                    </span>
                  </div>
                  <p className="text-[11px] text-[#EAE4D3]/80 italic">
                    {composeJarotAtmosphereReaction({
                      ambienceScore,
                      gangWarmth: getTotalGangWarmth(neighborhoodWarmth),
                      etalaseCount,
                    })}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setRivalModalOpen(true)}
                      className="flex-1 min-h-[34px] px-3 py-1.5 rounded bg-[#F5A623] text-[#0F1423] font-bold text-[11px] inline-flex items-center justify-center gap-1.5"
                    >
                      <Swords className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Buka Lomba Servis</span>
                    </button>
                    {pickNextJarotArcNode({
                      matchesPlayed: rivalState.matchesPlayed,
                      matchesWon: rivalState.matchesWon,
                      seasonCompletedCount: rivalState.seasonCompletedCount,
                      storyFlags,
                    }) && (
                      <button
                        type="button"
                        onClick={() => {
                          triggerJarotArcIfPending();
                          if (!embedded) onClose();
                        }}
                        className="min-h-[34px] px-3 py-1.5 rounded bg-[#4EF0D0]/20 border border-[#4EF0D0]/60 text-[#4EF0D0] font-bold text-[11px] inline-flex items-center gap-1.5"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Obrolan Khusus</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={visitedToday || visitsLeft <= 0}
              onClick={() => interactNeighborhoodSpot(spot.id)}
              className={`w-full py-2.5 px-4 rounded-lg font-bold text-xs inline-flex items-center justify-center gap-2 transition-colors ${
                visitedToday || visitsLeft <= 0
                  ? 'bg-[#2C353D] text-[#EAE4D3]/45 cursor-not-allowed'
                  : 'bg-[#4EF0D0] text-[#0F1423] hover:brightness-110'
              }`}
            >
              <HeartHandshake className="w-4 h-4" />
              <span>
                {visitedToday
                  ? 'Sudah disapa hari ini'
                  : visitsLeft <= 0
                    ? 'Batas 3 kunjungan/hari tercapai'
                    : spot.visitLabel}
              </span>
            </button>
          </div>
        </div>
      </div>
  );

  const wrapped = (
    <>
      {content}
      {rivalModalOpen && (
        <Suspense fallback={null}>
          <RivalMatchModal
            isOpen={rivalModalOpen}
            onClose={() => setRivalModalOpen(false)}
          />
        </Suspense>
      )}
    </>
  );

  if (embedded) return wrapped;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      {wrapped}
    </div>
  );
}
