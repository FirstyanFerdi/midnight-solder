import { ComponentKey } from '../types/game';

export const MAX_PRICE_HISTORY_DAYS = 7;

export const MARKET_TREND_KEYS: readonly ComponentKey[] = [
  'solderTin',
  'resistor',
  'capacitor',
  'copperWire',
  'icChip',
  'batteryBelt',
] as const;

export type MarketPriceDirection = 'UP' | 'DOWN' | 'FLAT';

export interface MarketTrendAnalysis {
  direction: MarketPriceDirection;
  latestPct: number;
  avgPct: number;
  deltaPct: number;
  tipText: string;
  series: number[];
}

/**
 * Mencatat pengganda harga harian (persentase bilangan bulat 50..180) ke riwayat maksimal 7 hari.
 */
export function appendPriceHistory(
  prevHistory: Partial<Record<ComponentKey, number[]>> | undefined,
  multipliers: Partial<Record<ComponentKey, number>>
): Partial<Record<ComponentKey, number[]>> {
  const next: Partial<Record<ComponentKey, number[]>> = {};
  for (const key of MARKET_TREND_KEYS) {
    const existing = Array.isArray(prevHistory?.[key]) ? [...(prevHistory[key] as number[])] : [];
    const mult = multipliers[key];
    if (typeof mult === 'number' && Number.isFinite(mult)) {
      const pct = Math.max(50, Math.min(200, Math.round(mult * 100)));
      existing.push(pct);
    }
    next[key] = existing.slice(-MAX_PRICE_HISTORY_DAYS);
  }
  return next;
}

/**
 * Menilai tren harga 7 hari dan menghasilkan tips pasar ringkas untuk Koran.
 */
export function evaluateMarketPriceTrend(
  series: readonly number[] | undefined,
  itemName: string
): MarketTrendAnalysis {
  const pts = series && series.length > 0 ? [...series] : [100];
  const latestPct = pts[pts.length - 1] ?? 100;
  const baselineSlice = pts.length > 1 ? pts.slice(0, pts.length - 1) : pts;
  const avgPct = Math.round(
    baselineSlice.reduce((sum, v) => sum + v, 0) / Math.max(1, baselineSlice.length)
  );
  const deltaPct = latestPct - avgPct;

  let direction: MarketPriceDirection = 'FLAT';
  let tipText = `Harga ${itemName} cenderung tenang di kisaran ${latestPct}%.`;
  if (latestPct <= 88 || deltaPct <= -8) {
    direction = 'DOWN';
    tipText = `${itemName} lagi miring (${latestPct}%) — pas buat nyetok lebih awal.`;
  } else if (latestPct >= 115 || deltaPct >= 8) {
    direction = 'UP';
    tipText = `${itemName} sedang tinggi (${latestPct}%) — belanja secukupnya dulu.`;
  }

  return {
    direction,
    latestPct,
    avgPct,
    deltaPct,
    tipText,
    series: pts,
  };
}

/**
 * Mengubah deret persentase harga menjadi koordinat polyline SVG.
 */
export function buildMarketSparklinePoints(
  series: readonly number[] | undefined,
  width = 76,
  height = 20
): string {
  const pts = series && series.length > 0 ? series : [100];
  const padded = pts.length === 1 ? [pts[0], pts[0]] : pts;
  const minVal = Math.min(70, ...padded);
  const maxVal = Math.max(130, ...padded);
  const span = Math.max(10, maxVal - minVal);
  const stepX = width / Math.max(1, padded.length - 1);

  return padded
    .map((v, i) => {
      const x = Math.round(i * stepX * 10) / 10;
      const normY = (v - minVal) / span;
      const y = Math.round((height - 2 - normY * (height - 4)) * 10) / 10;
      return `${x},${y}`;
    })
    .join(' ');
}
