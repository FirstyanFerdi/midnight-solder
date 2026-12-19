import type { CSSProperties } from 'react';
import { OFFICIAL_RAMPS } from '../art/palette';
import { UI_LAYOUT_BALANCE } from '../data/balance';
import type { UiDensityMode } from '../types/game';

/**
 * Palet warna resmi Midnight Solder & variasi permukaan terstruktur.
 * Satu-satunya berkas TypeScript UI yang boleh menampung nilai hex warna mentah.
 */
export const UI_COLORS = {
  indigoRain: OFFICIAL_RAMPS.indigo.baseHex,
  indigoDeep: '#080B14',
  surfaceCard: '#161B2C',
  surfaceElevated: '#1D2438',
  surfaceOverlay: '#0A0E19',
  amberGlow: OFFICIAL_RAMPS.amber.baseHex,
  amberSurface: '#3D2E15',
  cuttingMat: OFFICIAL_RAMPS.teal.baseHex,
  emeraldPcb: OFFICIAL_RAMPS.emerald.baseHex,
  crtCyan: OFFICIAL_RAMPS.cyan.baseHex,
  coralRed: OFFICIAL_RAMPS.coral.baseHex,
  coralText: '#FF9D8F',
  coralSurface: '#3E1B18',
  paperCream: OFFICIAL_RAMPS.cream.baseHex,
  textSecondary: '#C8C2B0',
  textMuted: '#A7A294',
  disabledBg: '#232B3A',
  disabledText: '#9DA6B5',
} as const;

/** Skala jarak kelipatan 4/8 px */
export const SPACING_PX = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  xxxxl: 40,
} as const;

/** Skala tipografi 6 tingkat (HUD >= 14 px, teks terkecil >= 12 px) */
export const FONT_SCALE_PX = {
  caption: 12,
  hud: 14,
  body: 14,
  subtitle: 16,
  title: 20,
  display: 28,
} as const;

export const RADII_PX = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  pill: 9999,
} as const;

export const BORDER_PX = {
  thin: 1,
  frame: 2,
  accent: 3,
} as const;

export const SHADOW_TOKENS = {
  panel: '0 8px 0 rgba(8, 11, 20, 0.72), 0 0 0 1px rgba(234, 228, 211, 0.14)',
  card: '0 4px 14px rgba(8, 11, 20, 0.55)',
  modal: '0 20px 52px rgba(4, 7, 15, 0.85)',
  glowAmber: '0 0 16px rgba(245, 166, 35, 0.32)',
  glowCyan: '0 0 14px rgba(78, 240, 208, 0.28)',
} as const;

/** Lapisan z-index bernama agar tidak ada angka liar */
export const Z_LAYERS = {
  content: 10,
  hud: 20,
  panel: 30,
  overlay: 40,
  modalBase: 50,
  modalTop: 55,
  tutorialOverlay: 65,
  toast: 75,
  system: 90,
} as const;

export type ZLayerName = keyof typeof Z_LAYERS;

/** Durasi & kurva easing animasi standar */
export const ANIMATION_TOKENS = {
  microMs: 120,
  panelMs: 220,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
} as const;

export type SemanticTone = 'info' | 'success' | 'warning' | 'danger' | 'disabled';

export interface SemanticToneToken {
  tone: SemanticTone;
  bg: string;
  border: string;
  text: string;
  accent: string;
  /** Simbol tekstual pendamping agar status tidak bergantung pada warna */
  symbol: string;
  labelKey: 'info' | 'success' | 'warning' | 'danger' | 'disabled';
}

export const UI_SEMANTIC_TOKENS: Record<SemanticTone, SemanticToneToken> = {
  info: {
    tone: 'info',
    bg: UI_COLORS.surfaceCard,
    border: UI_COLORS.crtCyan,
    text: UI_COLORS.crtCyan,
    accent: UI_COLORS.crtCyan,
    symbol: '[i]',
    labelKey: 'info',
  },
  success: {
    tone: 'success',
    bg: UI_COLORS.emeraldPcb,
    border: UI_COLORS.crtCyan,
    text: UI_COLORS.paperCream,
    accent: UI_COLORS.crtCyan,
    symbol: '[✓]',
    labelKey: 'success',
  },
  warning: {
    tone: 'warning',
    bg: UI_COLORS.amberSurface,
    border: UI_COLORS.amberGlow,
    text: UI_COLORS.paperCream,
    accent: UI_COLORS.amberGlow,
    symbol: '[!]',
    labelKey: 'warning',
  },
  danger: {
    tone: 'danger',
    bg: UI_COLORS.coralSurface,
    border: UI_COLORS.coralRed,
    text: UI_COLORS.coralText,
    accent: UI_COLORS.coralRed,
    symbol: '[×]',
    labelKey: 'danger',
  },
  disabled: {
    tone: 'disabled',
    bg: UI_COLORS.disabledBg,
    border: UI_COLORS.disabledText,
    text: UI_COLORS.disabledText,
    accent: UI_COLORS.disabledText,
    symbol: '[○]',
    labelKey: 'disabled',
  },
};

export interface DensityProfile {
  id: UiDensityMode;
  gapFactor: number;
  padFactor: number;
  minTargetPx: number;
  panelPaddingPx: number;
  gridGapPx: number;
}

