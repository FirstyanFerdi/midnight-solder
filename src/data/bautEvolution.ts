import { BautPersonalityId, GameState } from '../types/game';
import { getTotalGangWarmth } from '../engine/NeighborhoodEngine';

export interface BautPersonalitySpec {
  id: BautPersonalityId;
  name: string;
  tagline: string;
  traitNote: string;
}

export const BAUT_PERSONALITIES: Record<BautPersonalityId, BautPersonalitySpec> = {
  PEMALAS: {
    id: 'PEMALAS',
    name: 'Si Pemalas Hangat',
    tagline: 'Lebih suka melingkar di atas penyearah hangat sembari mendengkur panjang.',
    traitNote: 'Menyukai malam gerimis panjang dan lampu redup yang tenang.',
  },
  PENASARAN: {
    id: 'PENASARAN',
    name: 'Si Penasaran',
    tagline: 'Selalu mengendus gulungan timah baru dan mengejar bayangan osiloskop.',
    traitNote: 'Terbentuk ketika sering melakukan beragam eksperimen dan proyek.',
  },
  PENJAGA: {
    id: 'PENJAGA',
    name: 'Si Penjaga Konter',
    tagline: 'Duduk tegap di dekat kotak sekering menjaga antrean Malam Minggu.',
    traitNote: 'Terbentuk di malam-malam ramai penuh order dan perbaikan kilat.',
  },
  MANJA: {
    id: 'MANJA',
    name: 'Si Manja Gang',
    tagline: 'Menggesekkan kepala ke tangan teknisi setiap baru pulang menyapa tetangga.',
    traitNote: 'Terbentuk saat sering diusap dan kehangatan lingkungan meningkat.',
  },
};

export interface BautCostumeSpec {
  id: string;
  name: string;
  shortBadge: string;
  accentHex: string;
  unlockHint: string;
  isUnlocked: (state: Pick<
    GameState,
    | 'day'
    | 'level'
    | 'memoriesUnlocked'
    | 'exhibitionState'
    | 'neighborhoodWarmth'
    | 'brewState'
    | 'bautEvolution'
    | 'rivalState'
    | 'etalaseHeirloomIds'
  >) => boolean;
}

export const BAUT_COSTUMES: readonly BautCostumeSpec[] = [
  {
    id: 'kostum_polos',
    name: 'Bulu Asli Putih-Hitam',
    shortBadge: 'Polos',
    accentHex: '#EAE4D3',
    unlockHint: 'Tersedia sejak Baut bergabung di bengkel.',
    isUnlocked: () => true,
  },
  {
    id: 'kostum_syal_amber',
    name: 'Syal Rajut Amber',
    shortBadge: 'Syal Amber',
    accentHex: '#F5A623',
    unlockHint: 'Usap Si Baut minimal 1 kali.',
    isUnlocked: (s) => (s.bautEvolution?.petTotal ?? 0) >= 1 || s.day >= 2,
  },
  {
    id: 'kostum_topi_kertas',
    name: 'Topi Kertas Nota',
    shortBadge: 'Topi Nota',
    accentHex: '#EAE4D3',
    unlockHint: 'Capai Level Bengkel 2.',
    isUnlocked: (s) => s.level >= 2,
  },
  {
    id: 'kostum_rompi_kecil',
    name: 'Rompi Saku Obeng',
    shortBadge: 'Rompi Mini',
    accentHex: '#4EF0D0',
    unlockHint: 'Capai Level Bengkel 3.',
    isUnlocked: (s) => s.level >= 3,
  },
  {
    id: 'kostum_kacamata_las',
    name: 'Kacamata Solder Mini',
    shortBadge: 'Kacamata',
    accentHex: '#4EF0D0',
    unlockHint: 'Usap Si Baut minimal 3 kali.',
    isUnlocked: (s) => (s.bautEvolution?.petTotal ?? 0) >= 3,
  },
  {
    id: 'kostum_pita_pameran',
    name: 'Pita Pameran Gang',
    shortBadge: 'Pita',
    accentHex: '#F5A623',
    unlockHint: 'Gelar minimal 1 Pameran Gang.',
    isUnlocked: (s) => (s.exhibitionState?.exhibitionsHeld ?? 0) >= 1,
  },
  {
    id: 'kostum_beanie_rajut',
    name: 'Kupluk Malam Hujan',
    shortBadge: 'Kupluk',
    accentHex: '#E05A47',
    unlockHint: 'Kumpulkan minimal 5 fragmen Kenangan.',
    isUnlocked: (s) => s.memoriesUnlocked.length >= 5,
  },
  {
    id: 'kostum_dasi_kupu',
    name: 'Dasi Kupu-Kupu Rapi',
    shortBadge: 'Dasi',
    accentHex: '#E05A47',
    unlockHint: 'Tuntaskan 15 fragmen Kenangan atau Level 4.',
    isUnlocked: (s) => s.memoriesUnlocked.length >= 15 || s.level >= 4,
  },
  {
    id: 'kostum_poncho_hujan',
    name: 'Jas Hujan Mini',
    shortBadge: 'Poncho',
    accentHex: '#4EF0D0',
    unlockHint: 'Capai Kehangatan Gang total >= 10.',
    isUnlocked: (s) => getTotalGangWarmth(s.neighborhoodWarmth) >= 10,
  },
  {
    id: 'kostum_lencana_ronda',
    name: 'Ban Lengan Pos Ronda',
    shortBadge: 'Ronda',
    accentHex: '#F5A623',
    unlockHint: 'Sapa warga hingga Kehangatan Pos Ronda >= 2.',
    isUnlocked: (s) => (s.neighborhoodWarmth.pos_ronda ?? 0) >= 2,
  },
  {
    id: 'kostum_kalung_kunci',
    name: 'Kalung Bel Kuningan',
    shortBadge: 'Bel Mini',
    accentHex: '#F5A623',
    unlockHint: 'Usap Si Baut minimal 6 kali.',
    isUnlocked: (s) => (s.bautEvolution?.petTotal ?? 0) >= 6,
  },
  {
    id: 'kostum_celemek_sari',
    name: 'Celemek Kopi Tubruk',
    shortBadge: 'Celemek',
    accentHex: '#B87A44',
    unlockHint: 'Selesaikan Ritual Seduh minimal 1 kali.',
    isUnlocked: (s) => (s.brewState?.brewsCompletedTotal ?? 0) >= 1,
  },
  {
    id: 'kostum_topi_jarot',
    name: 'Pita Kepala Bang Jarot',
    shortBadge: 'Pita Rival',
    accentHex: '#4EF0D0',
    unlockHint: 'Selesaikan minimal 1 Lomba Servis melawan Bang Jarot.',
    isUnlocked: (s) => (s.rivalState?.matchesPlayed ?? 0) >= 1,
  },
  {
    id: 'kostum_bunga_kedai',
    name: 'Kelopak Melati Hangat',
    shortBadge: 'Melati',
    accentHex: '#EAE4D3',
    unlockHint: 'Selesaikan 3 Ritual Seduh di bengkel.',
    isUnlocked: (s) => (s.brewState?.brewsCompletedTotal ?? 0) >= 3,
  },
  {
    id: 'kostum_mahkota_kardus',
    name: 'Mahkota Kardus Resistor',
    shortBadge: 'Mahkota',
    accentHex: '#F5A623',
    unlockHint: 'Pajang minimal 1 Pusaka tuntas di Etalase atau Level 6.',
    isUnlocked: (s) => s.etalaseHeirloomIds.length >= 1 || s.level >= 6,
  },
  {
    id: 'kostum_syal_musik',
    name: 'Syal Kaset Tengah Malam',
    shortBadge: 'Syal Lo-Fi',
    accentHex: '#9D7AD8',
    unlockHint: 'Usap Baut >= 10 kali atau Kehangatan Gang >= 20.',
    isUnlocked: (s) =>
      (s.bautEvolution?.petTotal ?? 0) >= 10 ||
      getTotalGangWarmth(s.neighborhoodWarmth) >= 20,
  },
];

