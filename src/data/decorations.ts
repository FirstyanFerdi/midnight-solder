import { DecorSlot, MusicTrackId } from '../types/game';

export interface DecorItemBlueprint {
  id: string;
  slot: DecorSlot;
  name: string;
  description: string;
  cost: number; // 0 jika dibuka via milestone/upgrade/bintang
  unlockSourceLabel: string;
  focusBonus?: number;
  patienceBonus?: number;
  primaryColor: string;
  accentColor: string;
  iconKind: 'POSTER' | 'PLANT' | 'LAMP' | 'RADIO' | 'AQUARIUM' | 'PLUSH' | 'CHARM' | 'CLOCK';
}

export const DECOR_SLOT_LABELS: Record<DecorSlot, { name: string; posHint: string }> = {
  WALL_SHELF: { name: 'Rak Dinding', posHint: 'Dinding belakang sebelah kanan' },
  SIDE_TABLE: { name: 'Meja Samping', posHint: 'Meja kecil dekat colokan' },
  WINDOW: { name: 'Jendela', posHint: 'Ambang kaca menghadap hujan' },
  FLOOR: { name: 'Lantai', posHint: 'Sudut lantai dekat pintu masuk' },
  CEILING: { name: 'Langit-Langit', posHint: 'Gantungan dekat papan neon' },
  COUNTER: { name: 'Konter', posHint: 'Sudut meja transaksi' },
};

