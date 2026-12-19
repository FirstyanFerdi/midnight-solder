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

export const FESTIVAL_MUSIC_CASSETTES: readonly MusicCassetteSpec[] = [
  {
    id: 'fest_pasar_malam',
    title: 'Festival — Roda Bianglala Gang',
    subtitle: 'Lo-fi riang G Mayor menemani lampu untai pasar malam.',
    unlockHint: 'Ikuti atau selesaikan Festival Pasar Malam Gang.',
    themeTag: 'NEON_BASAH',
    preferredWeather: ['DRIZZLE', 'HEAVY_RAIN'],
    baseBpm: 80,
    swingRatio: 0.57,
    rootMidi: 55, // G3
    majorScale: [0, 2, 4, 5, 7, 9, 11],
    minorScale: [0, 2, 3, 5, 7, 9, 10],
  },
  {
    id: 'fest_syukuran',
    title: 'Festival — Teh Manis Halaman Balai',
    subtitle: 'Akord hangat E Dorian untuk malam syukuran tetangga.',
    unlockHint: 'Ikuti atau selesaikan Festival Malam Syukuran Gang.',
    themeTag: 'KAYU_HANGAT',
    preferredWeather: ['DRIZZLE', 'HEAVY_RAIN'],
    baseBpm: 75,
    swingRatio: 0.56,
    rootMidi: 64, // E4
    majorScale: [0, 2, 3, 5, 7, 9, 10],
    minorScale: [0, 2, 3, 5, 7, 8, 10],
  },
  {
    id: 'fest_pesta_rakyat',
    title: 'Festival — Baris Lampu Teras 17',
    subtitle: 'Nada optimis F Mayor pengiring lomba rakyat malam.',
    unlockHint: 'Ikuti atau selesaikan Pesta Rakyat Kemerdekaan.',
    themeTag: 'AMBER_KLASIK',
    preferredWeather: ['DRIZZLE'],
    baseBpm: 82,
    swingRatio: 0.56,
    rootMidi: 53, // F3
    majorScale: [0, 2, 4, 5, 7, 9, 11],
    minorScale: [0, 2, 3, 5, 7, 8, 10],
  },
  {
    id: 'fest_bazar_amal',
    title: 'Festival — Kotak Suku Cadang Berbagi',
    subtitle: 'Melodi tenang D Mayor untuk merawat barang donasi warga.',
    unlockHint: 'Ikuti atau selesaikan Bazar Barang Layak Pakai.',
    themeTag: 'KEBUN_KECIL',
    preferredWeather: ['DRIZZLE', 'HEAVY_RAIN'],
    baseBpm: 74,
    swingRatio: 0.54,
    rootMidi: 62, // D4
    majorScale: [0, 2, 4, 5, 7, 9, 11],
    minorScale: [0, 2, 3, 5, 7, 9, 10],
  },
  {
    id: 'fest_panen_hujan',
    title: 'Festival — Senandung Atap Seng',
    subtitle: 'Pijar nada teduh C Dorian seirama rintik hujan deras.',
    unlockHint: 'Ikuti atau selesaikan Festival Musim Hujan.',
    themeTag: 'PANGGUNG_LOFI',
    preferredWeather: ['HEAVY_RAIN', 'THUNDERSTORM'],
    baseBpm: 70,
    swingRatio: 0.55,
    rootMidi: 60, // C4
    majorScale: [0, 2, 3, 5, 7, 9, 10],
    minorScale: [0, 2, 3, 5, 7, 8, 10],
  },
  {
    id: 'fest_tutup_tahun',
    title: 'Festival — Lonceng Pukul Dua Belas',
    subtitle: 'Harmoni A Mayor khidmat menyambut malam tutup tahun.',
    unlockHint: 'Ikuti atau selesaikan Malam Lentera Tutup Tahun.',
    themeTag: 'LAB_RETRO',
    preferredWeather: ['DRIZZLE', 'THUNDERSTORM'],
    baseBpm: 72,
    swingRatio: 0.54,
    rootMidi: 57, // A3
    majorScale: [0, 2, 4, 5, 7, 9, 11],
    minorScale: [0, 2, 3, 5, 7, 8, 10],
  },
];

export const ALL_MUSIC_CASSETTES: readonly MusicCassetteSpec[] = [
  ...MUSIC_CASSETTES,
  ...FESTIVAL_MUSIC_CASSETTES,
];

export const MUSIC_CASSETTES_BY_ID: Record<MusicTrackId, MusicCassetteSpec> =
  ALL_MUSIC_CASSETTES.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<MusicTrackId, MusicCassetteSpec>
  );
