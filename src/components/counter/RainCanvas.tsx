import { useEffect, useRef } from 'react';
import { WEATHER_BALANCE } from '../../data/balance';
import { WeatherType } from '../../types/game';
import { createSeededRng } from '../../utils/rng';

interface RainCanvasProps {
  weather: WeatherType;
  reduceMotion: boolean;
  seed?: number;
  isPaused?: boolean;
  isWeekendRush?: boolean;
  onLightning?: () => void;
}

interface Drop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface MistBead {
  x: number;
  y: number;
  r: number;
  alpha: number;
}

function getRainProfile(weather: WeatherType, reduceMotion: boolean) {
  if (weather === 'THUNDERSTORM') {
    return {
      dropCount: reduceMotion ? 55 : 190,
      minSpeed: 640,
      maxSpeed: 920,
      minLen: 14,
      maxLen: 26,
      fogAlpha: 0.24,
      windSlope: 0.24,
    };
  }
  if (weather === 'HEAVY_RAIN') {
    return {
      dropCount: reduceMotion ? 45 : 130,
      minSpeed: 480,
      maxSpeed: 720,
      minLen: 12,
      maxLen: 22,
      fogAlpha: 0.19,
      windSlope: 0.2,
    };
  }
  return {
    dropCount: reduceMotion ? 32 : 68,
    minSpeed: 320,
    maxSpeed: 500,
    minLen: 9,
    maxLen: 16,
    fogAlpha: 0.12,
    windSlope: 0.15,
  };
}

