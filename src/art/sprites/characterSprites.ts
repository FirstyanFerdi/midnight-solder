import { PALETTE } from '../palette';
import { SpriteDefinition } from '../SpriteFactory';
import { PixelGridBuilder } from './pixelBuilder';

export type CustomerExpression = 'neutral' | 'happy' | 'anxious';
export type MainCastSpriteId = 'char_sari' | 'char_hendra' | 'char_mira' | 'char_raka' | 'char_k';

export const CHAR_PALETTE: Record<string, string> = {
  o: PALETTE.outline,
  n: PALETTE.indigo1,
  d: PALETTE.indigo2,
  b: PALETTE.indigo3,
  k: PALETTE.skin3,
  s: PALETTE.skin2,
  S: PALETTE.skin4,
  w: PALETTE.wood2,
  W: PALETTE.wood3,
  D: PALETTE.wood1,
  a: PALETTE.amber3,
  A: PALETTE.amber4,
  g: PALETTE.amber1,
  t: PALETTE.teal2,
  T: PALETTE.teal3,
  c: PALETTE.cyan3,
  C: PALETTE.cyan4,
  r: PALETTE.coral2,
  R: PALETTE.coral1,
  p: PALETTE.cream3,
  P: PALETTE.cream4,
  q: PALETTE.cream2,
  m: PALETTE.metal2,
  M: PALETTE.metal3,
  e: PALETTE.emerald3,
};

export function drawFaceExpressions(
  g: PixelGridBuilder,
  cx: number,
  cy: number,
  expr: CustomerExpression,
  talking: boolean,
  blink: boolean,
  shadowed = false
) {
  if (shadowed) {
    // K: wajah tertutup bayangan tudung, hanya siluet garis mata tipis
    g.ellipse(cx, cy, 8, 9, 'n');
    if (talking || expr === 'happy' || expr === 'anxious') {
      g.rect(cx - 4, cy - 1, 2, 1, 'c');
      g.rect(cx + 2, cy - 1, 2, 1, 'c');
    } else if (!blink) {
      g.rect(cx - 4, cy - 1, 2, 1, 'd');
      g.rect(cx + 2, cy - 1, 2, 1, 'd');
    }
    return;
  }

  // Mata
  if (blink) {
    g.line(cx - 5, cy - 1, cx - 2, cy - 1, 'o');
    g.line(cx + 2, cy - 1, cx + 5, cy - 1, 'o');
  } else if (expr === 'happy') {
    g.line(cx - 5, cy - 1, cx - 3, cy - 2, 'o');
    g.set(cx - 2, cy - 1, 'o');
    g.set(cx + 2, cy - 1, 'o');
    g.line(cx + 3, cy - 2, cx + 5, cy - 1, 'o');
  } else {
    g.rect(cx - 4, cy - 2, 2, 2, 'o');
    g.set(cx - 4, cy - 2, 'P');
    g.rect(cx + 2, cy - 2, 2, 2, 'o');
    g.set(cx + 2, cy - 2, 'P');
  }

  // Alis
  if (expr === 'anxious') {
    g.line(cx - 5, cy - 4, cx - 2, cy - 5, 'D');
    g.line(cx + 2, cy - 5, cx + 5, cy - 4, 'D');
  } else {
    g.line(cx - 5, cy - 4, cx - 2, cy - 4, 'D');
    g.line(cx + 2, cy - 4, cx + 5, cy - 4, 'D');
  }

  // Mulut
  if (talking) {
    g.rect(cx - 2, cy + 3, 4, 2, 'R');
    g.set(cx - 1, cy + 3, 'p');
  } else if (expr === 'happy') {
    g.set(cx - 3, cy + 3, 'R');
    g.line(cx - 2, cy + 4, cx + 2, cy + 4, 'R');
    g.set(cx + 3, cy + 3, 'R');
  } else if (expr === 'anxious') {
    g.line(cx - 2, cy + 4, cx + 2, cy + 4, 'D');
    g.set(cx - 3, cy + 5, 'D');
    g.set(cx + 3, cy + 5, 'D');
  } else {
    g.line(cx - 2, cy + 4, cx + 2, cy + 4, 'D');
  }
}

