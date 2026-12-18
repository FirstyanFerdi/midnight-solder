import { DAY_PHASE_BALANCE } from './balance';
import { DayLocationId, DayLocationSpec } from '../types/game';

/**
 * Katalog 9 simpul lokasi Keliling Gang pada Fase Siang (Fase 13).
 * Minimal 8 lokasi selalu tersedia di gang harian; 1 lokasi musiman muncul di Endless/Musim Gang.
 */
export const DAY_LOCATIONS: readonly DayLocationSpec[] = [
  {
    id: 'kedai_sari',
    name: 'Kedai Kopi Bu Sari',
    subtitle: 'Seberang Bengkel · Kanopi Kuning',
    description:
      'Teras berkisi kayu dengan panci rebusan air, toples rengginang, dan aroma kopi tubruk yang sudah tercium sejak pukul satu siang.',
    activities: ['HANGOUT', 'LOCAL_SHOP', 'DELIVER_ORDER'],
    npcIds: ['char_sari'],
    closedInHeavyRain: false,
    palettePrimaryHex: '#C87D1C',
    paletteAccentHex: '#FFE099',
  },
  {
    id: 'pos_ronda',
    name: 'Pos Ronda RT 04',
    subtitle: 'Tikungan Gang Utara · Gardu Bambu',
    description:
      'Gardu ronda berlantai papan dengan kentongan bambu, papan catur separuh jalan, dan kardus barang hibah warga di kolong bangku.',
    activities: ['SCAVENGE', 'HELP_NEIGHBOR', 'CASE_CLUE'],
    npcIds: ['warga_rt'],
    closedInHeavyRain: false,
    palettePrimaryHex: '#2D6A4F',
    paletteAccentHex: '#F5D67B',
  },
  {
    id: 'warung_rokok',
    name: 'Warung Kelontong Cik Mei',
    subtitle: 'Sebelah Kiri Ruko · Etalase Kaca',
    description:
      'Etalase kaleng kerupuk, baterai sel kering, sekring tabung, dan kipas angin kecil yang berbunyi tek-tek konstan.',
    activities: ['LOCAL_SHOP', 'SCAVENGE', 'DELIVER_ORDER'],
    npcIds: ['vendor_cik_mei'],
    closedInHeavyRain: false,
    palettePrimaryHex: '#942F36',
    paletteAccentHex: '#F5A623',
  },
  {
    id: 'kios_fotokopi',
    name: 'Kios Fotokopi Mas Jono',
    subtitle: '3 Pintu ke Kanan · Bau Kertas & Ozon',
    description:
      'Tumpukan bundel skema servis lama, mesin fotokopi berbunyi hangat, dan laci penuh kapasitor bekas mesin cetak.',
    activities: ['CASE_CLUE', 'HELP_NEIGHBOR', 'SCAVENGE'],
    npcIds: ['mas_jono'],
    closedInHeavyRain: false,
    palettePrimaryHex: '#265855',
    paletteAccentHex: '#4EF0D0',
  },
  {
    id: 'bengkel_jarot',
    name: 'Bengkel Kilat Bang Jarot',
    subtitle: 'Seberang Kiri · Kanopi Biru-Kuning',
    description:
      'Meja solder kembar, jam stopwatch mekanis tergantung di tiang pintu, dan Bang Jarot yang selalu sibuk menantang siapa pun yang lewat.',
    activities: ['CHALLENGE_JAROT', 'LOCAL_SHOP', 'HANGOUT'],
    npcIds: ['char_jarot'],
    closedInHeavyRain: false,
    palettePrimaryHex: '#1D4ED8',
    paletteAccentHex: '#F5A623',
  },
  {
    id: 'rumah_hendra',
    name: 'Rumah Antena Pak Hendra',
    subtitle: 'Gang Buntu Barat · Pagar Kayu',
    description:
      'Rumah berjendela kisi tua dengan tiang antena bambu tinggi di halaman dan suara radio gelombang pendek lirih dari dalam.',
    activities: ['HANGOUT', 'DELIVER_ORDER', 'PHOTO_SPOT'],
    npcIds: ['char_hendra'],
    closedInHeavyRain: false,
    palettePrimaryHex: '#6E472B',
    paletteAccentHex: '#F5D67B',
  },
  {
    id: 'kos_mira',
    name: 'Kos Pintu Hijau Mira',
    subtitle: 'Gang Samping Kanan · Balkon Seng',
    description:
      'Jemuran pakaian yang baru diangkat sebelum mendung dan jendela lantai dua tempat gitar serta pedal efek sering diuji pelan.',
    activities: ['HELP_NEIGHBOR', 'HANGOUT', 'PHOTO_SPOT'],
    npcIds: ['char_mira'],
    closedInHeavyRain: false,
    palettePrimaryHex: '#1E5631',
    paletteAccentHex: '#7CD689',
  },
  {
    id: 'menara_raka',
    name: 'Menara Pemancar Ujung Rel',
    subtitle: 'Ujung Gang Selatan · Platform Atas',
    description:
      'Menara relay besi bercat merah-putih tempat Raka memantau sinyal radio gang dan awan senja sebelum malam turun.',
    activities: ['PHOTO_SPOT', 'CASE_CLUE', 'HANGOUT'],
    npcIds: ['char_raka'],
    closedInHeavyRain: true,
    palettePrimaryHex: '#415585',
    paletteAccentHex: '#E05A47',
  },
  {
    id: 'lapak_musiman',
    name: 'Terpal Bazar & Musim Gang',
    subtitle: 'Lahan Kosong Dekat Rel · Musim/Santai',
    description:
      'Terpal bergaris tempat warga membuka lapak dadakan berisi perkakas jadul, barang bekas berharga, dan camilan sore.',
    activities: ['SCAVENGE', 'LOCAL_SHOP', 'PHOTO_SPOT'],
    npcIds: ['warga_bazar'],
    closedInHeavyRain: true,
    requiresSeasonOrEndless: true,
    palettePrimaryHex: '#C87D1C',
    paletteAccentHex: '#4EF0D0',
  },
];

export const DAY_LOCATIONS_BY_ID: Record<DayLocationId, DayLocationSpec> = Object.fromEntries(
  DAY_LOCATIONS.map((loc) => [loc.id, loc])
) as Record<DayLocationId, DayLocationSpec>;

export function validateDayLocationsCatalog(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (DAY_LOCATIONS.length < DAY_PHASE_BALANCE.minLocationsCount) {
    errors.push(
      `Minimal ${DAY_PHASE_BALANCE.minLocationsCount} lokasi siang diperlukan, saat ini ${DAY_LOCATIONS.length}.`
    );
  }
  const seen = new Set<string>();
  let openInHeavyRainCount = 0;
  for (const loc of DAY_LOCATIONS) {
    if (seen.has(loc.id)) errors.push(`ID lokasi siang duplikat: ${loc.id}`);
    seen.add(loc.id);
    if (loc.activities.length < 2) {
      errors.push(`Lokasi ${loc.id} harus memiliki minimal 2 aktivitas.`);
    }
    if (!loc.closedInHeavyRain && !loc.requiresSeasonOrEndless) {
      openInHeavyRainCount += 1;
    }
  }
  if (openInHeavyRainCount < 4) {
    errors.push(
      `Hujan deras tidak boleh mengunci terlalu banyak lokasi (${openInHeavyRainCount} tetap buka).`
    );
  }
  return { valid: errors.length === 0, errors };
}
