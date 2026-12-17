import { SpriteDefinition } from '../SpriteFactory';
import {
  CHAR_PALETTE,
  CustomerExpression,
  drawFaceExpressions,
} from './characterSprites';
import { PixelGridBuilder } from './pixelBuilder';

function buildJarotFrame(
  expr: CustomerExpression,
  opts: { breathY: number; talking: boolean; blink: boolean; stepTick: number }
): string[] {
  const g = new PixelGridBuilder(48, 64);
  const by = opts.breathY;
  const cx = 24;
  const headY = 19 + by;

  // Rompi teknisi flamboyan warna amber-koral di atas kemeja indigo gelap + syal cyan
  g.ellipse(cx, 44 + by, 15, 16, 'n');
  g.rect(9, 40 + by, 30, 23, 'n');
  // Sisi rompi ember terang
  g.rect(11, 37 + by, 8, 25, 'a');
  g.rect(29, 37 + by, 8, 25, 'a');
  g.line(15, 42 + by, 15, 58 + by, 'A');
  g.line(33, 42 + by, 33, 58 + by, 'A');
  // Kantong perkakas di dada kanan & pulpen uji cyan
  g.rect(30, 44 + by, 6, 5, 'r');
  g.set(32, 41 + by, 'c');
  g.set(32, 42 + by, 'c');
  // Syal kecil di leher
  g.rect(18, 30 + by, 12, 5, 'r');
  g.rect(21, 33 + by, 6, 4 + (opts.stepTick % 2), 'R');

  // Kepala, rambut berjambul rapi ke samping + ikat kepala tipis
  g.rect(21, 28 + by, 6, 4, 'k');
  g.ellipse(cx, headY, 9, 10, 'k');
  g.ellipse(cx, headY - 7, 10, 5, 'D');
  g.rect(26, headY - 11, 5, 4, 'D'); // jambul gaya klasik
  g.line(15, headY - 4, 33, headY - 4, 'c'); // pita pengikat kepala cyan

  // Ekspresi wajah
  drawFaceExpressions(g, cx, headY + 1, expr, opts.talking, opts.blink);

  // Kacamata bengkel tipis berbingkai metal & kumis flamboyan
  g.rect(17, headY - 2, 5, 3, 'm');
  g.rect(26, headY - 2, 5, 3, 'm');
  g.line(22, headY - 1, 26, headY - 1, 'M');
  g.line(cx - 4, headY + 3, cx - 1, headY + 2, 'D');
  g.line(cx + 1, headY + 2, cx + 4, headY + 3, 'D');

  g.applyOutline('o');
  return g.build();
}

function buildJarotPortraitFrame(
  expr: CustomerExpression,
  talking: boolean
): string[] {
  const g = new PixelGridBuilder(64, 64);
  g.rect(2, 2, 60, 60, 'n');
  g.rect(4, 4, 56, 56, 'd');

  const cx = 32;
  const cy = 28;
  // Bahu rompi amber & syal koral
  g.ellipse(cx, 57, 23, 14, 'n');
  g.rect(12, 46, 12, 16, 'a');
  g.rect(40, 46, 12, 16, 'a');
  g.rect(24, 44, 16, 8, 'r');
  g.rect(28, 46, 8, 15, 'R');

  // Kepala close-up & rambut berjambul
  g.ellipse(cx, cy, 13, 14, 'k');
  g.ellipse(cx, cy - 10, 14, 6, 'D');
  g.rect(35, cy - 15, 7, 5, 'D');
  g.line(19, cy - 6, 45, cy - 6, 'c');

  drawFaceExpressions(g, cx, cy + 1, expr, talking, false);
  // Kacamata bergaya dan kumis lengkung khas Bang Jarot
  g.line(23, cy - 2, 29, cy - 2, 'M');
  g.line(35, cy - 2, 41, cy - 2, 'M');
  g.line(29, cy - 2, 35, cy - 2, 'm');
  g.line(cx - 5, cy + 3, cx - 1, cy + 2, 'D');
  g.line(cx + 1, cy + 2, cx + 5, cy + 3, 'D');

  g.applyOutline('o');
  return g.build();
}

const EXPRESSIONS: readonly CustomerExpression[] = ['neutral', 'happy', 'anxious'];

export const JAROT_CHARACTER_SPRITES: SpriteDefinition[] = [];
export const JAROT_PORTRAIT_SPRITES: SpriteDefinition[] = [];

export const JAROT_SPRITE_INDEX = new Map<string, SpriteDefinition>();
export const JAROT_PORTRAIT_INDEX = new Map<string, SpriteDefinition>();

for (const expr of EXPRESSIONS) {
  const sprite: SpriteDefinition = {
    id: `char_jarot_${expr}`,
    category: 'character',
    width: 48,
    height: 64,
    paletteMap: { ...CHAR_PALETTE },
    frameDurationsMs: [520, 520, 220, 220],
    frames: [
      buildJarotFrame(expr, { breathY: 0, talking: false, blink: false, stepTick: 0 }),
      buildJarotFrame(expr, { breathY: 1, talking: false, blink: false, stepTick: 1 }),
      buildJarotFrame(expr, { breathY: 0, talking: false, blink: true, stepTick: 0 }),
      buildJarotFrame(expr, { breathY: 0, talking: true, blink: false, stepTick: 1 }),
    ],
  };
  JAROT_CHARACTER_SPRITES.push(sprite);
  JAROT_SPRITE_INDEX.set(sprite.id, sprite);

  const portrait: SpriteDefinition = {
    id: `portrait_jarot_${expr}`,
    category: 'portrait',
    width: 64,
    height: 64,
    paletteMap: { ...CHAR_PALETTE },
    frameDurationsMs: [450, 240],
    frames: [
      buildJarotPortraitFrame(expr, false),
      buildJarotPortraitFrame(expr, true),
    ],
  };
  JAROT_PORTRAIT_SPRITES.push(portrait);
  JAROT_PORTRAIT_INDEX.set(portrait.id, portrait);
}

export function getJarotCharacterSprite(
  expression: CustomerExpression = 'neutral'
): SpriteDefinition {
  return JAROT_SPRITE_INDEX.get(`char_jarot_${expression}`) ?? JAROT_CHARACTER_SPRITES[0];
}

export function getJarotPortraitSprite(
  expression: CustomerExpression = 'neutral'
): SpriteDefinition {
  return JAROT_PORTRAIT_INDEX.get(`portrait_jarot_${expression}`) ?? JAROT_PORTRAIT_SPRITES[0];
}