function buildMainCharacterFrame(
  id: MainCastSpriteId,
  expr: CustomerExpression,
  opts: { breathY: number; talking: boolean; blink: boolean; rainTick: number }
): string[] {
  const g = new PixelGridBuilder(48, 64);
  const by = opts.breathY;
  const cx = 24;
  const headY = 19 + by;

  // Badan dasar & bahu (22..62)
  if (id === 'char_sari') {
    // Baju lengan panjang maroon-cokelat + celemek krem hangat
    g.ellipse(cx, 44 + by, 14, 15, 'D');
    g.rect(10, 42 + by, 28, 21, 'D');
    g.rect(15, 34 + by, 18, 29, 'p'); // Celemek
    g.rect(15, 34 + by, 18, 3, 'q');
    g.line(16, 32 + by, 17, 36 + by, 'a'); // Tali celemek
    g.line(31, 32 + by, 30, 36 + by, 'a');
    g.rect(19, 46 + by, 10, 7, 'q'); // Saku depan
    g.rect(21, 44 + by, 5, 3, 'a'); // Kertas catatan di saku

    // Leher & kepala + kerudung sederhana netral rapi
    g.rect(21, 28 + by, 6, 5, 's');
    g.ellipse(cx, headY, 11, 12, 'q'); // Kerudung luar
    g.ellipse(cx, headY + 1, 8, 9, 'k'); // Wajah
    g.ellipse(cx, 29 + by, 10, 5, 'p'); // Lipatan kerudung bahu
    drawFaceExpressions(g, cx, headY + 1, expr, opts.talking, opts.blink);
  } else if (id === 'char_hendra') {
    // Kemeja kotak-kotak + headphone radio di leher
    g.ellipse(cx, 44 + by, 14, 15, 'd');
    g.rect(10, 40 + by, 28, 23, 'd');
    // Motif kotak-kotak halus
    for (let y = 36 + by; y < 62; y += 4) {
      g.line(12, y, 36, y, 'b');
    }
    for (let x = 14; x <= 34; x += 4) {
      g.line(x, 34 + by, x, 62, 'b');
    }
    g.line(24, 34 + by, 24, 62, 'a');
    // Kerah kemeja
    g.rect(21, 29 + by, 6, 6, 's');
    g.line(19, 31 + by, 23, 35 + by, 'p');
    g.line(29, 31 + by, 25, 35 + by, 'p');

    // Headphone lama di sekitar leher/bahu
    g.rect(14, 33 + by, 4, 6, 'm');
    g.rect(14, 35 + by, 4, 4, 'R');
    g.rect(30, 33 + by, 4, 6, 'm');
    g.rect(30, 35 + by, 4, 4, 'R');
    g.line(18, 37 + by, 30, 37 + by, 'm');

    // Kepala & rambut beruban di pelipis
    g.ellipse(cx, headY, 9, 10, 'k');
    g.ellipse(cx, headY - 7, 9, 4, 'm');
    g.rect(14, headY - 6, 3, 6, 'M');
    g.rect(31, headY - 6, 3, 6, 'M');
    drawFaceExpressions(g, cx, headY + 1, expr, opts.talking, opts.blink);
    // Kumis tipis hangat Pak Hendra
    g.line(cx - 3, headY + 3, cx + 3, headY + 3, 'M');
  } else if (id === 'char_mira') {
    // Hoodie cozy + tas gitar menyelempang
    g.ellipse(cx, 45 + by, 13, 14, 'n');
    g.rect(11, 41 + by, 26, 22, 'n');
    // Tudung hoodie di belakang leher & tali cyan
    g.ellipse(cx, 33 + by, 11, 4, 'd');
    g.line(22, 35 + by, 22, 43 + by, 'c');
    g.line(26, 35 + by, 26, 43 + by, 'c');
    // Saku depan hoodie
    g.rect(16, 51 + by, 16, 7, 'd');
    // Tali & ujung tas gitar menyelempang
    g.line(14, 35 + by, 33, 56 + by, 'W');
    g.line(15, 35 + by, 34, 56 + by, 'a');
    g.rect(30, 48 + by, 8, 13, 'w');

    // Kepala & rambut panjang berponi sedikit berantakan
    g.rect(21, 28 + by, 6, 5, 'S');
    g.ellipse(cx, headY, 9, 10, 'S');
    g.ellipse(cx, headY - 6, 10, 5, 'D');
    g.rect(13, headY - 5, 4, 15, 'D');
    g.rect(31, headY - 5, 4, 15, 'D');
    g.line(18, headY - 4, 29, headY - 3, 'w'); // Poni
    drawFaceExpressions(g, cx, headY + 1, expr, opts.talking, opts.blink);
  } else if (id === 'char_raka') {
    // Jas hujan kurir basah dengan strip reflektif + tetes air
    g.ellipse(cx, 44 + by, 14, 15, 't');
    g.rect(10, 39 + by, 28, 24, 't');
    g.rect(11, 49 + by, 26, 3, 'a'); // Strip reflektif
    g.line(24, 33 + by, 24, 62, 'T'); // Ritsleting depan
    // Kerah tinggi
    g.rect(18, 29 + by, 12, 6, 'T');

    // Kepala & helm kurir dengan visor kaca
    g.ellipse(cx, headY, 9, 10, 'k');
    g.ellipse(cx, headY - 5, 11, 7, 't'); // Helm
    g.rect(14, headY - 4, 20, 3, 'c'); // Visor cyan
    g.rect(13, headY - 8, 22, 2, 'a'); // Strip helm

    // Tetesan air hujan animasi pada bahu & helm
    const dropOffset = opts.rainTick % 2;
    g.set(14, 38 + by + dropOffset, 'C');
    g.set(34, 41 + by + dropOffset, 'C');
    g.set(20, 11 + by + dropOffset, 'C');

    drawFaceExpressions(g, cx, headY + 2, expr, opts.talking, opts.blink);
  } else {
    // "K": jas hujan gelap panjang, tudung tinggi, wajah tenggelam dalam bayangan
    g.ellipse(cx, 45 + by, 15, 16, 'n');
    g.rect(9, 40 + by, 30, 23, 'n');
    g.line(24, 35 + by, 24, 62, 'd');
    g.rect(17, 29 + by, 14, 7, 'd'); // Kerah tinggi menutupi dagu

    // Tudung besar & tajam
    g.ellipse(cx, headY - 1, 13, 13, 'n');
    g.ellipse(cx, headY - 5, 12, 8, 'd');
    drawFaceExpressions(g, cx, headY + 1, expr, opts.talking, opts.blink, true);
  }

  g.applyOutline('o');
  return g.build();
}

