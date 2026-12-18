import { COMPONENT_CATALOG } from '../../data/components';
import { ComponentKey, ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';
import { createSeededRng } from '../../utils/rng';

export type ScavengeVariantId = 'TUMPUKAN_KARDUS' | 'GOT_KERING' | 'LACI_KIOS';

export interface ScavengeTarget {
  id: string;
  x: number;
  y: number;
  label: string;
  kind: ComponentKey;
}

export interface ScavengeDecoy {
  id: string;
  x: number;
  y: number;
  label: string;
}

export interface ScavengeInstance {
  variant: ScavengeVariantId;
  variantLabel: string;
  difficulty: 1 | 2 | 3;
  seed: number;
  fieldW: number;
  fieldH: number;
  magnetRadius: number;
  targets: ScavengeTarget[];
  decoys: ScavengeDecoy[];
}

export interface ScavengeRawResult {
  foundCount: number;
  targetCount: number;
  precisions: number[];
  misses: number;
  usedAssist: boolean;
}

const FIELD_W = 400;
const FIELD_H = 240;

const VARIANT_META: Record<
  ScavengeVariantId,
  { label: string; decoys: string[]; partsPool: ComponentKey[] }
> = {
  TUMPUKAN_KARDUS: {
    label: 'Tumpukan Kardus Bekas',
    decoys: ['Tutup Botol', 'Kertas Nota', 'Potongan Lakban'],
    partsPool: ['resistor', 'capacitor', 'copperWire', 'batteryBelt', 'solderTin'],
  },
  GOT_KERING: {
    label: 'Got Kering Depan Kios',
    decoys: ['Mur Karatan', 'Pecahan Keramik', 'Sendok Plastik'],
    partsPool: ['copperWire', 'resistor', 'scrapPart', 'batteryBelt', 'capacitor'],
  },
  LACI_KIOS: {
    label: 'Laci Kios Komponen Lama',
    decoys: ['Pulpen Macet', 'Peniti Bengkok', 'Karet Gelang'],
    partsPool: ['capacitor', 'icChip', 'resistor', 'solderTin', 'copperWire'],
  },
};

export function resolveScavengeVariant(variant?: string): ScavengeVariantId {
  if (variant === 'GOT_KERING' || variant === 'LACI_KIOS') return variant;
  return 'TUMPUKAN_KARDUS';
}

export function generateScavengeInstance(
  spec: ModuleSpec,
  rng: () => number
): ScavengeInstance {
  const variant = resolveScavengeVariant(spec.variant);
  const meta = VARIANT_META[variant];
  const targetCount = spec.difficulty === 1 ? 3 : spec.difficulty === 2 ? 4 : 5;
  const magnetRadius = spec.difficulty === 1 ? 34 : spec.difficulty === 2 ? 28 : 23;

  const targets: ScavengeTarget[] = [];
  const minSpacing = 44;

  for (let i = 0; i < targetCount; i += 1) {
    let bestX = 60 + rng() * (FIELD_W - 120);
    let bestY = 48 + rng() * (FIELD_H - 96);
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const cx = 42 + rng() * (FIELD_W - 84);
      const cy = 40 + rng() * (FIELD_H - 80);
      const farEnough = targets.every((t) => Math.hypot(t.x - cx, t.y - cy) >= minSpacing);
      if (farEnough) {
        bestX = cx;
        bestY = cy;
        break;
      }
    }
    const kind = meta.partsPool[Math.floor(rng() * meta.partsPool.length)];
    targets.push({
      id: `scv_t_${i}`,
      x: Math.round(bestX),
      y: Math.round(bestY),
      label: COMPONENT_CATALOG[kind].shortName,
      kind,
    });
  }

  const decoys: ScavengeDecoy[] = meta.decoys.map((label, idx) => ({
    id: `scv_d_${idx}`,
    x: Math.round(44 + rng() * (FIELD_W - 88)),
    y: Math.round(42 + rng() * (FIELD_H - 84)),
    label,
  }));

  return {
    variant,
    variantLabel: meta.label,
    difficulty: spec.difficulty,
    seed: spec.seed,
    fieldW: FIELD_W,
    fieldH: FIELD_H,
    magnetRadius,
    targets,
    decoys,
  };
}

export type ProbeTempTier = 'BEKU' | 'HANGAT' | 'PANAS' | 'PAS';

