import { HEIRLOOMS_BY_ID } from '../../data/heirlooms';
import { HeirloomProgressState } from '../../types/game';
import { PALETTE } from '../palette';
import { SpriteDefinition } from '../SpriteFactory';

export type HeirloomSpriteVariant = 'rusty' | 'partial' | 'polished' | 'curtain';

const BASE_VARIANTS = (
  bodyColor: string,
  trimColor: string,
  glowColor: string
): Record<HeirloomSpriteVariant, Record<string, string>> => ({
  rusty: {
    O: PALETTE.outline,
    B: '#5B341C',
    T: '#7C4727',
    G: '#6B5B4A',
    D: '#1A1C23',
    S: '#71675C',
    K: '#8A4F2B',
  },
  partial: {
    O: PALETTE.outline,
    B: bodyColor,
    T: '#A1622E',
    G: PALETTE.amber2,
    D: PALETTE.indigo0,
    S: '#94A3B8',
    K: '#9C6B3B',
  },
  polished: {
    O: PALETTE.outline,
    B: bodyColor,
    T: trimColor,
    G: glowColor,
    D: PALETTE.indigo1,
    S: PALETTE.cream3,
    K: PALETTE.amber4,
  },
  curtain: {
    O: PALETTE.outline,
    B: '#7A1C33',
    T: '#A82647',
    G: PALETTE.amber4,
    D: '#521223',
    S: '#9A2541',
    K: PALETTE.amber3,
  },
});

const CURTAIN_GRID: readonly string[] = [
  '................',
  '...OOOOOOOOOO...',
  '..OOBBTTTTBBOO..',
  '.OOBTTTTTTTTBOO.',
  '.OBTTBBBBBBTTBO.',
  '.OBTBBGGGGGBBBO.',
  '.OBTBBDGGGDBBBO.',
  '.OBBBTTTTTTBBBO.',
  '.OBTTTTTTTTTTBO.',
  '.OOBBSSSSSSBBOO.',
  '.ODBBBBTTBBBBDO.',
  '.ODBBTTTTTTBBDO.',
  '.ODBBBBBBBBBBDO.',
  '..OOKKKKKKKKOO..',
  '..OOOOOOOOOOOO..',
  '................',
];

export const HEIRLOOM_RADIO_SULTAN_SPRITE: SpriteDefinition = {
  id: 'heirloom_sprite_radio_sultan',
  category: 'device',
  width: 16,
  height: 16,
  frames: [
    [
      '................',
      '....OO....OO....',
      '..OOOBBBBBBOOO..',
      '.OBBBBBBBBBBBBO.',
      '.OBTTTTTTTTTTBO.',
      '.OBTDDDDDDDDTBO.',
      '.OBTDGGGGGGDTBO.',
      '.OBTDDDDDDDDTBO.',
      '.OBTSSSSSSSSSTO.',
      '.OBTSKSSSSSKSTO.',
      '.OBTSSSSSSSSSTO.',
      '.OBTTTTTTTTTTBO.',
      '.OOBBBBBBBBBBOO.',
      '..OOKK....KKOO..',
      '................',
      '................',
    ],
    CURTAIN_GRID,
  ],
  paletteMap: BASE_VARIANTS('#784523', PALETTE.amber2, PALETTE.amber4).polished,
  variants: BASE_VARIANTS('#784523', PALETTE.amber2, PALETTE.amber4),
};

export const HEIRLOOM_MESIN_JAHIT_SPRITE: SpriteDefinition = {
  id: 'heirloom_sprite_mesin_jahit',
  category: 'device',
  width: 16,
  height: 16,
  frames: [
    [
      '................',
      '........OOOOO...',
      '..OOOOOOBBBBO...',
      '.OBTBBBBBBBBOO..',
      '.OBGGGBBBBBBTBO.',
      '.OBBBBO..OOOBBO.',
      '..OSSO......OBO.',
      '...OO.......OBO.',
      '....S.......OBO.',
      '..OSSSSSSSSSBBO.',
      '.OBBTTTTTTTTBBO.',
      '.OBBBBBBBBBBBBO.',
      '.OOKKKKKKKKKKOO.',
      '................',
      '................',
      '................',
    ],
    CURTAIN_GRID,
  ],
  paletteMap: BASE_VARIANTS('#273043', PALETTE.amber3, PALETTE.cream4).polished,
  variants: BASE_VARIANTS('#273043', PALETTE.amber3, PALETTE.cream4),
};

export const HEIRLOOM_PROYEKTOR_SPRITE: SpriteDefinition = {
  id: 'heirloom_sprite_proyektor',
  category: 'device',
  width: 16,
  height: 16,
  frames: [
    [
      '................',
      '.OOOOO....OOOOO.',
      'OSSSSSO..OSSSSSO',
      'OSDDDSO..OSDDDSO',
      '.OOOOO....OOOOO.',
      '..OOBBBBBBBBOO..',
      '.OBBTTTTTTTTBBO.',
      'OGGOBBDDDDDBBBO.',
      'OGGOBBDGGGDBBBO.',
      '.OOOBBDDDDDBBBO.',
      '..OBBBBBBBBBBBO.',
      '..OOBBSSSSSBBOO.',
      '...OOKK..KKOO...',
      '................',
      '................',
      '................',
    ],
    CURTAIN_GRID,
  ],
  paletteMap: BASE_VARIANTS('#475569', PALETTE.cyan2, PALETTE.cyan4).polished,
  variants: BASE_VARIANTS('#475569', PALETTE.cyan2, PALETTE.cyan4),
};