export const DECOR_ITEMS: readonly DecorItemBlueprint[] = [
  // WALL_SHELF (4)
  {
    id: 'decor_poster_hujan',
    slot: 'WALL_SHELF',
    name: 'Poster Hujan Tengah Malam',
    description: 'Poster sablon edisi warung seberang bergambar payung kuning.',
    cost: 0,
    unlockSourceLabel: 'Terbuka otomatis saat 20 Kenangan terkumpul',
    focusBonus: 2,
    primaryColor: '#25324B',
    accentColor: '#F5A623',
    iconKind: 'POSTER',
  },
  {
    id: 'decor_radio_kecil',
    slot: 'WALL_SHELF',
    name: 'Radio Kayu Mini',
    description: 'Replika radio saku yang memancarkan nuansa nostalgia hangat.',
    cost: 45_000,
    unlockSourceLabel: 'Beli Rp45.000',
    patienceBonus: 0.02,
    primaryColor: '#6E472B',
    accentColor: '#4EF0D0',
    iconKind: 'RADIO',
  },
  {
    id: 'decor_buku_skema',
    slot: 'WALL_SHELF',
    name: 'Jajaran Buku Skema Klasik',
    description: 'Tumpukan buku panduan resistor dan tabung vakum tahun 80-an.',
    cost: 35_000,
    unlockSourceLabel: 'Beli Rp35.000',
    primaryColor: '#1E5631',
    accentColor: '#EAE4D3',
    iconKind: 'POSTER',
  },
  {
    id: 'decor_papan_pin',
    slot: 'WALL_SHELF',
    name: 'Papan Catatan Polaroid',
    description: 'Papan gabus hangat tempat menempel foto pelanggan setia.',
    cost: 50_000,
    unlockSourceLabel: 'Beli Rp50.000',
    patienceBonus: 0.02,
    primaryColor: '#8F5319',
    accentColor: '#F5A623',
    iconKind: 'POSTER',
  },

  // SIDE_TABLE (4)
  {
    id: 'decor_akuarium_mini',
    slot: 'SIDE_TABLE',
    name: 'Akuarium Mini Neon',
    description: 'Akuarium kecil berisi tanaman air bercahaya cyan lembut.',
    cost: 0,
    unlockSourceLabel: 'Terbuka otomatis saat 40 Kenangan terkumpul',
    focusBonus: 3,
    primaryColor: '#144955',
    accentColor: '#4EF0D0',
    iconKind: 'AQUARIUM',
  },
  {
    id: 'decor_teko_tanah',
    slot: 'SIDE_TABLE',
    name: 'Teko Teh Tanah Liat',
    description: 'Teko poci kecil menjaga air hangat tetap siap seduh.',
    cost: 40_000,
    unlockSourceLabel: 'Beli Rp40.000',
    focusBonus: 2,
    primaryColor: '#7A3E2E',
    accentColor: '#EAE4D3',
    iconKind: 'LAMP',
  },
  {
    id: 'decor_gramofon_mini',
    slot: 'SIDE_TABLE',
    name: 'Pemutar Piringan Hias',
    description: 'Miniatur pemutar piringan hitam dari kayu kenari.',
    cost: 65_000,
    unlockSourceLabel: 'Beli Rp65.000',
    primaryColor: '#5C3A21',
    accentColor: '#F5A623',
    iconKind: 'RADIO',
  },
  {
    id: 'decor_globe_kecil',
    slot: 'SIDE_TABLE',
    name: 'Lampu Meja Globe Vintage',
    description: 'Bola dunia mungil dengan pendar lampu filamen hangat.',
    cost: 55_000,
    unlockSourceLabel: 'Beli Rp55.000',
    focusBonus: 2,
    primaryColor: '#2B5B6C',
    accentColor: '#FFE099',
    iconKind: 'LAMP',
  },

  // WINDOW (4)
  {
    id: 'decor_monstera_jendela',
    slot: 'WINDOW',
    name: 'Pot Monstera Piksel',
    description: 'Tanaman daun belah hijau segar di pojok ambang jendela.',
    cost: 30_000,
    unlockSourceLabel: 'Beli Rp30.000',
    patienceBonus: 0.02,
    primaryColor: '#1E5631',
    accentColor: '#4EF0D0',
    iconKind: 'PLANT',
  },
  {
    id: 'decor_kaktus_kaleng',
    slot: 'WINDOW',
    name: 'Kaktus Dalam Kaleng Timah',
    description: 'Kaktus tangguh ditanam di bekas kaleng pasta solder.',
    cost: 22_000,
    unlockSourceLabel: 'Beli Rp22.000',
    primaryColor: '#2D6A4F',
    accentColor: '#F5A623',
    iconKind: 'PLANT',
  },
  {
    id: 'decor_lonceng_angin',
    slot: 'WINDOW',
    name: 'Lonceng Kaca Hujan',
    description: 'Berbunyi lembut setiap angin malam mengetuk kusen.',
    cost: 38_000,
    unlockSourceLabel: 'Beli Rp38.000',
    patienceBonus: 0.02,
    primaryColor: '#2A6F97',
    accentColor: '#EAE4D3',
    iconKind: 'CHARM',
  },
  {
    id: 'decor_lilin_aroma',
    slot: 'WINDOW',
    name: 'Toples Kunang LED',
    description: 'Toples kaca berisi LED kuning hangat anti nyamuk.',
    cost: 42_000,
    unlockSourceLabel: 'Beli Rp42.000',
    focusBonus: 2,
    primaryColor: '#3D2E15',
    accentColor: '#F5A623',
    iconKind: 'LAMP',
  },

  // FLOOR (4)
  {
    id: 'decor_keset_ramah',
    slot: 'FLOOR',
    name: 'Keset Bertuliskan "SILAKAN"',
    description: 'Menjaga lantai konter tidak becek ketika hujan deras.',
    cost: 25_000,
    unlockSourceLabel: 'Beli Rp25.000',
    patienceBonus: 0.02,
    primaryColor: '#5C3A21',
    accentColor: '#F5A623',
    iconKind: 'POSTER',
  },
  {
    id: 'decor_palem_sudut',
    slot: 'FLOOR',
    name: 'Tanaman Palem Kuning Sudut',
    description: 'Pot terakota besar menyegarkan udara bengkel yang pengap.',
    cost: 60_000,
    unlockSourceLabel: 'Beli Rp60.000',
    focusBonus: 2,
    primaryColor: '#2D6A4F',
    accentColor: '#D97736',
    iconKind: 'PLANT',
  },
  {
    id: 'decor_kardus_kaset',
    slot: 'FLOOR',
    name: 'Peti Kaset Retro',
    description: 'Peti kayu tua berisi kumpulan kaset kosong dan katalog jadul.',
    cost: 32_000,
    unlockSourceLabel: 'Beli Rp32.000',
    primaryColor: '#6E472B',
    accentColor: '#EAE4D3',
    iconKind: 'RADIO',
  },
  {
    id: 'decor_bantal_baut',
    slot: 'FLOOR',
    name: 'Bantal Tidur Spesial Baut',
    description: 'Kasur bundar empuk supaya kucing Baut makin betah mendengkur.',
    cost: 48_000,
    unlockSourceLabel: 'Beli Rp48.000',
    patienceBonus: 0.03,
    primaryColor: '#7A3E2E',
    accentColor: '#F5A623',
    iconKind: 'PLUSH',
  },

  // CEILING (4)
  {
    id: 'decor_lampion_gang',
    slot: 'CEILING',
    name: 'Lampion Gang Hangat',
    description: 'Lampion kertas merah-oranye menyala tenang di atas pintu.',
    cost: 0,
    unlockSourceLabel: 'Terbuka otomatis saat 60 Kenangan terkumpul',
    focusBonus: 3,
    primaryColor: '#B83B2A',
    accentColor: '#FFE099',
    iconKind: 'LAMP',
  },
  {
    id: 'decor_lampu_bintang',
    slot: 'CEILING',
    name: 'Untaian Lampu Peri Kuning',
    description: 'Rangkaian LED mikro memeluk bingkai langit-langit bengkel.',
    cost: 52_000,
    unlockSourceLabel: 'Beli Rp52.000',
    focusBonus: 2,
    primaryColor: '#1A3B3A',
    accentColor: '#F5A623',
    iconKind: 'LAMP',
  },
  {
    id: 'decor_kap_enamel',
    slot: 'CEILING',
    name: 'Kap Lampu Enamel Hijau',
    description: 'Kap lampu bengkel klasik yang memusatkan cahaya ramah.',
    cost: 46_000,
    unlockSourceLabel: 'Beli Rp46.000',
    primaryColor: '#1E5631',
    accentColor: '#FFE099',
    iconKind: 'LAMP',
  },
  {
    id: 'decor_gantungan_bintang',
    slot: 'CEILING',
    name: 'Ornamen Sirkuit Gantung',
    description: 'Mobile gantung dari papan PCB daur ulang yang berkilau.',
    cost: 36_000,
    unlockSourceLabel: 'Beli Rp36.000',
    primaryColor: '#1E5631',
    accentColor: '#4EF0D0',
    iconKind: 'CHARM',
  },

  // COUNTER (4)
  {
    id: 'decor_boneka_kucing',
    slot: 'COUNTER',
    name: 'Boneka Kucing Keberuntungan',
    description: 'Patung kecil pengangguk bertenaga surya di sudut kasir.',
    cost: 40_000,
    unlockSourceLabel: 'Beli Rp40.000',
    patienceBonus: 0.02,
    primaryColor: '#EAE4D3',
    accentColor: '#E05A47',
    iconKind: 'PLUSH',
  },
  {
    id: 'decor_gantungan_kenangan',
    slot: 'COUNTER',
    name: 'Gantungan Kunci Kenangan',
    description: 'Gantungan miniatur solder & resistor hadiah pelanggan lama.',
    cost: 28_000,
    unlockSourceLabel: 'Beli Rp28.000',
    primaryColor: '#ADB8CC',
    accentColor: '#4EF0D0',
    iconKind: 'CHARM',
  },
  {
    id: 'decor_jam_pasir',
    slot: 'COUNTER',
    name: 'Jam Pasir Kuningsari',
    description: 'Mengingatkan bahwa waktu malam berjalan lebih tenang di sini.',
    cost: 44_000,
    unlockSourceLabel: 'Beli Rp44.000',
    patienceBonus: 0.02,
    primaryColor: '#C87D1C',
    accentColor: '#EAE4D3',
    iconKind: 'CLOCK',
  },
  {
    id: 'decor_trofi_bintang',
    slot: 'COUNTER',
    name: 'Plakat Bintang Bengkel',
    description: 'Penghargaan prestise dari ketekunan menjaga bengkel tetap nyala.',
    cost: 0,
    unlockSourceLabel: 'Hadiah Level Bengkel 5 atau 1 Bintang Bengkel',
    focusBonus: 3,
    patienceBonus: 0.02,
    primaryColor: '#F5A623',
    accentColor: '#4EF0D0',
    iconKind: 'CHARM',
  },
];