export function RainCanvas({
  weather,
  reduceMotion,
  seed = 20261201,
  isPaused = false,
  isWeekendRush = false,
  onLightning,
}: RainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(isPaused);
  const onLightningRef = useRef(onLightning);
  pausedRef.current = isPaused;
  onLightningRef.current = onLightning;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const profile = getRainProfile(weather, reduceMotion);
    const rng = createSeededRng(seed + (weather === 'THUNDERSTORM' ? 911 : 107));

    let width = canvas.clientWidth || 900;
    let height = canvas.clientHeight || 420;

    const resize = () => {
      if (!canvas) return;
      width = canvas.clientWidth || 900;
      height = canvas.clientHeight || 420;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    window.addEventListener('resize', resize);

    const drops: Drop[] = Array.from({ length: profile.dropCount }, () => ({
      x: rng() * width,
      y: rng() * height,
      len: profile.minLen + rng() * (profile.maxLen - profile.minLen),
      speed: profile.minSpeed + rng() * (profile.maxSpeed - profile.minSpeed),
      alpha: 0.18 + rng() * 0.36,
    }));

    const mistBeads: MistBead[] = Array.from({ length: 52 }, () => ({
      x: rng() * width,
      y: rng() * height,
      r: 1.5 + rng() * 3.5,
      alpha: 0.04 + rng() * 0.1,
    }));

    const nextLightningInterval = () =>
      WEATHER_BALANCE.lightningMinIntervalSec +
      rng() *
        (WEATHER_BALANCE.lightningMaxIntervalSec -
          WEATHER_BALANCE.lightningMinIntervalSec);

    let lightningCooldown = weather === 'THUNDERSTORM' ? nextLightningInterval() : 999;
    let flashAlpha = 0;

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const drawFrame = (now: number) => {
      rafId = window.requestAnimationFrame(drawFrame);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!pausedRef.current) {
        elapsed += dt;
      }

      // Kilat hanya saat THUNDERSTORM, maksimal 1 kali per 8–15 detik (aman fotosensitif)
      if (weather === 'THUNDERSTORM' && !pausedRef.current) {
        lightningCooldown -= dt;
        if (lightningCooldown <= 0) {
          lightningCooldown = Math.max(
            WEATHER_BALANCE.lightningMinIntervalSec,
            nextLightningInterval()
          );
          flashAlpha = 1;
          onLightningRef.current?.();
        }
      }
      if (flashAlpha > 0) {
        flashAlpha = Math.max(0, flashAlpha - dt * 3.4);
      }

      // Latar malam indigo
      ctx.fillStyle = '#0F1423';
      ctx.fillRect(0, 0, width, height);

      // Siluet bangunan seberang gang
      ctx.fillStyle = '#0A0E19';
      ctx.fillRect(0, height * 0.45, width * 0.28, height * 0.55);
      ctx.fillRect(width * 0.32, height * 0.36, width * 0.35, height * 0.64);
      ctx.fillRect(width * 0.71, height * 0.5, width * 0.29, height * 0.5);

      // Bloom lampu jalan amber & neon cyan (lebih terang saat Malam Minggu)
      const flicker = reduceMotion ? 1 : 0.92 + Math.sin(elapsed * 7.5) * 0.08;
      const weekendBoost = isWeekendRush ? 1.32 : 1;

      const neonGrad = ctx.createRadialGradient(
        width * 0.22,
        height * 0.3,
        6,
        width * 0.22,
        height * 0.3,
        isWeekendRush ? 185 : 150
      );
      neonGrad.addColorStop(
        0,
        `rgba(78, 240, 208, ${Math.min(0.45, 0.28 * flicker * weekendBoost)})`
      );
      neonGrad.addColorStop(1, 'rgba(78, 240, 208, 0)');
      ctx.fillStyle = neonGrad;
      ctx.fillRect(0, 0, width, height);

      const lampGrad = ctx.createRadialGradient(
        width * 0.78,
        height * 0.24,
        6,
        width * 0.78,
        height * 0.24,
        isWeekendRush ? 200 : 170
      );
      lampGrad.addColorStop(
        0,
        `rgba(245, 166, 35, ${Math.min(0.42, 0.26 * weekendBoost)})`
      );
      lampGrad.addColorStop(1, 'rgba(245, 166, 35, 0)');
      ctx.fillStyle = lampGrad;
      ctx.fillRect(0, 0, width, height);

      // Efek kilat di jendela (reduceMotion = kedipan redup lembut tanpa flash terang)
      if (flashAlpha > 0.01) {
        ctx.fillStyle = reduceMotion
          ? `rgba(140, 185, 225, ${flashAlpha * 0.14})`
          : `rgba(215, 235, 255, ${flashAlpha * 0.52})`;
        ctx.fillRect(0, 0, width, height);
      }

      // Rintik hujan miring
      ctx.lineCap = 'round';
      for (const d of drops) {
        if (!reduceMotion && !pausedRef.current) {
          d.y += d.speed * dt;
          d.x -= d.speed * profile.windSlope * dt;
          if (d.y > height + 24) {
            d.y = -24;
            d.x = Math.random() * (width + 100);
          }
          if (d.x < -24) {
            d.x = width + 10;
          }
        }
        ctx.strokeStyle = `rgba(175, 228, 235, ${d.alpha})`;
        ctx.lineWidth = weather === 'THUNDERSTORM' ? 1.5 : 1.2;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * profile.windSlope, d.y + d.len);
        ctx.stroke();
      }

      // Lapisan embun tipis di tepi kaca jendela
      const fog = ctx.createRadialGradient(
        width * 0.5,
        height * 0.5,
        width * 0.18,
        width * 0.5,
        height * 0.5,
        width * 0.68
      );
      fog.addColorStop(0, 'rgba(234, 228, 211, 0.01)');
      fog.addColorStop(1, `rgba(200, 220, 230, ${profile.fogAlpha})`);
      ctx.fillStyle = fog;
      ctx.fillRect(0, 0, width, height);

      for (const bead of mistBeads) {
        ctx.fillStyle = `rgba(234, 228, 211, ${bead.alpha})`;
        ctx.beginPath();
        ctx.arc(bead.x, bead.y, bead.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [weather, reduceMotion, seed, isWeekendRush]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
