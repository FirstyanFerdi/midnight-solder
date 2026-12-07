import { PALETTE } from '../art/palette';
import { SpriteDefinition } from '../art/SpriteFactory';
import { PixelGridBuilder } from '../art/sprites/pixelBuilder';
import { COSMETICS_BY_ID } from '../data/cosmetics';
import { EquippedCosmetics, WorkbenchTool } from '../types/game';

export function buildTechnicianPortraitSprite(equipped: EquippedCosmetics): SpriteDefinition {
  const g = new PixelGridBuilder(24, 24);

  const hairTag = COSMETICS_BY_ID[equipped.hair]?.styleTag ?? 'MESSY';
  const jacketTag = COSMETICS_BY_ID[equipped.jacket]?.styleTag ?? 'DENIM';
  const hatTag = COSMETICS_BY_ID[equipped.hat]?.styleTag ?? 'NONE';
  const accTag = COSMETICS_BY_ID[equipped.accessory]?.styleTag ?? 'NONE';

  // Bahu & Jaket
  g.rect(5, 16, 14, 7, 'j');
  if (jacketTag === 'APRON') {
    g.rect(7, 16, 10, 7, 'a');
  } else if (jacketTag === 'FLANNEL') {
    g.line(7, 17, 17, 17, 'w');
    g.line(9, 16, 9, 22, 'w');
    g.line(15, 16, 15, 22, 'w');
  } else if (jacketTag === 'LAB') {
    g.rect(6, 16, 12, 7, 'c');
    g.rect(10, 17, 4, 6, 'j');
  }

  // Leher & Kepala
  g.rect(10, 14, 4, 3, 's');
  g.ellipse(12, 10, 5, 5, 's');

  // Mata & Senyum ramah
  g.set(10, 10, 'o');
  g.set(14, 10, 'o');
  g.line(11, 13, 13, 13, 'o');

  // Gaya Rambut
  if (hairTag === 'BOB') {
    g.ellipse(12, 7, 6, 3, 'h');
    g.rect(6, 8, 2, 7, 'h');
    g.rect(16, 8, 2, 7, 'h');
  } else if (hairTag === 'PONY') {
    g.ellipse(12, 6, 5, 3, 'h');
    g.rect(16, 7, 3, 6, 'h');
  } else if (hairTag === 'CURLY') {
    g.ellipse(12, 6, 6, 3, 'h');
    g.set(6, 8, 'h');
    g.set(18, 8, 'h');
  } else if (hairTag === 'NEAT') {
    g.rect(7, 5, 10, 3, 'h');
  } else {
    g.rect(7, 5, 10, 3, 'h');
    g.set(8, 4, 'h');
    g.set(13, 4, 'h');
  }

  // Topi
  if (hatTag === 'CAP') {
    g.rect(6, 3, 12, 4, 't');
    g.rect(14, 5, 5, 2, 't');
  } else if (hatTag === 'BEANIE') {
    g.ellipse(12, 5, 6, 3, 't');
    g.rect(6, 6, 12, 2, 't');
  } else if (hatTag === 'VISOR') {
    g.rect(6, 6, 13, 2, 'p');
  } else if (hatTag === 'BERET') {
    g.ellipse(11, 4, 6, 2, 't');
  } else if (hatTag === 'CAT') {
    g.set(8, 3, 'a');
    g.set(8, 4, 'a');
    g.set(16, 3, 'a');
    g.set(16, 4, 'a');
  }

  // Aksesori
  if (accTag === 'GLASSES') {
    g.rect(9, 9, 3, 3, 'p');
    g.rect(13, 9, 3, 3, 'p');
    g.set(12, 10, 'p');
  } else if (accTag === 'LOUPE') {
    g.rect(13, 8, 3, 3, 'a');
    g.set(14, 9, 'c');
  } else if (accTag === 'HEADBAND') {
    g.rect(7, 6, 10, 2, 'a');
  } else if (accTag === 'SCARF') {
    g.rect(8, 15, 8, 3, 'r');
  } else if (accTag === 'PIN') {
    g.rect(14, 18, 2, 2, 'a');
  }

  return {
    id: 'technician_custom_portrait',
    category: 'character',
    width: 24,
    height: 24,
    paletteMap: {
      o: PALETTE.outline,
      s: PALETTE.skin3,
      h: equipped.hairColor || '#252B3B',
      j: equipped.jacketColor || '#2B5B84',
      t: equipped.hatColor || '#F5A623',
      a: PALETTE.amber3,
      c: PALETTE.cream4,
      p: PALETTE.cyan3,
      r: PALETTE.coral2,
      w: PALETTE.wood3,
    },
    frames: [g.build()],
  };
}

export function reorderToolLayout(
  layout: readonly WorkbenchTool[],
  index: number,
  direction: 'LEFT' | 'RIGHT'
): WorkbenchTool[] {
  const next = [...layout];
  const target = direction === 'LEFT' ? index - 1 : index + 1;
  if (index < 0 || index >= next.length || target < 0 || target >= next.length) {
    return next;
  }
  const tmp = next[index];
  next[index] = next[target];
  next[target] = tmp;
  return next;
}
