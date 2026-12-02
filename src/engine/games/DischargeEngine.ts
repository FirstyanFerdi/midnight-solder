import { ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export interface CorridorPoint {
  x: number;
  y: number;
}

export interface DischargeInstance {
  waypoints: CorridorPoint[];
  corridorHalfWidth: number;
  initialVoltage: number;
  drainRatePerSec: number;
  terminalX: number;
  terminalY: number;
}

export function generateDischargeInstance(
  spec: ModuleSpec,
  rng: () => number
): DischargeInstance {
  const bends = spec.difficulty === 1 ? 2 : spec.difficulty === 2 ? 3 : 4;
  const startX = 64;
  const endX = 446;
  const stepX = (endX - startX) / (bends + 1);

  const waypoints: CorridorPoint[] = [{ x: startX, y: 120 }];
  for (let i = 1; i <= bends; i++) {
    const dir = i % 2 === 1 ? -1 : 1;
    const offset = (30 + rng() * 24) * dir;
    waypoints.push({
      x: Math.round(startX + i * stepX),
      y: clamp(Math.round(120 + offset), 52, 188),
    });
  }
  waypoints.push({ x: endX, y: 120 });

  const corridorHalfWidth = spec.difficulty === 1 ? 26 : spec.difficulty === 2 ? 21 : 16;
  const initialVoltage = spec.difficulty === 1 ? 450 : spec.difficulty === 2 ? 780 : 1150;

  return {
    waypoints,
    corridorHalfWidth,
    initialVoltage,
    drainRatePerSec: 360,
    terminalX: endX,
    terminalY: 120,
  };
}

export function distanceToSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const vx = bx - ax;
  const vy = by - ay;
  const lenSq = vx * vx + vy * vy;
  if (lenSq <= 0.0001) return Math.hypot(px - ax, py - ay);
  const t = clamp(((px - ax) * vx + (py - ay) * vy) / lenSq, 0, 1);
  return Math.hypot(px - (ax + vx * t), py - (ay + vy * t));
}

export function distanceToDischargeCorridor(
  px: number,
  py: number,
  waypoints: readonly CorridorPoint[]
): number {
  let minD = Infinity;
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    const d = distanceToSegment(px, py, a.x, a.y, b.x, b.y);
    if (d < minD) minD = d;
  }
  return minD;
}

export function isPointSafeInCorridor(
  px: number,
  py: number,
  instance: Pick<DischargeInstance, 'waypoints' | 'corridorHalfWidth'>,
  assistMode = false
): boolean {
  const dist = distanceToDischargeCorridor(px, py, instance.waypoints);
  return dist <= instance.corridorHalfWidth + (assistMode ? 10 : 0);
}

export function computeDischargeAccuracy(input: {
  wallHits: number;
  elapsedSeconds: number;
}): number {
  const wallPenalty = Math.max(0, Math.round(input.wallHits)) * 10;
  const timePenalty = Math.max(0, input.elapsedSeconds - 22) * 1.2;
  return clamp(Math.round(100 - wallPenalty - timePenalty), 45, 100);
}
