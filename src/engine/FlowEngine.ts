import { FLOW_BALANCE } from '../data/balance';
import { QualityTier } from '../types/game';
import { clamp } from '../utils/math';

/**
 * Mengubah tingkat Aliran (Flow Combo 0..5) berdasarkan hasil perbaikan.
 * Q >= 65 (FUNCTIONAL/MASTERWORK) menaikkan +1; SHODDY menurunkan -1; BOTCHED mereset ke 0.
 */
export function updateFlowLevel(currentFlow: number, resultTier: QualityTier): number {
  const halfStepped = Math.round(clamp(currentFlow, FLOW_BALANCE.minLevel, FLOW_BALANCE.maxLevel) * 2) / 2;
  if (resultTier === 'MASTERWORK' || resultTier === 'FUNCTIONAL') {
    return clamp(halfStepped + 1, FLOW_BALANCE.minLevel, FLOW_BALANCE.maxLevel);
  }
  if (resultTier === 'SHODDY') {
    return clamp(halfStepped - 1, FLOW_BALANCE.minLevel, FLOW_BALANCE.maxLevel);
  }
  return FLOW_BALANCE.minLevel;
}

export function addFlowPartial(currentFlow: number, delta: number): number {
  const safeFlow = clamp(currentFlow, FLOW_BALANCE.minLevel, FLOW_BALANCE.maxLevel);
  return clamp(Math.round((safeFlow + delta) * 2) / 2, FLOW_BALANCE.minLevel, FLOW_BALANCE.maxLevel);
}

/**
 * Awal hari baru membawa maksimal 2 tingkat Aliran dari malam sebelumnya.
 */
export function getNextDayStartingFlow(currentFlow: number): number {
  const safeFlow = clamp(Math.floor(currentFlow), FLOW_BALANCE.minLevel, FLOW_BALANCE.maxLevel);
  return Math.min(safeFlow, FLOW_BALANCE.dayStartCap);
}

/**
 * Bonus pengali tip dari Aliran (+4% per tingkat, maks +20%).
 * Pada Zen Mode bonus uang dinonaktifkan (0) dan Aliran hanya tampil sebagai visual.
 */
export function getFlowTipMultiplierBonus(flowLevel: number, zenMode: boolean): number {
  if (zenMode) return 0;
  const safeFlow = clamp(Math.floor(flowLevel), FLOW_BALANCE.minLevel, FLOW_BALANCE.maxLevel);
  return Math.round(safeFlow * FLOW_BALANCE.tipBonusPerLevel * 1000) / 1000;
}

/**
 * Intensitas kehangatan lampu meja (0..1) seiring naiknya tingkat Aliran.
 */
export function getFlowDeskWarmthIntensity(flowLevel: number): number {
  const safeFlow = clamp(flowLevel, FLOW_BALANCE.minLevel, FLOW_BALANCE.maxLevel);
  return safeFlow / FLOW_BALANCE.maxLevel;
}

/**
 * Menentukan lapisan musik lo-fi yang aktif berdasarkan tingkat Aliran.
 */
export function getFlowMusicLayer(flowLevel: number): 'BASE' | 'DRUMS' | 'MELODY' {
  const safeFlow = clamp(Math.floor(flowLevel), FLOW_BALANCE.minLevel, FLOW_BALANCE.maxLevel);
  if (safeFlow >= 4) return 'MELODY';
  if (safeFlow >= 2) return 'DRUMS';
  return 'BASE';
}
