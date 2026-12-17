import { Camera, CheckCircle2, Download, Image as ImageIcon, Sparkles, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PALETTE } from '../../art/palette';
import { PHOTO_MODE_BALANCE } from '../../data/balance';
import { SHOP_THEMES_BY_ID } from '../../data/themes';
import { deletePhotoBlob, loadPhotoBlob } from '../../engine/PhotoStorage';
import {
  buildPhotoAriaDescription,
  derivePhotoTags,
  PHOTO_ANGLE_LABELS,
  PHOTO_FILTERS,
  PHOTO_FRAMES,
  PHOTO_REQUESTS,
  PHOTO_STICKERS,
} from '../../engine/PhotoTagger';
import { SoundEngine } from '../../engine/SoundEngine';
import { useGameStore } from '../../store/useGameStore';
import {
  PhotoCameraAngle,
  PhotoFilterId,
  PhotoFrameId,
  PhotoMetadata,
  ShopThemeId,
} from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface PhotoModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialAngle?: PhotoCameraAngle;
}

const ANGLES: PhotoCameraAngle[] = ['COUNTER', 'WORKBENCH', 'ETALASE'];

function renderPhotoPreviewCanvas(
  canvas: HTMLCanvasElement,
  params: {
    angle: PhotoCameraAngle;
    filter: PhotoFilterId;
    frame: PhotoFrameId;
    stickers: readonly string[];
    caption: string;
    day: number;
    weather: string;
    shopTheme: ShopThemeId;
    bautPresent: boolean;
    etalaseCount: number;
    craftedCount: number;
    skyEventId: string | null;
  }
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.imageSmoothingEnabled = false;

  const frameSpec = PHOTO_FRAMES.find((f) => f.id === params.frame) ?? PHOTO_FRAMES[0];
  ctx.fillStyle = frameSpec.paperHex;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = frameSpec.borderHex;
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  const innerX = 16;
  const innerY = 14;
  const innerW = w - 32;
  const innerH = h - 54;

  // Latar berdasarkan sudut & tema
  const themeAccent = SHOP_THEMES_BY_ID[params.shopTheme]?.accentHex ?? PALETTE.amber3;
  ctx.fillStyle = '#0D1323';
  ctx.fillRect(innerX, innerY, innerW, innerH);

  // Gradien hangat statis dari langit/lampu (tanpa per-frame alloc berlebihan)
  ctx.fillStyle = 'rgba(245, 166, 35, 0.14)';
  ctx.fillRect(innerX, innerY, innerW, Math.round(innerH * 0.55));

  if (params.angle === 'COUNTER') {
    // Jendela malam + hujan + lampu gantung + meja konter
    ctx.fillStyle = '#14233C';
    ctx.fillRect(innerX + 20, innerY + 14, 120, 74);
    ctx.strokeStyle = '#3B4D6B';
    ctx.lineWidth = 2;
    ctx.strokeRect(innerX + 20, innerY + 14, 120, 74);

    // Garis hujan
    ctx.fillStyle = 'rgba(78, 240, 208, 0.5)';
    for (let i = 0; i < 14; i += 1) {
      const rx = innerX + 28 + ((i * 19) % 104);
      const ry = innerY + 20 + ((i * 23) % 58);
      ctx.fillRect(rx, ry, 2, 7);
    }

    // Peristiwa langit bila aktif
    if (params.skyEventId) {
      ctx.fillStyle = PALETTE.amber3;
      ctx.fillRect(innerX + 96, innerY + 24, 10, 10);
      ctx.fillStyle = '#4EF0D0';
      ctx.fillRect(innerX + 40, innerY + 30, 52, 2);
    }

    // Papan neon mini
    ctx.fillStyle = '#16292B';
    ctx.fillRect(innerX + 160, innerY + 20, 126, 26);
    ctx.strokeStyle = themeAccent;
    ctx.strokeRect(innerX + 160, innerY + 20, 126, 26);
    ctx.fillStyle = themeAccent;
    ctx.font = 'bold 10px monospace';
    ctx.fillText('MIDNIGHT SOLDER', innerX + 170, innerY + 36);

    // Meja konter kayu
    ctx.fillStyle = PALETTE.wood2;
    ctx.fillRect(innerX, innerY + innerH - 46, innerW, 46);
    ctx.fillStyle = PALETTE.wood3;
    ctx.fillRect(innerX, innerY + innerH - 46, innerW, 5);

    // Gelas kopi hangat di meja
    ctx.fillStyle = PALETTE.cream3;
    ctx.fillRect(innerX + 215, innerY + innerH - 60, 14, 14);
    ctx.fillStyle = PALETTE.wood1;
    ctx.fillRect(innerX + 217, innerY + innerH - 59, 10, 4);
  } else if (params.angle === 'WORKBENCH') {
    // Alas potong hijau cutting mat + PCB + solder + multimeter
    ctx.fillStyle = PALETTE.teal2;
    ctx.fillRect(innerX + 12, innerY + 12, innerW - 24, innerH - 24);
    ctx.strokeStyle = 'rgba(78, 240, 208, 0.25)';
    ctx.lineWidth = 1;
    for (let gx = innerX + 24; gx < innerX + innerW - 18; gx += 20) {
      ctx.beginPath();
      ctx.moveTo(gx, innerY + 16);
      ctx.lineTo(gx, innerY + innerH - 16);
      ctx.stroke();
    }
    // Papan PCB hijau zamrud tengah
    ctx.fillStyle = PALETTE.emerald2;
    ctx.fillRect(innerX + 76, innerY + 32, 148, 88);
    ctx.strokeStyle = PALETTE.amber3;
    ctx.strokeRect(innerX + 76, innerY + 32, 148, 88);
    // Jalur tembaga
    ctx.fillStyle = PALETTE.amber3;
    ctx.fillRect(innerX + 94, innerY + 52, 84, 3);
    ctx.fillRect(innerX + 114, innerY + 74, 90, 3);
    ctx.fillStyle = '#4EF0D0';
    ctx.fillRect(innerX + 132, innerY + 46, 26, 18);
  } else {
    // ETALASE Pusaka & Rak Pajangan
    ctx.fillStyle = '#1B1726';
    ctx.fillRect(innerX, innerY, innerW, innerH);
    ctx.fillStyle = PALETTE.wood1;
    ctx.fillRect(innerX + 16, innerY + 14, innerW - 32, innerH - 24);
    ctx.fillStyle = '#111622';
    ctx.fillRect(innerX + 24, innerY + 22, innerW - 48, innerH - 40);

    // 3 rak bertingkat + lampu sorot hangat
    const slots = Math.max(1, Math.min(3, params.etalaseCount + params.craftedCount));
    for (let i = 0; i < 3; i += 1) {
      const sx = innerX + 42 + i * 80;
      const sy = innerY + 54;
      ctx.fillStyle = 'rgba(245, 166, 35, 0.2)';
      ctx.fillRect(sx - 6, innerY + 24, 54, 72);
      if (i < slots) {
        ctx.fillStyle = PALETTE.amber3;
        ctx.fillRect(sx + 6, sy + 10, 30, 26);
        ctx.fillStyle = PALETTE.cream3;
        ctx.fillRect(sx + 10, sy + 14, 12, 10);
      } else {
        ctx.strokeStyle = 'rgba(234, 228, 211, 0.25)';
        ctx.strokeRect(sx + 6, sy + 10, 30, 26);
      }
    }
  }

  // Kucing Baut di pojok bila hadir
  if (params.bautPresent) {
    const bx = innerX + 34;
    const by = innerY + innerH - 36;
    ctx.fillStyle = '#1B1D24';
    ctx.fillRect(bx, by + 6, 18, 12);
    ctx.fillStyle = '#EAE4D3';
    ctx.fillRect(bx + 2, by, 14, 10);
    ctx.fillRect(bx + 2, by - 4, 4, 4);
    ctx.fillRect(bx + 12, by - 4, 4, 4);
    ctx.fillStyle = PALETTE.amber3;
    ctx.fillRect(bx + 5, by + 3, 2, 2);
    ctx.fillRect(bx + 11, by + 3, 2, 2);
  }

  // Filter visual di atas adegan
  if (params.filter === 'HANGAT') {
    ctx.fillStyle = 'rgba(245, 166, 35, 0.16)';
    ctx.fillRect(innerX, innerY, innerW, innerH);
  } else if (params.filter === 'FILM_BIRU') {
    ctx.fillStyle = 'rgba(78, 240, 208, 0.14)';
    ctx.fillRect(innerX, innerY, innerW, innerH);
  } else if (params.filter === 'SEPIA_NEON') {
    ctx.fillStyle = 'rgba(224, 90, 71, 0.14)';
    ctx.fillRect(innerX, innerY, innerW, innerH);
  } else if (params.filter === 'MONO') {
    const img = ctx.getImageData(innerX, innerY, innerW, innerH);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = Math.round(d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11);
      d[i] = lum;
      d[i + 1] = lum;
      d[i + 2] = lum;
    }
    ctx.putImageData(img, innerX, innerY);
  } else if (params.filter === 'POLAROID_PUDAR') {
    ctx.fillStyle = 'rgba(234, 228, 211, 0.14)';
    ctx.fillRect(innerX, innerY, innerW, innerH);
  } else if (params.filter === 'HUJAN_BASAH') {
    ctx.fillStyle = 'rgba(40, 70, 105, 0.22)';
    ctx.fillRect(innerX, innerY, innerW, innerH);
  }

  // Stiker sudut
  params.stickers.slice(0, 4).forEach((sId, idx) => {
    const st = PHOTO_STICKERS.find((x) => x.id === sId);
    if (!st) return;
    const sx = idx % 2 === 0 ? innerX + 8 : innerX + innerW - 58;
    const sy = idx < 2 ? innerY + 8 : innerY + innerH - 22;
    ctx.fillStyle = '#0F1423';
    ctx.fillRect(sx, sy, 50, 14);
    ctx.strokeStyle = PALETTE.cyan3;
    ctx.lineWidth = 1;
    ctx.strokeRect(sx, sy, 50, 14);
    ctx.fillStyle = PALETTE.amber3;
    ctx.font = 'bold 8px monospace';
    ctx.fillText(st.glyphText, sx + 4, sy + 10);
  });

  // Bar caption di kertas bawah Polaroid
  const paperTextColor =
    params.frame === 'KLASIK_PUTIH' || params.frame === 'KERTAS_KUSAM'
      ? '#1A1C24'
      : '#EAE4D3';
  ctx.fillStyle = paperTextColor;
  ctx.font = 'bold 11px monospace';
  const cleanCaption = params.caption.trim() || `Hari ${params.day} · Midnight Solder`;
  ctx.fillText(cleanCaption.slice(0, PHOTO_MODE_BALANCE.maxCaptionLength), 18, h - 18);
  ctx.font = '9px monospace';
  ctx.fillText(`H${params.day}`, w - 42, h - 18);
}

