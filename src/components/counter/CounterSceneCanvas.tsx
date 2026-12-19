import { useEffect, useRef } from 'react';
import { LightingCompositor, LightSource } from '../../art/Lighting';
import {
  LOGICAL_VIEWPORT,
  PALETTE,
  computePixelViewport,
} from '../../art/palette';
import { SpriteFactory } from '../../art/SpriteFactory';
import {
  PROP_COFFEE_MUG_SPRITE,
  PROP_COMPONENT_JAR_SPRITE,
  PROP_PARCEL_BOX_SPRITE,
  PROP_STICKY_NOTE_SPRITE,
} from '../../art/sprites/counterSprites';
import { CRAFT_SPRITE_BY_ID } from '../../art/sprites/craftSprites';
import {
  getHeirloomSpriteVisualState,
  HEIRLOOM_SPRITE_BY_ID,
} from '../../art/sprites/heirloomSprites';
import { PROP_DESK_LAMP_SPRITE } from '../../art/sprites/foundationSprites';
import { SHOP_THEMES_BY_ID } from '../../data/themes';
import { WEATHER_BALANCE } from '../../data/balance';
import { getQualityConfig } from '../../engine/QualityEngine';
import {
  FestivalId,
  GraphicsQuality,
  HeirloomProgressState,
  ShopThemeId,
  SkyEventId,
  WeatherType,
} from '../../types/game';
import { createSeededRng } from '../../utils/rng';

export interface CounterSceneCanvasProps {
  weather: WeatherType;
  day: number;
  clockMinutes: number;
  carryOverCount: number;
  hasWetCustomer: boolean;
  isWeekendRush: boolean;
  blackoutActive: boolean;
  qualityLevel: GraphicsQuality;
  filmGrain: boolean;
  reduceMotion: boolean;
  seed: number;
  isPaused: boolean;
  litNeighborWindows?: number;
  displayCraftSpriteIds?: string[];
  etalaseHeirlooms?: HeirloomProgressState[];
  ambienceScore?: number;
  shopTheme?: ShopThemeId;
  activeSkyEventId?: SkyEventId | null;
  hasCoffeeCornerPlaced?: boolean;
  hasTapeDeckPlaced?: boolean;
  layoutPlacedCount?: number;
  activeNightGuestCue?: boolean;
  tuguLandmarkStage?: number;
  activeFestivalId?: FestivalId | null;
  onLightning?: () => void;
}

interface DropParticle {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

interface GlassTrickle {
  x: number;
  y: number;
  speed: number;
  len: number;
  wobblePhase: number;
}

interface SillSplash {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

interface PassingVehicle {
  active: boolean;
  x: number;
  y: number;
  speed: number;
  dir: 1 | -1;
  width: number;
  cooldown: number;
}

interface SteamParticle {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  phase: number;
}

const LOG_W = LOGICAL_VIEWPORT.width; // 480
const LOG_H = LOGICAL_VIEWPORT.height; // 270
const WIN_X = 96;
const WIN_Y = 22;
const WIN_W = 288;
const WIN_H = 140;
const MIST_COLS = 48;
const MIST_ROWS = 24;

// Huruf papan neon Warung Bu Sari di seberang jalan (seeded flicker per huruf)
const SARI_SIGN_TEXT = 'WARUNG SARI';

export function CounterSceneCanvas({
  weather,
  day,
  clockMinutes,
  carryOverCount,
  hasWetCustomer,
  isWeekendRush,
  blackoutActive,
  qualityLevel,
  filmGrain,
  reduceMotion,
  seed,
  isPaused,
  litNeighborWindows = 3,
  displayCraftSpriteIds = [],
  etalaseHeirlooms = [],
  ambienceScore = 38,
  shopTheme = 'AMBER_KLASIK',
  activeSkyEventId = null,
  hasCoffeeCornerPlaced = false,
  hasTapeDeckPlaced = false,
  layoutPlacedCount = 0,
  activeNightGuestCue = false,
  tuguLandmarkStage = 0,
  activeFestivalId = null,
  onLightning,
}: CounterSceneCanvasProps) {
  const displayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const offscreenRef = useRef<HTMLCanvasElement | null>(null);
  const lightingRef = useRef<LightingCompositor | null>(null);
  if (!lightingRef.current) {
    lightingRef.current = new LightingCompositor();
  }

  // Refs agar rAF loop membaca props terbaru tanpa restart & tanpa alokasi
  const propsRef = useRef({
    weather,
    day,
    clockMinutes,
    carryOverCount,
    hasWetCustomer,
    isWeekendRush,
    blackoutActive,
    qualityLevel,
    filmGrain,
    reduceMotion,
    isPaused,
    litNeighborWindows,
    displayCraftSpriteIds,
    etalaseHeirlooms,
    ambienceScore,
    shopTheme,
    activeSkyEventId,
    hasCoffeeCornerPlaced,
    hasTapeDeckPlaced,
    layoutPlacedCount,
    activeNightGuestCue,
    tuguLandmarkStage,
    activeFestivalId,
  });
  propsRef.current = {
    weather,
    day,
    clockMinutes,
    carryOverCount,
    hasWetCustomer,
    isWeekendRush,
    blackoutActive,
    qualityLevel,
    filmGrain,
    reduceMotion,
    isPaused,
    litNeighborWindows,
    displayCraftSpriteIds,
    etalaseHeirlooms,
    ambienceScore,
    shopTheme,
    activeSkyEventId,
    hasCoffeeCornerPlaced,
    hasTapeDeckPlaced,
    layoutPlacedCount,
    activeNightGuestCue,
    tuguLandmarkStage,
    activeFestivalId,
  };

  const onLightningRef = useRef(onLightning);
  onLightningRef.current = onLightning;

  // Pointer norm [0..1] dan koordinat logis di kanvas 480x270 (untuk parallax & lap embun)
  const pointerRef = useRef({
    normX: 0.5,
    normY: 0.5,
    logX: LOG_W * 0.5,
    logY: LOG_H * 0.5,
    moving: false,
  });

  // Grid embun kaca 48x24 (0..255 alpha scale)
  const mistGridRef = useRef<Uint8Array | null>(null);
  if (!mistGridRef.current) {
    mistGridRef.current = new Uint8Array(MIST_COLS * MIST_ROWS);
    mistGridRef.current.fill(180);
  }

  useEffect(() => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return;
    const displayCtx = canvas.getContext('2d');
    if (!displayCtx) return;

    if (!offscreenRef.current) {
      offscreenRef.current = document.createElement('canvas');
      offscreenRef.current.width = LOG_W;
      offscreenRef.current.height = LOG_H;
    }
    const offscreen = offscreenRef.current;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    const rng = createSeededRng(seed + day * 131 + (weather === 'THUNDERSTORM' ? 911 : 37));

    // Pre-allocated pools (fixed size, zero per-frame allocations)
    const MAX_DROPS = 140;
    const drops: DropParticle[] = Array.from({ length: MAX_DROPS }, () => ({
      x: WIN_X + rng() * WIN_W,
      y: WIN_Y + rng() * WIN_H,
      len: 4 + rng() * 6,
      speed: 140 + rng() * 140,
      alpha: 0.25 + rng() * 0.45,
    }));

    const MAX_TRICKLES = 16;
    const trickles: GlassTrickle[] = Array.from({ length: MAX_TRICKLES }, () => ({
      x: WIN_X + 8 + rng() * (WIN_W - 16),
      y: WIN_Y + rng() * WIN_H,
      speed: 10 + rng() * 16,
      len: 4 + Math.floor(rng() * 6),
      wobblePhase: rng() * Math.PI * 2,
    }));

    const MAX_SPLASHES = 18;
    const splashes: SillSplash[] = Array.from({ length: MAX_SPLASHES }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
    }));

