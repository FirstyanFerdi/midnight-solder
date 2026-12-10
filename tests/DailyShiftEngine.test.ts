import { describe, expect, it } from 'vitest';
import { DAILY_SHIFT_BALANCE } from '../src/data/balance';
import {
  buildDailyShiftSetup,
  computeDailyShiftScore,
  dateKeyToSeed,
  formatDailyShiftShareCode,
  formatDateKey,
  parseDailyShiftShareCode,
  recordDailyShiftEntry,
} from '../src/engine/DailyShiftEngine';

describe('DailyShiftEngine', () => {
  it('produces identical date seeds, weather sequence, and offered cards for identical dateKey', () => {
    const a = buildDailyShiftSetup('20261202');
    const b = buildDailyShiftSetup('20261202');
    const other = buildDailyShiftSetup('20261203');

    expect(a.seed).toBe(b.seed);
    expect(a.weatherSequence).toEqual(b.weatherSequence);
    expect(a.offeredCardIdsByNight).toEqual(b.offeredCardIdsByNight);
    expect(a.startingMoney).toBe(DAILY_SHIFT_BALANCE.startingMoney);
    expect(a.nightsCount).toBe(3);

    expect(dateKeyToSeed('20261202')).not.toBe(dateKeyToSeed('20261203'));
    expect(a.seed).not.toBe(other.seed);
  });

  it('formats date keys, scores, and share codes deterministically', () => {
    const key = formatDateKey(new Date(2026, 11, 2)); // 2 Des 2026
    expect(key).toBe('20261202');

    const score = computeDailyShiftScore({
      finalMoney: 420_000,
      avgQuality: 88,
      challengesCompleted: 2,
    });
    expect(score).toBe(420_000 + 88 * 2500 + 90_000);
    expect(formatDailyShiftShareCode(key, score)).toBe(`MS-20261202-${score}`);
    expect(parseDailyShiftShareCode(`MS-20261202-${score}`)).toEqual({
      ok: true,
      prefix: 'MS',
      dateKey: '20261202',
      score,
    });
    expect(parseDailyShiftShareCode(`KK-20261202-${score}`)).toEqual({
      ok: true,
      prefix: 'KK',
      dateKey: '20261202',
      score,
    });
  });

  it('caps personal daily history cleanly at 30 sorted top scores without absentee loss', () => {
    let history = recordDailyShiftEntry([], {
      dateKey: '20261201',
      seed: 10,
      score: 500_000,
      finalMoney: 350_000,
      avgQuality: 60,
      challengesCompleted: 0,
      code: 'KK-20261201-500000',
    });

    for (let i = 0; i < 35; i++) {
      history = recordDailyShiftEntry(history, {
        dateKey: `202612${String((i % 28) + 1).padStart(2, '0')}`,
        seed: i + 1,
        score: 400_000 + i * 10_000,
        finalMoney: 300_000,
        avgQuality: 70,
        challengesCompleted: 1,
        code: `KK-RUN-${400_000 + i * 10_000}`,
      });
    }

    expect(history).toHaveLength(DAILY_SHIFT_BALANCE.maxHistoryEntries);
    expect(history[0].score).toBeGreaterThanOrEqual(history[history.length - 1].score);
  });
});
