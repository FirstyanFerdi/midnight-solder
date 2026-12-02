import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Camera, Lock, Music, Sparkles, X } from 'lucide-react';
import { SpriteFactory } from '../../art/SpriteFactory';
import { getDeviceSprite } from '../../art/sprites/deviceSprites';
import { DEVICES } from '../../data/devices';
import { MEMORY_FRAGMENTS, getMemoriesForDevice } from '../../data/memories';
import { MEMORY_MILESTONE_REWARDS } from '../../engine/MemoryEngine';
import { useGameStore } from '../../store/useGameStore';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface AlbumModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function PolaroidDeviceThumb({
  deviceId,
  locked,
  frame = 0,
}: {
  deviceId: string;
  locked: boolean;
  frame?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprite = getDeviceSprite(deviceId);
    canvas.width = 192;
    canvas.height = 112;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = locked ? '#080B14' : '#12192B';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    if (locked) {
      ctx.filter = 'brightness(0) contrast(1.4) opacity(0.45)';
    }
    SpriteFactory.drawSprite(ctx, sprite, 0, 0, {
      scale: 1,
      frame: frame % sprite.frames.length,
    });
    ctx.restore();
  }, [deviceId, locked, frame]);

  return (
    <canvas
      ref={canvasRef}
      width={192}
      height={112}
      className="w-full h-24 object-contain rounded-sm border border-[#1D1B16]/25 bg-[#080B14]"
      style={{ imageRendering: 'pixelated' }}
      aria-hidden="true"
    />
  );
}