export function PhotoModeModal({
  isOpen,
  onClose,
  initialAngle = 'COUNTER',
}: PhotoModeModalProps) {
  const day = useGameStore((s) => s.day);
  const clockMinutes = useGameStore((s) => s.clockMinutes);
  const weather = useGameStore((s) => s.weather);
  const shopTheme = useGameStore((s) => s.shopTheme);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const etalaseHeirloomIds = useGameStore((s) => s.etalaseHeirloomIds);
  const craftedItems = useGameStore((s) => s.craftedItems);
  const activeSkyEventId = useGameStore((s) => s.activeSkyEventId);
  const activeTapeId = useGameStore((s) => s.activeTapeId);
  const tapesOwned = useGameStore((s) => s.tapesOwned);
  const photoAlbum = useGameStore((s) => s.photoAlbum);
  const exhibitionState = useGameStore((s) => s.exhibitionState);
  const settings = useGameStore((s) => s.settings);
  const saveCapturedPhoto = useGameStore((s) => s.saveCapturedPhoto);
  const deleteSavedPhoto = useGameStore((s) => s.deleteSavedPhoto);

  const [angle, setAngle] = useState<PhotoCameraAngle>(initialAngle);
  const [filter, setFilter] = useState<PhotoFilterId>('HANGAT');
  const [frame, setFrame] = useState<PhotoFrameId>('KLASIK_PUTIH');
  const [stickers, setStickers] = useState<string[]>(['baut_kucing']);
  const [caption, setCaption] = useState('');
  const [shutterGlow, setShutterGlow] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [showRequests, setShowRequests] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  const bautPresent = ownedUpgrades.includes('kucing_baut');
  const activeCustomTapeMood = activeTapeId
    ? tapesOwned.find((t) => t.id === activeTapeId)?.params.mood ?? null
    : null;

  useEffect(() => {
    if (!isOpen || !canvasRef.current) return;
    renderPhotoPreviewCanvas(canvasRef.current, {
      angle,
      filter,
      frame,
      stickers,
      caption,
      day,
      weather,
      shopTheme,
      bautPresent,
      etalaseCount: etalaseHeirloomIds.length,
      craftedCount: craftedItems.length,
      skyEventId: activeSkyEventId,
    });
  }, [
    activeSkyEventId,
    angle,
    bautPresent,
    caption,
    craftedItems.length,
    day,
    etalaseHeirloomIds.length,
    filter,
    frame,
    isOpen,
    shopTheme,
    stickers,
    weather,
  ]);

  const previewTags = useMemo(
    () =>
      derivePhotoTags({
        angle,
        filter,
        frame,
        stickers,
        caption,
        weather,
        shopTheme,
        bautPresent,
        activeSkyEventId,
        etalaseCount: etalaseHeirloomIds.length,
        activeCustomTapeMood,
      }),
    [
      activeCustomTapeMood,
      activeSkyEventId,
      angle,
      bautPresent,
      caption,
      etalaseHeirloomIds.length,
      filter,
      frame,
      shopTheme,
      stickers,
      weather,
    ]
  );

  const previewAria = useMemo(
    () =>
      buildPhotoAriaDescription({
        angle,
        filter,
        frame,
        stickers,
        caption,
        weather,
        bautPresent,
        etalaseCount: etalaseHeirloomIds.length,
        activeSkyEventId,
      }),
    [
      activeSkyEventId,
      angle,
      bautPresent,
      caption,
      etalaseHeirloomIds.length,
      filter,
      frame,
      stickers,
      weather,
    ]
  );

  if (!isOpen) return null;

  const toggleSticker = (id: string) => {
    setStickers((prev) =>
      prev.includes(id)
        ? prev.filter((s) => s !== id)
        : prev.length >= 4
          ? [...prev.slice(1), id]
          : [...prev, id]
    );
  };

  const handleCapture = () => {
    if (!canvasRef.current) return;
    SoundEngine.playSwitchClick();
    setShutterGlow(true);
    window.setTimeout(() => setShutterGlow(false), settings.reduceMotion ? 160 : 280);

    const dataUrl = canvasRef.current.toDataURL('image/png');
    const photoId = `photo_${day}_${Date.now() % 100000}`;
    const metadata: PhotoMetadata = {
      id: photoId,
      createdDay: day,
      clockMinutes,
      angle,
      filter,
      frame,
      stickers: [...stickers],
      caption: caption.trim().slice(0, PHOTO_MODE_BALANCE.maxCaptionLength),
      weather,
      shopTheme,
      tags: previewTags,
      ariaDescription: previewAria,
      bautPresent,
      storageKeyRef: photoId,
    };
    const res = saveCapturedPhoto(metadata, dataUrl);
    setStatusMessage(res.message);
  };

  const handleDownloadPng = () => {
    if (!canvasRef.current) return;
    canvasRef.current.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `midnight-solder-h${day}-${angle.toLowerCase()}.png`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setStatusMessage('Foto PNG berhasil diunduh ke perangkatmu (100% offline).');
    }, 'image/png');
  };

  const completedReqCount = exhibitionState.completedPhotoRequests.length;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mode Foto Midnight Solder"
        className="w-full max-w-5xl max-h-[92vh] flex flex-col retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#F5A623] flex items-center gap-2 font-pixel-heading">
              <Camera className="w-5 h-5 text-[#4EF0D0]" aria-hidden="true" />
              Mode Foto Bengkel · Studio Polaroid
            </h2>
            <p className="text-xs text-[#EAE4D3]/75 mt-0.5 font-mono">
              Tersimpan: {photoAlbum.length}/{PHOTO_MODE_BALANCE.maxSavedPhotos} · Permintaan Foto: {completedReqCount}/{PHOTO_REQUESTS.length}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Mode Foto"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5">
          {/* Kiri: Pratinjau Kanvas + Shutter + Ekspor */}
          <div className="space-y-3">
            <div
              className={`rounded-xl p-2 bg-[#090D18] border-2 transition-colors ${
                shutterGlow
                  ? settings.reduceMotion
                    ? 'border-[#4EF0D0] bg-[#16272B]'
                    : 'border-[#F5A623] ring-2 ring-[#F5A623]/60'
                  : 'border-[#EAE4D3]/20'
              }`}
            >
              <canvas
                ref={canvasRef}
                width={340}
                height={230}
                aria-label={previewAria}
                className="w-full h-auto rounded pixelated block"
              />
            </div>

            <p className="text-[11px] font-mono text-[#EAE4D3]/75 bg-[#151D31] rounded p-2 border border-[#EAE4D3]/10">
              {previewAria}
            </p>

            <div className="flex flex-wrap gap-1.5" aria-label="Tag foto otomatis">
              {previewTags.map((t) => (
                <span
                  key={t}
                  className="px-2 py-0.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/35 text-[10px] font-mono text-[#4EF0D0]"
                >
                  #{t}
                </span>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCapture}
                className="min-h-[40px] px-3 py-2 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-[#ffc057]"
              >
                <Camera className="w-4 h-4" aria-hidden="true" />
                <span>Jepret &amp; Simpan</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="min-h-[40px] px-3 py-2 rounded-lg bg-[#1A3B3A] border border-[#4EF0D0]/60 text-[#4EF0D0] font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-[#234d4b]"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Unduh PNG</span>
              </button>
            </div>

            {statusMessage && (
              <div
                aria-live="polite"
                className="rounded border border-[#4EF0D0]/50 bg-[#12262E] p-2.5 text-xs font-mono text-[#4EF0D0]"
              >
                {statusMessage}
              </div>
            )}
          </div>

          {/* Kanan: Kontrol Kamera + Stiker + 20 Permintaan Foto + Galeri Mini */}
          <div className="space-y-4">
            {/* Sudut Kamera */}
            <div className="space-y-1.5">
              <label className="text-xs font-mono font-bold text-[#F5A623]">
                1. Sudut Kamera
              </label>
              <div className="grid grid-cols-3 gap-2">
                {ANGLES.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setAngle(a)}
                    className={`min-h-[34px] px-2.5 py-1.5 rounded border text-xs font-mono transition-colors ${
                      angle === a
                        ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                        : 'bg-[#161B2C] text-[#EAE4D3] border-[#EAE4D3]/20 hover:border-[#4EF0D0]'
                    }`}
                  >
                    {PHOTO_ANGLE_LABELS[a].split('&')[0].trim()}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter & Bingkai */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold text-[#F5A623]">
                  2. Filter (6 Gaya)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {PHOTO_FILTERS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFilter(f.id)}
                      title={f.desc}
                      className={`px-2 py-1.5 rounded border text-[11px] font-mono text-left ${
                        filter === f.id
                          ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                          : 'bg-[#161B2C] text-[#EAE4D3] border-[#EAE4D3]/20 hover:border-[#F5A623]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-mono font-bold text-[#F5A623]">
                  3. Bingkai (8 Gaya)
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  {PHOTO_FRAMES.map((fr) => (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() => setFrame(fr.id)}
                      className={`px-2 py-1.5 rounded border text-[11px] font-mono text-left ${
                        frame === fr.id
                          ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                          : 'bg-[#161B2C] text-[#EAE4D3] border-[#EAE4D3]/20 hover:border-[#4EF0D0]'
                      }`}
                    >
                      {fr.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Stiker & Caption */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-[#F5A623]">
                  4. Stiker Sudut (Maks 4 · {stickers.length}/4)
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PHOTO_STICKERS.map((st) => {
                  const picked = stickers.includes(st.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => toggleSticker(st.id)}
                      className={`px-2 py-1 rounded border text-[11px] font-mono ${
                        picked
                          ? 'bg-[#E05A47]/25 border-[#F5A623] text-[#F5A623] font-bold'
                          : 'bg-[#161B2C] border-[#EAE4D3]/20 text-[#EAE4D3]/80 hover:border-[#4EF0D0]'
                      }`}
                    >
                      {st.glyphText} {st.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <label
                htmlFor="photo-caption-input"
                className="text-xs font-mono font-bold text-[#F5A623] flex items-center justify-between"
              >
                <span>5. Keterangan Foto (Opsional)</span>
                <span className="text-[11px] text-[#EAE4D3]/65">
                  {caption.length}/{PHOTO_MODE_BALANCE.maxCaptionLength}
                </span>
              </label>
              <input
                id="photo-caption-input"
                type="text"
                maxLength={PHOTO_MODE_BALANCE.maxCaptionLength}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Contoh: Hujan dan kopi tubruk sebelum jam dua"
                className="w-full px-3 py-2 rounded bg-[#161B2C] border border-[#EAE4D3]/25 text-xs font-mono text-[#EAE4D3] focus:border-[#4EF0D0] focus:outline-none"
              />
            </div>

            {/* 20 Permintaan Foto Lunak */}
            <div className="rounded-lg border border-[#EAE4D3]/15 bg-[#131A2C] p-3 space-y-2">
              <button
                type="button"
                onClick={() => setShowRequests((v) => !v)}
                className="w-full flex items-center justify-between text-xs font-mono font-bold text-[#4EF0D0]"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>20 Permintaan Foto Santai ({completedReqCount}/20 Selesai)</span>
                </span>
                <span>{showRequests ? 'Sembunyikan' : 'Lihat Daftar'}</span>
              </button>
              {showRequests && (
                <div className="max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                  {PHOTO_REQUESTS.map((req) => {
                    const done = exhibitionState.completedPhotoRequests.includes(req.id);
                    return (
                      <div
                        key={req.id}
                        className={`rounded border p-2 text-[11px] font-mono ${
                          done
                            ? 'bg-[#1E5631]/40 border-[#4EF0D0]/50 text-[#EAE4D3]'
                            : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/75'
                        }`}
                      >
                        <div className="font-bold flex items-center gap-1 text-[#F5A623]">
                          {done && <CheckCircle2 className="w-3 h-3 text-[#4EF0D0]" />}
                          <span>{req.title}</span>
                          <span className="ml-auto text-[10px] text-[#4EF0D0]">+{req.rewardXp} XP</span>
                        </div>
                        <p className="text-[10px] mt-0.5">{req.hint}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Strip Foto Tersimpan (kelola ruang kuota) */}
            {photoAlbum.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-xs font-mono text-[#EAE4D3]/75 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-[#F5A623]" aria-hidden="true" />
                  <span>Foto Tersimpan Terbaru ({photoAlbum.length}):</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto">
                  {photoAlbum.slice(0, 6).map((p) => {
                    const imgData = loadPhotoBlob(p.storageKeyRef);
                    return (
                      <div
                        key={p.id}
                        className="rounded border border-[#EAE4D3]/15 bg-[#121827] p-1.5 text-[10px] font-mono flex items-center gap-2"
                      >
                        {imgData ? (
                          <img
                            src={imgData}
                            alt={p.ariaDescription}
                            className="w-12 h-8 object-cover rounded shrink-0"
                          />
                        ) : (
                          <div className="w-12 h-8 bg-[#0F1423] rounded shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-bold text-[#EAE4D3]">
                            {p.caption || `Hari ${p.createdDay}`}
                          </div>
                          {p.featuredInExhibition && (
                            <span className="text-[9px] text-[#4EF0D0]">Dipamerkan</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            deletePhotoBlob(p.storageKeyRef);
                            deleteSavedPhoto(p.id);
                          }}
                          aria-label={`Hapus foto ${p.caption || p.id}`}
                          className="p-1 text-[#E05A47] hover:bg-[#E05A47]/20 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
