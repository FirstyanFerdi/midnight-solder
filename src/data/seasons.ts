import { SEASON_BALANCE } from './balance';
import { MusicTrackId, SeasonId, WeatherType } from '../types/game';

export interface SeasonDefinition {
  id: SeasonId;
  title: string;
  subtitle: string;
  description: string;
  themeColorHex: string;
  weatherSequence: readonly WeatherType[];
  guestSpotlights: readonly { name: string; itemHint: string }[];
  rewardDecorId: string;
  rewardTrackId?: MusicTrackId;
  rewardLabel: string;
  storyNodes: {
    openerId: string;
    act2Id: string;
    finaleId: string;
  };
}

export const SEASONS_CATALOG: readonly SeasonDefinition[] = [
  {
    id: 'PASAR_MALAM',
    title: 'Pasar Malam Gang Tengah',
    subtitle: '7 Malam Lampion Kertas & Mainan Elektronik',
    description:
      'Gang depan disulap jadi pasar malam hangat selama 7 hari penuh. Banyak perangkat audio kecil, mainan lampu, dan suasana ceria.',
    themeColorHex: '#F5A623',
    weatherSequence: [
      'DRIZZLE',
      'DRIZZLE',
      'HEAVY_RAIN',
      'DRIZZLE',
      'DRIZZLE',
      'HEAVY_RAIN',
      'DRIZZLE',
    ],
    guestSpotlights: [
      { name: 'Panitia Lampion', itemHint: 'Lampu Hias & Speaker' },
      { name: 'Penjaga Stand Gulali', itemHint: 'Motor Pemanas Mini' },
      { name: 'Operator Piringan', itemHint: 'Pemutar Kaset & Amp' },
      { name: 'Ibu-ibu PKK', itemHint: 'Blender & Kipas Meja' },
    ],
    rewardDecorId: 'decor_lampion_gang',
    rewardTrackId: 'neon_basah',
    rewardLabel: 'Dekor Lampion Gang + Kaset Neon Basah',
    storyNodes: {
      openerId: 'season_pasar_open',
      act2Id: 'season_pasar_act2',
      finaleId: 'season_pasar_end',
    },
  },
  {
    id: 'MATI_LAMPU',
    title: 'Minggu Pemadaman Bergilir',
    subtitle: '7 Malam Senter Darurat & Aki Cadangan',
    description:
      'Pemeliharaan gardu kota berlangsung 7 malam. Warga ramai membawa senter, radio baterai, dan UPS darurat ke meja kerjamu.',
    themeColorHex: '#D884FF',
    weatherSequence: [
      'HEAVY_RAIN',
      'THUNDERSTORM',
      'HEAVY_RAIN',
      'THUNDERSTORM',
      'DRIZZLE',
      'THUNDERSTORM',
      'HEAVY_RAIN',
    ],
    guestSpotlights: [
      { name: 'Raka Menara', itemHint: 'Walkie-Talkie & Power Supply' },
      { name: 'Pak RT Ronda', itemHint: 'Senter Kerja & Charger' },
      { name: 'Pemilik Kos', itemHint: 'Lampu Emergency & Kipas' },
      { name: 'K', itemHint: 'Perangkat Transmisi Darurat' },
    ],
    rewardDecorId: 'decor_lampu_bintang',
    rewardLabel: 'Dekor Lampu Bintang + 1 Komponen Langka (K=100)',
    storyNodes: {
      openerId: 'season_lampu_open',
      act2Id: 'season_lampu_act2',
      finaleId: 'season_lampu_end',
    },
  },
  {
    id: 'HUJAN_ABADI',
    title: 'Tujuh Malam Hujan Abadi',
    subtitle: '7 Malam Gerimis Sunyi & Kaset Lofi Basah',
    description:
      'Langit menjatuhkan hujan pelan tanpa jeda selama tujuh malam. Fokus terasa tenang saat menyolder ditemani suara radio.',
    themeColorHex: '#4EF0D0',
    weatherSequence: [
      'HEAVY_RAIN',
      'HEAVY_RAIN',
      'HEAVY_RAIN',
      'THUNDERSTORM',
      'HEAVY_RAIN',
      'HEAVY_RAIN',
      'DRIZZLE',
    ],
    guestSpotlights: [
      { name: 'Mira & Teman Kos', itemHint: 'Perekam Kaset & Pedal Musik' },
      { name: 'Pak Hendra', itemHint: 'Radio Tabung & Turntable' },
      { name: 'Bu Sari Kedai', itemHint: 'Alat Dapur & Pemanas Kopi' },
      { name: 'Tukang Pos Malam', itemHint: 'Senter & Jam Anti-Air' },
    ],
    rewardDecorId: 'decor_jam_pasir',
    rewardTrackId: 'jam_3_pagi',
    rewardLabel: 'Dekor Jam Pasir + Kaset Jam 3 Pagi',
    storyNodes: {
      openerId: 'season_hujan_open',
      act2Id: 'season_hujan_act2',
      finaleId: 'season_hujan_end',
    },
  },
];

export const SEASONS_BY_ID: Record<SeasonId, SeasonDefinition> = Object.fromEntries(
  SEASONS_CATALOG.map((s) => [s.id, s])
) as Record<SeasonId, SeasonDefinition>;

export function validateSeasonsRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (SEASONS_CATALOG.length < 3) {
    errors.push(`Minimal 3 Musim Gang diperlukan, saat ini ${SEASONS_CATALOG.length}.`);
  }
  const seen = new Set<string>();
  for (const s of SEASONS_CATALOG) {
    if (seen.has(s.id)) errors.push(`ID musim duplikat: ${s.id}`);
    seen.add(s.id);
    if (s.weatherSequence.length !== SEASON_BALANCE.nightsPerSeason) {
      errors.push(`Musim ${s.id} harus punya tepat ${SEASON_BALANCE.nightsPerSeason} hari cuaca.`);
    }
    if (s.guestSpotlights.length < 4) {
      errors.push(`Musim ${s.id} harus punya minimal 4 tamu tema (${s.guestSpotlights.length}).`);
    }
  }
  return { valid: errors.length === 0, errors };
}
