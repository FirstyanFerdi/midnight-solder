import { beforeEach, describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { DEFAULT_MIXTAPE_PARAMS } from '../src/data/mixtapePresets';
import { evaluateAchievements } from '../src/engine/AchievementEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { serializeTelemetryLogs } from '../src/engine/TelemetryEngine';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';
import { useGameStore } from '../src/store/useGameStore';

describe('Fase 8 Integration (Achievements, Perks, Telemetry v1.3)', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame('NORMAL');
  });

  it('includes >= 15 new Fase 8 achievements and unlocks them smoothly without softlocks', () => {
    const f8Ids = [
      'ach_pesanan_pertama',
      'ach_bintang_lima_pertama',
      'ach_perancang_gang',
      'ach_revisi_tidak_perlu',
      'ach_tanpa_menyerah',
      'ach_studio_rumahan',
      'ach_koleksi_kaset',
      'ach_pembuat_selera',
      'ach_pas_seleranya_mira',
      'ach_hadiah_nada_sari',
      'ach_masuk_radio_hendra',
      'ach_surat_menyurat',
      'ach_penjaga_kartu_pos',
      'ach_balas_ramah',
      'ach_kaset_dari_sahabat',
      'ach_ahli_tiga_pilar',
    ];
    for (const id of f8Ids) {
      expect(ACHIEVEMENTS.some((a) => a.id === id)).toBe(true);
    }

    const st = createInitialGameState(123);
    st.featureTelemetry.commissionsCompleted = 1;
    st.featureTelemetry.tapesCreated = 1;
    st.featureTelemetry.lettersOpened = 1;
    st.tapesOwned = [
      {
        id: 't1',
        title: 'Test Tape',
        shareCode: 'KKTAPE-TEST',
        createdDay: 5,
        authorName: 'Teknisi',
        labelColor: '#F5A623',
        stickerId: 'NONE',
        params: { ...DEFAULT_MIXTAPE_PARAMS, hasMiraGuitarLayer: true },
        isNpcTape: true,
      },
    ];
    const evalRes = evaluateAchievements(st);
    expect(evalRes.nextUnlockedIds).toContain('ach_pesanan_pertama');
    expect(evalRes.nextUnlockedIds).toContain('ach_studio_rumahan');
    expect(evalRes.nextUnlockedIds).toContain('ach_pas_seleranya_mira');
    expect(evalRes.nextUnlockedIds).toContain('ach_kaset_dari_sahabat');
    expect(evalRes.nextUnlockedIds).toContain('ach_ahli_tiga_pilar');
  });

  it('exposes obrolan_hangat and gelombang_jinak commission bonuses cleanly through getEffectiveStats', () => {
    const baseStats = getEffectiveStats([], 0);
    expect(baseStats.commissionExtraClarifications).toBe(0);
    expect(baseStats.commissionJelasBonus).toBe(0);

    const perkStats = getEffectiveStats([], 0, {
      perks: { obrolan_hangat: 1, gelombang_jinak: 2 },
    });
    expect(perkStats.commissionExtraClarifications).toBe(1);
    expect(perkStats.commissionJelasBonus).toBe(6);
  });

  it('exports telemetry JSON version 1.3.0 with all Fase 8 featureTelemetry counters', () => {
    const st = createInitialGameState(999);
    st.featureTelemetry.commissionsCompleted = 2;
    st.featureTelemetry.tapesCreated = 3;
    st.featureTelemetry.lettersReplied = 4;

    const json = JSON.parse(serializeTelemetryLogs(st.telemetryLogs, st.featureTelemetry));
    expect(json.version).toBe('1.3.0');
    expect(json.anonymousLocalOnly).toBe(true);
    expect(json.featureTelemetry.commissionsCompleted).toBe(2);
    expect(json.featureTelemetry.tapesCreated).toBe(3);
    expect(json.featureTelemetry.lettersReplied).toBe(4);
  });
});
