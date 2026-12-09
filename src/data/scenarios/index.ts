import { ScenarioChapterId, ScenarioSpec } from '../../types/game';
import { CHAPTER_1_SCENARIOS } from './chapter1';
import { CHAPTER_2_SCENARIOS } from './chapter2';
import { CHAPTER_3_SCENARIOS } from './chapter3';
import { CHAPTER_4_SCENARIOS } from './chapter4';

export interface ScenarioChapterMeta {
  id: ScenarioChapterId;
  title: string;
  subtitle: string;
  rewardBlueprintId: string;
}

export const SCENARIO_CHAPTER_META: Record<ScenarioChapterId, ScenarioChapterMeta> = {
  1: {
    id: 1,
    title: 'Bab 1 — Pemanasan Gang',
    subtitle: 'Malam ringan untuk melatih dasar ketelitian sebelum badai tiba.',
    rewardBlueprintId: 'bp_radio_kristal',
  },
  2: {
    id: 2,
    title: 'Bab 2 — Musim Hajatan',
    subtitle: 'Antrean padat warga gang dengan syarat mutu yang makin tinggi.',
    rewardBlueprintId: 'bp_alarm_pintu',
  },
  3: {
    id: 3,
    title: 'Bab 3 — Gang Berguncang',
    subtitle: 'Pemadaman bergilir, meja bergetar, dan kondisi cuaca tak terduga.',
    rewardBlueprintId: 'bp_pemancar_lofi',
  },
  4: {
    id: 4,
    title: 'Bab 4 — Teknisi Sejati',
    subtitle: 'Ujian kehormatan teknisi malam dengan kendala paling unik.',
    rewardBlueprintId: 'bp_jam_pasir',
  },
};

export const SCENARIOS_CATALOG: readonly ScenarioSpec[] = [
  ...CHAPTER_1_SCENARIOS,
  ...CHAPTER_2_SCENARIOS,
  ...CHAPTER_3_SCENARIOS,
  ...CHAPTER_4_SCENARIOS,
];

export const SCENARIOS_BY_ID: Record<string, ScenarioSpec> = Object.fromEntries(
  SCENARIOS_CATALOG.map((s) => [s.id, s])
);

export function getScenarioById(id: string): ScenarioSpec | undefined {
  return SCENARIOS_BY_ID[id];
}
