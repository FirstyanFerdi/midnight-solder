import { PALETTE } from '../palette';
import { SpriteDefinition } from '../SpriteFactory';
import { PixelGridBuilder } from './pixelBuilder';

const CAT_PALETTE: Record<string, string> = {
  o: PALETTE.outline,
  f: PALETTE.amber2, // bulu oranye kampung
  F: PALETTE.amber3, // sorotan hangat
  d: PALETTE.wood2,  // belang oranye tua
  c: PALETTE.cream3, // perut & ujung kaki krem
  e: PALETTE.indigo0, // mata / garis
  y: PALETTE.amber4, // mata bersinar saat blackout
  r: PALETTE.coral2, // hidung/mulut/hati
};

function makeSleepFrame(breathY: number): string[] {
  const g = new PixelGridBuilder(32, 24);
  // Tubuh melingkar 2-frame napas pelan
  g.ellipse(15, 17, 9, 5 - breathY, 'f');
  g.ellipse(15, 18, 6, 3 - breathY, 'c');
  g.line(12, 13 + breathY, 15, 15, 'd');
  g.line(17, 13 + breathY, 19, 15, 'd');
  // Kepala di kiri
  g.ellipse(9, 15 + breathY, 5, 4, 'f');
  g.line(5, 10 + breathY, 7, 12 + breathY, 'f'); // Telinga
  g.line(11, 10 + breathY, 13, 12 + breathY, 'f');
  g.line(7, 15 + breathY, 10, 15 + breathY, 'e'); // Mata terpejam
  // Ekor melingkar kanan
  g.rect(22, 17, 5, 2, 'd');
  g.applyOutline('o');
  return g.build();
}

function makeSitFrame(
  opts: {
    eyes: 'normal' | 'squint' | 'wide';
    tailUp: number;
    stretch?: boolean;
    groom?: boolean;
    walkStep?: number;
  }
): string[] {
  const g = new PixelGridBuilder(32, 24);
  if (opts.stretch) {
    // Pose meregang ke depan
    g.ellipse(17, 16, 8, 4, 'f');
    g.rect(7, 18, 8, 3, 'c');
    g.rect(22, 16, 3, 5, 'f');
    g.ellipse(10, 14, 5, 4, 'f');
    g.rect(24, 9, 2, 7, 'd');
  } else if (opts.walkStep !== undefined) {
    // Pose berjalan
    const off = opts.walkStep % 2 === 0 ? 1 : -1;
    g.rect(9, 12, 13, 6, 'f');
    g.rect(12, 12, 2, 3, 'd');
    g.rect(17, 12, 2, 3, 'd');
    g.rect(10 + off, 18, 2, 4, 'c');
    g.rect(14 - off, 18, 2, 4, 'f');
    g.rect(19 + off, 18, 2, 4, 'c');
    g.ellipse(9, 10, 5, 4, 'f');
    g.rect(22, 9 + opts.tailUp, 3, 4, 'd');
  } else {
    // Duduk / Groom / Watch Rain / Startled / Purr
    g.ellipse(15, 16, 6, 6, 'f');
    g.rect(12, 16, 5, 5, 'c');
    g.rect(10, 20, 3, 2, 'c');
    g.rect(16, 20, 3, 2, 'c');
    g.line(18, 14, 20, 14, 'd');
    // Kepala
    g.ellipse(13, 9, 5, 4, 'f');
    g.rect(9, 4, 2, 3, 'f');
    g.rect(15, 4, 2, 3, 'f');
    g.set(10, 5, 'r');
    g.set(16, 5, 'r');
    if (opts.groom) {
      g.rect(9, 13, 3, 3, 'c'); // Kaki terangkat menjilat
    }
    // Ekor
    g.rect(21, 14 + opts.tailUp, 2, 6, 'd');
    g.set(22, 13 + opts.tailUp, 'F');
  }

  // Mata & hidung
  const hx = opts.stretch ? 10 : opts.walkStep !== undefined ? 9 : 13;
  const hy = opts.stretch ? 14 : opts.walkStep !== undefined ? 10 : 9;
  if (opts.eyes === 'squint') {
    g.line(hx - 3, hy, hx - 1, hy, 'e');
    g.line(hx + 1, hy, hx + 3, hy, 'e');
  } else if (opts.eyes === 'wide') {
    g.rect(hx - 3, hy - 1, 2, 2, 'y');
    g.rect(hx + 1, hy - 1, 2, 2, 'y');
  } else {
    g.set(hx - 2, hy, 'y');
    g.set(hx + 2, hy, 'y');
  }
  g.set(hx, hy + 2, 'r');

  g.applyOutline('o');
  return g.build();
}

export const CAT_BAUT_SPRITE: SpriteDefinition = {
  id: 'cat_baut',
  category: 'cat',
  width: 32,
  height: 24,
  paletteMap: CAT_PALETTE,
  variants: {
    blackout: {
      o: PALETTE.outline,
      f: PALETTE.indigo0,
      F: PALETTE.indigo0,
      d: PALETTE.indigo0,
      c: PALETTE.indigo0,
      e: PALETTE.indigo0,
      r: PALETTE.indigo0,
      y: PALETTE.amber4, // Hanya mata kecilnya bersinar saat listrik padam!
    },
  },
  frameDurationsMs: [650, 650, 550, 600, 480, 450, 450, 260, 420, 280, 280],
  // 0-1: SLEEP, 2: IDLE_SIT, 3: STRETCH, 4: GROOM, 5-6: WATCH_RAIN, 7: STARTLED, 8: PURR, 9-10: WALK
  frames: [
    makeSleepFrame(0),
    makeSleepFrame(1),
    makeSitFrame({ eyes: 'normal', tailUp: 0 }),
    makeSitFrame({ eyes: 'squint', tailUp: -1, stretch: true }),
    makeSitFrame({ eyes: 'squint', tailUp: 1, groom: true }),
    makeSitFrame({ eyes: 'normal', tailUp: -2 }),
    makeSitFrame({ eyes: 'normal', tailUp: 1 }),
    makeSitFrame({ eyes: 'wide', tailUp: -3 }),
    makeSitFrame({ eyes: 'squint', tailUp: -1 }),
    makeSitFrame({ eyes: 'normal', tailUp: 0, walkStep: 0 }),
    makeSitFrame({ eyes: 'normal', tailUp: -1, walkStep: 1 }),
  ],
};