export const UI_DENSITY_PROFILES: Record<UiDensityMode, DensityProfile> = {
  NYAMAN: {
    id: 'NYAMAN',
    gapFactor: 1.25,
    padFactor: 1.25,
    minTargetPx: 40,
    panelPaddingPx: 20,
    gridGapPx: 16,
  },
  STANDAR: {
    id: 'STANDAR',
    gapFactor: 1,
    padFactor: 1,
    minTargetPx: 36,
    panelPaddingPx: 16,
    gridGapPx: 12,
  },
  RINGKAS: {
    id: 'RINGKAS',
    gapFactor: 0.78,
    padFactor: 0.8,
    minTargetPx: UI_LAYOUT_BALANCE.minInteractivePx, // >= 32 px
    panelPaddingPx: 12,
    gridGapPx: 8,
  },
};

function srgbChannelToLinear(channel255: number): number {
  const s = channel255 / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

/** Menghitung luminansi relatif WCAG 2.1 untuk warna hex #RRGGBB */
export function computeRelativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (
    0.2126 * srgbChannelToLinear(r) +
    0.7152 * srgbChannelToLinear(g) +
    0.0722 * srgbChannelToLinear(b)
  );
}

/** Menghitung rasio kontras WCAG (1..21) antara teks dan latar belakang */
export function computeContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = computeRelativeLuminance(fgHex);
  const l2 = computeRelativeLuminance(bgHex);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

export interface StageViewportMetrics {
  viewportWidth: number;
  viewportHeight: number;
  stageWidth: number;
  stageHeight: number;
  letterboxX: number;
  safeMarginPx: number;
  integerPixelScale: number;
  isUltrawideLetterboxed: boolean;
}

/**
 * Menghitung dimensi aman panggung 16:9 dengan safe margin dan skala piksel bulat
 * agar tata letak konsisten mulai 1280x720 hingga 2560x1080 ultrawide.
 */
export function computeStageViewportMetrics(
  viewportWidth: number,
  viewportHeight: number,
  uiDensity: UiDensityMode = 'STANDAR',
  uiScale = 1
): StageViewportMetrics {
  const density = UI_DENSITY_PROFILES[uiDensity] ?? UI_DENSITY_PROFILES.STANDAR;
  const clampedScale = Math.max(
    UI_LAYOUT_BALANCE.minUiScale,
    Math.min(UI_LAYOUT_BALANCE.maxUiScale, uiScale)
  );
  const safeMarginPx = Math.round(SPACING_PX.sm * density.gapFactor);
  const usableW = Math.max(320, viewportWidth - safeMarginPx * 2);
  const usableH = Math.max(240, viewportHeight - safeMarginPx * 2);
  const max16by9W = Math.round((usableH * 16) / 9);
  const isUltrawideLetterboxed = usableW > max16by9W + 24;
  const stageWidth = isUltrawideLetterboxed ? max16by9W : usableW;
  const stageHeight = usableH;
  const letterboxX = Math.max(0, Math.floor((usableW - stageWidth) / 2));
  const logicalSceneW = 480;
  const integerPixelScale = Math.max(
    1,
    Math.floor((stageWidth / logicalSceneW) * (1 / Math.max(1, clampedScale * 0.85)))
  );

  return {
    viewportWidth,
    viewportHeight,
    stageWidth,
    stageHeight,
    letterboxX,
    safeMarginPx,
    integerPixelScale,
    isUltrawideLetterboxed,
  };
}

/** Mengonversi mode kepadatan & skala UI menjadi variabel CSS root */
export function getUiTokenCssVars(params: {
  uiDensity?: UiDensityMode;
  uiScale?: number;
  dialogScale?: number;
}): CSSProperties {
  const density = UI_DENSITY_PROFILES[params.uiDensity ?? 'STANDAR'] ?? UI_DENSITY_PROFILES.STANDAR;
  const clampedUiScale = Math.max(
    UI_LAYOUT_BALANCE.minUiScale,
    Math.min(UI_LAYOUT_BALANCE.maxUiScale, params.uiScale ?? 1)
  );
  const clampedDialogScale = Math.max(
    UI_LAYOUT_BALANCE.minDialogScale,
    Math.min(UI_LAYOUT_BALANCE.maxDialogScale, params.dialogScale ?? 1)
  );

  return {
    ['--ms-density-pad' as string]: `${density.panelPaddingPx}px`,
    ['--ms-density-gap' as string]: `${density.gridGapPx}px`,
    ['--ms-target-min' as string]: `${density.minTargetPx}px`,
    ['--ms-ui-scale' as string]: String(clampedUiScale),
    ['--ms-text-scale' as string]: String(clampedDialogScale),
    ['--ms-safe-margin' as string]: `${Math.round(SPACING_PX.sm * density.gapFactor)}px`,
    ['--ms-font-hud' as string]: `${Math.max(
      UI_LAYOUT_BALANCE.minHudFontPx,
      Math.round(FONT_SCALE_PX.hud * clampedUiScale)
    )}px`,
    ['--ms-font-caption' as string]: `${Math.max(
      UI_LAYOUT_BALANCE.minBodyFontPx,
      Math.round(FONT_SCALE_PX.caption * clampedUiScale)
    )}px`,
    ['--ms-font-body' as string]: `${Math.max(
      UI_LAYOUT_BALANCE.minBodyFontPx,
      Math.round(FONT_SCALE_PX.body * clampedUiScale)
    )}px`,
    ['--ms-font-subtitle' as string]: `${Math.round(FONT_SCALE_PX.subtitle * clampedUiScale)}px`,
    ['--ms-font-title' as string]: `${Math.round(FONT_SCALE_PX.title * clampedUiScale)}px`,
    ['--ms-font-display' as string]: `${Math.round(FONT_SCALE_PX.display * clampedUiScale)}px`,
  };
}