function buildPortraitFrame(
  id: MainCastSpriteId,
  expr: CustomerExpression,
  talking: boolean
): string[] {
  const g = new PixelGridBuilder(64, 64);
  // Latar bingkai hangat indigo
  g.rect(2, 2, 60, 60, 'n');
  g.rect(4, 4, 56, 56, 'd');

  // Bahu besar close-up
  const cx = 32;
  const cy = 28;
  if (id === 'char_sari') {
    g.ellipse(cx, 57, 22, 14, 'D');
    g.rect(20, 46, 24, 16, 'p');
    g.ellipse(cx, cy, 16, 17, 'q');
    g.ellipse(cx, cy + 1, 12, 13, 'k');
    drawFaceExpressions(g, cx, cy + 1, expr, talking, false);
  } else if (id === 'char_hendra') {
    g.ellipse(cx, 57, 22, 14, 'd');
    g.line(18, 46, 46, 46, 'b');
    g.line(32, 43, 32, 61, 'a');
    g.rect(18, 43, 6, 8, 'm');
    g.rect(40, 43, 6, 8, 'm');
    g.ellipse(cx, cy, 13, 14, 'k');
    g.ellipse(cx, cy - 10, 13, 6, 'm');
    g.rect(18, cy - 8, 4, 8, 'M');
    g.rect(42, cy - 8, 4, 8, 'M');
    drawFaceExpressions(g, cx, cy + 1, expr, talking, false);
    g.line(cx - 5, cy + 4, cx + 5, cy + 4, 'M');
  } else if (id === 'char_mira') {
    g.ellipse(cx, 57, 21, 14, 'n');
    g.line(27, 45, 27, 58, 'c');
    g.line(37, 45, 37, 58, 'c');
    g.line(16, 44, 46, 61, 'W');
    g.ellipse(cx, cy, 13, 14, 'S');
    g.ellipse(cx, cy - 8, 15, 7, 'D');
    g.rect(17, cy - 6, 5, 20, 'D');
    g.rect(42, cy - 6, 5, 20, 'D');
    drawFaceExpressions(g, cx, cy + 1, expr, talking, false);
  } else if (id === 'char_raka') {
    g.ellipse(cx, 57, 22, 14, 't');
    g.rect(16, 52, 32, 4, 'a');
    g.ellipse(cx, cy + 1, 13, 13, 'k');
    g.ellipse(cx, cy - 8, 16, 9, 't');
    g.rect(20, cy - 6, 24, 4, 'c');
    drawFaceExpressions(g, cx, cy + 2, expr, talking, false);
  } else {
    g.ellipse(cx, 57, 23, 14, 'n');
    g.ellipse(cx, cy, 18, 18, 'n');
    g.ellipse(cx, cy - 6, 16, 10, 'd');
    drawFaceExpressions(g, cx, cy + 1, expr, talking, false, true);
  }

  g.applyOutline('o');
  return g.build();
}

