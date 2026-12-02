import { ComponentKey, ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export type TweezerSalvageVariant = 'CLASSIC' | 'STICKY_FLUX' | 'MAGNET_TRAY';

export type SalvageItemKind = 'GOOD' | 'RARE' | 'BURNT';

export interface SalvageTrayItem {
  id: number;
  kind: SalvageItemKind;
  partKey: ComponentKey | 'RARE' | null;
  label: string;
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  angleRad: number;
  picked: boolean;
  stickyGrip: number;
}

export interface TweezerSalvageInstance {
  variant: TweezerSalvageVariant;
  items: SalvageTrayItem[];
  totalGood: number;
  hasRare: boolean;
  burntCount: number;
  pickRadiusNorm: number;
}

export interface TweezerSalvageRawInput {
  goodPicked: number;
  totalGood: number;
  rarePicked: boolean;
  burntHits: number;
  skipped?: boolean;
}

const GOOD_SALVAGE_CATALOG: ReadonlyArray<{ key: ComponentKey; label: string }> = [
  { key: 'resistor', label: 'Resistor' },
  { key: 'capacitor', label: 'Kapasitor' },
  { key: 'copperWire', label: 'Kabel' },
  { key: 'batteryBelt', label: 'Baterai' },
  { key: 'icChip', label: 'IC Kecil' },
];

const BURNT_LABELS = ['Arang PCB', 'Timah Hangus', 'Plastik Leleh', 'Pin Patah'];

function pickNonOverlappingPoint(
  existing: ReadonlyArray<{ x: number; y: number }>,
  rng: () => number
): { x: number; y: number } {
  for (let attempt = 0; attempt < 45; attempt += 1) {
    const x = 0.14 + rng() * 0.72;
    const y = 0.25 + rng() * 0.62;
    const minDist = 0.115 - Math.min(0.03, attempt * 0.001);
    const collides = existing.some((p) => Math.hypot(p.x - x, p.y - y) < minDist);
    if (!collides) return { x, y };
  }
  return {
    x: 0.15 + rng() * 0.7,
    y: 0.26 + rng() * 0.6,
  };
}

export function generateTweezerSalvageInstance(
  spec: ModuleSpec,
  rng: () => number
): TweezerSalvageInstance {
  const v = spec.variant;
  const variant: TweezerSalvageVariant =
    v === 'STICKY_FLUX' || v === 'MAGNET_TRAY' ? v : 'CLASSIC';

  const totalGood = spec.difficulty === 1 ? 4 : spec.difficulty === 2 ? 5 : 6;
  const burntCount = spec.difficulty === 1 ? 3 : spec.difficulty === 2 ? 4 : 5;
  const hasRare = spec.difficulty >= 2 || rng() < 0.45;

  const items: SalvageTrayItem[] = [];
  const placed: Array<{ x: number; y: number }> = [];
  let id = 0;

  for (let i = 0; i < totalGood; i += 1) {
    const pt = pickNonOverlappingPoint(placed, rng);
    placed.push(pt);
    const meta = GOOD_SALVAGE_CATALOG[Math.floor(rng() * GOOD_SALVAGE_CATALOG.length)];
    items.push({
      id,
      kind: 'GOOD',
      partKey: meta.key,
      label: meta.label,
      x: pt.x,
      y: pt.y,
      baseX: pt.x,
      baseY: pt.y,
      angleRad: (rng() - 0.5) * 1.4,
      picked: false,
      stickyGrip: variant === 'STICKY_FLUX' ? 1 : 0,
    });
    id += 1;
  }

  if (hasRare) {
    const pt = pickNonOverlappingPoint(placed, rng);
    placed.push(pt);
    items.push({
      id,
      kind: 'RARE',
      partKey: 'RARE',
      label: 'Tabung Emas Langka',
      x: pt.x,
      y: pt.y,
      baseX: pt.x,
      baseY: pt.y,
      angleRad: (rng() - 0.5) * 0.9,
      picked: false,
      stickyGrip: variant === 'STICKY_FLUX' ? 1 : 0,
    });
    id += 1;
  }

  for (let i = 0; i < burntCount; i += 1) {
    const pt = pickNonOverlappingPoint(placed, rng);
    placed.push(pt);
    const label = BURNT_LABELS[i % BURNT_LABELS.length];
    items.push({
      id,
      kind: 'BURNT',
      partKey: null,
      label,
      x: pt.x,
      y: pt.y,
      baseX: pt.x,
      baseY: pt.y,
      angleRad: (rng() - 0.5) * 2.2,
      picked: false,
      stickyGrip: 0,
    });
    id += 1;
  }

  return {
    variant,
    items,
    totalGood,
    hasRare,
    burntCount,
    pickRadiusNorm: 0.088,
  };
}

export function findNearestTrayItem(
  items: readonly SalvageTrayItem[],
  normX: number,
  normY: number,
  maxRadius: number
): SalvageTrayItem | null {
  let best: SalvageTrayItem | null = null;
  let bestDist = maxRadius;

  for (const item of items) {
    if (item.picked) continue;
    const dist = Math.hypot(item.x - normX, item.y - normY);
    if (dist <= bestDist) {
      bestDist = dist;
      best = item;
    }
  }
  return best;
}

export function computeTweezerSalvageAccuracy(raw: TweezerSalvageRawInput): number {
  if (raw.skipped) {
    return 55;
  }
  const ratio = raw.totalGood > 0 ? clamp(raw.goodPicked / raw.totalGood, 0, 1) : 1;
  const rareBonus = raw.rarePicked ? 4 : 0;
  const burntPenalty = raw.burntHits * 8;
  const score = ratio * 100 + rareBonus - burntPenalty;
  return Math.round(clamp(score, 45, 100));
}

export function computeSalvageLootBonus(params: {
  baseParts: ComponentKey[];
  baseRareFound: boolean;
  accuracy: number;
  goodPicked: number;
  totalGood: number;
  rarePicked: boolean;
  tier: 1 | 2 | 3;
  rng: () => number;
}): {
  parts: ComponentKey[];
  rareFound: boolean;
  bonusPartsAdded: number;
} {
  const parts = [...params.baseParts];
  let bonusPartsAdded = 0;

  if (params.accuracy >= 88 && params.goodPicked >= params.totalGood) {
    const pool = GOOD_SALVAGE_CATALOG.map((g) => g.key);
    parts.push(pool[Math.floor(params.rng() * pool.length)]);
    bonusPartsAdded = 1;
  }

  let rareFound = params.baseRareFound || params.rarePicked;
  if (!rareFound && params.accuracy >= 92) {
    const chance = params.tier === 3 ? 0.35 : 0.2;
    if (params.rng() < chance) {
      rareFound = true;
    }
  }

  return {
    parts,
    rareFound,
    bonusPartsAdded,
  };
}
