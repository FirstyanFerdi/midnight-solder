/**
 * Palet warna resmi Korslet Kenangan (Hi-Bit Pixel Art).
 * Aturan shading: bayangan condong ke Midnight Rain Indigo (#0F1423),
 * highlight condong ke Warm Amber Glow (#F5A623) atau Soft Paper Cream (#EAE4D3).
 */

export interface ColorRamp {
  id: string;
  name: string;
  baseHex: string;
  shades: readonly [string, string, string, string, string]; // [darkest shadow -> bright highlight]
}

export const OFFICIAL_RAMPS: Record<string, ColorRamp> = {
  indigo: {
    id: 'indigo',
    name: 'Midnight Rain Indigo',
    baseHex: '#0F1423',
    shades: ['#080B14', '#0F1423', '#19223B', '#28365C', '#415585'],
  },
  amber: {
    id: 'amber',
    name: 'Warm Amber Glow',
    baseHex: '#F5A623',
    shades: ['#4D2D18', '#8F5319', '#C87D1C', '#F5A623', '#FFE099'],
  },
  teal: {
    id: 'teal',
    name: 'Cutting Mat Teal',
    baseHex: '#1A3B3A',
    shades: ['#0E2226', '#1A3B3A', '#265855', '#397B74', '#5CA89B'],
  },
  emerald: {
    id: 'emerald',
    name: 'Classic Emerald PCB',
    baseHex: '#1E5631',
    shades: ['#102A22', '#1E5631', '#2B7A45', '#44A35F', '#7CD689'],
  },
  cyan: {
    id: 'cyan',
    name: 'CRT Phosphor Cyan',
    baseHex: '#4EF0D0',
    shades: ['#134A54', '#21878A', '#32C0B5', '#4EF0D0', '#C2FFF1'],
  },
  coral: {
    id: 'coral',
    name: 'Burnt Coral Red',
    baseHex: '#E05A47',
    shades: ['#521C29', '#942F36', '#E05A47', '#F28666', '#FFC4A8'],
  },
  cream: {
    id: 'cream',
    name: 'Soft Paper Cream',
    baseHex: '#EAE4D3',
    shades: ['#5C574F', '#8F897D', '#C2BCAE', '#EAE4D3', '#FFFDF5'],
  },
  wood: {
    id: 'wood',
    name: 'Workshop Wood & Copper',
    baseHex: '#6E472B',
    shades: ['#291918', '#4A2E20', '#6E472B', '#9B6B43', '#D49E6A'],
  },
  metal: {
    id: 'metal',
    name: 'Solder & Steel Neutral',
    baseHex: '#7A879C',
    shades: ['#2A3245', '#4B566E', '#7A879C', '#ADB8CC', '#E2E8F5'],
  },
  skin: {
    id: 'skin',
    name: 'Warm Citizen Skintone',
    baseHex: '#D19A72',
    shades: ['#5E3A2F', '#8C5942', '#B57B56', '#D19A72', '#F0C7A3'],
  },
} as const;

