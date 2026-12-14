import { useEffect, useRef } from 'react';
import { createSeededRng } from '../../utils/rng';

interface MidnightSolderLogoProps {
  reduceMotion: boolean;
  seed?: number;
  compact?: boolean;
  onFiveTap?: () => void;
}

interface SparkDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

/**
 * Ikon SVG prosedural Midnight Solder: bulan sabit + ujung solder membara.
 */
export function MidnightSolderIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="36" height="36" rx="8" fill="#0F1423" stroke="#4EF0D0" strokeOpacity="0.45" strokeWidth="1.5" />
      <path
        d="M14.5 7.5a9.5 9.5 0 1 0 10.6 14.3A7.8 7.8 0 0 1 14.5 7.5Z"
        fill="#4EF0D0"
        fillOpacity="0.9"
      />
      <path d="M16 21.5 25.5 12l2.6 2.6-9.5 9.5Z" fill="#EAE4D3" />
      <path d="M12.5 25 16 21.5l2.6 2.6L15 27.5Z" fill="#F5A623" />
      <circle cx="11.2" cy="27.2" r="2.2" fill="#FFE099" />
    </svg>
  );
}

/**
 * Papan neon judul "MIDNIGHT SOLDER" dengan efek pijar ujung solder & partikel percikan kecil.
 */
export function MidnightSolderLogo({
  reduceMotion,
  seed = 2026,
  compact = false,
  onFiveTap,
}: MidnightSolderLogoProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const tapCountRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduceMotion || compact) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rng = createSeededRng(seed);
    const sparks: SparkDot[] = [];
    let spawnAcc = 0;
    let rafId = 0;
    let last = performance.now();

    const draw = (now: number) => {
      rafId = window.requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      spawnAcc += dt;
      if (spawnAcc >= 0.18 && sparks.length < 18) {
        spawnAcc = 0;
        const originX = w * (0.52 + (rng() - 0.5) * 0.36);
        const originY = h * (0.55 + (rng() - 0.5) * 0.25);
        sparks.push({
          x: originX,
          y: originY,
          vx: (rng() - 0.5) * 26,
          vy: -12 - rng() * 24,
          life: 0,
          maxLife: 0.45 + rng() * 0.45,
          color: rng() < 0.65 ? '#FFE099' : '#F5A623',
        });
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const sp = sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 32 * dt;
        const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = sp.color;
        ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 2, 2);
      }
      ctx.globalAlpha = 1;
    };

    rafId = window.requestAnimationFrame(draw);
    return () => window.cancelAnimationFrame(rafId);
  }, [reduceMotion, seed, compact]);

  const handleLogoTap = () => {
    if (!onFiveTap) return;
    tapCountRef.current += 1;
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onFiveTap();
    }
  };

  return (
    <div
      onClick={handleLogoTap}
      className={`relative inline-flex flex-col items-center justify-center px-4 py-2 rounded-xl border border-[#4EF0D0]/30 bg-[#080B14]/75 shadow-inner overflow-hidden ${
        onFiveTap ? 'cursor-pointer select-none' : ''
      }`}
    >
      {!reduceMotion && !compact && (
        <canvas
          ref={canvasRef}
          width={360}
          height={64}
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        />
      )}
      <div className="relative z-10 flex items-center justify-center gap-3">
        <MidnightSolderIcon className={compact ? 'w-7 h-7 shrink-0' : 'w-9 h-9 shrink-0'} />
        <h1
          className={`font-pixel-heading font-black tracking-wide leading-tight ${
            compact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-4xl'
          }`}
        >
          <span
            className="text-[#4EF0D0]"
            style={{ textShadow: '0 0 10px rgba(78, 240, 208, 0.45)' }}
          >
            <span className={reduceMotion ? '' : 'neon-flicker-k'}>M</span>IDNIGHT{' '}
          </span>
          <span
            className="text-[#F5A623]"
            style={{
              textShadow: reduceMotion
                ? 'none'
                : '0 0 14px rgba(245, 166, 35, 0.85), 0 0 4px #FFE099',
            }}
          >
            SOL<span className="text-[#FFE099]">D</span>ER
          </span>
        </h1>
      </div>
    </div>
  );
}
