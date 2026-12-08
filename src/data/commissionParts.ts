import {
  CommissionPartGrade,
  ComponentKey,
  MiniGameType,
  ProductAttributes,
} from '../types/game';

export interface CommissionCasingSpec {
  id: string;
  name: string;
  description: string;
  cost: number;
  unlockDay: number;
  attrs: ProductAttributes;
}

export interface CommissionCoreSpec {
  key: ComponentKey;
  label: string;
  attrs: ProductAttributes;
}

export interface CommissionModuleSpec {
  type: MiniGameType;
  label: string;
  shortDesc: string;
  defaultVariant: string;
  attrs: ProductAttributes;
}

export interface CommissionAddonSpec {
  id: string;
  name: string;
  description: string;
  cost: number;
  attrs: ProductAttributes;
}

export const COMMISSION_CASINGS: readonly CommissionCasingSpec[] = [
  {
    id: 'casing_kaleng_biskuit',
    name: 'Kaleng Biskuit Lama',
    description: 'Kaleng seng nostalgia. Kuat menahan benturan ringan dan tampil ikonik.',
    cost: 6_000,
    unlockDay: 5,
    attrs: { DAYA: 12, TAHAN: 24, JELAS: 10, MUDAH: 16, GAYA: 28 },
  },
  {
    id: 'casing_kayu_jati',
    name: 'Kotak Kayu Jati',
    description: 'Ruang resonansi hangat untuk suara dan lampu meja, agak berat dirakit.',
    cost: 18_000,
    unlockDay: 5,
    attrs: { DAYA: 14, TAHAN: 22, JELAS: 26, MUDAH: 12, GAYA: 26 },
  },
  {
    id: 'casing_akrilik_bening',
    name: 'Akrilik Transparan',
    description: 'Memamerkan jalur PCB dan LED di dalam, tapi kurang tahan jatuh.',
    cost: 15_000,
    unlockDay: 6,
    attrs: { DAYA: 18, TAHAN: 10, JELAS: 24, MUDAH: 18, GAYA: 30 },
  },
  {
    id: 'casing_kardus_tebal',
    name: 'Kardus Lipat Tebal',
    description: 'Sangat cepat dipotong dan mudah dioperasikan siapa pun, tidak tahan lembap.',
    cost: 4_000,
    unlockDay: 5,
    attrs: { DAYA: 10, TAHAN: 8, JELAS: 20, MUDAH: 32, GAYA: 16 },
  },
  {
    id: 'casing_aluminium',
    name: 'Pelat Aluminium Sikat',
    description: 'Perisai listrik tangguh dan pembuang panas ideal, butuh ketelitian baut.',
    cost: 22_000,
    unlockDay: 6,
    attrs: { DAYA: 26, TAHAN: 28, JELAS: 20, MUDAH: 10, GAYA: 16 },
  },
  {
    id: 'casing_karet_bentur',
    name: 'Karet Pelindung Lapangan',
    description: 'Tahan hujan deras dan guncangan jalanan, tampil utilitarian.',
    cost: 16_000,
    unlockDay: 5,
    attrs: { DAYA: 20, TAHAN: 34, JELAS: 14, MUDAH: 20, GAYA: 8 },
  },
  {
    id: 'casing_bambu_anyam',
    name: 'Bambu Anyam Bengkel',
    description: 'Ventilasi alami yang menjaga kejernihan suara dan nyaman dipegang.',
    cost: 10_000,
    unlockDay: 5,
    attrs: { DAYA: 16, TAHAN: 14, JELAS: 28, MUDAH: 24, GAYA: 22 },
  },
];

export const COMMISSION_CORE_COMPONENTS: readonly CommissionCoreSpec[] = [
  {
    key: 'icChip',
    label: 'IC Logika / Kontrol',
    attrs: { DAYA: 26, TAHAN: 18, JELAS: 28, MUDAH: 10, GAYA: 14 },
  },
  {
    key: 'capacitor',
    label: 'Kapasitor Stabilizer',
    attrs: { DAYA: 22, TAHAN: 24, JELAS: 20, MUDAH: 14, GAYA: 12 },
  },
  {
    key: 'batteryBelt',
    label: 'Baterai / Sabuk Penggerak',
    attrs: { DAYA: 30, TAHAN: 20, JELAS: 12, MUDAH: 22, GAYA: 10 },
  },
  {
    key: 'resistor',
    label: 'Resistor Jaga Arus',
    attrs: { DAYA: 14, TAHAN: 28, JELAS: 18, MUDAH: 24, GAYA: 12 },
  },
  {
    key: 'copperWire',
    label: 'Lilitan Tembaga Murni',
    attrs: { DAYA: 18, TAHAN: 16, JELAS: 24, MUDAH: 20, GAYA: 18 },
  },
  {
    key: 'solderTin',
    label: 'Timah & Sambungan Praktis',
    attrs: { DAYA: 12, TAHAN: 22, JELAS: 14, MUDAH: 28, GAYA: 16 },
  },
  {
    key: 'scrapPart',
    label: 'Komponen Loakan Pilihan',
    attrs: { DAYA: 10, TAHAN: 14, JELAS: 10, MUDAH: 18, GAYA: 26 },
  },
];

