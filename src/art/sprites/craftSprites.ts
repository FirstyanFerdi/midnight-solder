import { BLUEPRINTS, CraftBlueprint } from '../../data/blueprints';
import { PALETTE } from '../palette';
import { SpriteDefinition } from '../SpriteFactory';
import { PixelGridBuilder } from './pixelBuilder';

const CRAFT_PALETTE: Record<string, string> = {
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

function buildCraftSprite(bp: CraftBlueprint): SpriteDefinition {
  const g = new PixelGridBuilder(16, 16);

  switch (bp.iconKind) {
    case 'RADIO': {
      g.rect(2, 5, 12, 8, 'w');
      g.rect(3, 6, 5, 6, 'W');
      g.rect(9, 7, 4, 2, 'C');
      g.set(10, 10, 'A');
      g.set(12, 10, 'r');
      g.line(12, 2, 13, 5, 'L');
      break;
    }
    case 'LAMP': {
      g.rect(4, 3, 8, 6, 'a');
      g.rect(5, 4, 6, 4, 'A');
      g.rect(7, 9, 2, 3, 'm');
      g.rect(5, 12, 6, 2, 'w');
      g.set(8, 2, 'P');
      break;
    }
    case 'BELL': {
      g.ellipse(8, 7, 4, 4, 'a');
      g.rect(4, 10, 8, 2, 'A');
      g.rect(7, 12, 2, 2, 'r');
      g.rect(7, 2, 2, 2, 'L');
      break;
    }
    case 'FAN': {
      g.ellipse(8, 7, 5, 5, 'm');
      g.ellipse(8, 7, 3, 3, 'c');
      g.set(8, 7, 'P');
      g.rect(7, 12, 2, 2, 'w');
      g.rect(5, 13, 6, 2, 'w');
      break;
    }
    case 'TORCH': {
      g.rect(3, 6, 7, 4, 'g');
      g.rect(10, 5, 3, 6, 'm');
      g.rect(12, 6, 2, 4, 'A');
      g.set(6, 5, 'r');
      break;
    }
    case 'SPEAKER': {
      g.rect(3, 3, 10, 11, 'w');
      g.rect(4, 4, 8, 9, 'W');
      g.ellipse(8, 9, 3, 3, 'n');
      g.set(8, 9, 'L');
      g.set(8, 5, 'C');
      break;
    }
    case 'CLOCK': {
      g.ellipse(8, 8, 5, 5, 'm');
      g.ellipse(8, 8, 3, 3, 'P');
      g.line(8, 8, 8, 6, 'o');
      g.line(8, 8, 10, 8, 'A');
      break;
    }
    case 'CAT_SENSOR': {
      g.rect(3, 6, 10, 7, 'n');
      g.set(4, 4, 'a');
      g.set(11, 4, 'a');
      g.set(6, 9, 'G');
      g.set(10, 9, 'G');
      g.set(8, 11, 'r');
      break;
    }
    case 'THERMO': {
      g.rect(6, 2, 4, 10, 'L');
      g.rect(7, 4, 2, 7, 'R');
      g.ellipse(8, 12, 3, 2, 'r');
      g.set(11, 5, 'C');
      break;
    }
    case 'COMPASS': {
      g.ellipse(8, 8, 5, 5, 'a');
      g.ellipse(8, 8, 3, 3, 'n');
      g.line(6, 10, 10, 6, 'C');
      g.set(10, 6, 'R');
      break;
    }
  }

  g.applyOutline('o');
  return {
    id: bp.spriteId,
    category: 'decor',
    width: 16,
    height: 16,
    paletteMap: CRAFT_PALETTE,
    frames: [g.build()],
  };
}

export const CRAFT_SPRITES: SpriteDefinition[] = BLUEPRINTS.map(buildCraftSprite);

export const CRAFT_SPRITE_BY_ID: Record<string, SpriteDefinition> = CRAFT_SPRITES.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<string, SpriteDefinition>
);
