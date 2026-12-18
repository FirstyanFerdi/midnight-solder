import { DECOR_ITEMS } from './decorations';
import {
  ExamTierId,
  FurnitureCategory,
  FurnitureSpec,
  ShopThemeId,
  UpgradeId,
  WorkshopRoomId,
} from '../types/game';

function mapLegacySlotToCategory(slot: string, iconKind: string): FurnitureCategory {
  if (iconKind === 'LAMP') return 'HIASAN';
  if (slot === 'COUNTER') return 'PAJANGAN';
  if (slot === 'WALL_SHELF') return iconKind === 'RADIO' ? 'PAJANGAN' : 'HIASAN';
  if (slot === 'SIDE_TABLE') return iconKind === 'LAMP' ? 'HIASAN' : 'DAPUR';
  if (slot === 'WINDOW') return 'HIASAN';
  if (slot === 'FLOOR') return iconKind === 'PLUSH' ? 'SANTAI' : 'HIASAN';
  return 'HIASAN';
}

const LEGACY_DECOR_FURNITURE: FurnitureSpec[] = DECOR_ITEMS.map((item) => {
  const cat = mapLegacySlotToCategory(item.slot, item.iconKind);
  const categoryFinal: FurnitureCategory =
    item.id === 'decor_radio_kecil' ||
    item.id === 'decor_gramofon_mini' ||
    item.id === 'decor_kardus_kaset' ||
    item.id === 'decor_akuarium_mini' ||
    item.id === 'decor_boneka_kucing' ||
    item.id === 'decor_trofi_bintang'
      ? 'PAJANGAN'
      : item.id === 'decor_teko_tanah'
        ? 'DAPUR'
        : cat;

  return {
    id: `furn_${item.id.replace(/^decor_/, '')}`,
    name: item.name,
    description: item.description,
    category: categoryFinal,
    width: item.id === 'decor_palem_sudut' || item.id === 'decor_kardus_kaset' ? 2 : 1,
    height: 1,
    cost: item.cost,
    themeTag: item.themeTag,
    unlockHint: item.unlockSourceLabel,
    ambienceBonus: item.focusBonus ? 3 : item.patienceBonus ? 2 : 2,
    focusBonus: item.focusBonus,
    patienceBonus: item.patienceBonus,
    legacyDecorId: item.id,
    colorPrimary: item.primaryColor,
    colorAccent: item.accentColor,
    spriteKind: item.iconKind,
  };
});

