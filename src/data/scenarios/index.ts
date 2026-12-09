import { ScenarioChapterId, ScenarioSpec } from '../../types/game';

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
  {
    id: 'sc_1_1_malam_pertama',
    chapter: 1,
    orderInChapter: 1,
    title: 'Malam Pertama Kali',
    intro: 'Gerimis tipis turun di gang. Tiga tetangga menitipkan barang sederhana untuk dicoba pelan-pelan.',
    closingMessage: 'Meja bersih, kopi masih hangat. Pemanasan yang manis!',
    hintText: 'Bersihkan debu di atas 80% dan jangan terburu-buru saat menyolder.',
    seed: 10101,
    startMoney: 150_000,
    rules: [
      { type: 'StartMoney', amount: 150_000, description: 'Modal awal Rp150.000' },
      { type: 'ForcedWeather', weather: 'DRIZZLE', description: 'Cuaca gerimis tenang' },
    ],
    queueScript: [
      { customerId: 'gen_1', deviceId: 'senter_jadul', minute: 5 },
      { customerId: 'gen_2', deviceId: 'radio_saku', minute: 35 },
      { customerId: 'gen_3', deviceId: 'jam_digital', minute: 70 },
    ],
    starTargets: {
      star1Desc: 'Selesaikan 3 order (Q ≥ 40)',
      star2Desc: 'Rata-rata Q ≥ 78',
      star3Desc: 'Rata-rata Q ≥ 88 & tanpa Botched',
      minOrdersCompleted: 3,
      minAvgQuality: 88,
      maxBotchedAllowed: 0,
    },
    rewardLabel: 'Kenangan Malam Lain #1',
  },
  {
    id: 'sc_1_2_banyak_baterai',
    chapter: 1,
    orderInChapter: 2,
    title: 'Malam Banyak Baterai',
    intro: 'Satu blok kos mendadak kehabisan daya bersamaan setelah lampu gang berkedip.',
    closingMessage: 'Semua senter dan walkman kembali berdenyut lancar.',
    hintText: 'Pastikan polaritas + / − baterai koin tidak terbalik.',
    seed: 10102,
    startMoney: 120_000,
    rules: [
      { type: 'StartMoney', amount: 120_000, description: 'Modal awal Rp120.000' },
      { type: 'PatienceMultiplier', multiplier: 1.1, description: 'Pelanggan agak lebih sabar (+10%)' },
    ],
    queueScript: [
      { customerId: 'gen_2', deviceId: 'walkman', minute: 5 },
      { customerId: 'gen_4', deviceId: 'senter_jadul', minute: 40 },
      { customerId: 'gen_5', deviceId: 'kalkulator_tabung', minute: 80 },
    ],
    starTargets: {
      star1Desc: 'Selesaikan 3 order (Q ≥ 40)',
      star2Desc: 'Rata-rata Q ≥ 76',
      star3Desc: 'Rata-rata Q ≥ 86 & tanpa Botched',
      minOrdersCompleted: 3,
      minAvgQuality: 86,
      maxBotchedAllowed: 0,
    },
    rewardLabel: 'Stiker Album: Baterai Kembar',
    rewardStickerId: 'stiker_baterai_kembar',
  },
];

export const SCENARIOS_BY_ID: Record<string, ScenarioSpec> = Object.fromEntries(
  SCENARIOS_CATALOG.map((s) => [s.id, s])
);

export function getScenarioById(id: string): ScenarioSpec | undefined {
  return SCENARIOS_BY_ID[id];
}