export interface ProbeTemperatureReading {
  tempTier: ProbeTempTier;
  proximityRatio: number; // 0..1 (1 = tepat di pusat)
  minDist: number;
  beepHz: number;
  captionLabel: string;
}

export function evaluateProbeTemperature(
  cursorX: number,
  cursorY: number,
  remainingTargets: readonly ScavengeTarget[],
  magnetRadius: number
): ProbeTemperatureReading {
  if (remainingTargets.length === 0) {
    return {
      tempTier: 'PAS',
      proximityRatio: 1,
      minDist: 0,
      beepHz: 880,
      captionLabel: '[pemindai selesai: semua komponen ditemukan]',
    };
  }

  let minDist = Infinity;
  for (const t of remainingTargets) {
    const d = Math.hypot(t.x - cursorX, t.y - cursorY);
    if (d < minDist) minDist = d;
  }

  const maxRange = 175;
  const proximityRatio = clamp(1 - minDist / maxRange, 0, 1);

  if (minDist <= magnetRadius * 0.88) {
    return {
      tempTier: 'PAS',
      proximityRatio: 1,
      minDist,
      beepHz: 860,
      captionLabel: '[nada tinggi mantap: komponen tepat di bawah magnet!]',
    };
  }
  if (minDist <= magnetRadius * 1.9) {
    return {
      tempTier: 'PANAS',
      proximityRatio,
      minDist,
      beepHz: 620,
      captionLabel: '[bip cepat: panas, komponen sangat dekat]',
    };
  }
  if (minDist <= maxRange * 0.65) {
    return {
      tempTier: 'HANGAT',
      proximityRatio,
      minDist,
      beepHz: 420,
      captionLabel: '[bip sedang: hangat, terus geser pelan]',
    };
  }
  return {
    tempTier: 'BEKU',
    proximityRatio,
    minDist,
    beepHz: 240,
    captionLabel: '[bip pelan: dingin, jauh dari komponen]',
  };
}

export function attemptMagnetPull(
  cursorX: number,
  cursorY: number,
  targets: readonly ScavengeTarget[],
  foundIds: ReadonlySet<string>,
  magnetRadius: number
): { hitTarget: ScavengeTarget | null; precision: number } {
  let closest: ScavengeTarget | null = null;
  let closestDist = Infinity;
  for (const t of targets) {
    if (foundIds.has(t.id)) continue;
    const d = Math.hypot(t.x - cursorX, t.y - cursorY);
    if (d <= magnetRadius && d < closestDist) {
      closest = t;
      closestDist = d;
    }
  }
  if (!closest) {
    return { hitTarget: null, precision: 0 };
  }
  const precision = Math.round(clamp(100 - (closestDist / Math.max(1, magnetRadius)) * 35, 65, 100));
  return { hitTarget: closest, precision };
}

export function computeScavengeAccuracy(raw: ScavengeRawResult): number {
  const targetCount = Math.max(1, raw.targetCount);
  const foundRatio = clamp(raw.foundCount / targetCount, 0, 1);
  const avgPrecision =
    raw.precisions.length > 0
      ? raw.precisions.reduce((sum, v) => sum + v, 0) / raw.precisions.length
      : 0;
  const missPenaltyPerMiss = raw.usedAssist ? 3 : 6;
  const base = foundRatio * (60 + avgPrecision * 0.4) - raw.misses * missPenaltyPerMiss;
  if (raw.foundCount <= 0) return 0;
  return Math.round(clamp(base, 45, 100));
}

export function rollScavengeLoot(params: {
  day: number;
  seed: number;
  accuracy: number;
  variant: ScavengeVariantId;
}): { parts: ComponentKey[]; summaryText: string } {
  const rng = createSeededRng(params.seed + params.day * 977 + params.accuracy * 13);
  const meta = VARIANT_META[params.variant];
  const bonusCount = params.accuracy >= 88 ? 3 : params.accuracy >= 65 ? 2 : 1;
  const parts: ComponentKey[] = [];
  for (let i = 0; i < bonusCount; i += 1) {
    const picked = meta.partsPool[Math.floor(rng() * meta.partsPool.length)];
    parts.push(picked);
  }
  const labelNames = parts.map((k) => COMPONENT_CATALOG[k].shortName).join(', ');
  return {
    parts,
    summaryText: `Berhasil menarik ${parts.length} komponen utuh: ${labelNames}.`,
  };
}
