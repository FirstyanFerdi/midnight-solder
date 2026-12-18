import { MusicTrackId, ShopThemeId, WeatherType } from '../types/game';

export interface MusicCassetteSpec {
  id: MusicTrackId;
  title: string;
  subtitle: string;
  unlockHint: string;
  themeTag: ShopThemeId;
  preferredWeather: readonly WeatherType[];
  baseBpm: number;
  swingRatio: number;
  rootMidi: number;
  majorScale: readonly number[];
  minorScale: readonly number[];
}

export const MUSIC_CASSETTES: readonly MusicCassetteSpec[] = [
  {
    id: 'hujan_pertama',
    title: 'Kaset 1 — Hujan Pertama',
    subtitle: 'Akord hangat C Mayor untuk malam awal bengkel.',
    unlockHint: 'Terbuka sejak awal permainan.',
    themeTag: 'AMBER_KLASIK',
    preferredWeather: ['DRIZZLE', 'HEAVY_RAIN'],
    baseBpm: 74,
    swingRatio: 0.55,
    rootMidi: 60, // C4
    majorScale: [0, 2, 4, 5, 7, 9, 11],
    minorScale: [0, 2, 3, 5, 7, 8, 10],
  },
  {
    id: 'kopi_tubruk',
    title: 'Kaset 2 — Kopi Tubruk',
    subtitle: 'Ritme santai D Dorian beraroma kopi sangrai.',
    unlockHint: 'Kumpulkan 10 Kenangan atau capai Level Bengkel 3.',
    themeTag: 'KAYU_HANGAT',
    preferredWeather: ['DRIZZLE', 'HEAVY_RAIN'],
    baseBpm: 78,
    swingRatio: 0.57,
    rootMidi: 62, // D4
    majorScale: [0, 2, 3, 5, 7, 9, 10], // D Dorian
    minorScale: [0, 2, 3, 5, 7, 8, 10],
  },
  {
    id: 'neon_basah',
    title: 'Kaset 3 — Neon Basah',
    subtitle: 'Pantulan cahaya reklame di aspal basah A Minor.',
    unlockHint: 'Kumpulkan 30 Kenangan atau capai Level Bengkel 6.',
    themeTag: 'NEON_BASAH',
    preferredWeather: ['HEAVY_RAIN', 'THUNDERSTORM'],
    baseBpm: 72,
    swingRatio: 0.56,
    rootMidi: 57, // A3
    majorScale: [0, 2, 3, 5, 7, 8, 10], // A Minor
    minorScale: [0, 2, 3, 5, 7, 8, 10],
  },
  {
    id: 'jam_3_pagi',
    title: 'Kaset 4 — Jam 3 Pagi',
    subtitle: 'Nada hening F Minor menemani tutup toko.',
    unlockHint: 'Kumpulkan 50 Kenangan, capai Level 9, atau tamatkan cerita.',
    themeTag: 'PANGGUNG_LOFI',
    preferredWeather: ['THUNDERSTORM', 'DRIZZLE'],
    baseBpm: 68,
    swingRatio: 0.54,
    rootMidi: 53, // F3
    majorScale: [0, 2, 3, 5, 7, 8, 10], // F Minor
    minorScale: [0, 2, 3, 5, 7, 8, 10],
  },
  {
    id: 'jam_2_pagi',
    title: 'Kaset 5 — Jam 2 Pagi',
    subtitle: 'Akord teduh G Dorian menemani langkah pelanggan larut malam.',
    unlockHint: 'Layani tamu pukul 02:00 (Jam Hantu) atau kumpulkan 5 Arsip Seberang.',
    themeTag: 'NEON_BASAH',
    preferredWeather: ['DRIZZLE', 'HEAVY_RAIN', 'THUNDERSTORM'],
    baseBpm: 70,
    swingRatio: 0.55,
    rootMidi: 55, // G3
    majorScale: [0, 2, 3, 5, 7, 9, 10], // G Dorian
    minorScale: [0, 2, 3, 5, 7, 8, 10], // G Minor
  },
];

export const MUSIC_CASSETTES_BY_ID: Record<MusicTrackId, MusicCassetteSpec> =
  MUSIC_CASSETTES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<MusicTrackId, MusicCassetteSpec>
  );
