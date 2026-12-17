import { GANG_WARMTH_BALANCE } from '../data/balance';
import { GANG_SPOTS, GANG_SPOTS_BY_ID } from '../data/neighborhood';
import { GangSpotId } from '../types/game';
import { clamp } from '../utils/math';

export interface NeighborhoodBonuses {
  totalWarmth: number;
  maxPossibleWarmth: number;
  warmSpotsCount: number;
  warungDiscountRate: number;
  extraPatienceRate: number;
  positiveEventBias: number;
  litWindowsCount: number;
}

export function getTotalGangWarmth(warmthMap: Record<GangSpotId, number>): number {
  let sum = 0;
  for (const spot of GANG_SPOTS) {
    sum += clamp(warmthMap[spot.id] ?? 0, GANG_WARMTH_BALANCE.minWarmth, GANG_WARMTH_BALANCE.maxWarmth);
  }
  return sum;
}

export function applySpotWarmth(
  warmthMap: Record<GangSpotId, number>,
  spotId: GangSpotId,
  delta: number
): Record<GangSpotId, number> {
  const cur = warmthMap[spotId] ?? 0;
  return {
    ...warmthMap,
    [spotId]: clamp(cur + delta, GANG_WARMTH_BALANCE.minWarmth, GANG_WARMTH_BALANCE.maxWarmth),
  };
}

export function computeNeighborhoodBonuses(
  warmthMap: Record<GangSpotId, number>
): NeighborhoodBonuses {
  const totalWarmth = getTotalGangWarmth(warmthMap);
  const maxPossibleWarmth = GANG_SPOTS.length * GANG_WARMTH_BALANCE.maxWarmth;
  const ratio = maxPossibleWarmth > 0 ? clamp(totalWarmth / maxPossibleWarmth, 0, 1) : 0;

  let warmSpotsCount = 0;
  for (const spot of GANG_SPOTS) {
    if ((warmthMap[spot.id] ?? 0) >= 2) {
      warmSpotsCount += 1;
    }
  }

  return {
    totalWarmth,
    maxPossibleWarmth,
    warmSpotsCount,
    warungDiscountRate: clamp(
      Number((ratio * GANG_WARMTH_BALANCE.maxWarungDiscount).toFixed(4)),
      0,
      GANG_WARMTH_BALANCE.maxWarungDiscount
    ),
    extraPatienceRate: clamp(
      Number((ratio * GANG_WARMTH_BALANCE.maxExtraPatienceRate).toFixed(4)),
      0,
      GANG_WARMTH_BALANCE.maxExtraPatienceRate
    ),
    positiveEventBias: clamp(
      Number((ratio * GANG_WARMTH_BALANCE.maxPositiveEventBias).toFixed(4)),
      0,
      GANG_WARMTH_BALANCE.maxPositiveEventBias
    ),
    litWindowsCount: Math.max(1, Math.min(GANG_SPOTS.length, Math.round(1 + ratio * (GANG_SPOTS.length - 1)))),
  };
}

export function getWarmthFlavorForSpot(
  spotId: GangSpotId,
  warmthLevel: number
): string {
  const def = GANG_SPOTS_BY_ID[spotId];
  if (!def) return '';
  if (warmthLevel >= 4) return def.warmthFlavorByLevel[2];
  if (warmthLevel >= 2) return def.warmthFlavorByLevel[1];
  return def.warmthFlavorByLevel[0];
}

export function composeNeighborhoodEpilogueLine(
  warmthMap: Record<GangSpotId, number>
): string {
  const b = computeNeighborhoodBonuses(warmthMap);
  const jarotWarmth = warmthMap.bengkel_jarot ?? 0;
  const jarotTail =
    jarotWarmth >= 3
      ? ' Di seberang jalan, Bang Jarot tetap membalas kedipan lampu neonmu setiap kali shift malam tutup.'
      : '';
  if (b.totalWarmth >= 22) {
    return `Dari ujung menara Raka hingga kedai Bu Sari di seberang, seluruh sudut gang kini terang oleh lampu ramah dan sapaan hangat warga.${jarotTail}`;
  }
  if (b.totalWarmth >= 10) {
    return `Beberapa jendela di sekitar gang mulai ikut menyala menemani bengkel hingga lewat tengah malam, lengkap dengan kabar hangat dari pos ronda.${jarotTail}`;
  }
  return `Gang kecil ini tetap berdetak pelan di balik tirai gerimis, menunggu esok malam ketika bengkel kembali menyalakan lampunya.${jarotTail}`;
}
