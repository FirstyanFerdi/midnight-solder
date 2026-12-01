import { PALETTE } from '../palette';
import { SpriteDefinition } from '../SpriteFactory';

export const PROP_PARCEL_BOX_SPRITE: SpriteDefinition = {
  id: 'prop_parcel_box',
  category: 'prop',
  width: 20,
  height: 14,
  paletteMap: {
    o: PALETTE.outline,
    w: PALETTE.wood2,
    l: PALETTE.wood3,
    h: PALETTE.wood4,
    t: PALETTE.cream3,
    s: PALETTE.cream2,
    r: PALETTE.coral2,
  },
  variants: {
    urgent: {
      r: PALETTE.amber3,
      t: PALETTE.cyan3,
    },
  },
  frames: [
    [
      '..oooooooooooooooo..',
      '.ohhhhhhhtthhhhhhlo.',
      'ohlllllllssllllllllo',
      'ooollllllllllllllloo',
      'owwttttttttttttttwwo',
      'owwsssssssssssssswwo',
      'owwwwwwwwsswwwwwwwwo',
      'owwrrwwwwsswwwwwwwwo',
      'owwwwwwwwsswwwwwwwwo',
      'owwwwwwwwwwwwwwwwwwo',
      'owwwwwwwwwwwwwwwwwwo',
      'oowwwwwwwwwwwwwwwwoo',
      '.oooooooooooooooooo.',
      '....................',
    ],
  ],
};

export const PROP_COFFEE_MUG_SPRITE: SpriteDefinition = {
  id: 'prop_coffee_mug',
  category: 'prop',
  width: 14,
  height: 12,
  paletteMap: {
    o: PALETTE.outline,
    c: PALETTE.cream3,
    w: PALETTE.cream4,
    s: PALETTE.cream1,
    d: PALETTE.wood1,
    m: PALETTE.wood2,
  },
  variants: {
    cold: {
      c: PALETTE.indigo4,
      w: PALETTE.cream2,
    },
  },
  frames: [
    [
      '.oooooooooo...',
      'owccccccccso..',
      'ocddddddddso..',
      'owmmmmmmmmsooo',
      'occcccccccso.o',
      'owccccccccsoco',
      'occcccccccso.o',
      'ossssssssssooo',
      'osssssssssso..',
      '.osssssssso...',
      '..oooooooo....',
      '..............',
    ],
  ],
};

export const PROP_STICKY_NOTE_SPRITE: SpriteDefinition = {
  id: 'prop_sticky_note',
  category: 'prop',
  width: 16,
  height: 16,
  paletteMap: {
    o: PALETTE.outline,
    a: PALETTE.amber3,
    h: PALETTE.amber4,
    s: PALETTE.amber2,
    r: PALETTE.coral2,
    i: PALETTE.indigo2,
  },
  variants: {
    weekend: {
      a: PALETTE.cyan3,
      h: PALETTE.cyan4,
      s: PALETTE.cyan2,
    },
  },
  frames: [
    [
      '.......oo.......',
      '......orro......',
      '.oooooooooooooo.',
      '.ohhhhhhhhhhhho.',
      '.ohaaaaaaaaaaao.',
      '.ohaaiiiiaaaaao.',
      '.ohaaaaaaaaaaao.',
      '.ohaaiiiiiiaaao.',
      '.ohaaaaaaaaaaao.',
      '.ohaaaiiiiaaaao.',
      '.ohaaaaaaaaaaao.',
      '.ohaaaaaaaaasso.',
      '.oaasssssssssoo.',
      '..oossssssssoo..',
      '....oooooooooo..',
      '................',
    ],
  ],
};

export const PROP_COMPONENT_JAR_SPRITE: SpriteDefinition = {
  id: 'prop_component_jar',
  category: 'prop',
  width: 14,
  height: 18,
  paletteMap: {
    o: PALETTE.outline,
    m: PALETTE.metal2,
    l: PALETTE.metal3,
    g: PALETTE.cyan1,
    h: PALETTE.cyan3,
    a: PALETTE.amber3,
    e: PALETTE.emerald3,
    c: PALETTE.coral2,
  },
  variants: {
    resistors: {
      a: PALETTE.coral2,
      e: PALETTE.amber3,
    },
  },
  frames: [
    [
      '...oooooooo...',
      '..olmmmmmmmo..',
      '..olmmmmmmmo..',
      '...oooooooo...',
      '..oggggggggo..',
      '.ohgggggggggo.',
      '.ohgggggggggo.',
      '.ohggeeeegggo.',
      '.ohggaaaaeggo.',
      '.ohggccaaeggo.',
      '.ohggeeeegggo.',
      '.ohggaaaacggo.',
      '.ohggccccgggo.',
      '.oggggggggggo.',
      '.oggggggggggo.',
      '..oooooooooo..',
      '..............',
      '..............',
    ],
  ],
};

export const COUNTER_SPRITES: readonly SpriteDefinition[] = [
  PROP_PARCEL_BOX_SPRITE,
  PROP_COFFEE_MUG_SPRITE,
  PROP_STICKY_NOTE_SPRITE,
  PROP_COMPONENT_JAR_SPRITE,
];
