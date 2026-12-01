import { ComponentKey, MiniGameType, Tier } from '../types/game';
import { ECONOMY_BALANCE } from './balance';

export interface DeviceModuleBlueprint {
  id: string;
  label: string;
  type: MiniGameType;
  position: { x: number; y: number };
  requiredPart?: ComponentKey;
  difficulty: 1 | 2 | 3;
}

export interface DeviceBlueprint {
  id: string;
  name: string;
  tier: Tier;
  basePay: number;
  screwsTotal: number;
  initialDust: number;
  symptomText: string;
  estimatedParts: ComponentKey[];
  modules: DeviceModuleBlueprint[];
}

export const DEVICES: Record<string, DeviceBlueprint> = {
  // === TIER 1 ===
  senter_jadul: {
    id: 'senter_jadul',
    name: 'Senter LED Jadul',
    tier: 1,
    basePay: ECONOMY_BALANCE.tierServicePay[1],
    screwsTotal: 2,
    initialDust: 55,
    symptomText: 'Cahayanya kedap-kedip kayak kode morse tiap kali digoyang.',
    estimatedParts: ['solderTin', 'resistor'],
    modules: [
      {
        id: 'mod_switch_solder',
        label: 'Pin Sakelar Geser',
        type: 'SOLDERING',
        position: { x: 34, y: 42 },
        requiredPart: 'solderTin',
        difficulty: 1,
      },
      {
        id: 'mod_resistor_swap',
        label: 'Resistor Pembatas LED',
        type: 'COMPONENT_SWAP',
        position: { x: 66, y: 54 },
        requiredPart: 'resistor',
        difficulty: 1,
      },
    ],
  },
  radio_saku: {
    id: 'radio_saku',
    name: 'Radio Saku AM/FM',
    tier: 1,
    basePay: ECONOMY_BALANCE.tierServicePay[1],
    screwsTotal: 4,
    initialDust: 70,
    symptomText: 'Bunyinya cuma desis hujan, padahal lagi nggak nyetel lagu galau.',
    estimatedParts: ['solderTin', 'capacitor'],
    modules: [
      {
        id: 'mod_cap_swap',
        label: 'Kapasitor Filter Audio',
        type: 'COMPONENT_SWAP',
        position: { x: 38, y: 58 },
        requiredPart: 'capacitor',
        difficulty: 2,
      },
      {
        id: 'mod_speaker_solder',
        label: 'Kaki Spiker Internal',
        type: 'SOLDERING',
        position: { x: 68, y: 38 },
        requiredPart: 'solderTin',
        difficulty: 1,
      },
    ],
  },
  jam_digital: {
    id: 'jam_digital',
    name: 'Jam Digital Meja',
    tier: 1,
    basePay: ECONOMY_BALANCE.tierServicePay[1],
    screwsTotal: 4,
    initialDust: 62,
    symptomText: 'Angkanya nyala separuh dan selalu reset ke 00:00 pas mati lampu.',
    estimatedParts: ['batteryBelt', 'solderTin'],
    modules: [
      {
        id: 'mod_batt_swap',
        label: 'Baterai Koin Memori',
        type: 'COMPONENT_SWAP',
        position: { x: 32, y: 48 },
        requiredPart: 'batteryBelt',
        difficulty: 1,
      },
      {
        id: 'mod_seg_solder',
        label: 'Pin Layar 7-Segmen',
        type: 'SOLDERING',
        position: { x: 64, y: 46 },
        requiredPart: 'solderTin',
        difficulty: 2,
      },
    ],
  },
  kipas_mini: {
    id: 'kipas_mini',
    name: 'Kipas Mini Ngambek',
    tier: 1,
    basePay: ECONOMY_BALANCE.tierServicePay[1],
    screwsTotal: 2,
    initialDust: 78,
    symptomText: 'Cuma mau muter kalau dibentak pelan, habis itu merajuk lagi.',
    estimatedParts: ['copperWire', 'solderTin'],
    modules: [
      {
        id: 'mod_kipas_route',
        label: 'Jalur Dinamo USB',
        type: 'CIRCUIT_ROUTE',
        position: { x: 36, y: 46 },
        requiredPart: 'copperWire',
        difficulty: 1,
      },
      {
        id: 'mod_kipas_solder',
        label: 'Pin Port Daya',
        type: 'SOLDERING',
        position: { x: 68, y: 52 },
        requiredPart: 'solderTin',
        difficulty: 1,
      },
    ],
  },
  senter_tahan_banting: {
    id: 'senter_tahan_banting',
    name: 'Senter Tahan Banting',
    tier: 1,
    basePay: ECONOMY_BALANCE.tierServicePay[1],
    screwsTotal: 4,
    initialDust: 52,
    symptomText: 'Klaimnya tahan jatuh dari atap, tapi jatuh dari meja langsung pingsan.',
    estimatedParts: ['resistor', 'copperWire'],
    modules: [
      {
        id: 'mod_stb_swap',
        label: 'Sekering Anti-Kejut',
        type: 'COMPONENT_SWAP',
        position: { x: 34, y: 55 },
        requiredPart: 'resistor',
        difficulty: 1,
      },
      {
        id: 'mod_stb_route',
        label: 'Jalur Reflektor LED',
        type: 'CIRCUIT_ROUTE',
        position: { x: 66, y: 42 },
        requiredPart: 'copperWire',
        difficulty: 1,
      },
    ],
  },

  // === TIER 2 ===
  walkman: {
    id: 'walkman',
    name: 'Walkman Kaset',
    tier: 2,
    basePay: ECONOMY_BALANCE.tierServicePay[2],
    screwsTotal: 4,
    initialDust: 68,
    symptomText: 'Suara penyanyinya mendadak jadi kayak suara raksasa mengantuk.',
    estimatedParts: ['batteryBelt', 'capacitor'],
    modules: [
      {
        id: 'mod_walkman_belt',
        label: 'Sabuk Motor Kaset',
        type: 'COMPONENT_SWAP',
        position: { x: 26, y: 44 },
        requiredPart: 'batteryBelt',
        difficulty: 2,
      },
      {
        id: 'mod_walkman_cap',
        label: 'Kapasitor Pre-Amp',
        type: 'COMPONENT_SWAP',
        position: { x: 52, y: 64 },
        requiredPart: 'capacitor',
        difficulty: 2,
      },
      {
        id: 'mod_walkman_osc',
        label: 'Kalibrasi Head Tape',
        type: 'OSCILLOSCOPE',
        position: { x: 74, y: 38 },
        difficulty: 1,
      },
    ],
  },
  game_handheld: {
    id: 'game_handheld',
    name: 'Game Handheld',
    tier: 2,
    basePay: ECONOMY_BALANCE.tierServicePay[2],
    screwsTotal: 6,
    initialDust: 64,
    symptomText: 'Karakter gamenya lari ke kanan terus walau tombolnya tidak disentuh.',
    estimatedParts: ['copperWire', 'icChip', 'solderTin'],
    modules: [
      {
        id: 'mod_gh_route',
        label: 'Matriks Tombol D-Pad',
        type: 'CIRCUIT_ROUTE',
        position: { x: 28, y: 52 },
        requiredPart: 'copperWire',
        difficulty: 2,
      },
      {
        id: 'mod_gh_ic',
        label: 'IC Kontroler Layar',
        type: 'COMPONENT_SWAP',
        position: { x: 54, y: 36 },
        requiredPart: 'icChip',
        difficulty: 2,
      },
      {
        id: 'mod_gh_solder',
        label: 'Pin Slot Kartrid',
        type: 'SOLDERING',
        position: { x: 76, y: 58 },
        requiredPart: 'solderTin',
        difficulty: 2,
      },
    ],
  },
  pager: {
    id: 'pager',
    name: 'Pager Malam',
    tier: 2,
    basePay: ECONOMY_BALANCE.tierServicePay[2],
    screwsTotal: 4,
    initialDust: 58,
    symptomText: 'Bunyi beep terus tanpa pesan, seolah-olah ada yang kangen diam-diam.',
    estimatedParts: ['batteryBelt', 'copperWire'],
    modules: [
      {
        id: 'mod_pager_osc',
        label: 'Penala Sinyal Radio',
        type: 'OSCILLOSCOPE',
        position: { x: 32, y: 40 },
        difficulty: 2,
      },
      {
        id: 'mod_pager_batt',
        label: 'Baterai Cadangan Pager',
        type: 'COMPONENT_SWAP',
        position: { x: 64, y: 56 },
        requiredPart: 'batteryBelt',
        difficulty: 2,
      },
      {
        id: 'mod_pager_route',
        label: 'Jalur Antena Internal',
        type: 'CIRCUIT_ROUTE',
        position: { x: 74, y: 34 },
        requiredPart: 'copperWire',
        difficulty: 2,
      },
    ],
  },
  blender: {
    id: 'blender',
    name: 'Blender Dapur',
    tier: 2,
    basePay: ECONOMY_BALANCE.tierServicePay[2],
    screwsTotal: 4,
    initialDust: 74,
    symptomText: 'Baru nyala dua detik langsung bau kopi sangit padahal isinya jus alpukat.',
    estimatedParts: ['resistor', 'solderTin', 'copperWire'],
    modules: [
      {
        id: 'mod_blend_res',
        label: 'Sekering Termal Motor',
        type: 'COMPONENT_SWAP',
        position: { x: 28, y: 54 },
        requiredPart: 'resistor',
        difficulty: 2,
      },
      {
        id: 'mod_blend_solder',
        label: 'Terminal Sakelar Kecepatan',
        type: 'SOLDERING',
        position: { x: 54, y: 40 },
        requiredPart: 'solderTin',
        difficulty: 2,
      },
      {
        id: 'mod_blend_route',
        label: 'Jalur Pengatur Daya',
        type: 'CIRCUIT_ROUTE',
        position: { x: 76, y: 58 },
        requiredPart: 'copperWire',
        difficulty: 2,
      },
    ],
  },

  // === TIER 3 ===
  radio_tabung: {
    id: 'radio_tabung',
    name: 'Radio Tabung Antik',
    tier: 3,
    basePay: ECONOMY_BALANCE.tierServicePay[3],
    screwsTotal: 6,
    initialDust: 86,
    symptomText: 'Menangkap siaran tahun 70-an dengan jelas, tapi cuma selama tiga menit lalu bisu.',
    estimatedParts: ['icChip', 'solderTin'],
    modules: [
      {
        id: 'mod_rt_tube',
        label: 'Tabung Penguat Sinyal',
        type: 'COMPONENT_SWAP',
        position: { x: 26, y: 46 },
        requiredPart: 'icChip',
        difficulty: 3,
      },
      {
        id: 'mod_rt_solder',
        label: 'Titik Trafo Tegangan Tinggi',
        type: 'SOLDERING',
        position: { x: 52, y: 62 },
        requiredPart: 'solderTin',
        difficulty: 3,
      },
      {
        id: 'mod_rt_osc',
        label: 'Kalibrasi Frekuensi IF',
        type: 'OSCILLOSCOPE',
        position: { x: 75, y: 38 },
        difficulty: 3,
      },
    ],
  },
  mini_synth: {
    id: 'mini_synth',
    name: 'Mini Synth Analog',
    tier: 3,
    basePay: ECONOMY_BALANCE.tierServicePay[3],
    screwsTotal: 6,
    initialDust: 58,
    symptomText: 'Nada Do terdengar normal, tapi nada Re malah bunyi seperti klakson kapal.',
    estimatedParts: ['capacitor', 'copperWire'],
    modules: [
      {
        id: 'mod_synth_route',
        label: 'Bus Matriks Osilator',
        type: 'CIRCUIT_ROUTE',
        position: { x: 28, y: 56 },
        requiredPart: 'copperWire',
        difficulty: 3,
      },
      {
        id: 'mod_synth_cap',
        label: 'Kapasitor Filter VCO',
        type: 'COMPONENT_SWAP',
        position: { x: 54, y: 38 },
        requiredPart: 'capacitor',
        difficulty: 3,
      },
      {
        id: 'mod_synth_osc',
        label: 'Penala Gelombang VCO',
        type: 'OSCILLOSCOPE',
        position: { x: 76, y: 58 },
        difficulty: 3,
      },
    ],
  },
  crt_portable: {
    id: 'crt_portable',
    name: 'CRT Portable',
    tier: 3,
    basePay: ECONOMY_BALANCE.tierServicePay[3],
    screwsTotal: 6,
    initialDust: 82,
    symptomText: 'Gambarnya cuma segaris cahaya putih di tengah layar, mirip ufuk fajar.',
    estimatedParts: ['copperWire', 'solderTin'],
    modules: [
      {
        id: 'mod_crt_solder',
        label: 'Pin Defleksi Vertikal',
        type: 'SOLDERING',
        position: { x: 28, y: 42 },
        requiredPart: 'solderTin',
        difficulty: 3,
      },
      {
        id: 'mod_crt_route',
        label: 'Jalur Sinkronisasi Horizontal',
        type: 'CIRCUIT_ROUTE',
        position: { x: 52, y: 62 },
        requiredPart: 'copperWire',
        difficulty: 3,
      },
      {
        id: 'mod_crt_osc',
        label: 'Kalibrasi Sinkronisasi CRT',
        type: 'OSCILLOSCOPE',
        position: { x: 76, y: 42 },
        difficulty: 3,
      },
    ],
  },
  kamera_film: {
    id: 'kamera_film',
    name: 'Kamera Film Otomatis',
    tier: 3,
    basePay: ECONOMY_BALANCE.tierServicePay[3],
    screwsTotal: 5,
    initialDust: 60,
    symptomText: 'Rana terkunci rapat dan lampu kilatnya baru menyala lima menit setelah difoto.',
    estimatedParts: ['batteryBelt', 'copperWire', 'solderTin'],
    modules: [
      {
        id: 'mod_cam_batt',
        label: 'Baterai Pengukur Cahaya',
        type: 'COMPONENT_SWAP',
        position: { x: 26, y: 52 },
        requiredPart: 'batteryBelt',
        difficulty: 2,
      },
      {
        id: 'mod_cam_route',
        label: 'Fleksibel Modul Rana',
        type: 'CIRCUIT_ROUTE',
        position: { x: 52, y: 36 },
        requiredPart: 'copperWire',
        difficulty: 3,
      },
      {
        id: 'mod_cam_solder',
        label: 'Kapasitor Flash Xenon',
        type: 'SOLDERING',
        position: { x: 76, y: 56 },
        requiredPart: 'solderTin',
        difficulty: 3,
      },
    ],
  },
};

export const TIER_1_DEVICE_IDS = Object.values(DEVICES)
  .filter((d) => d.tier === 1)
  .map((d) => d.id);

export const TIER_2_DEVICE_IDS = Object.values(DEVICES)
  .filter((d) => d.tier === 2)
  .map((d) => d.id);

export const TIER_3_DEVICE_IDS = Object.values(DEVICES)
  .filter((d) => d.tier === 3)
  .map((d) => d.id);
