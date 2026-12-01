import { useEffect, useRef } from 'react';
import { WeatherType } from '../../types/game';

interface RainCanvasProps {
  weather: WeatherType;
  reduceMotion: boolean;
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

export function RainCanvas({ weather, reduceMotion }: RainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dropCount = reduceMotion ? 35 : weather === 'THUNDERSTORM' ? 140 : 85;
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

    const drops: Drop[] = Array.from({ length: dropCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 10 + Math.random() * 16,
      speed: 320 + Math.random() * 260,
      alpha: 0.18 + Math.random() * 0.35,
    }));

    // Butiran embun statis di sudut kaca
    const mistBeads: MistBead[] = Array.from({ length: 48 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 1.5 + Math.random() * 3.5,
      alpha: 0.05 + Math.random() * 0.1,
    }));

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
      elapsed += dt;

      // Latar malam indigo
      ctx.fillStyle = '#0F1423';
      ctx.fillRect(0, 0, width, height);

      // Siluet bangunan seberang gang
      ctx.fillStyle = '#0A0E19';
      ctx.fillRect(0, height * 0.45, width * 0.28, height * 0.55);
      ctx.fillRect(width * 0.32, height * 0.36, width * 0.35, height * 0.64);
      ctx.fillRect(width * 0.71, height * 0.5, width * 0.29, height * 0.5);

      // Bloom lampu jalan amber & neon cyan
      const flicker = reduceMotion ? 1 : 0.92 + Math.sin(elapsed * 7.5) * 0.08;

      const neonGrad = ctx.createRadialGradient(
        width * 0.22,
        height * 0.3,
        6,
        width * 0.22,
        height * 0.3,
        150
      );
      neonGrad.addColorStop(0, `rgba(78, 240, 208, ${0.28 * flicker})`);
      neonGrad.addColorStop(1, 'rgba(78, 240, 208, 0)');
      ctx.fillStyle = neonGrad;
      ctx.fillRect(0, 0, width, height);

      const lampGrad = ctx.createRadialGradient(
        width * 0.78,
        height * 0.24,
        6,
        width * 0.78,
        height * 0.24,
        170
      );
      lampGrad.addColorStop(0, 'rgba(245, 166, 35, 0.26)');
      lampGrad.addColorStop(1, 'rgba(245, 166, 35, 0)');
      ctx.fillStyle = lampGrad;
      ctx.fillRect(0, 0, width, height);

      // Rintik hujan miring
      ctx.lineCap = 'round';
      for (const d of drops) {
        if (!reduceMotion) {
          d.y += d.speed * dt;
          d.x -= d.speed * 0.16 * dt;
          if (d.y > height + 20) {
            d.y = -20;
            d.x = Math.random() * (width + 80);
          }
          if (d.x < -20) {
            d.x = width + 10;
          }
        }
        ctx.strokeStyle = `rgba(175, 228, 235, ${d.alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.18, d.y + d.len);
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
      fog.addColorStop(1, 'rgba(200, 220, 230, 0.14)');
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
  }, [weather, reduceMotion]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
