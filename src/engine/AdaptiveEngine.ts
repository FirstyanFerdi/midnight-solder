import { ADAPTIVE_BALANCE } from '../data/balance';
import { GameState } from '../types/game';
import { calculateRentDue } from './EconomyEngine';

export interface AdaptiveDifficultyAssessment {
  mode: 'ASSISTING' | 'CHALLENGING' | 'NEUTRAL';
  tipBonus: number;
  tier3Bias: number;
  challengeChanceBoost: number;
  reason: string;
}

/**
 * Kesulitan adaptif lembut (tanpa menghukum pemain):
 * - Bantu bila >=2 Botched berturut atau kas tipis di dekat hari sewa.
 * - Tambah variasi tantangan ringan bila kas sudah melampaui 2x target sewa.
 * Dapat dimatikan kapan saja lewat pengaturan `adaptiveDifficulty`.
 */
export function evaluateAdaptiveDifficulty(
  state: Pick<
    GameState,
    | 'adaptiveDifficulty'
    | 'consecutiveBotched'
    | 'day'
    | 'money'
    | 'debt'
    | 'endlessMode'
    | 'difficultyPreset'
    | 'ngPlusCount'
  >
): AdaptiveDifficultyAssessment {
  if (!state.adaptiveDifficulty) {
    return {
      mode: 'NEUTRAL',
      tipBonus: 0,
      tier3Bias: 0,
      challengeChanceBoost: 0,
      reason: 'Dinonaktifkan oleh pemain.',
    };
  }

  const nextRentDay =
    !state.endlessMode && state.day <= 7
      ? 7
      : !state.endlessMode && state.day <= 14
        ? 14
        : state.day + ((7 - (state.day % 7)) % 7);

  const upcomingRent = calculateRentDue(
    nextRentDay,
    state.debt,
    state.endlessMode || nextRentDay > 14,
    state.difficultyPreset,
    state.ngPlusCount
  );

  const isNearRent = nextRentDay - state.day <= 1;
  const isLowCashNearRent =
    upcomingRent > 0 && isNearRent && state.money <= upcomingRent * ADAPTIVE_BALANCE.lowCashRentRatio;

  if (state.consecutiveBotched >= ADAPTIVE_BALANCE.botchedTriggerCount || isLowCashNearRent) {
    return {
      mode: 'ASSISTING',
      tipBonus: ADAPTIVE_BALANCE.helpTipBonus,
      tier3Bias: -ADAPTIVE_BALANCE.helpEasyDeviceBias,
      challengeChanceBoost: -0.1,
      reason:
        state.consecutiveBotched >= ADAPTIVE_BALANCE.botchedTriggerCount
          ? 'Membantu pelan setelah beberapa hasil Botched berturut-turut.'
          : 'Memberi kelonggaran order & tip ringan menjelang jatuh tempo sewa.',
    };
  }

  if (upcomingRent > 0 && state.money >= upcomingRent * ADAPTIVE_BALANCE.highCashRentRatio) {
    return {
      mode: 'CHALLENGING',
      tipBonus: 0,
      tier3Bias: ADAPTIVE_BALANCE.challengeTier3Bias,
      challengeChanceBoost: 0.1,
      reason: 'Kas bengkel sehat — peluang perangkat Tier 3 & tantangan opsional sedikit lebih aktif.',
    };
  }

  return {
    mode: 'NEUTRAL',
    tipBonus: 0,
    tier3Bias: 0,
    challengeChanceBoost: 0,
    reason: 'Kondisi bengkel seimbang.',
  };
}
