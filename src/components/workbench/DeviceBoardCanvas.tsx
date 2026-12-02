import { useEffect, useRef } from 'react';
import { PALETTE } from '../../art/palette';
import { SpriteFactory } from '../../art/SpriteFactory';
import { getDeviceSprite } from '../../art/sprites/deviceSprites';
import { RepairOrder } from '../../types/game';
import { createSeededRng } from '../../utils/rng';

interface DeviceBoardCanvasProps {
  order: RepairOrder;
  casingOpened: boolean;
}

/**
 * Merender ilustrasi piksel 192x112 untuk seluruh 23 perangkat di data/devices.ts
 * (casing tertutup vs PCB terbuka + debu/korosi/gosong/retak + LED uji nyala)
 * di-upscale 3x (576x336) dengan imageSmoothingEnabled = false.
 */
export function DeviceBoardCanvas({ order, casingOpened }: DeviceBoardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprite = getDeviceSprite(order.deviceId);
    const scale = 3;
    canvas.width = sprite.width * scale; // 576
    canvas.height = sprite.height * scale; // 336

    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Bayangan lembut piksel kanan-bawah konsisten di atas matras teal
    ctx.fillStyle = 'rgba(8, 11, 20, 0.45)';
    ctx.fillRect(16 * scale, 12 * scale, (sprite.width - 24) * scale, (sprite.height - 14) * scale);

    // Sprite casing tertutup (frame 0) atau PCB terbuka (frame 1)
    SpriteFactory.drawSprite(ctx, sprite, 0, 0, {
      scale,
      frame: casingOpened ? 1 : 0,
    });

    if (!casingOpened) return;

    const seed = order.orderId
      .split('')
      .reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 17);
    const rng = createSeededRng(seed);

    // 1. Korosi (bercak kristal hijau-putih di tepi PCB)
    const corrosionCount = 2 + Math.floor(rng() * 3);
    for (let c = 0; c < corrosionCount; c += 1) {
      const cx = Math.floor((30 + rng() * 125) * scale);
      const cy = Math.floor((20 + rng() * 68) * scale);
      ctx.fillStyle = PALETTE.cyan4;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(cx, cy, 4 * scale, 2 * scale);
      ctx.fillStyle = PALETTE.emerald4;
      ctx.fillRect(cx + scale, cy + scale, 5 * scale, 2 * scale);
    }
    ctx.globalAlpha = 1;

    // 2. Noda gosong (hitam/coral + pola garis diagonal agar terbaca colorblind) pada modul yang belum selesai / overheat
    for (const mod of order.modules) {
      if (mod.isCompleted) continue;
      const mx = Math.round((mod.position.x / 100) * canvas.width);
      const my = Math.round((mod.position.y / 100) * canvas.height);

      ctx.fillStyle = 'rgba(82, 28, 41, 0.55)';
      ctx.fillRect(mx - 14, my - 10, 28, 20);
      ctx.strokeStyle = PALETTE.coral2;
      ctx.lineWidth = 2;
      // Garis retak/gosong diagonal
      ctx.beginPath();
      ctx.moveTo(mx - 10, my - 6);
      ctx.lineTo(mx, my + 2);
      ctx.lineTo(mx + 9, my - 5);
      ctx.stroke();
    }

    // 3. Lapisan debu piksel (berkurang proporsional saat disapu)
    if (order.dustLevel > 0) {
      const dustParticles = Math.round((order.dustLevel / 100) * 140);
      for (let i = 0; i < dustParticles; i += 1) {
        const dx = Math.floor((22 + rng() * 148)) * scale;
        const dy = Math.floor((16 + rng() * 80)) * scale;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(234, 228, 211, 0.52)' : 'rgba(143, 137, 125, 0.6)';
        ctx.fillRect(dx, dy, scale * (i % 2 === 0 ? 2 : 1), scale);
      }
    }

    // 4. LED indikator nyala di sudut kanan atas PCB
    const ledX = 160 * scale;
    const ledY = 20 * scale;
    ctx.fillStyle = PALETTE.outline;
    ctx.fillRect(ledX - scale, ledY - scale, 6 * scale, 6 * scale);
    ctx.fillStyle = order.powerTested ? PALETTE.cyan3 : PALETTE.indigo1;
    ctx.fillRect(ledX, ledY, 4 * scale, 4 * scale);
    if (order.powerTested) {
      ctx.fillStyle = 'rgba(78, 240, 208, 0.35)';
      ctx.fillRect(ledX - 3 * scale, ledY - 3 * scale, 10 * scale, 10 * scale);
    }
  }, [casingOpened, order]);

  return (
    <canvas
      ref={canvasRef}
      style={{ imageRendering: 'pixelated' }}
      className="w-full h-full object-contain block select-none pointer-events-none"
      aria-label={`Papan perangkat ${order.deviceName} (${casingOpened ? 'PCB terbuka' : 'casing tertutup'})`}
    />
  );
}