export function AlbumModal({ isOpen, onClose }: AlbumModalProps) {
  const memoriesUnlocked = useGameStore((s) => s.memoriesUnlocked);
  const day = useGameStore((s) => s.day);
  const [filter, setFilter] = useState<'ALL' | 'UNLOCKED' | 'LOCKED'>('ALL');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('ALL');

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  const unlockedSet = useMemo(() => new Set(memoriesUnlocked), [memoriesUnlocked]);

  const deviceEntries = useMemo(() => Object.values(DEVICES), []);

  const filteredFragments = useMemo(() => {
    return MEMORY_FRAGMENTS.filter((frag) => {
      if (selectedDeviceId !== 'ALL' && frag.deviceId !== selectedDeviceId) {
        return false;
      }
      const isOpenFrag = unlockedSet.has(frag.id);
      if (filter === 'UNLOCKED') return isOpenFrag;
      if (filter === 'LOCKED') return !isOpenFrag;
      return true;
    });
  }, [filter, selectedDeviceId, unlockedSet]);

  if (!isOpen) return null;

  const totalCount = MEMORY_FRAGMENTS.length;
  const unlockedCount = memoriesUnlocked.length;
  const pct = Math.round((unlockedCount / Math.max(1, totalCount)) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="album-modal-title"
        className="w-full max-w-6xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#F5A623] bg-[#0F1423] shadow-2xl overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h2
              id="album-modal-title"
              className="text-lg font-bold text-[#F5A623] font-pixel-heading inline-flex items-center gap-2"
            >
              <Camera className="w-5 h-5 text-[#4EF0D0]" aria-hidden="true" />
              <span>Buku Album Kenangan</span>
            </h2>
            <p className="text-xs font-mono text-[#EAE4D3]/70 mt-0.5">
              Setiap kelipatan 10 fragmen membuka kaset musik lo-fi atau dekorasi toko.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Album Kenangan"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progres + Milestone */}
        <div className="px-6 py-3 bg-[#161B2C] border-b border-[#EAE4D3]/10 space-y-2.5 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
            <span className="text-[#4EF0D0] font-bold">
              Terkumpul: {unlockedCount} / {totalCount} Fragmen ({pct}%)
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {MEMORY_MILESTONE_REWARDS.map((m) => {
                const earned = unlockedCount >= m.milestoneCount;
                return (
                  <span
                    key={m.milestoneCount}
                    title={m.label}
                    className={`px-2 py-0.5 rounded border inline-flex items-center gap-1 text-[11px] ${
                      earned
                        ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0]'
                        : 'bg-[#080B14] border-[#EAE4D3]/20 text-[#EAE4D3]/50'
                    }`}
                  >
                    {m.kind === 'TRACK' ? (
                      <Music className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <Sparkles className="w-3 h-3" aria-hidden="true" />
                    )}
                    <span>{m.milestoneCount}</span>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-[#080B14] overflow-hidden border border-[#F5A623]/30">
            <div
              className="h-full bg-[#F5A623] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: 'ALL', label: `Semua (${totalCount})` },
                  { id: 'UNLOCKED', label: `Terbuka (${unlockedCount})` },
                  { id: 'LOCKED', label: `Terkunci (${totalCount - unlockedCount})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border ${
                    filter === tab.id
                      ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                      : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20 hover:border-[#4EF0D0]/60'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter perangkat di Album"
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              className="min-h-[32px] px-2.5 py-1 rounded bg-[#0F1423] border border-[#EAE4D3]/25 text-xs font-mono text-[#EAE4D3]"
            >
              <option value="ALL">Semua Perangkat (23)</option>
              {deviceEntries.map((dev) => {
                const frags = getMemoriesForDevice(dev.id);
                const got = frags.filter((f) => unlockedSet.has(f.id)).length;
                return (
                  <option key={dev.id} value={dev.id}>
                    {dev.name} ({got}/{frags.length})
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        {/* Grid Polaroid */}
        <div className="flex-1 overflow-y-auto p-6">
          {filteredFragments.length === 0 ? (
            <div className="text-center py-12 text-sm font-mono text-[#EAE4D3]/60">
              Belum ada fragmen yang cocok dengan filter ini.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFragments.map((frag) => {
                const unlocked = unlockedSet.has(frag.id);
                const devName = DEVICES[frag.deviceId]?.name ?? frag.deviceId;
                return (
                  <article
                    key={frag.id}
                    className={`rounded-lg p-3 shadow-lg border transition-transform ${
                      unlocked
                        ? 'bg-[#F4EEDB] text-[#1D1B16] border-[#D8C9A3]'
                        : 'bg-[#161B2C] text-[#EAE4D3] border-[#EAE4D3]/15'
                    }`}
                  >
                    <div className="relative">
                      <PolaroidDeviceThumb
                        deviceId={frag.deviceId}
                        locked={!unlocked}
                        frame={frag.orderIndex === 2 ? 1 : 0}
                      />
                      {!unlocked && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <span className="px-2 py-1 rounded bg-[#0F1423]/90 border border-[#EAE4D3]/30 text-[11px] font-mono text-[#EAE4D3]/85 inline-flex items-center gap-1">
                            <Lock className="w-3 h-3 text-[#F5A623]" aria-hidden="true" />
                            Terkunci
                          </span>
                        </div>
                      )}
                      <span
                        className={`absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                          frag.triggerType === 'SECRET'
                            ? 'bg-[#3D2E15] text-[#F5A623]'
                            : frag.triggerType === 'MASTERWORK'
                              ? 'bg-[#1E5631] text-[#4EF0D0]'
                              : 'bg-[#0F1423]/85 text-[#EAE4D3]'
                        }`}
                      >
                        {frag.triggerType === 'SECRET'
                          ? 'RAHASIA'
                          : frag.triggerType === 'MASTERWORK'
                            ? 'MASTERWORK'
                            : 'MEMORI #1'}
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono opacity-75">
                        <span className="truncate">{devName}</span>
                        <span>{unlocked ? `Hari ≤${day}` : `#${frag.orderIndex}`}</span>
                      </div>

                      {unlocked ? (
                        <>
                          <h3 className="text-sm font-bold leading-snug">{frag.title}</h3>
                          <p className="text-xs leading-relaxed">"{frag.text}"</p>
                          <div className="pt-1 text-[10px] font-mono opacity-70 inline-flex items-center gap-1">
                            <Award className="w-3 h-3" aria-hidden="true" />
                            <span>{frag.authorLabel}</span>
                          </div>
                        </>
                      ) : (
                        <>
                          <h3 className="text-sm font-bold text-[#EAE4D3]/60">
                            Siluet Kenangan #{frag.orderIndex}
                          </h3>
                          <p className="text-xs font-mono text-[#4EF0D0]/85 leading-snug">
                            Petunjuk: {frag.unlockHint}
                          </p>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
