import { SpriteDefinition } from '../SpriteFactory';
import {
  CHAR_PALETTE,
  CustomerExpression,
  drawFaceExpressions,
} from './characterSprites';
import { PixelGridBuilder } from './pixelBuilder';

function buildLarasFrame(
  expr: CustomerExpression,
  opts: { breathY: number; talking: boolean; blink: boolean; stepTick: number }
): string[] {
  const g = new PixelGridBuilder(48, 64);
  const by = opts.breathY;
  const cx = 24;
  const headY = 20 + by;

  // Jas lab krem bersih di atas blus teal tua & syal cyan tipis
  g.ellipse(cx, 45 + by, 14, 15, 't');
  g.rect(10, 39 + by, 28, 24, 'M');
  g.rect(18, 37 + by, 12, 24, 't');
  // Kerah jas & peniti osiloskop amber di dada kiri
  g.line(17, 37 + by, 20, 48 + by, 'P');
  g.line(31, 37 + by, 28, 48 + by, 'P');
  g.rect(29, 43 + by, 4, 4, 'a');
  g.set(31, 44 + by, 'c');
  // Buku catatan riset di tangan kiri
  g.rect(11, 44 + by, 6, 9, 'd');
  g.rect(12, 45 + by, 4, 6, 'p');
  if (opts.stepTick % 2 === 1) {
    g.set(14, 47 + by, 'c');
  }

  // Leher & kepala dengan sanggul rambut abu-perak dan tusuk kayu
  g.rect(21, 29 + by, 6, 4, 'k');
  g.ellipse(cx, headY, 9, 10, 'k');
  g.ellipse(cx, headY - 7, 10, 5, 'm');
  g.ellipse(cx + 6, headY - 9, 4, 4, 'M');
  g.line(cx + 2, headY - 12, cx + 10, headY - 7, 'w');

  drawFaceExpressions(g, cx, headY, expr, opts.talking, opts.blink);

  // Kacamata baca persegi tipis berbingkai teal-perak
  g.rect(17, headY - 2, 5, 3, 'M');
  g.rect(26, headY - 2, 5, 3, 'M');
  g.line(17, headY - 2, 21, headY - 2, 'T');
  g.line(26, headY - 2, 30, headY - 2, 'T');
  g.line(22, headY - 1, 26, headY - 1, 'm');

  g.applyOutline('o');
  return g.build();
}

function buildLarasPortraitFrame(
  expr: CustomerExpression,
  talking: boolean
): string[] {
  const g = new PixelGridBuilder(64, 64);
  g.rect(2, 2, 60, 60, 'n');
  g.rect(4, 4, 56, 56, 'd');

  const cx = 32;
  const cy = 29;
  g.ellipse(cx, 58, 22, 14, 't');
  g.rect(13, 46, 38, 16, 'M');
  g.rect(25, 45, 14, 17, 't');
  g.line(23, 45, 26, 58, 'P');
  g.line(41, 45, 38, 58, 'P');
  g.rect(40, 49, 6, 6, 'a');
  g.set(42, 51, 'c');

  // Kepala close-up, sanggul perak & tusuk kayu hangat
  g.ellipse(cx, cy, 13, 14, 'k');
  g.ellipse(cx, cy - 10, 14, 7, 'm');
  g.ellipse(cx + 9, cy - 13, 5, 5, 'M');
  g.line(cx + 3, cy - 17, cx + 14, cy - 10, 'w');

  drawFaceExpressions(g, cx, cy, expr, talking, false);

  // Kacamata baca persegi rapi
  g.line(22, cy - 3, 29, cy - 3, 'T');
  g.line(35, cy - 3, 42, cy - 3, 'T');
  g.line(22, cy + 1, 29, cy + 1, 'M');
  g.line(35, cy + 1, 42, cy + 1, 'M');
  g.line(29, cy - 1, 35, cy - 1, 'm');

  g.applyOutline('o');
  return g.build();
}

const EXPRESSIONS: readonly CustomerExpression[] = ['neutral', 'happy', 'anxious'];

export const LARAS_CHARACTER_SPRITES: SpriteDefinition[] = [];
export const LARAS_PORTRAIT_SPRITES: SpriteDefinition[] = [];

export const LARAS_SPRITE_INDEX = new Map<string, SpriteDefinition>();
export const LARAS_PORTRAIT_INDEX = new Map<string, SpriteDefinition>();

for (const expr of EXPRESSIONS) {
  const sprite: SpriteDefinition = {
    id: `char_laras_${expr}`,
    category: 'character',
    width: 48,
    height: 64,
    paletteMap: { ...CHAR_PALETTE },
    frameDurationsMs: [540, 540, 220, 220],
    frames: [
      buildLarasFrame(expr, { breathY: 0, talking: false, blink: false, stepTick: 0 }),
      buildLarasFrame(expr, { breathY: 1, talking: false, blink: false, stepTick: 1 }),
      buildLarasFrame(expr, { breathY: 0, talking: false, blink: true, stepTick: 0 }),
      buildLarasFrame(expr, { breathY: 0, talking: true, blink: false, stepTick: 1 }),
    ],
  };
  LARAS_CHARACTER_SPRITES.push(sprite);
  LARAS_SPRITE_INDEX.set(sprite.id, sprite);

  const portrait: SpriteDefinition = {
    id: `portrait_laras_${expr}`,
    category: 'portrait',
    width: 64,
    height: 64,
    paletteMap: { ...CHAR_PALETTE },
    frameDurationsMs: [450, 240],
    frames: [
      buildLarasPortraitFrame(expr, false),
      buildLarasPortraitFrame(expr, true),
    ],
  };
  LARAS_PORTRAIT_SPRITES.push(portrait);
  LARAS_PORTRAIT_INDEX.set(portrait.id, portrait);
}

export function getLarasCharacterSprite(
  expression: CustomerExpression = 'neutral'
): SpriteDefinition {
  return LARAS_SPRITE_INDEX.get(`char_laras_${expression}`) ?? LARAS_CHARACTER_SPRITES[0];
}

export function getLarasPortraitSprite(
  expression: CustomerExpression = 'neutral'
): SpriteDefinition {
  return LARAS_PORTRAIT_INDEX.get(`portrait_laras_${expression}`) ?? LARAS_PORTRAIT_SPRITES[0];
}