const MAIN_IDS: readonly MainCastSpriteId[] = [
  'char_sari',
  'char_hendra',
  'char_mira',
  'char_raka',
  'char_k',
];
const EXPRESSIONS: readonly CustomerExpression[] = ['neutral', 'happy', 'anxious'];

export const MAIN_CHARACTER_SPRITES: SpriteDefinition[] = [];
export const MAIN_PORTRAIT_SPRITES: SpriteDefinition[] = [];

const MAIN_SPRITE_INDEX = new Map<string, SpriteDefinition>();
const PORTRAIT_SPRITE_INDEX = new Map<string, SpriteDefinition>();

for (const id of MAIN_IDS) {
  for (const expr of EXPRESSIONS) {
    const sprite: SpriteDefinition = {
      id: `${id}_${expr}`,
      category: 'character',
      width: 48,
      height: 64,
      paletteMap: { ...CHAR_PALETTE },
      frameDurationsMs: [550, 550, 220, 220],
      frames: [
        buildMainCharacterFrame(id, expr, { breathY: 0, talking: false, blink: false, rainTick: 0 }),
        buildMainCharacterFrame(id, expr, { breathY: 1, talking: false, blink: false, rainTick: 1 }),
        buildMainCharacterFrame(id, expr, { breathY: 0, talking: false, blink: true, rainTick: 0 }),
        buildMainCharacterFrame(id, expr, { breathY: 0, talking: true, blink: false, rainTick: 1 }),
      ],
    };
    MAIN_CHARACTER_SPRITES.push(sprite);
    MAIN_SPRITE_INDEX.set(sprite.id, sprite);

    const portraitId = `portrait_${id.replace('char_', '')}_${expr}`;
    const portrait: SpriteDefinition = {
      id: portraitId,
      category: 'portrait',
      width: 64,
      height: 64,
      paletteMap: { ...CHAR_PALETTE },
      frameDurationsMs: [450, 240],
      frames: [
        buildPortraitFrame(id, expr, false),
        buildPortraitFrame(id, expr, true),
      ],
    };
    MAIN_PORTRAIT_SPRITES.push(portrait);
    PORTRAIT_SPRITE_INDEX.set(portraitId, portrait);
  }
}

export function getMainCharacterSprite(
  customerId: string,
  expression: CustomerExpression = 'neutral'
): SpriteDefinition | null {
  return MAIN_SPRITE_INDEX.get(`${customerId}_${expression}`) ?? null;
}

export function getMainPortraitSprite(
  customerId: string,
  expression: CustomerExpression = 'neutral'
): SpriteDefinition | null {
  if (!customerId.startsWith('char_')) return null;
  const slug = customerId.replace('char_', '');
  return PORTRAIT_SPRITE_INDEX.get(`portrait_${slug}_${expression}`) ?? null;
}