export const DECOR_BY_ID: Record<string, DecorItemBlueprint> = DECOR_ITEMS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, DecorItemBlueprint>
);

export const PRESTIGE_SHOP_ITEMS: readonly {
  id: string;
  name: string;
  costStars: number;
  kind: 'DECOR' | 'TRACK';
  rewardId: string;
  description: string;
}[] = [
  {
    id: 'prestige_trofi_bintang',
    name: 'Plakat Bintang Bengkel',
    costStars: 1,
    kind: 'DECOR',
    rewardId: 'decor_trofi_bintang',
    description: 'Dekorasi konter eksklusif (+3 Fokus Awal & +2% Kesabaran).',
  },
  {
    id: 'prestige_cassette_neon',
    name: 'Kaset Kolektor: Neon Basah',
    costStars: 1,
    kind: 'TRACK',
    rewardId: 'neon_basah' satisfies MusicTrackId,
    description: 'Membuka langsung kaset musik Lo-Fi Neon Basah.',
  },
  {
    id: 'prestige_aquarium',
    name: 'Akuarium Mini Neon (Jalur Bintang)',
    costStars: 2,
    kind: 'DECOR',
    rewardId: 'decor_akuarium_mini',
    description: 'Membuka Akuarium Mini Neon untuk meja samping tanpa menunggu 40 Kenangan.',
  },
  {
    id: 'prestige_cassette_3am',
    name: 'Kaset Kolektor: Jam 3 Pagi',
    costStars: 2,
    kind: 'TRACK',
    rewardId: 'jam_3_pagi' satisfies MusicTrackId,
    description: 'Membuka langsung kaset musik hening Jam 3 Pagi.',
  },
];
