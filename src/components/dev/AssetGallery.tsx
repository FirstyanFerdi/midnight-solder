import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, FlipHorizontal, Pause, Play, Sparkles, XCircle } from 'lucide-react';
import { OFFICIAL_RAMPS } from '../../art/palette';
import { SpriteDefinition, SpriteFactory, validateSpriteRegistry } from '../../art/SpriteFactory';
import { FOUNDATION_SPRITES } from '../../art/sprites/foundationSprites';

function SpritePreviewCanvas({
  sprite,
  zoom,
  variant,
  flipX,
  frame,
}: {
  sprite: SpriteDefinition;
  zoom: number;
  variant: string;
  flipX: boolean;
  frame: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = sprite.width * zoom;
    canvas.height = sprite.height * zoom;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Checkerboard background at 4px pixels
    const cell = Math.max(4, zoom * 2);
    for (let y = 0; y < canvas.height; y += cell) {
      for (let x = 0; x < canvas.width; x += cell) {
        const dark = ((x / cell + y / cell) & 1) === 0;
        ctx.fillStyle = dark ? '#0F1423' : '#19223B';
        ctx.fillRect(x, y, cell, cell);
      }
    }

    SpriteFactory.drawSprite(ctx, sprite, 0, 0, {
      scale: zoom,
      variant,
      flipX,
      frame,
    });
  }, [sprite, zoom, variant, flipX, frame]);

  return (
    <canvas
      ref={canvasRef}
      style={{ imageRendering: 'pixelated' }}
      className="rounded border border-[#EAE4D3]/20 block mx-auto"
    />
  );
}