export const PALETTE = {
  outline: '#0B0F1A',
  indigo0: OFFICIAL_RAMPS.indigo.shades[0],
  indigo1: OFFICIAL_RAMPS.indigo.shades[1],
  indigo2: OFFICIAL_RAMPS.indigo.shades[2],
  indigo3: OFFICIAL_RAMPS.indigo.shades[3],
  indigo4: OFFICIAL_RAMPS.indigo.shades[4],

  amber0: OFFICIAL_RAMPS.amber.shades[0],
  amber1: OFFICIAL_RAMPS.amber.shades[1],
  amber2: OFFICIAL_RAMPS.amber.shades[2],
  amber3: OFFICIAL_RAMPS.amber.shades[3],
  amber4: OFFICIAL_RAMPS.amber.shades[4],

  teal0: OFFICIAL_RAMPS.teal.shades[0],
  teal1: OFFICIAL_RAMPS.teal.shades[1],
  teal2: OFFICIAL_RAMPS.teal.shades[2],
  teal3: OFFICIAL_RAMPS.teal.shades[3],
  teal4: OFFICIAL_RAMPS.teal.shades[4],

  emerald0: OFFICIAL_RAMPS.emerald.shades[0],
  emerald1: OFFICIAL_RAMPS.emerald.shades[1],
  emerald2: OFFICIAL_RAMPS.emerald.shades[2],
  emerald3: OFFICIAL_RAMPS.emerald.shades[3],
  emerald4: OFFICIAL_RAMPS.emerald.shades[4],

  cyan0: OFFICIAL_RAMPS.cyan.shades[0],
  cyan1: OFFICIAL_RAMPS.cyan.shades[1],
  cyan2: OFFICIAL_RAMPS.cyan.shades[2],
  cyan3: OFFICIAL_RAMPS.cyan.shades[3],
  cyan4: OFFICIAL_RAMPS.cyan.shades[4],

  coral0: OFFICIAL_RAMPS.coral.shades[0],
  coral1: OFFICIAL_RAMPS.coral.shades[1],
  coral2: OFFICIAL_RAMPS.coral.shades[2],
  coral3: OFFICIAL_RAMPS.coral.shades[3],
  coral4: OFFICIAL_RAMPS.coral.shades[4],

  cream0: OFFICIAL_RAMPS.cream.shades[0],
  cream1: OFFICIAL_RAMPS.cream.shades[1],
  cream2: OFFICIAL_RAMPS.cream.shades[2],
  cream3: OFFICIAL_RAMPS.cream.shades[3],
  cream4: OFFICIAL_RAMPS.cream.shades[4],

  wood0: OFFICIAL_RAMPS.wood.shades[0],
  wood1: OFFICIAL_RAMPS.wood.shades[1],
  wood2: OFFICIAL_RAMPS.wood.shades[2],
  wood3: OFFICIAL_RAMPS.wood.shades[3],
  wood4: OFFICIAL_RAMPS.wood.shades[4],

  metal0: OFFICIAL_RAMPS.metal.shades[0],
  metal1: OFFICIAL_RAMPS.metal.shades[1],
  metal2: OFFICIAL_RAMPS.metal.shades[2],
  metal3: OFFICIAL_RAMPS.metal.shades[3],
  metal4: OFFICIAL_RAMPS.metal.shades[4],

  skin0: OFFICIAL_RAMPS.skin.shades[0],
  skin1: OFFICIAL_RAMPS.skin.shades[1],
  skin2: OFFICIAL_RAMPS.skin.shades[2],
  skin3: OFFICIAL_RAMPS.skin.shades[3],
  skin4: OFFICIAL_RAMPS.skin.shades[4],
} as const;

export const LOGICAL_VIEWPORT = {
  width: 480,
  height: 270,
} as const;

export interface ScaledViewportMetrics {
  scale: number;
  drawWidth: number;
  drawHeight: number;
  offsetX: number;
  offsetY: number;
  isIntegerScale: boolean;
}

/**
 * Menghitung ukuran render dari kanvas logis 480x270 menuju kontainer tujuan.
 * Memprioritaskan kelipatan bilangan bulat jika layar cukup besar, dengan fallback letterbox aman.
 */
export function computePixelViewport(
  containerWidth: number,
  containerHeight: number,
  logicalWidth = LOGICAL_VIEWPORT.width,
  logicalHeight = LOGICAL_VIEWPORT.height
): ScaledViewportMetrics {
  if (containerWidth <= 0 || containerHeight <= 0) {
    return {
      scale: 1,
      drawWidth: logicalWidth,
      drawHeight: logicalHeight,
      offsetX: 0,
      offsetY: 0,
      isIntegerScale: true,
    };
  }

  const maxScaleX = containerWidth / logicalWidth;
  const maxScaleY = containerHeight / logicalHeight;
  const fitScale = Math.min(maxScaleX, maxScaleY);
  const integerFloor = Math.floor(fitScale);

  const useInteger = integerFloor >= 1 && (fitScale - integerFloor < 0.35 || integerFloor >= 2);
  const scale = useInteger ? integerFloor : Math.max(0.5, fitScale);
  const drawWidth = Math.round(logicalWidth * scale);
  const drawHeight = Math.round(logicalHeight * scale);

  return {
    scale,
    drawWidth,
    drawHeight,
    offsetX: Math.floor((containerWidth - drawWidth) / 2),
    offsetY: Math.floor((containerHeight - drawHeight) / 2),
    isIntegerScale: useInteger,
  };
}
