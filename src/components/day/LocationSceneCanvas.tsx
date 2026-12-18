import { useEffect, useRef } from 'react';
import { LOGICAL_VIEWPORT, PALETTE, computePixelViewport } from '../../art/palette';
import { DAY_LOCATIONS_BY_ID } from '../../data/dayLocations';
import { DayLocationId, DayWeatherType } from '../../types/game';
import { createSeededRng } from '../../utils/rng';

export interface LocationSceneCanvasProps {
  locationId: DayLocationId;
  weather: DayWeatherType;
  day: number;
  seed: number;
  reduceMotion: boolean;
  onHotspotClick?: (label: string) => void;
}

const LOG_W = LOGICAL_VIEWPORT.width; // 480
const LOG_H = LOGICAL_VIEWPORT.height; // 270

export function LocationSceneCanvas({
  locationId,
  weather,
  day,
  seed,
  reduceMotion,
  onHotspotClick,
}: LocationSceneCanvasProps) {
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const propsRef = useRef({ locationId, weather, day, seed, reduceMotion });
  propsRef.current = { locationId, weather, day, seed, reduceMotion };

  useEffect(() => {
    const display = displayCanvasRef.current;
    if (!display) return;
    const displayCtx = display.getContext('2d');
    if (!displayCtx) return;

    let offscreen = offscreenRef.current;
    if (!offscreen) {
      offscreen = document.createElement('canvas');
      offscreen.width = LOG_W;
      offscreen.height = LOG_H;
      offscreenRef.current = offscreen;
    }
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    const syncCanvasSize = () => {
      const parent = display.parentElement;
      const w = parent ? parent.clientWidth : LOG_W;
      const h = parent ? parent.clientHeight : LOG_H;
      if (display.width !== w || display.height !== h) {
        display.width = Math.max(1, w);
        display.height = Math.max(1, h);
      }
    };
    syncCanvasSize();
    window.addEventListener('resize', syncCanvasSize);

    const rng = createSeededRng(seed + day * 131 + locationId.length * 19);
    const drops = Array.from({ length: 48 }, () => ({
      x: rng() * LOG_W,
      y: rng() * LOG_H,
      speed: 140 + rng() * 90,
      len: 5 + Math.floor(rng() * 5),
    }));

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const cur = propsRef.current;
      const motion = !cur.reduceMotion;
      if (motion) elapsed += dt;

      const loc = DAY_LOCATIONS_BY_ID[cur.locationId];

      // 1. Langit siang hangat / mendung
      const skyGrad =
        cur.weather === 'CERAH'
          ? '#6EA2C4'
          : cur.weather === 'MENDUNG'
            ? '#475978'
            : cur.weather === 'GERIMIS'
              ? '#344663'
              : '#222F48';
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, LOG_W, 182);

      // Lapisan awan lembut atau cahaya matahari siang
      if (cur.weather === 'CERAH') {
        ctx.fillStyle = PALETTE.amber4;
        ctx.fillRect(388, 28, 24, 24);
        ctx.fillStyle = 'rgba(255, 224, 153, 0.28)';
        ctx.fillRect(380, 20, 40, 40);
      } else {
        ctx.fillStyle = 'rgba(234, 228, 211, 0.14)';
        ctx.fillRect(38, 26, 76, 14);
        ctx.fillRect(190, 18, 92, 16);
        ctx.fillRect(340, 34, 84, 12);
      }

      // Siluet atap rumah gang di kejauhan
      ctx.fillStyle = PALETTE.indigo2;
      ctx.fillRect(0, 118, 70, 64);
      ctx.fillRect(72, 130, 58, 52);
      ctx.fillRect(352, 122, 62, 60);
      ctx.fillRect(416, 108, 64, 74);

      // Jalanan gang siang & genangan basah saat hujan
      ctx.fillStyle = '#2B303C';
      ctx.fillRect(0, 182, LOG_W, LOG_H - 182);
      ctx.fillStyle = '#383E4D';
      ctx.fillRect(0, 182, LOG_W, 8);
      if (cur.weather === 'GERIMIS' || cur.weather === 'HUJAN_DERAS') {
        ctx.fillStyle = 'rgba(78, 240, 208, 0.18)';
        ctx.fillRect(62, 224, 48, 8);
        ctx.fillRect(310, 236, 56, 7);
      }

      // 2. Bangunan Utama Lokasi Terpilih
      ctx.fillStyle = PALETTE.wood2;
      ctx.fillRect(116, 76, 248, 112);
      ctx.fillStyle = PALETTE.wood1;
      ctx.fillRect(116, 178, 248, 10);

      // Kanopi atas khas lokasi
      ctx.fillStyle = loc.palettePrimaryHex;
      ctx.fillRect(108, 68, 264, 18);
      ctx.fillStyle = loc.paletteAccentHex;
      for (let sx = 112; sx < 368; sx += 24) {
        ctx.fillRect(sx, 82, 12, 5);
      }

      // Detail arsitektur spesifik per simpul lokasi
      if (cur.locationId === 'kedai_sari') {
        // Meja kedai, teko aluminium & toples gorengan
        ctx.fillStyle = PALETTE.cream3;
        ctx.fillRect(138, 134, 88, 44);
        ctx.fillStyle = PALETTE.amber3;
        ctx.fillRect(150, 116, 18, 18); // Toples
        ctx.fillRect(174, 114, 22, 20); // Teko
      } else if (cur.locationId === 'pos_ronda') {
        // Atap bambu + kentongan + papan catur
        ctx.fillStyle = PALETTE.wood3;
        ctx.fillRect(142, 92, 6, 86);
        ctx.fillRect(332, 92, 6, 86);
        ctx.fillStyle = PALETTE.amber2;
        ctx.fillRect(160, 102, 8, 22); // Kentongan
        ctx.fillStyle = PALETTE.cream3;
        ctx.fillRect(210, 152, 44, 12); // Papan catur
      } else if (cur.locationId === 'warung_rokok') {
        // Etalase kaca warna-warni
        ctx.fillStyle = PALETTE.cyan4;
        ctx.fillRect(146, 118, 96, 44);
        ctx.fillStyle = PALETTE.coral2;
        ctx.fillRect(154, 126, 14, 16);
        ctx.fillStyle = PALETTE.amber3;
        ctx.fillRect(174, 126, 14, 16);
        ctx.fillStyle = PALETTE.emerald3;
        ctx.fillRect(194, 126, 14, 16);
      } else if (cur.locationId === 'kios_fotokopi') {
        // Mesin fotokopi + tumpukan skema A4
        ctx.fillStyle = PALETTE.cream2;
        ctx.fillRect(148, 122, 56, 48);
        ctx.fillStyle = PALETTE.cyan3;
        ctx.fillRect(154, 126, 42, 4);
        ctx.fillStyle = PALETTE.cream4;
        ctx.fillRect(222, 144, 24, 28);
      } else if (cur.locationId === 'bengkel_jarot') {
        // Jam stopwatch besar di tiang & meja solder kembar
        ctx.fillStyle = PALETTE.indigo0;
        ctx.fillRect(318, 94, 28, 28);
        ctx.fillStyle = PALETTE.amber3;
        ctx.fillRect(322, 98, 20, 20);
        ctx.fillStyle = PALETTE.cyan3;
        ctx.fillRect(142, 144, 102, 12);
      } else if (cur.locationId === 'rumah_hendra') {
        // Tiang antena bambu tinggi + jendela kisi kayu
        ctx.fillStyle = PALETTE.cream1;
        ctx.fillRect(324, 16, 3, 160);
        ctx.fillRect(306, 26, 38, 2);
        ctx.fillRect(312, 38, 26, 2);
        ctx.fillStyle = PALETTE.amber3;
        ctx.fillRect(160, 106, 48, 34);
      } else if (cur.locationId === 'kos_mira') {
        // Pintu hijau & jendela gitar lantai atas
        ctx.fillStyle = PALETTE.emerald2;
        ctx.fillRect(148, 114, 34, 68);
        ctx.fillStyle = PALETTE.amber2;
        ctx.fillRect(226, 98, 42, 30);
        ctx.fillStyle = PALETTE.wood3;
        ctx.fillRect(240, 104, 8, 18); // Siluet gitar
      } else if (cur.locationId === 'menara_raka') {
        // Menara relay merah-putih di latar + platform pengawas
        ctx.fillStyle = PALETTE.coral2;
        ctx.fillRect(228, 22, 6, 156);
        ctx.fillStyle = PALETTE.cream4;
        ctx.fillRect(256, 22, 6, 156);
        ctx.fillStyle = PALETTE.coral1;
        ctx.fillRect(220, 48, 50, 5);
        ctx.fillRect(216, 94, 58, 5);
        const blink = !motion || Math.floor(elapsed * 2) % 2 === 0;
        if (blink) {
          ctx.fillStyle = PALETTE.coral3;
          ctx.fillRect(242, 14, 6, 6);
        }
      } else {
        // Lapak musiman: lampu hias & rak rongsok terbuka
        ctx.fillStyle = PALETTE.amber3;
        for (let lx = 128; lx < 344; lx += 32) {
          ctx.fillRect(lx, 90, 6, 6);
        }
        ctx.fillStyle = PALETTE.teal2;
        ctx.fillRect(148, 142, 130, 16);
      }

      // 3. NPC Warga Siang (bernafas halus, diam saat Reduce Motion)
      const npcBob = motion ? Math.round(Math.sin(elapsed * 2.2) * 1.2) : 0;
      const npcX = 286;
      const npcY = 140 + npcBob;
      ctx.fillStyle = PALETTE.indigo0;
      ctx.fillRect(npcX - 1, npcY - 1, 18, 38);
      ctx.fillStyle = loc.paletteAccentHex;
      ctx.fillRect(npcX, npcY + 12, 16, 18); // Baju
      ctx.fillStyle = '#E8B89A';
      ctx.fillRect(npcX + 2, npcY, 12, 11); // Kepala
      ctx.fillStyle = PALETTE.indigo0;
      ctx.fillRect(npcX + 5, npcY + 4, 2, 2);
      ctx.fillRect(npcX + 10, npcY + 4, 2, 2);

      // Kotak barang / titik interaksi hangat
      ctx.fillStyle = PALETTE.amber2;
      ctx.fillRect(256, 162, 18, 16);
      ctx.fillStyle = PALETTE.amber4;
      ctx.fillRect(259, 164, 12, 3);

      // 4. Hujan siang (hanya pada GERIMIS / HUJAN_DERAS, tanpa kilat fotosensitif)
      if (cur.weather === 'GERIMIS' || cur.weather === 'HUJAN_DERAS') {
        const dropLimit = cur.weather === 'HUJAN_DERAS' ? drops.length : Math.floor(drops.length * 0.45);
        ctx.fillStyle = 'rgba(194, 255, 241, 0.45)';
        for (let i = 0; i < dropLimit; i += 1) {
          const d = drops[i];
          if (motion) {
            d.y += d.speed * dt;
            d.x -= 22 * dt;
            if (d.y > LOG_H) {
              d.y = -d.len;
              d.x = ((d.x % LOG_W) + LOG_W) % LOG_W;
            }
          }
          ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, d.len);
        }
      }

      // Upscale piksel rapi ke kanvas utama
      const vp = computePixelViewport(display.width, display.height, LOG_W, LOG_H);
      displayCtx.imageSmoothingEnabled = false;
      displayCtx.fillStyle = PALETTE.indigo0;
      displayCtx.fillRect(0, 0, display.width, display.height);
      displayCtx.drawImage(
        offscreen,
        0,
        0,
        LOG_W,
        LOG_H,
        vp.offsetX,
        vp.offsetY,
        vp.drawWidth,
        vp.drawHeight
      );

      if (motion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    if (reduceMotion) {
      renderFrame(performance.now());
    } else {
      rafId = window.requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', syncCanvasSize);
    };
  }, [locationId, weather, day, seed, reduceMotion]);

  return (
    <canvas
      ref={displayCanvasRef}
      onClick={() => {
        const loc = DAY_LOCATIONS_BY_ID[locationId];
        onHotspotClick?.(`${loc.name}: tampak suasana siang hari yang tenang dan siap dikunjungi.`);
      }}
      style={{ imageRendering: 'pixelated' }}
      className="w-full h-full block cursor-pointer"
      aria-label={`Adegan siang di ${DAY_LOCATIONS_BY_ID[locationId]?.name ?? locationId}`}
    />
  );
}