export function AssetGallery({
  sprites = FOUNDATION_SPRITES,
  onExit,
}: {
  sprites?: readonly SpriteDefinition[];
  onExit: () => void;
}) {
  const [zoom, setZoom] = useState(4);
  const [flipX, setFlipX] = useState(false);
  const [animate, setAnimate] = useState(true);
  const [tickFrame, setTickFrame] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [variantMap, setVariantMap] = useState<Record<string, string>>({});

  const validationIssues = useMemo(() => validateSpriteRegistry(sprites), [sprites]);

  useEffect(() => {
    if (!animate) return;
    const id = window.setInterval(() => {
      setTickFrame((f) => f + 1);
    }, 380);
    return () => window.clearInterval(id);
  }, [animate]);

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(sprites.map((s) => s.category)))],
    [sprites]
  );

  const visibleSprites = useMemo(
    () =>
      selectedCategory === 'ALL'
        ? sprites
        : sprites.filter((s) => s.category === selectedCategory),
    [selectedCategory, sprites]
  );

  return (
    <div className="min-h-screen bg-[#080B14] text-[#EAE4D3] p-6 font-mono">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE4D3]/15 pb-4">
          <div>
            <div className="text-xs text-[#4EF0D0] uppercase tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>Asset Gallery (Dev Preview · ?gallery=1)</span>
            </div>
            <h1 className="text-2xl font-black text-[#F5A623] mt-1">
              Korslet Kenangan — Fondasi Pixel Art & Palet
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`px-3 py-1.5 rounded-lg border text-xs flex items-center gap-1.5 ${
                validationIssues.length === 0
                  ? 'border-[#4EF0D0]/50 bg-[#1E5631]/40 text-[#4EF0D0]'
                  : 'border-[#E05A47] bg-[#E05A47]/20 text-[#E05A47]'
              }`}
            >
              {validationIssues.length === 0 ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{sprites.length} Sprite Valid</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  <span>{validationIssues.length} Galat Sprite</span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={onExit}
              className="px-3 py-1.5 rounded-lg border border-[#EAE4D3]/25 bg-[#161B2C] hover:border-[#F5A623] text-xs inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Game</span>
            </button>
          </div>
        </header>

        {/* Controls bar */}
        <div className="flex flex-wrap items-center gap-4 bg-[#0F1423] border border-[#EAE4D3]/15 rounded-xl p-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="text-[#EAE4D3]/70">Zoom:</span>
            {[1, 2, 3, 4, 6, 8].map((z) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoom(z)}
                className={`px-2.5 py-1 rounded border ${
                  zoom === z
                    ? 'border-[#F5A623] bg-[#F5A623]/20 text-[#F5A623] font-bold'
                    : 'border-[#EAE4D3]/20 text-[#EAE4D3]/80 hover:border-[#EAE4D3]/45'
                }`}
              >
                {z}x
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setFlipX((v) => !v)}
            className={`px-3 py-1.5 rounded border inline-flex items-center gap-1.5 ${
              flipX
                ? 'border-[#4EF0D0] bg-[#4EF0D0]/15 text-[#4EF0D0]'
                : 'border-[#EAE4D3]/20 text-[#EAE4D3]/80'
            }`}
          >
            <FlipHorizontal className="w-3.5 h-3.5" />
            <span>Flip X</span>
          </button>

          <button
            type="button"
            onClick={() => setAnimate((v) => !v)}
            className="px-3 py-1.5 rounded border border-[#EAE4D3]/20 text-[#EAE4D3]/85 hover:border-[#4EF0D0] inline-flex items-center gap-1.5"
          >
            {animate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{animate ? 'Animasi Aktif' : 'Animasi Dijeda'}</span>
          </button>

          <div className="flex items-center gap-1.5 ml-auto flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 rounded uppercase ${
                  selectedCategory === cat
                    ? 'bg-[#4EF0D0] text-[#080B14] font-bold'
                    : 'bg-[#19223B] text-[#EAE4D3]/75'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Palette showcase */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-[#4EF0D0] uppercase tracking-wider">
            Palet Resmi & Ramp 5-Tingkat
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {Object.values(OFFICIAL_RAMPS).map((ramp) => (
              <div
                key={ramp.id}
                className="rounded-lg border border-[#EAE4D3]/15 bg-[#0F1423] p-3 space-y-2"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-[#EAE4D3]">{ramp.name}</span>
                  <span className="text-[#EAE4D3]/60">{ramp.baseHex}</span>
                </div>
                <div className="grid grid-cols-5 gap-1 h-6">
                  {ramp.shades.map((hex) => (
                    <div
                      key={hex}
                      title={hex}
                      style={{ backgroundColor: hex }}
                      className="rounded-sm border border-black/30"
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Sprite grid */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-[#4EF0D0] uppercase tracking-wider">
            Daftar Sprite Terdaftar ({visibleSprites.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleSprites.map((sprite) => {
              const variantNames = ['default', ...Object.keys(sprite.variants ?? {})];
              const activeVariant = variantMap[sprite.id] ?? 'default';
              const frameCount = sprite.frames.length;
              const activeFrame = tickFrame % frameCount;

              return (
                <div
                  key={sprite.id}
                  className="rounded-xl border border-[#EAE4D3]/15 bg-[#0F1423] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-[#F5A623]">{sprite.id}</div>
                      <div className="text-[11px] text-[#EAE4D3]/65">
                        {sprite.category} · {sprite.width}×{sprite.height}px · {frameCount} frame
                      </div>
                    </div>
                  </div>

                  <div className="py-2 flex items-center justify-center min-h-[120px] bg-[#080B14]/70 rounded-lg border border-[#EAE4D3]/10 overflow-auto">
                    <SpritePreviewCanvas
                      sprite={sprite}
                      zoom={zoom}
                      variant={activeVariant}
                      flipX={flipX}
                      frame={activeFrame}
                    />
                  </div>

                  {variantNames.length > 1 && (
                    <div className="flex flex-wrap gap-1.5">
                      {variantNames.map((v) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() =>
                            setVariantMap((prev) => ({ ...prev, [sprite.id]: v }))
                          }
                          className={`px-2 py-0.5 rounded text-[11px] border ${
                            activeVariant === v
                              ? 'border-[#4EF0D0] bg-[#4EF0D0]/20 text-[#4EF0D0]'
                              : 'border-[#EAE4D3]/20 text-[#EAE4D3]/70'
                          }`}
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
