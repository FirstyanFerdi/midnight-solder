import { SpriteDefinition } from '../SpriteFactory';
import {
  CHAR_PALETTE,
  CustomerExpression,
  drawFaceExpressions,
} from './characterSprites';
import { PixelGridBuilder } from './pixelBuilder';

function buildTeguhFrame(
  expr: CustomerExpression,
  opts: { breathY: number; talking: boolean; blink: boolean; stepTick: number }
): string[] {
  const g = new PixelGridBuilder(48, 64);
  const by = opts.breathY;
  const cx = 24;
  const headY = 20 + by;

  // Baju koko / batik penguji rapi warna krem-cokelat hangat + kartu penguji cyan
  g.ellipse(cx, 45 + by, 15, 16, 'n');
  g.rect(9, 41 + by, 30, 22, 'n');
  g.rect(12, 37 + by, 24, 24, 'M'); // kemeja terang rapi
  g.line(cx, 37 + by, cx, 59 + by, 'a'); // garis kancing batik amber
  g.rect(13, 45 + by, 6, 6, 'c'); // lencana kartu penguji di saku
  g.rect(28, 43 + by, 7, 10, 'd'); // papan clipboard di tangan kanan
  g.rect(30, 45 + by, 3, 6, 'm');
  if (opts.stepTick % 2 === 1) {
    g.set(31, 46 + by, 'a'); // pulpen bergerak pelan
  }

  // Leher & wajah tenang berwibawa dengan peci hitam & janggut putih rapi
  g.rect(21, 29 + by, 6, 4, 'k');
  g.ellipse(cx, headY, 9, 10, 'k');
  // Peci beludru penguji
  g.rect(15, headY - 12, 18, 6, 'n');
  g.line(16, headY - 11, 31, headY - 11, 'd');
  // Janggut putih/abu rapi di dagu
  g.ellipse(cx, headY + 7, 5, 4, 'm');
  g.rect(cx - 3, headY + 5, 6, 4, 'm');

  drawFaceExpressions(g, cx, headY, expr, opts.talking, opts.blink);

  // Kacamata baca bulat berbingkai kuningan amber
  g.rect(17, headY - 3, 5, 4, 'M');
  g.rect(26, headY - 3, 5, 4, 'M');
  g.line(17, headY - 3, 21, headY - 3, 'a');
  g.line(26, headY - 3, 30, headY - 3, 'a');
  g.line(22, headY - 1, 26, headY - 1, 'a');

  g.applyOutline('o');
  return g.build();
}

function buildTeguhPortraitFrame(
  expr: CustomerExpression,
  talking: boolean
): string[] {
  const g = new PixelGridBuilder(64, 64);
  g.rect(2, 2, 60, 60, 'n');
  g.rect(4, 4, 56, 56, 'd');

  const cx = 32;
  const cy = 29;
  g.ellipse(cx, 58, 22, 14, 'n');
  g.rect(14, 46, 36, 16, 'M');
  g.line(cx, 46, cx, 61, 'a');
  g.rect(18, 50, 7, 8, 'c');

  // Kepala & peci penguji
  g.ellipse(cx, cy, 13, 14, 'k');
  g.rect(19, cy - 17, 26, 9, 'n');
  g.line(20, cy - 15, 43, cy - 15, 'd');
  // Janggut putih penguji
  g.ellipse(cx, cy + 10, 7, 5, 'm');

  drawFaceExpressions(g, cx, cy, expr, talking, false);
  // Kacamata baca bulat bingkai kuningan
  g.line(23, cy - 3, 29, cy - 3, 'a');
  g.line(35, cy - 3, 41, cy - 3, 'a');
  g.line(23, cy + 1, 29, cy + 1, 'a');
  g.line(35, cy + 1, 41, cy + 1, 'a');
  g.line(29, cy - 1, 35, cy - 1, 'a');

  g.applyOutline('o');
  return g.build();
}

const EXPRESSIONS: readonly CustomerExpression[] = ['neutral', 'happy', 'anxious'];

export const TEGUH_CHARACTER_SPRITES: SpriteDefinition[] = [];
export const TEGUH_PORTRAIT_SPRITES: SpriteDefinition[] = [];

export const TEGUH_SPRITE_INDEX = new Map<string, SpriteDefinition>();
export const TEGUH_PORTRAIT_INDEX = new Map<string, SpriteDefinition>();

for (const expr of EXPRESSIONS) {
  const sprite: SpriteDefinition = {
    id: `char_teguh_${expr}`,
    category: 'character',
    width: 48,
    height: 64,
    paletteMap: { ...CHAR_PALETTE },
    frameDurationsMs: [520, 520, 220, 220],
    frames: [
      buildTeguhFrame(expr, { breathY: 0, talking: false, blink: false, stepTick: 0 }),
      buildTeguhFrame(expr, { breathY: 1, talking: false, blink: false, stepTick: 1 }),
      buildTeguhFrame(expr, { breathY: 0, talking: false, blink: true, stepTick: 0 }),
      buildTeguhFrame(expr, { breathY: 0, talking: true, blink: false, stepTick: 1 }),
    ],
  };
  TEGUH_CHARACTER_SPRITES.push(sprite);
  TEGUH_SPRITE_INDEX.set(sprite.id, sprite);

  const portrait: SpriteDefinition = {
    id: `portrait_teguh_${expr}`,
    category: 'portrait',
    width: 64,
    height: 64,
    paletteMap: { ...CHAR_PALETTE },
    frameDurationsMs: [450, 240],
    frames: [
      buildTeguhPortraitFrame(expr, false),
      buildTeguhPortraitFrame(expr, true),
    ],
  };
  TEGUH_PORTRAIT_SPRITES.push(portrait);
  TEGUH_PORTRAIT_INDEX.set(portrait.id, portrait);
}

export function getTeguhCharacterSprite(
  expression: CustomerExpression = 'neutral'
): SpriteDefinition {
  return TEGUH_SPRITE_INDEX.get(`char_teguh_${expression}`) ?? TEGUH_CHARACTER_SPRITES[0];
}

export function getTeguhPortraitSprite(
  expression: CustomerExpression = 'neutral'
): SpriteDefinition {
  return TEGUH_PORTRAIT_INDEX.get(`portrait_teguh_${expression}`) ?? TEGUH_PORTRAIT_SPRITES[0];
}