    const MAX_STEAM = 14;
    const steam: SteamParticle[] = Array.from({ length: MAX_STEAM }, (_, i) => ({
      x: 342 + (rng() - 0.5) * 4,
      y: 184 - i * 1.6,
      life: rng() * 2,
      maxLife: 1.8 + rng() * 0.8,
      phase: rng() * Math.PI * 2,
    }));

    const vehicle: PassingVehicle = {
      active: false,
      x: WIN_X - 40,
      y: WIN_Y + WIN_H - 22,
      speed: 75,
      dir: 1,
      width: 28,
      cooldown: 3 + rng() * 5,
    };

    const lightSources: LightSource[] = [
      {
        x: 365,
        y: 188,
        radius: 130,
        color: PALETTE.amber3,
        intensity: 0.92,
        flickerSpeed: 6.2,
        flickerAmount: 0.03,
      },
      {
        x: 196,
        y: 84,
        radius: 95,
        color: PALETTE.cyan3,
        intensity: 0.55,
        flickerSpeed: 8.5,
        flickerAmount: 0.04,
      },
      {
        x: 432,
        y: 152,
        radius: 70,
        color: PALETTE.amber2,
        intensity: 0.65,
      },
      {
        x: 52,
        y: 112,
        radius: 75,
        color: PALETTE.amber2,
        intensity: 0.45,
      },
    ];
    const flashlightSpots = [{ x: 240, y: 135, radius: 68 }];

    // Tetes & genangan lantai di dekat pintu bertahan beberapa menit game saat pelanggan basah
    let wetPuddleAlpha = 0;

    const nextLightningInterval = () =>
      WEATHER_BALANCE.lightningMinIntervalSec +
      rng() *
        (WEATHER_BALANCE.lightningMaxIntervalSec -
          WEATHER_BALANCE.lightningMinIntervalSec);

    let lightningCooldown = weather === 'THUNDERSTORM' ? nextLightningInterval() : 999;
    let lightningStrength = 0;

