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

// === PROSEDURAL SPRITE & POTRET TOKOH JAM HANTU (02:00) ===

const NIGHT_COAT_KEYS = ['n', 'd', 't', 'w', 'n', 'r', 'd', 'D', 'b', 'n'] as const;
const NIGHT_ACCENT_KEYS = ['c', 'T', 'm', 'C', 'e', 'a', 'A', 'p', 'r', 'C'] as const;

function buildNightGuestFrame(
  guestIdx: number,
  opts: { breathY: number; talking: boolean; blink: boolean }
): string[] {
  const g = new PixelGridBuilder(48, 64);
  const by = opts.breathY;
  const cx = 24;
  const headY = 20 + by;
  const coat = NIGHT_COAT_KEYS[guestIdx % NIGHT_COAT_KEYS.length];
  const acc = NIGHT_ACCENT_KEYS[guestIdx % NIGHT_ACCENT_KEYS.length];

  // Mantel / jaket malam dengan kerah pelindung hujan & aksen lentera tipis
  g.ellipse(cx, 45 + by, 14, 15, coat);
  g.rect(10, 40 + by, 28, 22, coat);
  g.line(cx, 35 + by, cx, 61 + by, acc);
  g.rect(17, 31 + by, 14, 5, acc); // syal atau kerah malam
  if (guestIdx % 3 === 0) {
    g.rect(28, 44 + by, 6, 8, 'm'); // radio/kamera saku kecil
    g.set(31, 46 + by, acc);
  }

  // Kepala & wajah tenang
  g.rect(21, 29 + by, 6, 4, 'k');
  g.ellipse(cx, headY, 9, 10, 'k');

  // Variasi rambut / topi sesuai nomor tokoh
  if (guestIdx % 2 === 0) {
    // Topi pet / baret malam
    g.rect(14, headY - 12, 20, 6, coat);
    g.line(15, headY - 11, 32, headY - 11, acc);
  } else {
    // Rambut rapi & poni lembut
    g.ellipse(cx, headY - 7, 9, 5, 'w');
    g.rect(15, headY - 9, 18, 4, 'w');
  }

  drawFaceExpressions(g, cx, headY, 'neutral', opts.talking, opts.blink);
  if (guestIdx === 1 || guestIdx === 7) {
    // Kacamata tipis untuk tokoh tertentu
    g.line(18, headY - 3, 21, headY - 3, 'm');
    g.line(27, headY - 3, 30, headY - 3, 'm');
  }

  g.applyOutline('o');
  return g.build();
}

function buildNightGuestPortraitFrame(guestIdx: number, talking: boolean): string[] {
  const g = new PixelGridBuilder(64, 64);
  const coat = NIGHT_COAT_KEYS[guestIdx % NIGHT_COAT_KEYS.length];
  const acc = NIGHT_ACCENT_KEYS[guestIdx % NIGHT_ACCENT_KEYS.length];

  g.rect(2, 2, 60, 60, 'n');
  g.rect(4, 4, 56, 56, 'd');

  const cx = 32;
  const cy = 29;
  g.ellipse(cx, 58, 22, 14, coat);
  g.rect(14, 45, 36, 17, coat);
  g.rect(20, 42, 24, 6, acc);
  g.line(cx, 48, cx, 61, acc);

  g.ellipse(cx, cy, 13, 14, 'k');
  if (guestIdx % 2 === 0) {
    g.rect(18, cy - 17, 28, 8, coat);
    g.line(19, cy - 15, 44, cy - 15, acc);
  } else {
    g.ellipse(cx, cy - 10, 13, 7, 'w');
    g.rect(19, cy - 13, 26, 5, 'w');
  }

  drawFaceExpressions(g, cx, cy, 'neutral', talking, false);
  g.applyOutline('o');
  return g.build();
}

export const NIGHT_GUEST_CHARACTER_SPRITES: SpriteDefinition[] = [];
export const NIGHT_GUEST_PORTRAIT_SPRITES: SpriteDefinition[] = [];
export const NIGHT_GUEST_SPRITE_INDEX = new Map<string, SpriteDefinition>();
export const NIGHT_GUEST_PORTRAIT_INDEX = new Map<string, SpriteDefinition>();

for (let i = 1; i <= 10; i += 1) {
  const guestId = `guest_${String(i).padStart(2, '0')}`;
  const sprite: SpriteDefinition = {
    id: `${guestId}_neutral`,
    category: 'character',
    width: 48,
    height: 64,
    paletteMap: { ...CHAR_PALETTE },
    frameDurationsMs: [560, 560, 220, 220],
    frames: [
      buildNightGuestFrame(i - 1, { breathY: 0, talking: false, blink: false }),
      buildNightGuestFrame(i - 1, { breathY: 1, talking: false, blink: false }),
      buildNightGuestFrame(i - 1, { breathY: 0, talking: false, blink: true }),
      buildNightGuestFrame(i - 1, { breathY: 0, talking: true, blink: false }),
    ],
  };
  NIGHT_GUEST_CHARACTER_SPRITES.push(sprite);
  NIGHT_GUEST_SPRITE_INDEX.set(guestId, sprite);

  const portrait: SpriteDefinition = {
    id: `portrait_${guestId}`,
    category: 'portrait',
    width: 64,
    height: 64,
    paletteMap: { ...CHAR_PALETTE },
    frameDurationsMs: [450, 240],
    frames: [
      buildNightGuestPortraitFrame(i - 1, false),
      buildNightGuestPortraitFrame(i - 1, true),
    ],
  };
  NIGHT_GUEST_PORTRAIT_SPRITES.push(portrait);
  NIGHT_GUEST_PORTRAIT_INDEX.set(guestId, portrait);
}

export function getNightGuestCharacterSprite(guestId: string): SpriteDefinition | null {
  return NIGHT_GUEST_SPRITE_INDEX.get(guestId) ?? null;
}

export function getNightGuestPortraitSprite(guestId: string): SpriteDefinition | null {
  return NIGHT_GUEST_PORTRAIT_INDEX.get(guestId) ?? null;
}
