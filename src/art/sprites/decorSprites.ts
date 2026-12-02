import { DECOR_ITEMS } from '../../data/decorations';
import { PALETTE } from '../palette';
import { SpriteDefinition } from '../SpriteFactory';
import { PixelGridBuilder } from './pixelBuilder';

const DECOR_PALETTE: Record<string, string> = {
  o: PALETTE.outline,
  w: PALETTE.wood2,
  W: PALETTE.wood3,
  a: PALETTE.amber3,
  A: PALETTE.amber4,
  c: PALETTE.cyan3,
  C: PALETTE.cyan4,
  g: PALETTE.emerald2,
  G: PALETTE.emerald3,
  r: PALETTE.coral2,
  R: PALETTE.coral3,
  p: PALETTE.cream3,
  P: PALETTE.cream4,
  m: PALETTE.metal2,
  L: PALETTE.metal3,
  n: PALETTE.indigo2,
  b: PALETTE.indigo3,
};

function buildDecorSprite(item: (typeof DECOR_ITEMS)[number]): SpriteDefinition {
  const g = new PixelGridBuilder(16, 16);
  const cKey =
    item.iconKind === 'PLANT'
      ? 'g'
      : item.iconKind === 'AQUARIUM'
        ? 'c'
        : item.iconKind === 'PLUSH'
          ? 'P'
          : item.iconKind === 'RADIO'
            ? 'w'
            : item.iconKind === 'CLOCK'
              ? 'a'
              : 'b';
  const hiKey =
    item.iconKind === 'PLANT'
      ? 'G'
      : item.iconKind === 'AQUARIUM'
        ? 'C'
        : item.iconKind === 'LAMP'
          ? 'A'
          : 'P';

  if (item.iconKind === 'POSTER') {
    g.rect(3, 2, 10, 12, cKey);
    g.rect(4, 3, 8, 10, 'n');
    g.rect(5, 5, 6, 4, hiKey);
    g.line(5, 11, 10, 11, 'p');
  } else if (item.iconKind === 'PLANT') {
    g.rect(5, 10, 6, 4, 'r');
    g.line(4, 10, 11, 10, 'R');
    g.ellipse(8, 6, 4, 3, cKey);
    g.set(6, 5, hiKey);
    g.set(10, 4, hiKey);
    g.set(8, 3, hiKey);
  } else if (item.iconKind === 'LAMP') {
    g.rect(7, 1, 2, 3, 'm');
    g.ellipse(8, 7, 4, 4, 'a');
    g.ellipse(8, 7, 2, 2, 'A');
    g.rect(6, 12, 4, 2, 'w');
  } else if (item.iconKind === 'RADIO') {
    g.rect(2, 5, 12, 8, 'w');
    g.rect(3, 6, 6, 6, 'W');
    g.rect(10, 7, 3, 2, 'C');
    g.set(11, 11, 'A');
    g.line(12, 2, 13, 5, 'L');
  } else if (item.iconKind === 'AQUARIUM') {
    g.rect(2, 4, 12, 9, 'n');
    g.rect(3, 5, 10, 7, 'c');
    g.line(4, 10, 4, 8, 'G');
    g.line(11, 10, 11, 7, 'G');
    g.rect(6, 7, 2, 1, 'A');
    g.rect(2, 3, 12, 1, 'm');
  } else if (item.iconKind === 'PLUSH') {
    g.ellipse(8, 9, 4, 4, cKey);
    g.set(5, 4, cKey);
    g.set(11, 4, cKey);
    g.set(7, 8, 'o');
    g.set(9, 8, 'o');
    g.set(8, 10, 'r');
  } else if (item.iconKind === 'CLOCK') {
    g.ellipse(8, 8, 5, 5, 'a');
    g.ellipse(8, 8, 3, 3, 'P');
    g.line(8, 8, 8, 6, 'o');
    g.line(8, 8, 10, 8, 'r');
  } else {
    g.rect(6, 3, 4, 3, 'L');
    g.ellipse(8, 9, 3, 4, 'C');
    g.set(8, 9, 'A');
  }

  g.applyOutline('o');
  return {
    id: item.id,
    category: 'decor',
    width: 16,
    height: 16,
    paletteMap: DECOR_PALETTE,
    frames: [g.build()],
  };
}

export const DECOR_SPRITES: SpriteDefinition[] = DECOR_ITEMS.map(buildDecorSprite);

export const DECOR_SPRITE_BY_ID: Record<string, SpriteDefinition> = DECOR_SPRITES.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<string, SpriteDefinition>
);