    let displayW = canvas.clientWidth || 960;
    let displayH = canvas.clientHeight || 540;
    const handleResize = () => {
      if (!canvas) return;
      displayW = canvas.clientWidth || 960;
      displayH = canvas.clientHeight || 540;
      canvas.width = displayW;
      canvas.height = displayH;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let splashCursor = 0;

    const spawnSplash = (x: number) => {
      const s = splashes[splashCursor];
      splashCursor = (splashCursor + 1) % MAX_SPLASHES;
      s.active = true;
      s.x = x;
      s.y = WIN_Y + WIN_H - 2;
      s.vx = (rng() - 0.5) * 26;
      s.vy = -(18 + rng() * 18);
      s.life = 0.25 + rng() * 0.15;
    };

    const drawFrame = (now: number) => {
      rafId = window.requestAnimationFrame(drawFrame);
      if (document.hidden) {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const cur = propsRef.current;
      const qualityCfg = getQualityConfig(cur.qualityLevel);
      const motionAllowed = !cur.reduceMotion;

      if (!cur.isPaused) {
        elapsed += dt;
      }

      // 1. Update kilat badai (maks 1 kali per 8-15 detik)
      if (cur.weather === 'THUNDERSTORM' && !cur.isPaused) {
        lightningCooldown -= dt;
        if (lightningCooldown <= 0) {
          lightningCooldown = Math.max(
            WEATHER_BALANCE.lightningMinIntervalSec,
            nextLightningInterval()
          );
          lightningStrength = 1;
          onLightningRef.current?.();
        }
      }
      if (lightningStrength > 0) {
        lightningStrength = Math.max(0, lightningStrength - dt * 3.4);
      }

      // 2. Parallax offsets
      const parallaxActive = motionAllowed && qualityCfg.enableParallax;
      const px = parallaxActive ? (pointerRef.current.normX - 0.5) * 8 : 0;
      const py = parallaxActive ? (pointerRef.current.normY - 0.5) * 4 : 0;

      // 3. Lap embun saat kursor bergerak di atas kaca & kondensasi perlahan kembali
      const mistGrid = mistGridRef.current!;
      const ptr = pointerRef.current;
      if (
        ptr.moving &&
        ptr.logX >= WIN_X &&
        ptr.logX <= WIN_X + WIN_W &&
        ptr.logY >= WIN_Y &&
        ptr.logY <= WIN_Y + WIN_H
      ) {
        const gcx = Math.floor(((ptr.logX - WIN_X) / WIN_W) * MIST_COLS);
        const gcy = Math.floor(((ptr.logY - WIN_Y) / WIN_H) * MIST_ROWS);
        for (let oy = -2; oy <= 2; oy += 1) {
          for (let ox = -2; ox <= 2; ox += 1) {
            const tx = gcx + ox;
            const ty = gcy + oy;
            if (tx >= 0 && tx < MIST_COLS && ty >= 0 && ty < MIST_ROWS) {
              const distSq = ox * ox + oy * oy;
              if (distSq <= 5) {
                const idx = ty * MIST_COLS + tx;
                mistGrid[idx] = Math.max(0, mistGrid[idx] - 65);
              }
            }
          }
        }
        ptr.moving = false;
      }

      const targetMist =
        cur.weather === 'THUNDERSTORM' ? 215 : cur.weather === 'HEAVY_RAIN' ? 185 : 140;
      if (!cur.isPaused) {
        for (let i = 0; i < mistGrid.length; i += 1) {
          if (mistGrid[i] < targetMist) {
            mistGrid[i] = Math.min(targetMist, mistGrid[i] + 1);
          }
        }
      }

      // 4. Update kendaraan lewat, hujan, genangan pintu, dan uap kopi
      if (!cur.isPaused && motionAllowed) {
        if (!vehicle.active) {
          vehicle.cooldown -= dt;
          if (vehicle.cooldown <= 0) {
            vehicle.active = true;
            vehicle.dir = rng() > 0.5 ? 1 : -1;
            vehicle.x = vehicle.dir === 1 ? WIN_X - 36 : WIN_X + WIN_W + 8;
            vehicle.speed = 65 + rng() * 45;
            vehicle.width = 24 + Math.floor(rng() * 10);
          }
        } else {
          vehicle.x += vehicle.dir * vehicle.speed * dt;
          if (
            (vehicle.dir === 1 && vehicle.x > WIN_X + WIN_W + 24) ||
            (vehicle.dir === -1 && vehicle.x < WIN_X - 48)
          ) {
            vehicle.active = false;
            vehicle.cooldown = cur.isWeekendRush ? 2.5 + rng() * 3.5 : 5 + rng() * 7;
          }
        }
      }

      if (cur.hasWetCustomer && cur.weather !== 'DRIZZLE') {
        wetPuddleAlpha = Math.min(1, wetPuddleAlpha + dt * 1.4);
      } else if (cur.hasWetCustomer) {
        wetPuddleAlpha = Math.min(0.6, wetPuddleAlpha + dt * 0.9);
      } else if (!cur.isPaused) {
        wetPuddleAlpha = Math.max(0, wetPuddleAlpha - dt * 0.04);
      }

      // --- MULAI RENDER KE KANVAS LOGIS 480x270 ---
      ctx.imageSmoothingEnabled = false;

      // === LAYER 1: LANGIT & KOTA JAUH (dalam area jendela) ===
      ctx.fillStyle = PALETTE.indigo0;
      ctx.fillRect(0, 0, LOG_W, LOG_H);

      const cityShiftX = Math.round(px * 0.45);
      const cityShiftY = Math.round(py * 0.35);

      // Langit jendela
      ctx.fillStyle = PALETTE.indigo1;
      ctx.fillRect(WIN_X, WIN_Y, WIN_W, WIN_H);

      // Peristiwa Langit opsional (tenang, ramah kilat, statis bila Reduce Motion aktif)
      const skyEv = cur.activeSkyEventId;
      if (skyEv === 'PELANGI_MALAM') {
        const bands = ['rgba(78,240,208,0.16)', 'rgba(245,166,35,0.16)', 'rgba(224,90,71,0.12)'];
        bands.forEach((col, bi) => {
          ctx.strokeStyle = col;
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(WIN_X + 148, WIN_Y + 95, 78 - bi * 5, Math.PI * 1.1, Math.PI * 1.9);
          ctx.stroke();
        });
      } else if (skyEv === 'HUJAN_METEOR') {
        for (let m = 0; m < 3; m += 1) {
          const shift = motionAllowed ? ((elapsed * 18 + m * 22) % 90) : m * 28;
          const mx = WIN_X + 40 + m * 68 + Math.round(shift);
          const my = WIN_Y + 12 + m * 9 + Math.round(shift * 0.25);
          ctx.fillStyle = 'rgba(245, 214, 123, 0.55)';
          ctx.fillRect(mx, my, 12, 1);
          ctx.fillRect(mx + 12, my + 1, 2, 2);
        }
      } else if (skyEv === 'GERHANA_BULAN' || skyEv === 'BULAN_MERAH') {
        const moonX = WIN_X + 216;
        const moonY = WIN_Y + 26;
        ctx.fillStyle = skyEv === 'BULAN_MERAH' ? 'rgba(224, 90, 71, 0.55)' : 'rgba(234, 228, 211, 0.45)';
        ctx.beginPath();
        ctx.arc(moonX, moonY, 10, 0, Math.PI * 2);
        ctx.fill();
        if (skyEv === 'GERHANA_BULAN') {
          ctx.fillStyle = PALETTE.indigo1;
          ctx.beginPath();
          ctx.arc(moonX + 4, moonY - 1, 9, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (skyEv === 'KABUT_TEBAL') {
        ctx.fillStyle = 'rgba(194, 235, 232, 0.14)';
        const drift = motionAllowed ? Math.round(Math.sin(elapsed * 0.45) * 6) : 0;
        ctx.fillRect(WIN_X, WIN_Y + 72 + drift, WIN_W, 24);
        ctx.fillRect(WIN_X, WIN_Y + 98 - drift, WIN_W, 34);
      } else if (skyEv === 'KUNANG_KUNANG') {
        for (let k = 0; k < 7; k += 1) {
          const kx = WIN_X + 24 + k * 36 + (motionAllowed ? Math.round(Math.sin(elapsed + k) * 5) : 0);
          const ky = WIN_Y + 62 + (k % 3) * 14 + (motionAllowed ? Math.round(Math.cos(elapsed * 1.1 + k) * 3) : 0);
          ctx.fillStyle = 'rgba(245, 166, 35, 0.6)';
          ctx.fillRect(kx, ky, 2, 2);
        }
      } else if (skyEv === 'LANGIT_JINGGA') {
        ctx.fillStyle = 'rgba(245, 166, 35, 0.15)';
        ctx.fillRect(WIN_X, WIN_Y, WIN_W, Math.round(WIN_H * 0.55));
      } else if (skyEv === 'LAYANG_LAYANG') {
        const lx = WIN_X + 190 + (motionAllowed ? Math.round(Math.sin(elapsed * 0.8) * 6) : 0);
        const ly = WIN_Y + 28 + (motionAllowed ? Math.round(Math.cos(elapsed * 0.7) * 3) : 0);
        ctx.fillStyle = 'rgba(78, 240, 208, 0.55)';
        ctx.fillRect(lx, ly, 6, 6);
        ctx.fillStyle = 'rgba(245, 166, 35, 0.75)';
        ctx.fillRect(lx + 2, ly + 2, 2, 2);
      }

      // Siluet bangunan jauh
      ctx.fillStyle = PALETTE.outline;
      ctx.fillRect(WIN_X + 6 + cityShiftX, WIN_Y + 46 + cityShiftY, 54, 96);
      ctx.fillRect(WIN_X + 70 + cityShiftX, WIN_Y + 32 + cityShiftY, 72, 110);
      ctx.fillRect(WIN_X + 158 + cityShiftX, WIN_Y + 52 + cityShiftY, 64, 90);
      ctx.fillRect(WIN_X + 228 + cityShiftX, WIN_Y + 38 + cityShiftY, 58, 104);

      // Jendela gedung hangat tetangga (bertambah sesuai Kehangatan Gang 1..8)
      const neighborWindows = [
        { x: WIN_X + 18, y: WIN_Y + 62, w: 4, h: 4 },
        { x: WIN_X + 28, y: WIN_Y + 62, w: 4, h: 4 },
        { x: WIN_X + 86, y: WIN_Y + 48, w: 4, h: 5 },
        { x: WIN_X + 114, y: WIN_Y + 64, w: 4, h: 5 },
        { x: WIN_X + 240, y: WIN_Y + 54, w: 4, h: 4 },
        { x: WIN_X + 42, y: WIN_Y + 80, w: 4, h: 4 },
        { x: WIN_X + 178, y: WIN_Y + 66, w: 5, h: 4 },
        { x: WIN_X + 258, y: WIN_Y + 46, w: 4, h: 5 },
      ];
      const litCap = Math.min(8, Math.max(1, cur.litNeighborWindows));
      for (let wi = 0; wi < litCap; wi += 1) {
        const win = neighborWindows[wi];
        ctx.fillStyle = wi % 3 === 1 ? PALETTE.cyan3 : PALETTE.amber3;
        ctx.fillRect(win.x + cityShiftX, win.y + cityShiftY, win.w, win.h);
      }

      // Jalan aspal basah di bagian bawah jendela
      ctx.fillStyle = PALETTE.indigo0;
      ctx.fillRect(WIN_X, WIN_Y + WIN_H - 28, WIN_W, 28);
      ctx.fillStyle = PALETTE.indigo2;
      ctx.fillRect(WIN_X, WIN_Y + WIN_H - 28, WIN_W, 2);

      // Kendaraan lewat di balik kaca (siluet + sorot lampu)
      if (vehicle.active && !cur.blackoutActive) {
        const vx = Math.round(vehicle.x + cityShiftX * 0.6);
        const vy = Math.round(vehicle.y + cityShiftY * 0.4);
        ctx.fillStyle = PALETTE.outline;
        ctx.fillRect(vx, vy + 4, vehicle.width, 9);
        ctx.fillRect(vx + 5, vy, vehicle.width - 10, 5);
        // Lampu depan amber & belakang merah
        if (vehicle.dir === 1) {
          ctx.fillStyle = PALETTE.amber4;
          ctx.fillRect(vx + vehicle.width - 2, vy + 6, 3, 3);
          ctx.fillStyle = PALETTE.coral2;
          ctx.fillRect(vx, vy + 6, 2, 2);
          ctx.fillStyle = 'rgba(255, 224, 153, 0.22)';
          ctx.fillRect(vx + vehicle.width, vy + 5, 18, 6);
        } else {
          ctx.fillStyle = PALETTE.amber4;
          ctx.fillRect(vx - 1, vy + 6, 3, 3);
          ctx.fillStyle = PALETTE.coral2;
          ctx.fillRect(vx + vehicle.width - 2, vy + 6, 2, 2);
          ctx.fillStyle = 'rgba(255, 224, 153, 0.22)';
          ctx.fillRect(vx - 18, vy + 5, 18, 6);
        }
      }

      // === LAYER 2: PAPAN NEON WARUNG BU SARI (di seberang jalan) ===
      const midShiftX = Math.round(px * 0.85);
      const midShiftY = Math.round(py * 0.65);
      const signX = WIN_X + 148 + midShiftX;
      const signY = WIN_Y + 62 + midShiftY;

      ctx.fillStyle = PALETTE.indigo1;
      ctx.fillRect(signX, signY, 82, 18);
      ctx.strokeStyle = cur.isWeekendRush ? PALETTE.amber3 : PALETTE.cyan2;
      ctx.lineWidth = 1;
      ctx.strokeRect(signX + 0.5, signY + 0.5, 81, 17);

      // Render huruf WARUNG SARI dengan flicker teratur (huruf 'G' atau 'S' sesekali redup)
      ctx.font = 'bold 8px monospace';
      ctx.textBaseline = 'top';
      let cursorCharX = signX + 5;
      for (let i = 0; i < SARI_SIGN_TEXT.length; i += 1) {
        const ch = SARI_SIGN_TEXT[i];
        const flickerBucket = Math.floor(elapsed * 4.5);
        const letterBroken =
          motionAllowed &&
          ((i === 5 && (flickerBucket + day) % 19 === 0) ||
            (i === 7 && (flickerBucket + day * 3) % 29 === 0));
        ctx.fillStyle = letterBroken
          ? PALETTE.indigo3
          : cur.isWeekendRush
            ? PALETTE.amber4
            : PALETTE.cyan3;
        ctx.fillText(ch, cursorCharX, signY + 5);
        cursorCharX += 6.5;
      }

      // Refleksi neon samar di jalan aspal basah
      ctx.fillStyle = cur.isWeekendRush
        ? 'rgba(245, 166, 35, 0.20)'
        : 'rgba(78, 240, 208, 0.16)';
      ctx.fillRect(signX + 10, WIN_Y + WIN_H - 22, 62, 3);
      ctx.fillRect(signX + 18, WIN_Y + WIN_H - 14, 46, 2);

      // === LAYER 2B: TUGU LAMPU GANG (TAHAP 0..6) & LAMPU FESTIVAL ===
      const tuguStage = Math.max(0, Math.min(6, Math.round(cur.tuguLandmarkStage ?? 0)));
      const tuguX = WIN_X + 26 + midShiftX;
      const tuguBaseY = WIN_Y + WIN_H - 28;
      // Tahap 0+: Pondasi batu & tonggak awal
      ctx.fillStyle = PALETTE.indigo2;
      ctx.fillRect(tuguX - 6, tuguBaseY - 5, 14, 5);
      ctx.fillStyle = PALETTE.metal2;
      ctx.fillRect(tuguX - 2, tuguBaseY - 12, 6, 7);
      // Tahap 1+: Tiang vertikal berdiri
      if (tuguStage >= 1) {
        ctx.fillStyle = PALETTE.metal2;
        ctx.fillRect(tuguX, tuguBaseY - 34, 2, 22);
        ctx.fillStyle = PALETTE.wood2;
        ctx.fillRect(tuguX - 3, tuguBaseY - 22, 8, 3);
      }
      // Tahap 2+: Rangka kubah lentera atas
      if (tuguStage >= 2) {
        ctx.fillStyle = PALETTE.wood3;
        ctx.fillRect(tuguX - 4, tuguBaseY - 41, 10, 4);
        ctx.fillStyle = PALETTE.indigo3;
        ctx.fillRect(tuguX - 3, tuguBaseY - 37, 8, 4);
      }
      // Tahap 3+: Lentera inti amber menyala (redup saat blackout)
      if (tuguStage >= 3 && !cur.blackoutActive) {
        ctx.fillStyle = PALETTE.amber3;
        ctx.fillRect(tuguX - 2, tuguBaseY - 36, 6, 3);
        ctx.fillStyle = 'rgba(245, 166, 35, 0.16)';
        ctx.fillRect(tuguX - 8, tuguBaseY - 42, 18, 15);
      }
      // Tahap 4+: Lampu pendamping cyan & umbul-umbul kecil
      if (tuguStage >= 4) {
        const sway = motionAllowed && Math.floor(elapsed * 2) % 2 === 1 ? 1 : 0;
        ctx.fillStyle = cur.blackoutActive ? PALETTE.indigo3 : PALETTE.cyan3;
        ctx.fillRect(tuguX - 4, tuguBaseY - 28, 3, 3);
        ctx.fillStyle = PALETTE.coral2;
        ctx.fillRect(tuguX + 4, tuguBaseY - 30 + sway, 4, 5);
      }
      // Tahap 5+: Plakat gang berkilau & untai lampu sisi kiri
      if (tuguStage >= 5 && !cur.blackoutActive) {
        ctx.fillStyle = PALETTE.amber4;
        ctx.fillRect(tuguX - 2, tuguBaseY - 21, 6, 2);
        for (let b = 0; b < 4; b += 1) {
          ctx.fillStyle = b % 2 === 0 ? PALETTE.amber3 : PALETTE.cyan3;
          ctx.fillRect(WIN_X + 6 + b * 6, WIN_Y + WIN_H - 42 + (b % 2), 2, 2);
        }
      }
      // Tahap 6: Mahkota Tugu menyala penuh & pantulan lembut di aspal
      if (tuguStage >= 6 && !cur.blackoutActive) {
        ctx.fillStyle = PALETTE.amber4;
        ctx.fillRect(tuguX - 1, tuguBaseY - 44, 4, 3);
        ctx.fillStyle = 'rgba(78, 240, 208, 0.18)';
        ctx.fillRect(tuguX - 10, WIN_Y + WIN_H - 18, 22, 3);
      }
      // Untai lampu festival di ambang atas jendela bila Festival Gang sedang berlangsung
      if (cur.activeFestivalId && !cur.blackoutActive) {
        for (let fx = WIN_X + 12; fx < WIN_X + WIN_W - 14; fx += 18) {
          const fy = WIN_Y + 6 + (fx % 36 === 0 ? 1 : 0);
          ctx.fillStyle = fx % 36 === 0 ? PALETTE.amber4 : PALETTE.cyan3;
          ctx.fillRect(fx, fy, 2, 2);
        }
      }

      // === LAYER 3: KACA JENDELA, HUJAN, EMBUN USAP & PERCIKAN AMBANG ===
      const weatherDensity =
        cur.weather === 'THUNDERSTORM' ? 1 : cur.weather === 'HEAVY_RAIN' ? 0.72 : 0.42;
      const activeDropCount = Math.min(
        MAX_DROPS,
        Math.max(18, Math.round(MAX_DROPS * weatherDensity * qualityCfg.rainDensityMultiplier))
      );

      for (let i = 0; i < activeDropCount; i += 1) {
        const d = drops[i];
        if (motionAllowed && !cur.isPaused) {
          const speedBoost =
            cur.weather === 'THUNDERSTORM' ? 1.45 : cur.weather === 'HEAVY_RAIN' ? 1.15 : 0.78;
          d.y += d.speed * speedBoost * dt;
          d.x -= d.speed * 0.2 * dt;
          if (d.y > WIN_Y + WIN_H - 2) {
            if (rng() < 0.35) spawnSplash(d.x);
            d.y = WIN_Y - 4;
            d.x = WIN_X + rng() * (WIN_W + 24);
          }
          if (d.x < WIN_X) {
            d.x = WIN_X + WIN_W - 2;
          }
        }
        ctx.fillStyle = `rgba(194, 255, 241, ${d.alpha})`;
        const rx = Math.round(d.x);
        const ry = Math.round(d.y);
        const rlen = Math.max(2, Math.round(d.len));
        for (let step = 0; step < rlen; step += 2) {
          const pyDot = ry + step;
          if (pyDot >= WIN_Y && pyDot < WIN_Y + WIN_H) {
            ctx.fillRect(rx - Math.floor(step * 0.2), pyDot, 1, 2);
          }
        }
      }

      // Jalur aliran tetes hujan di kaca
      const trickleCount = cur.weather === 'DRIZZLE' ? 6 : 14;
      for (let i = 0; i < trickleCount; i += 1) {
        const tr = trickles[i];
        if (motionAllowed && !cur.isPaused) {
          tr.y += tr.speed * dt;
          if (tr.y > WIN_Y + WIN_H - 4) {
            tr.y = WIN_Y + 2;
            tr.x = WIN_X + 6 + rng() * (WIN_W - 12);
          }
        }
        const tx = Math.round(tr.x + Math.sin(tr.y * 0.12 + tr.wobblePhase) * 1.2);
        const ty = Math.round(tr.y);
        ctx.fillStyle = 'rgba(234, 228, 211, 0.22)';
        ctx.fillRect(tx, Math.max(WIN_Y, ty - tr.len), 1, tr.len);
        ctx.fillStyle = PALETTE.cyan4;
        ctx.fillRect(tx, ty, 1, 2);
      }

      // Percikan hujan di ambang jendela
      for (let i = 0; i < MAX_SPLASHES; i += 1) {
        const sp = splashes[i];
        if (!sp.active) continue;
        if (!cur.isPaused) {
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy += 120 * dt;
          sp.life -= dt;
          if (sp.life <= 0) sp.active = false;
        }
        if (sp.active && sp.x >= WIN_X && sp.x < WIN_X + WIN_W) {
          ctx.fillStyle = PALETTE.cyan4;
          ctx.fillRect(Math.round(sp.x), Math.round(sp.y), 1, 1);
        }
      }

      // Embun tipis pada kaca (bisa diusap kursor)
      const cellW = WIN_W / MIST_COLS;
      const cellH = WIN_H / MIST_ROWS;
      for (let gy = 0; gy < MIST_ROWS; gy += 1) {
        for (let gx = 0; gx < MIST_COLS; gx += 1) {
          const val = mistGrid[gy * MIST_COLS + gx];
          if (val > 25) {
            const alpha = (val / 255) * 0.14;
            ctx.fillStyle = `rgba(210, 232, 238, ${alpha.toFixed(3)})`;
            ctx.fillRect(
              Math.round(WIN_X + gx * cellW),
              Math.round(WIN_Y + gy * cellH),
              Math.ceil(cellW),
              Math.ceil(cellH)
            );
          }
        }
      }

      // === LAYER 4: INTERIOR KIOS BENGKEL (480x270) ===
      // Dinding kiri, kanan, dan atas di sekeliling jendela
      ctx.fillStyle = PALETTE.indigo2;
      ctx.fillRect(0, 0, LOG_W, WIN_Y); // Balok atas
      ctx.fillRect(0, WIN_Y, WIN_X, LOG_H - WIN_Y); // Dinding kiri
      ctx.fillRect(WIN_X + WIN_W, WIN_Y, LOG_W - (WIN_X + WIN_W), LOG_H - WIN_Y); // Dinding kanan
      ctx.fillRect(WIN_X, WIN_Y + WIN_H, WIN_W, 38); // Dinding bawah jendela

      // Garis papan vertikal & papan kayu bawah (wainscoting)
      ctx.fillStyle = PALETTE.indigo1;
      for (let wx = 12; wx < WIN_X; wx += 18) {
        ctx.fillRect(wx, 0, 1, 196);
      }
      for (let wx = WIN_X + WIN_W + 12; wx < LOG_W; wx += 18) {
        ctx.fillRect(wx, 0, 1, 196);
      }

      // Kusen & ambang jendela kayu
      ctx.fillStyle = PALETTE.wood1;
      ctx.fillRect(WIN_X - 4, WIN_Y - 4, WIN_W + 8, 4);
      ctx.fillRect(WIN_X - 4, WIN_Y, 4, WIN_H);
      ctx.fillRect(WIN_X + WIN_W, WIN_Y, 4, WIN_H);
      ctx.fillRect(WIN_X + Math.floor(WIN_W / 2) - 1, WIN_Y, 3, WIN_H); // palang tengah
      ctx.fillStyle = PALETTE.wood2;
      ctx.fillRect(WIN_X - 6, WIN_Y + WIN_H, WIN_W + 12, 6); // ambang jendela
      ctx.fillStyle = PALETTE.wood3;
      ctx.fillRect(WIN_X - 6, WIN_Y + WIN_H, WIN_W + 12, 1);

      // --- Rak komponen berlabel + Tumpukan barang titipan (Kiri) ---
      ctx.fillStyle = PALETTE.wood1;
      ctx.fillRect(8, 56, 78, 5); // Rak 1
      ctx.fillRect(8, 108, 78, 5); // Rak 2
      ctx.fillRect(8, 160, 78, 5); // Rak 3 (tumpukan titipan)
      ctx.fillStyle = PALETTE.wood0;
      ctx.fillRect(8, 61, 78, 2);
      ctx.fillRect(8, 113, 78, 2);
      ctx.fillRect(8, 165, 78, 2);

      // Toples komponen di rak atas
      SpriteFactory.drawSprite(ctx, PROP_COMPONENT_JAR_SPRITE, 14, 38);
      SpriteFactory.drawSprite(ctx, PROP_COMPONENT_JAR_SPRITE, 34, 38, {
        variant: 'resistors',
      });
      SpriteFactory.drawSprite(ctx, PROP_COMPONENT_JAR_SPRITE, 54, 38);

      // Kotak laci kecil berlabel R / C / IC di rak tengah
      const drawerLabels = ['R', 'C', 'IC'];
      for (let i = 0; i < 3; i += 1) {
        const dx = 12 + i * 24;
        ctx.fillStyle = PALETTE.teal1;
        ctx.fillRect(dx, 90, 21, 18);
        ctx.strokeStyle = PALETTE.outline;
        ctx.strokeRect(dx + 0.5, 90.5, 20, 17);
        ctx.fillStyle = PALETTE.cream3;
        ctx.font = 'bold 7px monospace';
        ctx.fillText(drawerLabels[i], dx + 6, 95);
      }

      // Tumpukan barang titipan (jumlah mengikuti carryOverCount aktif, maks 6 kotak)
      const stackVis = Math.min(6, Math.max(0, cur.carryOverCount));
      for (let i = 0; i < stackVis; i += 1) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        SpriteFactory.drawSprite(
          ctx,
          PROP_PARCEL_BOX_SPRITE,
          12 + col * 22,
          147 - row * 12,
          { variant: row > 0 ? 'urgent' : 'default' }
        );
      }

      // --- Jam dinding analog (Kanan atas) ---
      const clkX = 432;
      const clkY = 44;
      ctx.fillStyle = PALETTE.outline;
      ctx.beginPath();
      ctx.arc(clkX, clkY, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.wood3;
      ctx.beginPath();
      ctx.arc(clkX, clkY, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.cream3;
      ctx.beginPath();
      ctx.arc(clkX, clkY, 14, 0, Math.PI * 2);
      ctx.fill();

      // Angka / tick jam
      ctx.fillStyle = PALETTE.indigo1;
      ctx.fillRect(clkX, clkY - 12, 1, 2);
      ctx.fillRect(clkX + 11, clkY, 2, 1);
      ctx.fillRect(clkX, clkY + 11, 1, 2);
      ctx.fillRect(clkX - 12, clkY, 2, 1);

      // Jarum jam mengikuti waktu game (21:00 = 21*60 + clockMinutes)
      const totalGameMins = 21 * 60 + cur.clockMinutes;
      const minuteAngle = ((totalGameMins % 60) / 60) * Math.PI * 2 - Math.PI / 2;
      const hourAngle = (((totalGameMins / 60) % 12) / 12) * Math.PI * 2 - Math.PI / 2;

      ctx.strokeStyle = PALETTE.indigo0;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(clkX, clkY);
      ctx.lineTo(
        Math.round(clkX + Math.cos(hourAngle) * 7),
        Math.round(clkY + Math.sin(hourAngle) * 7)
      );
      ctx.stroke();

      ctx.strokeStyle = PALETTE.coral2;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(clkX, clkY);
      ctx.lineTo(
        Math.round(clkX + Math.cos(minuteAngle) * 11),
        Math.round(clkY + Math.sin(minuteAngle) * 11)
      );
      ctx.stroke();

      // --- Papan tempel, Sticky Note & Kalender (Kanan tengah) ---
      ctx.fillStyle = PALETTE.wood2;
      ctx.fillRect(398, 72, 72, 54);
      ctx.strokeStyle = PALETTE.outline;
      ctx.strokeRect(398.5, 72.5, 71, 53);

      SpriteFactory.drawSprite(ctx, PROP_STICKY_NOTE_SPRITE, 404, 80, {
        variant: cur.isWeekendRush ? 'weekend' : 'default',
      });
      // Kalender kecil Hari ke-N
      ctx.fillStyle = PALETTE.cream4;
      ctx.fillRect(426, 78, 36, 40);
      ctx.fillStyle = cur.isWeekendRush ? PALETTE.amber3 : PALETTE.coral2;
      ctx.fillRect(426, 78, 36, 9);
      ctx.fillStyle = PALETTE.indigo0;
      ctx.font = 'bold 6px monospace';
      ctx.fillText(cur.isWeekendRush ? 'MINGGU' : 'KALEND', 428, 80);
      ctx.font = 'bold 10px monospace';
      ctx.fillText(`H${cur.day}`, 433, 93);
      ctx.font = '6px monospace';
      ctx.fillStyle = PALETTE.indigo2;
      ctx.fillText(
        cur.weather === 'THUNDERSTORM'
          ? 'BADAI'
          : cur.weather === 'HEAVY_RAIN'
            ? 'DERAS'
            : 'GERMS',
        429,
        107
      );

      // Papan neon BUKA dalam ruang
      ctx.fillStyle = PALETTE.indigo0;
      ctx.fillRect(402, 136, 62, 22);
      ctx.strokeStyle = cur.isWeekendRush ? PALETTE.amber3 : PALETTE.cyan3;
      ctx.strokeRect(402.5, 136.5, 61, 21);
      ctx.fillStyle = cur.isWeekendRush ? PALETTE.amber3 : PALETTE.cyan3;
      ctx.font = 'bold 7px monospace';
      ctx.fillText(cur.isWeekendRush ? 'RAME!' : 'BUKA', 418, 140);
      ctx.fillStyle = PALETTE.amber3;
      ctx.fillText('21-03', 416, 149);

      // --- Konter kayu depan dengan tekstur & goresan ---
      ctx.fillStyle = PALETTE.wood2;
      ctx.fillRect(0, 196, LOG_W, LOG_H - 196);
      ctx.fillStyle = PALETTE.wood3;
      ctx.fillRect(0, 196, LOG_W, 7);
      ctx.fillStyle = PALETTE.wood4;
      ctx.fillRect(0, 196, LOG_W, 1);
      ctx.fillStyle = PALETTE.wood1;
      ctx.fillRect(0, 203, LOG_W, 2);
      // Goresan piksel di permukaan meja konter
      ctx.fillStyle = PALETTE.wood1;
      ctx.fillRect(118, 214, 18, 1);
      ctx.fillRect(210, 226, 26, 1);
      ctx.fillRect(284, 210, 12, 1);
      ctx.fillRect(160, 240, 32, 1);

      // --- Genangan kecil & tetesan air dekat pintu saat pelanggan basah masuk ---
      if (wetPuddleAlpha > 0.02) {
        ctx.fillStyle = `rgba(78, 240, 208, ${(wetPuddleAlpha * 0.35).toFixed(3)})`;
        ctx.fillRect(404, 242, 34, 6);
        ctx.fillRect(410, 239, 22, 10);
        ctx.fillStyle = `rgba(194, 255, 241, ${(wetPuddleAlpha * 0.5).toFixed(3)})`;
        ctx.fillRect(414, 243, 8, 1);
        ctx.fillRect(426, 245, 5, 1);
      }

      // --- Lampu meja amber & mug kopi beruap di konter ---
      const lampFrame = cur.blackoutActive ? 0 : Math.floor(elapsed * 2) % 2;
      SpriteFactory.drawSprite(ctx, PROP_DESK_LAMP_SPRITE, 356, 174, {
        frame: lampFrame,
        variant: cur.blackoutActive ? 'blackout' : 'default',
      });

      SpriteFactory.drawSprite(ctx, PROP_COFFEE_MUG_SPRITE, 336, 186, {
        variant: cur.blackoutActive ? 'cold' : 'default',
      });

      // Elemen visual denah: pemutar kaset & sudut seduh kopi jika terpasang
      if (cur.hasTapeDeckPlaced) {
        ctx.fillStyle = PALETTE.indigo1;
        ctx.fillRect(62, 180, 26, 14);
        ctx.strokeStyle = PALETTE.cyan3;
        ctx.strokeRect(62.5, 180.5, 25, 13);
        ctx.fillStyle = PALETTE.amber3;
        ctx.fillRect(66, 185, 6, 4);
        ctx.fillRect(75, 185, 6, 4);
      }
      if (cur.hasCoffeeCornerPlaced) {
        ctx.fillStyle = PALETTE.wood1;
        ctx.fillRect(318, 187, 14, 7);
        ctx.fillStyle = cur.blackoutActive ? PALETTE.cream1 : PALETTE.amber3;
        ctx.fillRect(321, 183, 7, 5);
      }
      if (cur.layoutPlacedCount > 0 && !cur.blackoutActive) {
        ctx.fillStyle = PALETTE.amber4;
        ctx.fillRect(236, 18, 3, 2);
        ctx.fillRect(243, 18, 3, 2);
      }

      // Rak pajangan hasil rakitan di atas meja konter (maks 3 item)
      for (let ci = 0; ci < Math.min(3, cur.displayCraftSpriteIds.length); ci += 1) {
        const spr = CRAFT_SPRITE_BY_ID[cur.displayCraftSpriteIds[ci]];
        if (spr) {
          SpriteFactory.drawSprite(ctx, spr, 276 + ci * 18, 182);
        }
      }

      // Etalase Kaca Pusaka di kiri konter dengan lampu sorot progresif
      if (cur.etalaseHeirlooms.length > 0) {
        const shown = cur.etalaseHeirlooms.slice(0, 2);
        const boxW = shown.length > 1 ? 46 : 26;
        const boxX = 104;
        const boxY = 172;
        ctx.fillStyle = 'rgba(15, 20, 35, 0.72)';
        ctx.fillRect(boxX, boxY, boxW, 24);
        ctx.strokeStyle = PALETTE.amber3;
        ctx.lineWidth = 1;
        ctx.strokeRect(boxX + 0.5, boxY + 0.5, boxW - 1, 23);

        for (let hi = 0; hi < shown.length; hi += 1) {
          const prog = shown[hi];
          const vis = getHeirloomSpriteVisualState(prog);
          const spr = HEIRLOOM_SPRITE_BY_ID[prog.heirloomId];
          const hx = boxX + 5 + hi * 20;
          const hy = boxY + 4;
          if (!cur.blackoutActive) {
            const beamAlpha = (0.14 + vis.progressRatio * 0.34).toFixed(2);
            ctx.fillStyle = `rgba(245, 166, 35, ${beamAlpha})`;
            ctx.fillRect(hx + 2, boxY + 1, 12, 21);
          }
          if (spr) {
            SpriteFactory.drawSprite(ctx, spr, hx, hy, {
              variant: vis.variant,
              frame: vis.frame,
            });
          }
        }
      }

      // Partikel uap kopi
      if (!cur.blackoutActive) {
        for (let i = 0; i < MAX_STEAM; i += 1) {
          const st = steam[i];
          if (motionAllowed && !cur.isPaused) {
            st.life += dt;
            st.y -= 8 * dt;
            if (st.life >= st.maxLife) {
              st.life = 0;
              st.y = 184;
              st.x = 340 + rng() * 6;
            }
          }
          const lifeRatio = 1 - st.life / st.maxLife;
          const sx = Math.round(st.x + Math.sin(elapsed * 2 + st.phase) * 1.8);
          const sy = Math.round(st.y);
          ctx.fillStyle = `rgba(234, 228, 211, ${(lifeRatio * 0.45).toFixed(3)})`;
          ctx.fillRect(sx, sy, 1, 2);
        }
      }

      // Isyarat atmosferik pukul 02:00+ (Jam Hantu): sinar bulan & lentera teduh, statis bila reduceMotion / bebas kilat
      if (cur.clockMinutes >= 300 && !cur.blackoutActive) {
        const pulse = motionAllowed ? 0.5 + 0.5 * Math.sin(elapsed * 1.1) : 0.5;
        const beamAlpha = cur.activeNightGuestCue ? 0.08 + pulse * 0.05 : 0.05;
        ctx.fillStyle = `rgba(137, 220, 235, ${beamAlpha.toFixed(3)})`;
        ctx.fillRect(102, 28, 128, 66);
        if (cur.activeNightGuestCue) {
          ctx.fillStyle = `rgba(166, 209, 255, ${(0.12 + pulse * 0.08).toFixed(3)})`;
          ctx.fillRect(210, 42, 18, 28);
        }
      }

      // === LIGHTING COMPOSITE OFF-SCREEN PASS ===
      const ambRatio = Math.max(0.25, Math.min(1, (cur.ambienceScore ?? 38) / 100));
      const themeSpec = cur.shopTheme ? SHOP_THEMES_BY_ID[cur.shopTheme] : null;
      lightSources[0].radius = Math.round(112 + ambRatio * 46);
      lightSources[0].intensity = 0.72 + ambRatio * 0.34;
      lightSources[0].color = themeSpec ? themeSpec.lampTintHex : PALETTE.amber3;
      lightSources[3].intensity = 0.32 + ambRatio * 0.35;

      flashlightSpots[0].x = ptr.logX;
      flashlightSpots[0].y = ptr.logY;
      lightingRef.current?.renderLighting(ctx, {
        width: LOG_W,
        height: LOG_H,
        weather: cur.weather,
        blackoutActive: cur.blackoutActive,
        lightningStrength,
        quality: cur.qualityLevel,
        reduceMotion: cur.reduceMotion,
        filmGrain: cur.filmGrain,
        elapsedSec: elapsed,
        lights: lightSources,
        flashlights: cur.blackoutActive ? flashlightSpots : undefined,
      });

      // === UPSCALE KANVAS LOGIS 480x270 KE LAYAR UTAMA ===
      const vp = computePixelViewport(displayW, displayH, LOG_W, LOG_H);
      displayCtx.imageSmoothingEnabled = false;
      displayCtx.fillStyle = PALETTE.indigo0;
      displayCtx.fillRect(0, 0, displayW, displayH);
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
    };

    rafId = window.requestAnimationFrame(drawFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
    };
  }, [day, seed, weather]);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = displayCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const normX = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const normY = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const vp = computePixelViewport(rect.width, rect.height, LOG_W, LOG_H);
    const localX = e.clientX - rect.left - vp.offsetX;
    const localY = e.clientY - rect.top - vp.offsetY;
    const logX = (localX / Math.max(1, vp.drawWidth)) * LOG_W;
    const logY = (localY / Math.max(1, vp.drawHeight)) * LOG_H;

    pointerRef.current.normX = normX;
    pointerRef.current.normY = normY;
    pointerRef.current.logX = logX;
    pointerRef.current.logY = logY;
    pointerRef.current.moving = true;
  };

  return (
    <canvas
      ref={displayCanvasRef}
      onPointerMove={handlePointerMove}
      style={{ imageRendering: 'pixelated' }}
      className="absolute inset-0 w-full h-full block"
      aria-label="Adegan jendela toko dan konter piksel Midnight Solder"
    />
  );
}
