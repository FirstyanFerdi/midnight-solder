import { GENERIC_CUSTOMERS, NOSTALGIA_CUSTOMER_PROFILE } from '../../data/customers';
import { PALETTE } from '../palette';
import { SpriteDefinition, composeSpriteLayers } from '../SpriteFactory';
import { PixelGridBuilder } from './pixelBuilder';

const SKIN_SHADES = [PALETTE.skin2, PALETTE.skin3, PALETTE.skin4];
const HAIR_SHADES = [PALETTE.wood0, PALETTE.wood1, PALETTE.indigo1, PALETTE.metal2, PALETTE.wood2];

function hashCustomerId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i += 1) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildBodyLayer(skinColor: string): SpriteDefinition {
  const g = new PixelGridBuilder(48, 64);
  g.rect(21, 28, 6, 6, 'k');
  g.ellipse(24, 19, 9, 10, 'k');
  g.rect(20, 17, 2, 2, 'o');
  g.rect(26, 17, 2, 2, 'o');
  g.line(22, 23, 26, 23, 'o');
  g.applyOutline('o');
  return {
    id: 'mod_body',
    category: 'character',
    width: 48,
    height: 64,
    paletteMap: { o: PALETTE.outline, k: skinColor },
    frames: [g.build()],
  };
}

function buildOutfitLayer(
  style: number,
  coatColor: string,
  accentColor: string
): SpriteDefinition {
  const g = new PixelGridBuilder(48, 64);
  g.ellipse(24, 44, 14, 15, 'c');
  g.rect(10, 40, 28, 23, 'c');

  if (style === 0) {
    // Jaket kerah + ritsleting
    g.line(24, 33, 24, 62, 'a');
    g.rect(18, 30, 12, 4, 'a');
  } else if (style === 1) {
    // Rompi kerja berkantong
    g.rect(15, 34, 18, 28, 'a');
    g.rect(17, 46, 5, 5, 'c');
    g.rect(26, 46, 5, 5, 'c');
  } else if (style === 2) {
    // Jas hujan berstrip horizontal
    g.rect(11, 48, 26, 3, 'a');
    g.rect(19, 29, 10, 5, 'c');
  } else {
    // Kardigan hangat berlapis kemeja dalam
    g.rect(20, 34, 8, 28, 'p');
    g.rect(18, 44, 2, 2, 'a');
    g.rect(18, 50, 2, 2, 'a');
  }
  g.applyOutline('o');
  return {
    id: `mod_outfit_${style}`,
    category: 'character',
    width: 48,
    height: 64,
    paletteMap: {
      o: PALETTE.outline,
      c: coatColor,
      a: accentColor,
      p: PALETTE.cream3,
    },
    frames: [g.build()],
  };
}

function buildHairLayer(style: number, hairColor: string): SpriteDefinition {
  const g = new PixelGridBuilder(48, 64);
  if (style === 0) {
    // Cepak rapi
    g.ellipse(24, 12, 9, 4, 'h');
  } else if (style === 1) {
    // Belah pinggir agak bervolume
    g.ellipse(24, 12, 10, 5, 'h');
    g.rect(15, 12, 3, 6, 'h');
  } else if (style === 2) {
    // Rambut bob sebahu
    g.ellipse(24, 12, 10, 5, 'h');
    g.rect(13, 13, 4, 14, 'h');
    g.rect(31, 13, 4, 14, 'h');
  } else if (style === 3) {
    // Sanggul kecil atas
    g.ellipse(24, 12, 9, 4, 'h');
    g.ellipse(24, 7, 5, 4, 'h');
  } else {
    // Ikat samping / rambut panjang belakang
    g.ellipse(24, 13, 10, 5, 'h');
    g.rect(31, 14, 5, 16, 'h');
  }
  g.applyOutline('o');
  return {
    id: `mod_hair_${style}`,
    category: 'character',
    width: 48,
    height: 64,
    paletteMap: { o: PALETTE.outline, h: hairColor },
    frames: [g.build()],
  };
}

function buildAccessoryLayer(style: number, accentColor: string): SpriteDefinition {
  const g = new PixelGridBuilder(48, 64);
  if (style === 1) {
    // Kacamata retro
    g.rect(18, 16, 5, 4, 'g');
    g.rect(25, 16, 5, 4, 'g');
    g.line(23, 17, 25, 17, 'o');
  } else if (style === 2) {
    // Syal hangat di leher
    g.rect(17, 29, 14, 5, 'a');
    g.rect(26, 33, 4, 9, 'a');
  } else if (style === 3) {
    // Tas selempang
    g.line(15, 34, 32, 54, 'a');
    g.rect(28, 49, 7, 9, 'w');
  } else if (style === 4) {
    // Topi kupluk / topi petugas
    g.ellipse(24, 11, 10, 5, 'a');
    g.rect(15, 12, 20, 2, 'o');
  } else {
    // Pin bengkel kecil di dada
    g.rect(28, 39, 3, 3, 'a');
  }
  g.applyOutline('o');
  return {
    id: `mod_acc_${style}`,
    category: 'character',
    width: 48,
    height: 64,
    paletteMap: {
      o: PALETTE.outline,
      a: accentColor,
      g: PALETTE.cyan3,
      w: PALETTE.wood2,
    },
    frames: [g.build()],
  };
}

const GENERIC_SPRITE_INDEX = new Map<string, SpriteDefinition>();
export const GENERIC_CHARACTER_SPRITES: SpriteDefinition[] = [];

const ALL_GENERIC_PROFILES = [...GENERIC_CUSTOMERS, NOSTALGIA_CUSTOMER_PROFILE];

for (let idx = 0; idx < ALL_GENERIC_PROFILES.length; idx += 1) {
  const profile = ALL_GENERIC_PROFILES[idx];
  const h = hashCustomerId(profile.id);
  const skin = SKIN_SHADES[(h + idx) % SKIN_SHADES.length];
  const hairColor = HAIR_SHADES[(h >>> 3) % HAIR_SHADES.length];
  const outfitStyle = (idx + (h & 3)) % 4;
  const hairStyle = (idx + ((h >>> 2) & 3)) % 5;
  const accStyle = (idx + ((h >>> 4) & 3)) % 5;

  const baseFrame = composeSpriteLayers(profile.id, 'character', [
    buildOutfitLayer(outfitStyle, profile.coatColor, profile.accentColor),
    buildBodyLayer(skin),
    buildHairLayer(hairStyle, hairColor),
    buildAccessoryLayer(accStyle, profile.accentColor),
  ]);

  // Tambah frame bicara sederhana (geser mulut 1px di frame kedua)
  const talkRows = [...baseFrame.frames[0]];
  const mouthRow = talkRows[23];
  if (mouthRow) {
    talkRows[23] = `${mouthRow.slice(0, 23)}oo${mouthRow.slice(25)}`;
  }

  const sprite: SpriteDefinition = {
    ...baseFrame,
    frameDurationsMs: [650, 240],
    frames: [baseFrame.frames[0], talkRows],
  };

  GENERIC_CHARACTER_SPRITES.push(sprite);
  GENERIC_SPRITE_INDEX.set(profile.id, sprite);
}

export function getGenericCustomerSprite(customerId: string): SpriteDefinition {
  return (
    GENERIC_SPRITE_INDEX.get(customerId) ?? GENERIC_CHARACTER_SPRITES[0]
  );
}