export const BAUT_COSTUMES_BY_ID: Record<string, BautCostumeSpec> = Object.fromEntries(
  BAUT_COSTUMES.map((c) => [c.id, c])
);

export interface BautTrickSpec {
  id: string;
  name: string;
  minPetsRequired: number;
  reactionLine: string;
}

export const BAUT_TRICKS: readonly BautTrickSpec[] = [
  {
    id: 'trik_guling',
    name: 'Guling Manja',
    minPetsRequired: 0,
    reactionLine: 'Baut berguling satu putaran penuh di atas alas karet hijau sambil mendengkur.',
  },
  {
    id: 'trik_benang',
    name: 'Tangkap Ujung Kabel',
    minPetsRequired: 1,
    reactionLine: 'Baut menepuk ujung kabel serabut pelan seolah menguji kontinuitas.',
  },
  {
    id: 'trik_kotak',
    name: 'Duduk Di Kotak Komponen',
    minPetsRequired: 2,
    reactionLine: 'Meski kotak elko jauh lebih sempit dari badannya, Baut sukses muat di dalamnya.',
  },
  {
    id: 'trik_kedip',
    name: 'Kedip Lambat Simetris',
    minPetsRequired: 3,
    reactionLine: 'Baut mengedip lambat dua kali dengan tatapan sehangat filamen tabung.',
  },
  {
    id: 'trik_geliat',
    name: 'Peregangan Tengah Malam',
    minPetsRequired: 4,
    reactionLine: 'Baut melengkungkan punggung seperti resistor terpasang vertikal.',
  },
  {
    id: 'trik_jendela',
    name: 'Pantau Tetes Jendela',
    minPetsRequired: 5,
    reactionLine: 'Baut mengikuti satu tetes air hujan dari atas bingkai kaca hingga ke ambang.',
  },
  {
    id: 'trik_baut_jaga',
    name: 'Jaga Mangkuk Baut',
    minPetsRequired: 6,
    reactionLine: 'Baut menaruh dagu tepat di sebelah mangkuk magnet agar tak satu pun baut hilang.',
  },
  {
    id: 'trik_kumis',
    name: 'Getar Kumis Detektor',
    minPetsRequired: 7,
    reactionLine: 'Kumis Baut bergerak lincah menghidu bau kopi tubruk dan fluks hangat.',
  },
  {
    id: 'trik_tos',
    name: 'Salam Cakar Empuk',
    minPetsRequired: 8,
    reactionLine: 'Baut menempelkan telapak kaki depannya pelan ke punggung tanganmu.',
  },
  {
    id: 'trik_melingkar',
    name: 'Simpul Hangat Pukul Tiga',
    minPetsRequired: 10,
    reactionLine: 'Baut membentuk lingkaran rapi di dekat lampu amber, membawa ketenangan penuh.',
  },
];
