import { beforeEach, describe, expect, it } from 'vitest';
import { INTERN_BALANCE } from '../src/data/balance';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import {
  computeInternActiveBonuses,
  getInternRankFromXp,
  isInternEligible,
  pickNextDimasArcNode,
  runInternEveningShift,
} from '../src/engine/InternEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { useGameStore } from '../src/store/useGameStore';

describe('Magang Sore Dimas 3 Rank & Mini-Arc 3 Babak (InternEngine)', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame('NORMAL');
  });

  it('mensyaratkan Level >= 4 dan Kehangatan Gang >= 2 sebelum rekrut', () => {
    const base = createInitialGameState(123);
    expect(isInternEligible(3, base.neighborhoodWarmth).eligible).toBe(false);

    const warmEnough = { ...base.neighborhoodWarmth, kedai_sari: 2 };
    expect(isInternEligible(4, warmEnough).eligible).toBe(true);
  });

  it('meningkatkan Rank 1->2->3 sesuai XP dan memberi bonus tugas tanpa hukuman', () => {
    expect(getInternRankFromXp(0)).toBe(1);
    expect(getInternRankFromXp(INTERN_BALANCE.rankXpThresholds[1])).toBe(2);
    expect(getInternRankFromXp(INTERN_BALANCE.rankXpThresholds[2])).toBe(3);

    const st = createInitialGameState(456);
    st.internState = {
      ...st.internState,
      recruited: true,
      dismissed: false,
      activeTask: 'CLEAN_DUST',
      rank: 3,
      xp: 8,
    };
    const passive = computeInternActiveBonuses(st.internState);
    expect(passive.dustReductionRate).toBe(0.5);

    st.internState.activeTask = 'TIDY_DRAWER';
    const passiveTidy = computeInternActiveBonuses(st.internState);
    expect(passiveTidy.drawerFocusBonus).toBe(12);

    const run = runInternEveningShift({
      intern: st.internState,
      day: 5,
      seed: 456,
      currentMoney: 100_000,
    });
    expect(run.wagePaid).toBe(INTERN_BALANCE.dailyWage);
    expect(run.focusBonusApplied).toBe(12);
    expect(run.nextInternState.tasksCompleted).toBe(1);
  });

  it('memvalidasi 3 babak mini-arc Dimas di StoryEngine dan pelepasan lunak tanpa kerusakan', () => {
    expect(STORY_DIALOGUES['dimas_arc_1']).toBeDefined();
    expect(STORY_DIALOGUES['dimas_arc_2']).toBeDefined();
    expect(STORY_DIALOGUES['dimas_arc_3']).toBeDefined();

    useGameStore.setState((s) => ({
      level: 4,
      neighborhoodWarmth: { ...s.neighborhoodWarmth, kedai_sari: 3 },
      money: 200_000,
    }));

    expect(useGameStore.getState().recruitOrResumeIntern()).toBe(true);
    useGameStore.getState().setInternTask('SORT_JUNK');
    useGameStore.getState().openShopNightShift();

    const st = useGameStore.getState();
    expect(st.internState.tasksCompleted).toBe(1);
    expect(st.featureTelemetry.internTasksRun).toBe(1);
    expect(pickNextDimasArcNode({ ...st.internState, arcStage: 0 })).toBe('dimas_arc_1');

    // Istirahatkan lunak tanpa penalti uang atau reputasi
    const repBefore = st.reputation;
    useGameStore.getState().dismissInternSoftly();
    expect(useGameStore.getState().internState.dismissed).toBe(true);
    expect(useGameStore.getState().reputation).toBe(repBefore);
  });
});