const PHASE13_FURNITURE_EXTRA: FurnitureSpec[] = [
  // Konversi Upgrade Fisik Lama (3)
  {
    id: 'furn_kasur_baut',
    name: 'Sudut Keranjang Baut',
    description: 'Keranjang anyam kesukaan Baut yang hangat di dekat aliran lampu meja.',
    category: 'SANTAI',
    width: 1,
    height: 1,
    cost: 0,
    themeTag: 'KAYU_HANGAT',
    unlockHint: 'Otomatis terbuka saat mengadopsi Kucing Baut.',
    ambienceBonus: 3,
    patienceBonus: 0.02,
    legacyUpgradeId: 'kucing_baut' as UpgradeId,
    colorPrimary: '#7A3E2E',
    colorAccent: '#F5A623',
    spriteKind: 'PLUSH',
  },
  {
    id: 'furn_tape_deck_meja',
    name: 'Pemutar Kaset Lo-Fi Meja',
    description: 'Rak pemutar kaset analog dengan meter jarum kuning hangat.',
    category: 'PAJANGAN',
    width: 2,
    height: 1,
    cost: 0,
    themeTag: 'PANGGUNG_LOFI',
    unlockHint: 'Otomatis terbuka saat membeli Pemutar Kaset Lo-Fi.',
    ambienceBonus: 4,
    legacyUpgradeId: 'pemutar_lofi' as UpgradeId,
    colorPrimary: '#243044',
    colorAccent: '#4EF0D0',
    spriteKind: 'RADIO',
  },
  {
    id: 'furn_mesin_kopi',
    name: 'Sudut Seduh Kopi Tubruk',
    description: 'Kompor listrik mungil dan teko leher angsa siap seduh tengah malam.',
    category: 'DAPUR',
    width: 1,
    height: 1,
    cost: 0,
    themeTag: 'AMBER_KLASIK',
    unlockHint: 'Otomatis terbuka saat memiliki Mesin Kopi Tubruk.',
    ambienceBonus: 3,
    focusBonus: 2,
    legacyUpgradeId: 'mesin_kopi' as UpgradeId,
    colorPrimary: '#3D2E15',
    colorAccent: '#F5A623',
    spriteKind: 'LAMP',
  },

  // Etalase Pusaka (1)
  {
    id: 'furn_etalase_pusaka',
    name: 'Lemari Kaca Etalase Pusaka',
    description: 'Lemari kayu berlampu sorot hangat khusus memajang barang restorasi bersejarah.',
    category: 'PAJANGAN',
    width: 2,
    height: 1,
    cost: 0,
    themeTag: 'AMBER_KLASIK',
    unlockHint: 'Otomatis tersedia saat merestorasi Pusaka pertama.',
    ambienceBonus: 5,
    isHeirloomShowcase: true,
    colorPrimary: '#5C3A21',
    colorAccent: '#FFE099',
    spriteKind: 'AQUARIUM',
  },

  // 5 Sertifikat Ujian Pajangan (5)
  ...(
    [
      ['DASAR', 'Sertifikat Pratama', 'KAYU_HANGAT', '#8F5319'],
      ['PRESISI', 'Sertifikat Madya', 'LAB_RETRO', '#1E5631'],
      ['TELITI', 'Sertifikat Utama', 'NEON_BASAH', '#1A3B3A'],
      ['WARISAN', 'Sertifikat Ahli', 'AMBER_KLASIK', '#C87D1C'],
      ['MASTER', 'Piagam Master Pak Teguh', 'PANGGUNG_LOFI', '#25324B'],
    ] as [ExamTierId, string, ShopThemeId, string][]
  ).map(([examId, title, themeTag, colorPrimary]) => ({
    id: `furn_sertifikat_${examId.toLowerCase()}`,
    name: title,
    description: `Bingkai kayu resmi tanda lulus Ujian ${examId} bertanda tangan Pak Haji Teguh.`,
    category: 'PAJANGAN' as FurnitureCategory,
    width: 1,
    height: 1,
    cost: 0,
    themeTag,
    unlockHint: `Lulus Ujian Sertifikasi ${examId}.`,
    ambienceBonus: examId === 'MASTER' ? 5 : 3,
    isExamCertificate: examId,
    colorPrimary,
    colorAccent: '#F5A623',
    spriteKind: 'POSTER',
  })),

  // 11 Furnitur Tata Ruang Baru (Kerja, Penyimpanan, Santai, Dapur, Hiasan)
  {
    id: 'furn_meja_aux_solder',
    name: 'Meja Solder Cadangan',
    description: 'Meja lipat berlapis alas potong hijau untuk menaruh proyek rakitan setengah jadi.',
    category: 'KERJA',
    width: 2,
    height: 1,
    cost: 45_000,
    themeTag: 'LAB_RETRO',
    unlockHint: 'Beli Rp45.000 di Mode Tata.',
    ambienceBonus: 2,
    focusBonus: 2,
    colorPrimary: '#1A3B3A',
    colorAccent: '#4EF0D0',
    spriteKind: 'POSTER',
  },
  {
    id: 'furn_ragum_presisi',
    name: 'Ragum Penjepit PCB',
    description: 'Dudukan logam kokoh agar papan tua tidak bergeser saat dibersihkan.',
    category: 'KERJA',
    width: 1,
    height: 1,
    cost: 35_000,
    themeTag: 'LAB_RETRO',
    unlockHint: 'Beli Rp35.000 di Mode Tata.',
    ambienceBonus: 2,
    colorPrimary: '#4A5568',
    colorAccent: '#F5A623',
    spriteKind: 'CHARM',
  },
  {
    id: 'furn_meja_kalibrasi',
    name: 'Meja Uji Osiloskop Sekunder',
    description: 'Meja tinggi tempat menguji radio tabung dan amplifier pesanan khusus.',
    category: 'KERJA',
    width: 2,
    height: 2,
    allowedRooms: ['RUANG_DEPAN', 'RUANG_BELAKANG'],
    cost: 75_000,
    themeTag: 'NEON_BASAH',
    unlockHint: 'Beli Rp75.000 (membutuhkan ruang 2×2).',
    ambienceBonus: 4,
    focusBonus: 2,
    colorPrimary: '#162238',
    colorAccent: '#4EF0D0',
    spriteKind: 'RADIO',
  },
  {
    id: 'furn_rak_komponen_cepat',
    name: 'Laci Komponen 24 Sekat',
    description: 'Kabinet akrilik berlabel resistor, elko, dan sekering yang gampang diraih.',
    category: 'PENYIMPANAN',
    width: 2,
    height: 1,
    cost: 42_000,
    themeTag: 'LAB_RETRO',
    unlockHint: 'Beli Rp42.000 di Mode Tata.',
    ambienceBonus: 2,
    colorPrimary: '#25324B',
    colorAccent: '#4EF0D0',
    spriteKind: 'POSTER',
  },
  {
    id: 'furn_rak_gudang_besi',
    name: 'Rak Besi Siku Rongsokan',
    description: 'Rak tingkat tiga untuk menyimpan donor TV lawas dan gulungan kabel.',
    category: 'PENYIMPANAN',
    width: 2,
    height: 1,
    allowedRooms: ['RUANG_BELAKANG', 'GUDANG'] as WorkshopRoomId[],
    cost: 40_000,
    themeTag: 'AMBER_KLASIK',
    unlockHint: 'Beli Rp40.000 (khusus Ruang Belakang atau Gudang).',
    ambienceBonus: 2,
    colorPrimary: '#4A5568',
    colorAccent: '#F5A623',
    spriteKind: 'POSTER',
  },
  {
    id: 'furn_lemari_arsip',
    name: 'Lemari Arsip Skema Tua',
    description: 'Lemari kayu tinggi tempat menyimpan manual TV CRT dan catatan pelanggan lama.',
    category: 'PENYIMPANAN',
    width: 1,
    height: 1,
    allowedRooms: ['RUANG_DEPAN', 'RUANG_BELAKANG', 'LOTENG'] as WorkshopRoomId[],
    cost: 36_000,
    themeTag: 'KAYU_HANGAT',
    unlockHint: 'Beli Rp36.000 di Mode Tata.',
    ambienceBonus: 3,
    colorPrimary: '#6E472B',
    colorAccent: '#EAE4D3',
    spriteKind: 'POSTER',
  },
  {
    id: 'furn_sofa_tamu_kulit',
    name: 'Bangku Tunggu Kulit Cokelat',
    description: 'Bangku empuk dua dudukan bagi pelanggan yang menunggu sambil menyeruput teh.',
    category: 'SANTAI',
    width: 2,
    height: 1,
    cost: 55_000,
    themeTag: 'KAYU_HANGAT',
    unlockHint: 'Beli Rp55.000 di Mode Tata.',
    ambienceBonus: 3,
    patienceBonus: 0.03,
    colorPrimary: '#7A3E2E',
    colorAccent: '#F5D67B',
    spriteKind: 'PLUSH',
  },
  {
    id: 'furn_sofa_sudut_l',
    name: 'Sofa Sudut Lounge Bengkel',
    description: 'Sofa santai berukuran 3×2 yang nyaman untuk mengobrol larut malam.',
    category: 'SANTAI',
    width: 3,
    height: 2,
    allowedRooms: ['RUANG_DEPAN', 'LOTENG'] as WorkshopRoomId[],
    cost: 0,
    starsCost: 1,
    themeTag: 'PANGGUNG_LOFI',
    unlockHint: 'Tukar 1 Bintang Bengkel di Mode Tata.',
    ambienceBonus: 5,
    patienceBonus: 0.04,
    colorPrimary: '#3B2C4A',
    colorAccent: '#F5A623',
    spriteKind: 'PLUSH',
  },
  {
    id: 'furn_meja_racik_kopi',
    name: 'Meja Barista Mini Seduh',
    description: 'Meja kayu kecil lengkap dengan stoples gula aren, kopi tubruk, dan wedang jahe.',
    category: 'DAPUR',
    width: 2,
    height: 1,
    cost: 52_000,
    themeTag: 'AMBER_KLASIK',
    unlockHint: 'Beli Rp52.000 di Mode Tata.',
    ambienceBonus: 3,
    focusBonus: 2,
    colorPrimary: '#5C3A21',
    colorAccent: '#FFE099',
    spriteKind: 'LAMP',
  },
  {
    id: 'furn_dispenser_air',
    name: 'Guci Air & Cangkir Enamel',
    description: 'Air minum dingin-hangat untuk teknisi dan kurir gang yang mampir kehausan.',
    category: 'DAPUR',
    width: 1,
    height: 1,
    cost: 28_000,
    themeTag: 'KEBUN_KECIL',
    unlockHint: 'Beli Rp28.000 di Mode Tata.',
    ambienceBonus: 2,
    colorPrimary: '#2D6A4F',
    colorAccent: '#EAE4D3',
    spriteKind: 'CHARM',
  },
  {
    id: 'furn_papan_pameran_modular',
    name: 'Papan Pajangan Karya Rakitan',
    description: 'Panel kayu berlubang untuk menggantung gadget rakitan terbaik dan foto pilihan.',
    category: 'PAJANGAN',
    width: 2,
    height: 1,
    cost: 0,
    themeTag: 'PANGGUNG_LOFI',
    unlockHint: 'Terbuka otomatis setelah menggelar Pameran Gang atau merakit gadget.',
    ambienceBonus: 4,
    colorPrimary: '#6E472B',
    colorAccent: '#4EF0D0',
    spriteKind: 'POSTER',
  },
];

export const FURNITURE_CATALOG: readonly FurnitureSpec[] = [
  ...LEGACY_DECOR_FURNITURE,
  ...PHASE13_FURNITURE_EXTRA,
];

export const FURNITURE_BY_ID: Record<string, FurnitureSpec> = Object.fromEntries(
  FURNITURE_CATALOG.map((f) => [f.id, f])
);

export const LEGACY_DECOR_TO_FURNITURE_ID: Record<string, string> = Object.fromEntries(
  FURNITURE_CATALOG.filter((f) => f.legacyDecorId).map((f) => [f.legacyDecorId!, f.id])
);

export const LEGACY_UPGRADE_TO_FURNITURE_ID: Record<string, string> = Object.fromEntries(
  FURNITURE_CATALOG.filter((f) => f.legacyUpgradeId).map((f) => [f.legacyUpgradeId!, f.id])
);
