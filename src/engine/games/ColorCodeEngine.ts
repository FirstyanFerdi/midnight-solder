import { ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export interface ResistorColorBand {
  digit: number;
  name: string;
  shortCode: string;
  hex: string;
  textHex: string;
  multiplierPower: number;
  multiplierLabel: string;
}

export const COLOR_CODE_TABLE: readonly ResistorColorBand[] = [
  { digit: 0, name: 'Hitam', shortCode: '0·Htm', hex: '#19223B', textHex: '#EAE4D3', multiplierPower: 0, multiplierLabel: '×1' },
  { digit: 1, name: 'Cokelat', shortCode: '1·Ckl', hex: '#8F5319', textHex: '#FFFDF5', multiplierPower: 1, multiplierLabel: '×10' },
  { digit: 2, name: 'Merah', shortCode: '2·Mrh', hex: '#E05A47', textHex: '#FFFDF5', multiplierPower: 2, multiplierLabel: '×100' },
  { digit: 3, name: 'Oranye', shortCode: '3·Orn', hex: '#F5A623', textHex: '#0F1423', multiplierPower: 3, multiplierLabel: '×1k' },
  { digit: 4, name: 'Kuning', shortCode: '4·Kng', hex: '#FFE099', textHex: '#0F1423', multiplierPower: 4, multiplierLabel: '×10k' },
  { digit: 5, name: 'Hijau', shortCode: '5·Hju', hex: '#2B7A45', textHex: '#FFFDF5', multiplierPower: 5, multiplierLabel: '×100k' },
  { digit: 6, name: 'Biru', shortCode: '6·Bir', hex: '#38BDF8', textHex: '#0F1423', multiplierPower: 6, multiplierLabel: '×1M' },
  { digit: 7, name: 'Ungu', shortCode: '7·Ung', hex: '#A855F7', textHex: '#FFFDF5', multiplierPower: 7, multiplierLabel: '×10M' },
  { digit: 8, name: 'Abu', shortCode: '8·Abu', hex: '#7A879C', textHex: '#0F1423', multiplierPower: 0, multiplierLabel: '×1' },
  { digit: 9, name: 'Putih', shortCode: '9·Pth', hex: '#FFFDF5', textHex: '#0F1423', multiplierPower: 0, multiplierLabel: '×1' },
] as const;

export type ColorCodeVariant = 'CLASSIC' | 'CapacitorCode' | 'FuseLabel';

export interface ColorCodeTarget {
  band1: number; // 1..9
  band2: number; // 0..9
  band3: number; // multiplier power 0..5
}

export interface ColorCodeInstance {
  variant: ColorCodeVariant;
  target: ColorCodeTarget;
  targetDisplay: string;
  unitLabel: string;
  availableDigits: number[];
  availableMultipliers: number[];
  initialGuess: ColorCodeTarget;
}

const E12_BASES: readonly [number, number][] = [
  [1, 0],
  [1, 2],
  [1, 5],
  [2, 2],
  [2, 7],
  [3, 3],
  [3, 9],
  [4, 7],
  [5, 6],
  [6, 8],
  [8, 2],
];

export function formatCodeValue(
  target: ColorCodeTarget,
  variant: ColorCodeVariant
): string {
  const sig = target.band1 * 10 + target.band2;
  const raw = sig * Math.pow(10, target.band3);

  if (variant === 'CapacitorCode') {
    const pf = raw;
    if (pf >= 1_000_000) return `${(pf / 1_000_000).toFixed(pf % 1_000_000 === 0 ? 0 : 1)} µF (${target.band1}${target.band2}${target.band3})`;
    if (pf >= 1000) return `${(pf / 1000).toFixed(pf % 1000 === 0 ? 0 : 1)} nF (${target.band1}${target.band2}${target.band3})`;
    return `${pf} pF (${target.band1}${target.band2}${target.band3})`;
  }

  if (variant === 'FuseLabel') {
    const ma = sig * Math.pow(10, Math.min(3, target.band3));
    if (ma >= 1000) return `${(ma / 1000).toFixed(ma % 1000 === 0 ? 0 : 1)} A Sekring`;
    return `${ma} mA Sekring`;
  }

  if (raw >= 1_000_000) {
    return `${(raw / 1_000_000).toFixed(raw % 1_000_000 === 0 ? 0 : 1)} MΩ`;
  }
  if (raw >= 1000) {
    return `${(raw / 1000).toFixed(raw % 1000 === 0 ? 0 : 1)} kΩ`;
  }
  return `${raw} Ω`;
}

export function generateColorCodeInstance(
  spec: ModuleSpec,
  rng: () => number
): ColorCodeInstance {
  const v = spec.variant;
  const variant: ColorCodeVariant =
    v === 'CapacitorCode' || v === 'FuseLabel' ? v : 'CLASSIC';

  const baseIdx = Math.floor(rng() * E12_BASES.length);
  const [b1, b2] = E12_BASES[baseIdx];
  const maxMult = spec.difficulty === 1 ? 2 : spec.difficulty === 2 ? 3 : 4;
  const minMult = spec.difficulty === 1 ? 0 : 1;
  const mult = minMult + Math.floor(rng() * (maxMult - minMult + 1));

  const target: ColorCodeTarget = {
    band1: b1,
    band2: b2,
    band3: mult,
  };

  const availableDigits =
    spec.difficulty === 1
      ? Array.from(new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, b1, b2])).sort((a, b) => a - b)
      : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  const availableMultipliers =
    spec.difficulty >= 3 ? [0, 1, 2, 3, 4, 5] : [0, 1, 2, 3, 4];

  const initialGuess: ColorCodeTarget = {
    band1: b1 === 1 ? 2 : 1,
    band2: b2 === 0 ? 2 : 0,
    band3: mult === 1 ? 2 : 1,
  };

  return {
    variant,
    target,
    targetDisplay: formatCodeValue(target, variant),
    unitLabel:
      variant === 'CapacitorCode'
        ? 'Kapasitor EIA'
        : variant === 'FuseLabel'
          ? 'Rating Sekring'
          : 'Resistor 4-Pita',
    availableDigits,
    availableMultipliers,
    initialGuess,
  };
}

export function isColorCodeMatch(
  guess: ColorCodeTarget,
  target: ColorCodeTarget
): boolean {
  return (
    guess.band1 === target.band1 &&
    guess.band2 === target.band2 &&
    guess.band3 === target.band3
  );
}

export function computeColorCodeAccuracy(input: {
  wrongSubmissions: number;
  usedAssist?: boolean;
}): number {
  const wrong = Math.max(0, Math.round(input.wrongSubmissions));
  return clamp(100 - 12 * wrong, 40, 100);
}
