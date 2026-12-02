import { useEffect, useRef } from 'react';
import { Camera, X } from 'lucide-react';
import { SpriteFactory } from '../../art/SpriteFactory';
import { getDeviceSprite } from '../../art/sprites/deviceSprites';
import { MemoryFragment } from '../../types/game';

interface MemoryUnlockToastProps {
  fragment: MemoryFragment | null;
  day: number;
  reduceMotion: boolean;
  onDismiss: () => void;
  onOpenAlbum: () => void;
}

export function MemoryUnlockToast({
  fragment,
  day,
  reduceMotion,
  onDismiss,
  onOpenAlbum,
}: MemoryUnlockToastProps) {
  const thumbRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!fragment) return;
    const canvas = thumbRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprite = getDeviceSprite(fragment.deviceId);
    canvas.width = 96;
    canvas.height = 56;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0F1423';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    SpriteFactory.drawSprite(ctx, sprite, 0, 0, {
      scale: 0.5,
      frame: fragment.orderIndex === 2 ? 1 : 0,
    });
  }, [fragment]);

  useEffect(() => {
    if (!fragment) return;
    const timer = window.setTimeout(onDismiss, 6000);
    return () => window.clearTimeout(timer);
  }, [fragment, onDismiss]);

  if (!fragment) return null;

  return (
    <div
      className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm px-4 ${
        reduceMotion ? '' : 'animate-pop-in'
      }`}
      role="status"
      aria-live="polite"
    >
      <div className="rounded-lg bg-[#F4EEDB] text-[#1D1B16] p-3 shadow-2xl border-2 border-[#F5A623]">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#1D1B16]/15">
          <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#8F5319] inline-flex items-center gap-1.5">
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kenangan Terbuka · Hari {day}</span>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Tutup kartu kenangan"
            className="min-w-[28px] min-h-[28px] inline-flex items-center justify-center rounded hover:bg-[#1D1B16]/10"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-2.5 flex gap-3 items-start">
          <canvas
            ref={thumbRef}
            width={96}
            height={56}
            className="w-24 h-14 shrink-0 rounded-sm border border-[#1D1B16]/30 bg-[#0F1423]"
            style={{ imageRendering: 'pixelated' }}
            aria-hidden="true"
          />
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold leading-snug">{fragment.title}</div>
            <p className="text-xs leading-snug line-clamp-3 mt-0.5">"{fragment.text}"</p>
            <button
              type="button"
              onClick={() => {
                onDismiss();
                onOpenAlbum();
              }}
              className="mt-1.5 text-[11px] font-mono font-bold text-[#1E5631] underline"
            >
              Lihat di Buku Album
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