export const HEIRLOOM_GRAMOFON_SPRITE: SpriteDefinition = {
  id: 'heirloom_sprite_gramofon',
  category: 'device',
  width: 16,
  height: 16,
  frames: [
    [
      '.......OOOOOO...',
      '......OGGGGGGO..',
      '.....OGGTTTTGGO.',
      '....OGGDDDDDDGO.',
      '.....OOTTTTTGO..',
      '.......OOTTOO...',
      '........OSSO....',
      '..OOOOOOOSSOOO..',
      '.OBBDDDDDDDDBBO.',
      '.OBBDDDDGGGDBBO.',
      '.OBTTTTTTTTTTBO.',
      '.OBBBBBBBBBBBBO.',
      '.OOKKKKKKKKKKOO.',
      '................',
      '................',
      '................',
    ],
    CURTAIN_GRID,
  ],
  paletteMap: BASE_VARIANTS('#6B3820', PALETTE.amber3, PALETTE.amber4).polished,
  variants: BASE_VARIANTS('#6B3820', PALETTE.amber3, PALETTE.amber4),
};

export const HEIRLOOM_KAMERA_SPRITE: SpriteDefinition = {
  id: 'heirloom_sprite_kamera',
  category: 'device',
  width: 16,
  height: 16,
  frames: [
    [
      '................',
      '....OOOOOOOO....',
      '...OSSSSSSSSO...',
      '..OBBBBBBBBBBO..',
      '..OBTTSSSSSTBO..',
      '..OBTSDDDDSTBO..',
      '.OOOBSDGGDSBOOO.',
      '.OBBSSDGGDSSBBO.',
      '.OBBTTTTTTTTBBO.',
      '.OBBBSSSSSSBBBO.',
      '.OBBBBBBBBBBBBO.',
      '..OOKKKKKKKKOO..',
      '................',
      '................',
      '................',
      '................',
    ],
    CURTAIN_GRID,
  ],
  paletteMap: BASE_VARIANTS('#292524', '#A8A29E', PALETTE.cyan4).polished,
  variants: BASE_VARIANTS('#292524', '#A8A29E', PALETTE.cyan4),
};

export const HEIRLOOM_JAM_LONCENG_SPRITE: SpriteDefinition = {
  id: 'heirloom_sprite_jam_lonceng',
  category: 'device',
  width: 16,
  height: 16,
  frames: [
    [
      '................',
      '..OOOO....OOOO..',
      '.OGGGGO..OGGGGO.',
      '..OOOO.OO.OOOO..',
      '...OOBBTTBBOO...',
      '..OBBSSSSSSBBO..',
      '..OBSGGGGGGSBO..',
      '..OBSGDDDDGSBO..',
      '..OBSGDDDDGSBO..',
      '..OBSGGGGGGSBO..',
      '..OBBSSSSSSBBO..',
      '..OOBBTTTTBBOO..',
      '...OOKK..KKOO...',
      '................',
      '................',
      '................',
    ],
    CURTAIN_GRID,
  ],
  paletteMap: BASE_VARIANTS('#854D0E', PALETTE.amber3, PALETTE.cream4).polished,
  variants: BASE_VARIANTS('#854D0E', PALETTE.amber3, PALETTE.cream4),
};

export const HEIRLOOM_SPRITE_BY_ID: Record<string, SpriteDefinition> = {
  heirloom_radio_sultan_1962: HEIRLOOM_RADIO_SULTAN_SPRITE,
  heirloom_mesin_jahit_antik: HEIRLOOM_MESIN_JAHIT_SPRITE,
  heirloom_proyektor_8mm: HEIRLOOM_PROYEKTOR_SPRITE,
  heirloom_gramofon_kayu: HEIRLOOM_GRAMOFON_SPRITE,
  heirloom_kamera_lipat: HEIRLOOM_KAMERA_SPRITE,
  heirloom_jam_berlonceng: HEIRLOOM_JAM_LONCENG_SPRITE,
};

export const ALL_HEIRLOOM_SPRITES: readonly SpriteDefinition[] = Object.values(
  HEIRLOOM_SPRITE_BY_ID
);

export function getHeirloomSpriteVisualState(
  progress?: HeirloomProgressState
): {
  variant: HeirloomSpriteVariant;
  frame: number;
  progressRatio: number;
  stageTier: number;
} {
  if (!progress) {
    return { variant: 'rusty', frame: 0, progressRatio: 0, stageTier: 0 };
  }
  const spec = HEIRLOOMS_BY_ID[progress.heirloomId];
  const total = Math.max(1, spec?.stages.length ?? 6);
  const doneCount = Math.min(total, progress.stageScores.length);
  const ratio = Math.min(1, doneCount / total);

  if (progress.status === 'COMPLETED' && !progress.curtainLifted) {
    return { variant: 'curtain', frame: 1, progressRatio: 1, stageTier: total };
  }
  if (progress.status === 'COMPLETED') {
    return { variant: 'polished', frame: 0, progressRatio: 1, stageTier: total };
  }
  if (ratio >= 0.4) {
    return { variant: 'partial', frame: 0, progressRatio: ratio, stageTier: doneCount };
  }
  return { variant: 'rusty', frame: 0, progressRatio: ratio, stageTier: doneCount };
}
