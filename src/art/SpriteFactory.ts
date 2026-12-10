export type SpriteCategory =
  | 'ui'
  | 'tool'
  | 'part'
  | 'cat'
  | 'character'
  | 'portrait'
  | 'device'
  | 'prop'
  | 'decor';

export interface SpriteDefinition {
  id: string;
  category: SpriteCategory;
  width: number;
  height: number;
  frames: readonly (readonly string[])[];
  frameDurationsMs?: readonly number[];
  paletteMap: Record<string, string>;
  variants?: Record<string, Record<string, string>>;
}

export interface SpriteValidationIssue {
  spriteId: string;
  message: string;
}

export interface DrawSpriteOptions {
  variant?: string;
  frame?: number;
  scale?: number;
  flipX?: boolean;
}

export type CachedSpriteSurface = HTMLCanvasElement | OffscreenCanvas;

const TRANSPARENT_CHARS = new Set(['.', ' ']);

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

function isValidColorString(color: unknown): boolean {
  return (
    typeof color === 'string' &&
    (HEX_COLOR_RE.test(color) || color.startsWith('rgba(') || color.startsWith('rgb('))
  );
}

/**
 * Validasi murni satu definisi sprite:
 * - Minimal 1 frame
 * - Setiap frame tingginya == sprite.height
 * - Setiap baris panjangnya == sprite.width
 * - Setiap karakter non-transparan ada di paletteMap
 * - Seluruh override varian menunjuk warna valid
 */
export function validateSpriteDefinition(def: SpriteDefinition): SpriteValidationIssue[] {
  const issues: SpriteValidationIssue[] = [];

  if (!def.id || !/^[a-z0-9_]+$/.test(def.id)) {
    issues.push({
      spriteId: def.id || '(empty)',
      message: 'ID sprite harus non-kosong dan hanya berisi a-z, 0-9, underscore.',
    });
  }

  if (def.width <= 0 || def.height <= 0) {
    issues.push({
      spriteId: def.id,
      message: `Dimensi tidak valid: ${def.width}x${def.height}.`,
    });
  }

  if (!Array.isArray(def.frames) || def.frames.length === 0) {
    issues.push({
      spriteId: def.id,
      message: 'Sprite harus memiliki minimal 1 frame.',
    });
    return issues;
  }

  if (def.frameDurationsMs && def.frameDurationsMs.length !== def.frames.length) {
    issues.push({
      spriteId: def.id,
      message: 'Panjang frameDurationsMs tidak sama dengan jumlah frame.',
    });
  }

  for (const [key, color] of Object.entries(def.paletteMap)) {
    if (key.length !== 1 || TRANSPARENT_CHARS.has(key)) {
      issues.push({
        spriteId: def.id,
        message: `Kunci palet "${key}" harus tepat 1 karakter non-transparan.`,
      });
    }
    if (!isValidColorString(color)) {
      issues.push({
        spriteId: def.id,
        message: `Warna palet "${key}" -> "${color}" tidak valid.`,
      });
    }
  }

  def.frames.forEach((frameRows: readonly string[], fIdx: number) => {
    if (frameRows.length !== def.height) {
      issues.push({
        spriteId: def.id,
        message: `Frame ${fIdx} memiliki ${frameRows.length} baris, seharusnya ${def.height}.`,
      });
    }
    frameRows.forEach((row: string, rIdx: number) => {
      if (row.length !== def.width) {
        issues.push({
          spriteId: def.id,
          message: `Frame ${fIdx} baris ${rIdx} panjangnya ${row.length}, seharusnya ${def.width}.`,
        });
      }
      for (let cIdx = 0; cIdx < row.length; cIdx += 1) {
        const ch = row[cIdx];
        if (!TRANSPARENT_CHARS.has(ch) && !(ch in def.paletteMap)) {
          issues.push({
            spriteId: def.id,
            message: `Frame ${fIdx} baris ${rIdx} kolom ${cIdx}: karakter "${ch}" tidak terdaftar di paletteMap.`,
          });
        }
      }
    });
  });

  if (def.variants) {
    for (const [variantName, overrideMap] of Object.entries(def.variants)) {
      for (const [key, color] of Object.entries(overrideMap)) {
        if (key.length !== 1) {
          issues.push({
            spriteId: def.id,
            message: `Varian "${variantName}" memiliki kunci "${key}" lebih dari 1 karakter.`,
          });
        }
        if (!isValidColorString(color)) {
          issues.push({
            spriteId: def.id,
            message: `Varian "${variantName}" warna "${key}" -> "${color}" tidak valid.`,
          });
        }
      }
    }
  }

  return issues;
}

/**
 * Validasi kumpulan sprite beserta keunikan ID.
 */
export function validateSpriteRegistry(
  sprites: readonly SpriteDefinition[]
): SpriteValidationIssue[] {
  const seen = new Set<string>();
  const issues: SpriteValidationIssue[] = [];

  for (const sprite of sprites) {
    if (seen.has(sprite.id)) {
      issues.push({
        spriteId: sprite.id,
        message: `Duplikasi ID sprite "${sprite.id}".`,
      });
    }
    seen.add(sprite.id);
    issues.push(...validateSpriteDefinition(sprite));
  }

  return issues;
}

