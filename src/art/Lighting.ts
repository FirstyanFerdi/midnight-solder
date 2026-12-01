import { GraphicsQuality, WeatherType } from '../types/game';
import { PALETTE } from './palette';

export interface LightSource {
  x: number;
  y: number;
  radius: number;
  color: string;
  intensity: number;
  flickerSpeed?: number;
  flickerAmount?: number;
}

export interface LightingFrameOptions {
  width: number;
  height: number;
  weather: WeatherType;
  blackoutActive: boolean;
  lightningStrength: number; // 0..1
  quality: GraphicsQuality;
  reduceMotion: boolean;
  filmGrain: boolean;
  elapsedSec: number;
  lights: readonly LightSource[];
  flashlights?: readonly { x: number; y: number; radius: number }[];
}

type OffscreenSurface = HTMLCanvasElement | OffscreenCanvas;

function makeSurface(w: number, h: number): OffscreenSurface {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(w, h);
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function getContext2D(
  surface: OffscreenSurface
): CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null {
  return surface.getContext('2d') as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
}

/**
 * Kompositor pencahayaan 2D ringan pada kanvas offscreen:
 * - Menggelapkan adegan via composite 'multiply'
 * - Memancarkan cone/glow via 'lighter' / 'screen'
 * - Bloom ringan dengan downscale 1/4 ukuran (tanpa filter blur berat)
 * - Pola grain 128x128 pre-generated (zero per-frame allocation)
 */
export class LightingCompositor {
  private lightCanvas: OffscreenSurface | null = null;
  private bloomCanvas: OffscreenSurface | null = null;
  private grainPatternCanvas: OffscreenSurface | null = null;
  private grainPattern: CanvasPattern | null = null;
  private cachedW = 0;
  private cachedH = 0;

  private ensureSurfaces(width: number, height: number): void {
    if (this.lightCanvas && this.cachedW === width && this.cachedH === height) {
      return;
    }
    this.cachedW = width;
    this.cachedH = height;
    this.lightCanvas = makeSurface(width, height);
    this.bloomCanvas = makeSurface(Math.max(1, Math.floor(width / 4)), Math.max(1, Math.floor(height / 4)));
  }

  private ensureGrainPattern(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D
  ): CanvasPattern | null {
    if (this.grainPattern) return this.grainPattern;
    if (!this.grainPatternCanvas) {
      const size = 96;
      const c = makeSurface(size, size);
      const gctx = getContext2D(c);
      if (gctx) {
        let seed = 1337;
        for (let y = 0; y < size; y += 2) {
          for (let x = 0; x < size; x += 2) {
            seed = (seed * 1664525 + 1013904223) >>> 0;
            const alpha = ((seed & 0xff) / 255) * 0.045;
            gctx.fillStyle = (seed & 1) === 0 ? `rgba(234,228,211,${alpha})` : `rgba(8,11,20,${alpha})`;
            gctx.fillRect(x, y, 2, 2);
          }
        }
      }
      this.grainPatternCanvas = c;
    }
    this.grainPattern = ctx.createPattern(
      this.grainPatternCanvas as CanvasImageSource,
      'repeat'
    );
    return this.grainPattern;
  }

  renderLighting(
    targetCtx: CanvasRenderingContext2D,
    opts: LightingFrameOptions
  ): void {
    this.ensureSurfaces(opts.width, opts.height);
    if (!this.lightCanvas) return;

    const lctx = getContext2D(this.lightCanvas);
    if (!lctx) return;

    // 1. Peta gelap suasana + adaptasi cuaca & blackout (composite 'multiply')
    let ambientHex = '#9CA4BE';
    if (opts.weather === 'HEAVY_RAIN') ambientHex = '#7F88A8';
    if (opts.weather === 'THUNDERSTORM') ambientHex = '#667194';
    if (opts.blackoutActive) ambientHex = '#101423';

    lctx.globalCompositeOperation = 'source-over';
    lctx.fillStyle = ambientHex;
    lctx.fillRect(0, 0, opts.width, opts.height);

    // Kilat menerangi ruangan sebentar saat petir
    if (opts.lightningStrength > 0.01) {
      const flashAlpha = opts.reduceMotion
        ? opts.lightningStrength * 0.22
        : opts.lightningStrength * 0.65;
      lctx.fillStyle = `rgba(194, 255, 241, ${flashAlpha})`;
      lctx.fillRect(0, 0, opts.width, opts.height);
    }

    // 2. Sumber cahaya aktif (diabaikan kecuali flashlight bila blackout aktif)
    lctx.globalCompositeOperation = 'lighter';

    if (!opts.blackoutActive) {
      for (let i = 0; i < opts.lights.length; i += 1) {
        const light = opts.lights[i];
        const flicker =
          opts.reduceMotion || !light.flickerAmount
            ? 1
            : 1 +
              Math.sin(opts.elapsedSec * (light.flickerSpeed ?? 4.5) + i * 1.7) *
                light.flickerAmount;
        const radius = Math.max(4, light.radius * flicker);
        const grad = lctx.createRadialGradient(
          light.x,
          light.y,
          1,
          light.x,
          light.y,
          radius
        );
        grad.addColorStop(0, light.color);
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        lctx.globalAlpha = Math.min(1, Math.max(0, light.intensity));
        lctx.fillStyle = grad;
        lctx.beginPath();
        lctx.arc(light.x, light.y, radius, 0, Math.PI * 2);
        lctx.fill();
      }
    } else if (opts.flashlights) {
      for (const spot of opts.flashlights) {
        const grad = lctx.createRadialGradient(spot.x, spot.y, 6, spot.x, spot.y, spot.radius);
        grad.addColorStop(0, PALETTE.amber3);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        lctx.globalAlpha = 0.85;
        lctx.fillStyle = grad;
        lctx.beginPath();
        lctx.arc(spot.x, spot.y, spot.radius, 0, Math.PI * 2);
        lctx.fill();
      }
    }

    lctx.globalAlpha = 1;
    lctx.globalCompositeOperation = 'source-over';

    // Terapkan peta pencahayaan ke kanvas utama via multiply
    targetCtx.save();
    targetCtx.globalCompositeOperation = 'multiply';
    targetCtx.drawImage(this.lightCanvas as CanvasImageSource, 0, 0);
    targetCtx.restore();

    // 3. Bloom ringan (downsampled offscreen canvas) hanya di MEDIUM / HIGH
    if (opts.quality !== 'LOW' && !opts.blackoutActive && this.bloomCanvas) {
      const bctx = getContext2D(this.bloomCanvas);
      if (bctx) {
        const bw = this.bloomCanvas.width;
        const bh = this.bloomCanvas.height;
        bctx.clearRect(0, 0, bw, bh);
        bctx.imageSmoothingEnabled = true;
        bctx.drawImage(this.lightCanvas as CanvasImageSource, 0, 0, bw, bh);

        targetCtx.save();
        targetCtx.globalCompositeOperation = 'screen';
        targetCtx.globalAlpha = opts.quality === 'HIGH' ? 0.24 : 0.14;
        targetCtx.imageSmoothingEnabled = true;
        targetCtx.drawImage(
          this.bloomCanvas as CanvasImageSource,
          0,
          0,
          opts.width,
          opts.height
        );
        targetCtx.restore();
      }
    }

    // 4. Vignette halus
    const vig = targetCtx.createRadialGradient(
      opts.width * 0.5,
      opts.height * 0.5,
      opts.width * 0.28,
      opts.width * 0.5,
      opts.height * 0.5,
      opts.width * 0.65
    );
    vig.addColorStop(0, 'rgba(8, 11, 20, 0)');
    vig.addColorStop(1, 'rgba(8, 11, 20, 0.36)');
    targetCtx.fillStyle = vig;
    targetCtx.fillRect(0, 0, opts.width, opts.height);

    // 5. Film grain opsional (nonaktif pada LOW dan Reduce Motion)
    if (opts.filmGrain && opts.quality === 'HIGH' && !opts.reduceMotion) {
      const pattern = this.ensureGrainPattern(targetCtx);
      if (pattern) {
        targetCtx.save();
        targetCtx.fillStyle = pattern;
        targetCtx.fillRect(0, 0, opts.width, opts.height);
        targetCtx.restore();
      }
    }
  }
}