export const COMMISSION_MODULES: readonly CommissionModuleSpec[] = [
  {
    type: 'SOLDERING',
    label: 'Solder Sambungan Kuat',
    shortDesc: 'Memperkuat ikatan mekanis dan ketahanan jangka panjang.',
    defaultVariant: 'pin_tight',
    attrs: { DAYA: 14, TAHAN: 22, JELAS: 10, MUDAH: 8, GAYA: 10 },
  },
  {
    type: 'CIRCUIT_ROUTE',
    label: 'Rute Jalur Daya',
    shortDesc: 'Mengoptimalkan aliran daya tanpa jalur memutar.',
    defaultVariant: 'power_bus',
    attrs: { DAYA: 18, TAHAN: 12, JELAS: 16, MUDAH: 12, GAYA: 8 },
  },
  {
    type: 'OSCILLOSCOPE',
    label: 'Kalibrasi Sinyal Bening',
    shortDesc: 'Membersihkan dengung dan memastikan keluaran tetap jernih.',
    defaultVariant: 'fine_harmonics',
    attrs: { DAYA: 12, TAHAN: 10, JELAS: 24, MUDAH: 10, GAYA: 12 },
  },
  {
    type: 'COMPONENT_SWAP',
    label: 'Susun Saklar Ergonomis',
    shortDesc: 'Menyusun kontrol agar mudah dioperasikan mata setengah ngantuk.',
    defaultVariant: 'polarity_flip',
    attrs: { DAYA: 10, TAHAN: 14, JELAS: 12, MUDAH: 22, GAYA: 10 },
  },
  {
    type: 'TUNER_DIAL',
    label: 'Stel Putaran & Karakter',
    shortDesc: 'Memberi sentuhan responsif dan karakter klasik saat diputar.',
    defaultVariant: 'analog_warmth',
    attrs: { DAYA: 8, TAHAN: 10, JELAS: 16, MUDAH: 14, GAYA: 22 },
  },
];

export const COMMISSION_ADDONS: readonly CommissionAddonSpec[] = [
  {
    id: 'addon_tombol_besar',
    name: 'Tombol Jumbo Taktis',
    description: 'Mudah ditekan di ruangan gelap tanpa salah pencet.',
    cost: 6_000,
    attrs: { DAYA: 0, TAHAN: 8, JELAS: 6, MUDAH: 22, GAYA: 4 },
  },
  {
    id: 'addon_kabel_panjang',
    name: 'Kabel Kepang 3 Meter',
    description: 'Penyaluran daya lega dengan selongsong kain tebal.',
    cost: 7_000,
    attrs: { DAYA: 16, TAHAN: 10, JELAS: 4, MUDAH: 12, GAYA: 4 },
  },
  {
    id: 'addon_stiker_bengkel',
    name: 'Label Huruf & Stiker Gang',
    description: 'Penandaan jelas plus sentuhan visual khas bengkel.',
    cost: 3_000,
    attrs: { DAYA: 0, TAHAN: 2, JELAS: 8, MUDAH: 8, GAYA: 22 },
  },
  {
    id: 'addon_led_hangat',
    name: 'LED Indikator Amber',
    description: 'Cahaya kuning hangat penanda status dan penambah estetika.',
    cost: 8_000,
    attrs: { DAYA: 4, TAHAN: 4, JELAS: 20, MUDAH: 6, GAYA: 16 },
  },
  {
    id: 'addon_kaki_karet',
    name: 'Kaki Karet Anti-Selip',
    description: 'Merapat kokoh di meja basah dan meredam getaran.',
    cost: 5_000,
    attrs: { DAYA: 2, TAHAN: 20, JELAS: 4, MUDAH: 10, GAYA: 6 },
  },
  {
    id: 'addon_strap_tali',
    name: 'Tali Gantung Anyam',
    description: 'Praktis dibawa berkeliling gang sambil beraktivitas.',
    cost: 6_500,
    attrs: { DAYA: 4, TAHAN: 12, JELAS: 2, MUDAH: 14, GAYA: 14 },
  },
  {
    id: 'addon_trafo_stabil',
    name: 'Penstabil Tegangan Mini',
    description: 'Menjaga daya tetap rata dan bebas dengung saat hujan petir.',
    cost: 11_000,
    attrs: { DAYA: 14, TAHAN: 12, JELAS: 14, MUDAH: 4, GAYA: 6 },
  },
];

export const COMMISSION_PART_GRADE_MULTIPLIER: Record<CommissionPartGrade, number> = {
  SCRAP: 0.9,
  ORIGINAL: 1.0,
  RARE: 1.15,
};

export const COMMISSION_ATTR_LABELS: Record<keyof ProductAttributes, string> = {
  DAYA: 'Daya',
  TAHAN: 'Ketahanan',
  JELAS: 'Kejelasan',
  MUDAH: 'Kemudahan',
  GAYA: 'Gaya',
};

export const COMMISSION_CASINGS_BY_ID: Record<string, CommissionCasingSpec> =
  Object.fromEntries(COMMISSION_CASINGS.map((c) => [c.id, c]));

export const COMMISSION_CORES_BY_KEY: Record<ComponentKey, CommissionCoreSpec> =
  Object.fromEntries(COMMISSION_CORE_COMPONENTS.map((c) => [c.key, c])) as Record<
    ComponentKey,
    CommissionCoreSpec
  >;

export const COMMISSION_MODULES_BY_TYPE: Record<string, CommissionModuleSpec> =
  Object.fromEntries(COMMISSION_MODULES.map((m) => [m.type, m]));

export const COMMISSION_ADDONS_BY_ID: Record<string, CommissionAddonSpec> =
  Object.fromEntries(COMMISSION_ADDONS.map((a) => [a.id, a]));