/**
 * Menggabungkan beberapa sprite berlapis berukuran sama (mis. karakter generik modular)
 * menjadi satu SpriteDefinition gabungan tanpa alokasi runtime di loop render.
 */
export function composeSpriteLayers(
  id: string,
  category: SpriteCategory,
  layers: readonly SpriteDefinition[],
  paletteMapOverride?: Record<string, string>
): SpriteDefinition {
  if (layers.length === 0) {
    throw new Error('composeSpriteLayers membutuhkan minimal 1 layer.');
  }
  const base = layers[0];
  const mergedPalette: Record<string, string> = { ...base.paletteMap };
  const rows: string[][] = Array.from({ length: base.height }, () =>
    Array.from({ length: base.width }, () => '.')
  );

  const remappedChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*+-';
  let nextCharIdx = 0;

  // Map ulang karakter tiap layer jika ada tabrakan simbol agar tidak saling menimpa warna
  for (const layer of layers) {
    if (layer.width !== base.width || layer.height !== base.height) {
      throw new Error(
        `Layer "${layer.id}" (${layer.width}x${layer.height}) tidak cocok dengan ukuran dasar ${base.width}x${base.height}.`
      );
    }

    const layerCharRemap = new Map<string, string>();
    for (const [ch, color] of Object.entries(layer.paletteMap)) {
      if (ch in mergedPalette && mergedPalette[ch] === color) {
        layerCharRemap.set(ch, ch);
      } else if (!(ch in mergedPalette)) {
        mergedPalette[ch] = color;
        layerCharRemap.set(ch, ch);
      } else {
        let replacement = ch;
        while (nextCharIdx < remappedChars.length) {
          const candidate = remappedChars[nextCharIdx++];
          if (!(candidate in mergedPalette) && !TRANSPARENT_CHARS.has(candidate)) {
            replacement = candidate;
            break;
          }
        }
        mergedPalette[replacement] = color;
        layerCharRemap.set(ch, replacement);
      }
    }

    const frame0 = layer.frames[0];
    for (let y = 0; y < base.height; y += 1) {
      const row = frame0[y];
      for (let x = 0; x < base.width; x += 1) {
        const ch = row[x];
        if (!TRANSPARENT_CHARS.has(ch)) {
          rows[y][x] = layerCharRemap.get(ch) ?? ch;
        }
      }
    }
  }

  return {
    id,
    category,
    width: base.width,
    height: base.height,
    frames: [rows.map((r) => r.join(''))],
    paletteMap: paletteMapOverride ? { ...mergedPalette, ...paletteMapOverride } : mergedPalette,
  };
}

function createSurface(width: number, height: number): CachedSpriteSurface {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(width, height);
  }
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

const MAX_SPRITE_CACHE_ENTRIES = 256;

class SpriteFactoryImpl {
  private readonly cache = new Map<string, CachedSpriteSurface>();

  clearCache(): void {
    this.cache.clear();
  }

  getCacheSize(): number {
    return this.cache.size;
  }

  getSurface(
    def: SpriteDefinition,
    options: DrawSpriteOptions = {}
  ): CachedSpriteSurface {
    const variant = options.variant ?? 'default';
    const frameIndex = Math.max(0, (options.frame ?? 0) % Math.max(1, def.frames.length));
    const scale = Math.max(1, Math.round(options.scale ?? 1));
    const flipX = Boolean(options.flipX);

    const cacheKey = `${def.id}|${variant}|f${frameIndex}|s${scale}|${flipX ? 'fx' : 'fn'}`;
    const cached = this.cache.get(cacheKey);
    if (cached) {
      // Segarkan urutan LRU
      this.cache.delete(cacheKey);
      this.cache.set(cacheKey, cached);
      return cached;
    }

    const surface = createSurface(def.width * scale, def.height * scale);
    const ctx = surface.getContext('2d') as
      | CanvasRenderingContext2D
      | OffscreenCanvasRenderingContext2D
      | null;
    if (!ctx) return surface;

    ctx.imageSmoothingEnabled = false;
    const effectivePalette: Record<string, string> =
      variant !== 'default' && def.variants?.[variant]
        ? { ...def.paletteMap, ...def.variants[variant] }
        : def.paletteMap;

    const rows = def.frames[frameIndex];
    for (let y = 0; y < def.height; y += 1) {
      const row = rows[y];
      if (!row) continue;
      for (let x = 0; x < def.width; x += 1) {
        const ch = row[x];
        if (TRANSPARENT_CHARS.has(ch)) continue;
        const color = effectivePalette[ch];
        if (!color) continue;
        const drawX = flipX ? (def.width - 1 - x) * scale : x * scale;
        ctx.fillStyle = color;
        ctx.fillRect(drawX, y * scale, scale, scale);
      }
    }

    if (this.cache.size >= MAX_SPRITE_CACHE_ENTRIES) {
      const oldestKey = this.cache.keys().next().value;
      if (oldestKey !== undefined) {
        this.cache.delete(oldestKey);
      }
    }
    this.cache.set(cacheKey, surface);
    return surface;
  }

  drawSprite(
    ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D,
    def: SpriteDefinition,
    x: number,
    y: number,
    options: DrawSpriteOptions = {}
  ): void {
    const surface = this.getSurface(def, options);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(surface as CanvasImageSource, Math.round(x), Math.round(y));
  }
}

export const SpriteFactory = new SpriteFactoryImpl();
