import { ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export type GearMeshVariant = 'CLASSIC' | 'CompactChamber' | 'ReverseGear';

export interface GearShaft {
  id: number;
  x: number;
  y: number;
  fixedRadius?: number;
  label: string;
}

export interface GearMeshInstance {
  variant: GearMeshVariant;
  shafts: GearShaft[];
  solutionRadii: number[];
  availableSizes: readonly { radius: number; label: string; teeth: number }[];
  chamberTop: number;
  chamberBottom: number;
  requiredOutputDir: 1 | -1 | 0; // 1 = searah input, -1 = berlawanan, 0 = bebas
}

export const GEAR_SIZE_OPTIONS = [
  { radius: 22, label: 'Kecil (12T)', teeth: 12 },
  { radius: 30, label: 'Sedang (18T)', teeth: 18 },
  { radius: 38, label: 'Besar (24T)', teeth: 24 },
] as const;

export function generateGearMeshInstance(
  spec: ModuleSpec,
  rng: () => number
): GearMeshInstance {
  const v = spec.variant;
  const variant: GearMeshVariant =
    v === 'CompactChamber' || v === 'ReverseGear' ? v : 'CLASSIC';

  const middleCount = spec.difficulty === 1 ? 1 : spec.difficulty === 2 ? 2 : 3;
  const totalShafts = middleCount + 2; // input + middle + output
  const chamberTop = variant === 'CompactChamber' ? 42 : 24;
  const chamberBottom = variant === 'CompactChamber' ? 198 : 216;

  const radii: number[] = [];
  for (let i = 0; i < totalShafts; i++) {
    // Dalam CompactChamber, batasi ujung tengah agar muat vertikal dengan rapi
    const pool =
      variant === 'CompactChamber' && i > 0 && i < totalShafts - 1
        ? [22, 30]
        : [22, 30, 38];
    radii.push(pool[Math.floor(rng() * pool.length)]);
  }

  // Susun koordinat as secara geometris tepat bersinggungan (tangent) sepanjang sumbu X/Y
  const shafts: GearShaft[] = [];
  const startX = 68;
  const maxStepX = (452 - startX) / Math.max(1, totalShafts - 1);
  // Skala seluruh radii jika jumlah bentangan terlalu lebar agar tetap di [68..452]
  const rawSpan = radii.slice(0, -1).reduce((s, r, idx) => s + r + radii[idx + 1], 0);
  const scale = rawSpan > 380 ? 375 / rawSpan : 1;
  const scaledRadii = radii.map((r) => Math.max(18, Math.round(r * scale)));

  let curX = startX;
  let curY = 120;
  for (let i = 0; i < totalShafts; i++) {
    const r = scaledRadii[i];
    if (i > 0) {
      const prevY = curY;
      const desiredDist = scaledRadii[i - 1] + r;
      // Variasi kemiringan Y kecil tetap dalam ruang chamberTop..chamberBottom
      const maxDy = Math.min(24, desiredDist * 0.45);
      const rawY = 120 + (rng() - 0.5) * 2 * maxDy;
      const safeY = clamp(rawY, chamberTop + r + 8, chamberBottom - r - 8);
      const dy = clamp(safeY - prevY, -desiredDist * 0.45, desiredDist * 0.45);
      const dx = Math.sqrt(Math.max(1, desiredDist * desiredDist - dy * dy));
      curX = Math.round(shafts[i - 1].x + dx);
      curY = Math.round(prevY + dy);
    }
    shafts.push({
      id: i,
      x: Math.min(460, Math.round(curX)),
      y: Math.round(curY),
      fixedRadius: i === 0 || i === totalShafts - 1 ? scaledRadii[i] : undefined,
      label:
        i === 0
          ? 'Motor'
          : i === totalShafts - 1
            ? 'Out'
            : `As ${i}`,
    });
  }

  // Koreksi presisi posisi exact agar jarak tangent benar-benar <= 1px
  for (let i = 1; i < shafts.length; i++) {
    const prev = shafts[i - 1];
    const cur = shafts[i];
    const targetDist = scaledRadii[i - 1] + scaledRadii[i];
    const dx = cur.x - prev.x;
    const dy = cur.y - prev.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    cur.x = Math.round(prev.x + (dx / len) * targetDist);
    cur.y = clamp(
      Math.round(prev.y + (dy / len) * targetDist),
      chamberTop + scaledRadii[i] + 4,
      chamberBottom - scaledRadii[i] - 4
    );
  }

  // Bangun daftar pilihan ukuran unik yang mengandung solusi + variasi
  const uniqueSizesMap = new Map<number, { radius: number; label: string; teeth: number }>();
  for (const r of scaledRadii) {
    const teeth = Math.max(10, Math.round(r * 0.6));
    const tag = r <= 23 ? 'Kecil' : r <= 31 ? 'Sedang' : 'Besar';
    uniqueSizesMap.set(r, { radius: r, label: `${tag} (${teeth}T)`, teeth });
  }
  for (const opt of GEAR_SIZE_OPTIONS) {
    const r = Math.max(18, Math.round(opt.radius * scale));
    if (!uniqueSizesMap.has(r) && uniqueSizesMap.size < 4) {
      uniqueSizesMap.set(r, {
        radius: r,
        label: `${opt.label.split(' ')[0]} (${Math.round(r * 0.6)}T)`,
        teeth: Math.round(r * 0.6),
      });
    }
  }
  const availableSizes = Array.from(uniqueSizesMap.values()).sort((a, b) => a.radius - b.radius);

  const requiredOutputDir =
    variant === 'ReverseGear' ? (totalShafts % 2 === 1 ? 1 : -1) : 0;

  void maxStepX;
  return {
    variant,
    shafts,
    solutionRadii: scaledRadii,
    availableSizes,
    chamberTop,
    chamberBottom,
    requiredOutputDir,
  };
}

export function evaluateGearTrain(
  instance: Pick<
    GearMeshInstance,
    'shafts' | 'chamberTop' | 'chamberBottom' | 'requiredOutputDir'
  >,
  assignedRadii: ReadonlyArray<number | null>
): {
  isComplete: boolean;
  hasCollision: boolean;
  hasWallHit: boolean;
  hasGap: boolean;
  gearRotations: number[];
} {
  const n = instance.shafts.length;
  const radii = instance.shafts.map(
    (s, i) => s.fixedRadius ?? assignedRadii[i] ?? null
  );

  let hasCollision = false;
  let hasWallHit = false;
  let hasGap = false;

  for (let i = 0; i < n; i++) {
    const r = radii[i];
    if (r === null) {
      hasGap = true;
      continue;
    }
    const sh = instance.shafts[i];
    if (sh.y - r < instance.chamberTop - 2 || sh.y + r > instance.chamberBottom + 2) {
      hasWallHit = true;
    }
  }

  const gearRotations: number[] = Array.from({ length: n }, () => 0);
  gearRotations[0] = 1;

  for (let i = 0; i < n - 1; i++) {
    const rA = radii[i];
    const rB = radii[i + 1];
    if (rA === null || rB === null) {
      hasGap = true;
      continue;
    }
    const shA = instance.shafts[i];
    const shB = instance.shafts[i + 1];
    const dist = Math.hypot(shB.x - shA.x, shB.y - shA.y);
    const sumR = rA + rB;
    if (sumR > dist + 5) {
      hasCollision = true;
    } else if (sumR < dist - 5) {
      hasGap = true;
    } else if (gearRotations[i] !== 0) {
      gearRotations[i + 1] = -gearRotations[i] * (rA / rB);
    }
  }

  const outSpeed = gearRotations[n - 1];
  const dirOk =
    instance.requiredOutputDir === 0 ||
    Math.sign(outSpeed) === instance.requiredOutputDir;

  const isComplete =
    !hasCollision &&
    !hasWallHit &&
    !hasGap &&
    Math.abs(outSpeed) > 0.01 &&
    dirOk;

  return {
    isComplete,
    hasCollision,
    hasWallHit,
    hasGap,
    gearRotations,
  };
}

export function computeGearMeshAccuracy(input: {
  wrongPlacements: number;
}): number {
  const wrong = Math.max(0, Math.round(input.wrongPlacements));
  return clamp(100 - wrong * 10, 45, 100);
}
