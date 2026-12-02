import { ComponentKey, MiniGameType } from '../types/game';

export interface DeviceModuleOption {
  type: MiniGameType;
  weight: number;
  variants: readonly string[];
  label: string;
  requiredPart?: ComponentKey;
}

export interface DeviceModuleProfile {
  deviceId: string;
  signatureTypes: readonly MiniGameType[];
  pool: readonly DeviceModuleOption[];
}

export const ALL_WORKBENCH_MODULE_TYPES: readonly MiniGameType[] = [
  'SOLDERING',
  'COMPONENT_SWAP',
  'CIRCUIT_ROUTE',
  'OSCILLOSCOPE',
  'PROBE_HUNT',
  'COLOR_CODE',
  'FLOW_TILES',
  'BELT_PULLEY',
  'GEAR_MESH',
  'TUBE_WARMUP',
  'DISCHARGE',
  'TUNER_DIAL',
  'REFLOW',
  'LENS_WIPE',
];

export const CLASSIC_MODULE_TYPES: ReadonlySet<MiniGameType> = new Set([
  'SOLDERING',
  'COMPONENT_SWAP',
  'CIRCUIT_ROUTE',
  'OSCILLOSCOPE',
]);

export const DEVICE_MODULE_PROFILES: Record<string, DeviceModuleProfile> = {
  senter_jadul: {
    deviceId: 'senter_jadul',
    signatureTypes: ['SOLDERING', 'PROBE_HUNT', 'COLOR_CODE'],
    pool: [
      { type: 'SOLDERING', weight: 1.2, variants: ['CLASSIC', 'BROKEN_WIRE'], label: 'Pin Sakelar Geser', requiredPart: 'solderTin' },
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['CLASSIC'], label: 'Resistor Pembatas LED', requiredPart: 'resistor' },
      { type: 'PROBE_HUNT', weight: 1.3, variants: ['LampRow', 'CLASSIC'], label: 'Lacak Putus Reflektor' },
      { type: 'COLOR_CODE', weight: 1.2, variants: ['FuseLabel', 'CLASSIC'], label: 'Kode Resistor Senter', requiredPart: 'resistor' },
      { type: 'LENS_WIPE', weight: 0.9, variants: ['CLASSIC'], label: 'Bersihkan Reflektor Lensa' },
    ],
  },
  radio_saku: {
    deviceId: 'radio_saku',
    signatureTypes: ['TUNER_DIAL', 'COMPONENT_SWAP', 'COLOR_CODE'],
    pool: [
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['CLASSIC', 'QUICK_POLARITY'], label: 'Kapasitor Filter Audio', requiredPart: 'capacitor' },
      { type: 'SOLDERING', weight: 1.0, variants: ['CLASSIC', 'BROKEN_WIRE'], label: 'Kaki Spiker Internal', requiredPart: 'solderTin' },
      { type: 'TUNER_DIAL', weight: 1.6, variants: ['CLASSIC', 'DriftingStation'], label: 'Kalibrasi Dial AM/FM' },
      { type: 'COLOR_CODE', weight: 1.3, variants: ['CLASSIC', 'CapacitorCode'], label: 'Nilai Filter IF', requiredPart: 'resistor' },
      { type: 'PROBE_HUNT', weight: 1.0, variants: ['CLASSIC'], label: 'Titik Mati Penguat Audio' },
    ],
  },
  jam_digital: {
    deviceId: 'jam_digital',
    signatureTypes: ['PROBE_HUNT', 'FLOW_TILES', 'COLOR_CODE'],
    pool: [
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['CLASSIC'], label: 'Baterai Koin Memori', requiredPart: 'batteryBelt' },
      { type: 'SOLDERING', weight: 1.0, variants: ['CLASSIC', 'TIGHT_PINS'], label: 'Pin Layar 7-Segmen', requiredPart: 'solderTin' },
      { type: 'PROBE_HUNT', weight: 1.5, variants: ['LampRow', 'CLASSIC'], label: 'Uji Segmen Mati' },
      { type: 'FLOW_TILES', weight: 1.3, variants: ['CLASSIC', 'LockedTile'], label: 'Jalur Driver Display' },
      { type: 'COLOR_CODE', weight: 1.1, variants: ['FuseLabel', 'CLASSIC'], label: 'Resistor Pembagi Jam', requiredPart: 'resistor' },
    ],
  },
  kipas_mini: {
    deviceId: 'kipas_mini',
    signatureTypes: ['GEAR_MESH', 'BELT_PULLEY', 'CIRCUIT_ROUTE'],
    pool: [
      { type: 'CIRCUIT_ROUTE', weight: 1.0, variants: ['CLASSIC'], label: 'Jalur Switch 3-Kecepatan', requiredPart: 'copperWire' },
      { type: 'SOLDERING', weight: 1.0, variants: ['CLASSIC', 'BROKEN_WIRE'], label: 'Sambung Kabel Motor', requiredPart: 'solderTin' },
      { type: 'GEAR_MESH', weight: 1.5, variants: ['CLASSIC', 'CompactChamber'], label: 'Roda Gigi Osilasi' },
      { type: 'BELT_PULLEY', weight: 1.2, variants: ['CLASSIC'], label: 'Sabuk Pemutar Leher', requiredPart: 'batteryBelt' },
      { type: 'FLOW_TILES', weight: 1.0, variants: ['CLASSIC'], label: 'Susun Kontak Kecepatan' },
    ],
  },
  senter_tahan_banting: {
    deviceId: 'senter_tahan_banting',
    signatureTypes: ['PROBE_HUNT', 'LENS_WIPE', 'CIRCUIT_ROUTE'],
    pool: [
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['CLASSIC'], label: 'Diode Penyearah Driver', requiredPart: 'resistor' },
      { type: 'CIRCUIT_ROUTE', weight: 1.1, variants: ['CLASSIC'], label: 'Jalur Kontrol Mode Kedip', requiredPart: 'copperWire' },
      { type: 'PROBE_HUNT', weight: 1.4, variants: ['CLASSIC', 'LampRow'], label: 'Pelacakan Retak PCB' },
      { type: 'LENS_WIPE', weight: 1.4, variants: ['CLASSIC'], label: 'Poles Kaca Tahan Benturan' },
      { type: 'DISCHARGE', weight: 1.0, variants: ['CLASSIC'], label: 'Kosongkan Kapasitor Boost' },
    ],
  },
  walkman: {
    deviceId: 'walkman',
    signatureTypes: ['BELT_PULLEY', 'TUNER_DIAL', 'OSCILLOSCOPE'],
    pool: [
      { type: 'BELT_PULLEY', weight: 1.7, variants: ['CLASSIC', 'DualBelt'], label: 'Pasang Sabuk Karet Kaset', requiredPart: 'batteryBelt' },
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['CLASSIC', 'QUICK_POLARITY'], label: 'Kapasitor Preamp', requiredPart: 'capacitor' },
      { type: 'OSCILLOSCOPE', weight: 1.1, variants: ['CLASSIC', 'DUAL_CHANNEL'], label: 'Kalibrasi Kecepatan Motor' },
      { type: 'GEAR_MESH', weight: 1.2, variants: ['CLASSIC', 'ReverseGear'], label: 'Gir Rewind & Play' },
      { type: 'TUNER_DIAL', weight: 1.2, variants: ['CLASSIC'], label: 'Penyelaras Bias Pita' },
    ],
  },
  game_handheld: {
    deviceId: 'game_handheld',
    signatureTypes: ['PROBE_HUNT', 'FLOW_TILES', 'CIRCUIT_ROUTE'],
    pool: [
      { type: 'PROBE_HUNT', weight: 1.6, variants: ['KeypadMatrix', 'CLASSIC'], label: 'Cari Tombol Arah Korslet' },
      { type: 'CIRCUIT_ROUTE', weight: 1.1, variants: ['CLASSIC', 'LIMITED_WIRE'], label: 'Rute Bus Tombol Arah', requiredPart: 'copperWire' },
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['DRAWER_SORT', 'CLASSIC'], label: 'IC Kontrol Input', requiredPart: 'icChip' },
      { type: 'SOLDERING', weight: 1.0, variants: ['SERIAL_PINS', 'TIGHT_PINS'], label: 'Pin Konektor Kartrid', requiredPart: 'solderTin' },
      { type: 'FLOW_TILES', weight: 1.3, variants: ['CLASSIC', 'ShortCircuitRed'], label: 'Alur Matriks Tombol' },
    ],
  },
  pager: {
    deviceId: 'pager',
    signatureTypes: ['TUNER_DIAL', 'COLOR_CODE', 'OSCILLOSCOPE'],
    pool: [
      { type: 'OSCILLOSCOPE', weight: 1.1, variants: ['CLASSIC'], label: 'Penyelaras Frekuensi VHF' },
      { type: 'TUNER_DIAL', weight: 1.5, variants: ['CLASSIC', 'DriftingStation'], label: 'Kunci Saluran Penerima' },
      { type: 'COLOR_CODE', weight: 1.3, variants: ['CapacitorCode', 'CLASSIC'], label: 'Filter Nada Peringatan', requiredPart: 'resistor' },
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['CLASSIC'], label: 'Baterai Cadangan Pager', requiredPart: 'batteryBelt' },
      { type: 'CIRCUIT_ROUTE', weight: 1.0, variants: ['CLASSIC'], label: 'Jalur Antena Internal', requiredPart: 'copperWire' },
    ],
  },
  blender: {
    deviceId: 'blender',
    signatureTypes: ['GEAR_MESH', 'DISCHARGE', 'BELT_PULLEY'],
    pool: [
      { type: 'GEAR_MESH', weight: 1.6, variants: ['CLASSIC', 'CompactChamber'], label: 'Susun Gir Kopling Pisau' },
      { type: 'DISCHARGE', weight: 1.3, variants: ['CLASSIC'], label: 'Buang Muatan Start Kapasitor' },
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['CLASSIC'], label: 'Resistor Thermal Cutoff', requiredPart: 'resistor' },
      { type: 'SOLDERING', weight: 1.0, variants: ['SERIAL_PINS', 'CLASSIC'], label: 'Terminal Gulungan Dinamo', requiredPart: 'solderTin' },
      { type: 'CIRCUIT_ROUTE', weight: 1.0, variants: ['CLASSIC'], label: 'Jalur Selector Pulse', requiredPart: 'copperWire' },
    ],
  },
  radio_tabung: {
    deviceId: 'radio_tabung',
    signatureTypes: ['TUBE_WARMUP', 'TUNER_DIAL', 'DISCHARGE'],
    pool: [
      { type: 'TUBE_WARMUP', weight: 1.8, variants: ['CLASSIC', 'DualTube'], label: 'Pemanasan Tabung Vakum 12AX7' },
      { type: 'TUNER_DIAL', weight: 1.4, variants: ['DualBand', 'DriftingStation'], label: 'Cari Siaran Shortwave' },
      { type: 'DISCHARGE', weight: 1.4, variants: ['CLASSIC'], label: 'Buang Tegangan Tinggi Anoda' },
      { type: 'SOLDERING', weight: 1.0, variants: ['SERIAL_PINS', 'DRIFTING_GOLD'], label: 'Soket Pin Tabung Kaca', requiredPart: 'solderTin' },
      { type: 'OSCILLOSCOPE', weight: 1.1, variants: ['MOVING_SIGNAL', 'CLASSIC'], label: 'Kalibrasi IF Tabung' },
    ],
  },
  mini_synth: {
    deviceId: 'mini_synth',
    signatureTypes: ['OSCILLOSCOPE', 'TUNER_DIAL', 'REFLOW'],
    pool: [
      { type: 'OSCILLOSCOPE', weight: 1.3, variants: ['MOVING_SIGNAL', 'DUAL_CHANNEL'], label: 'Kalibrasi VCO Oktaf' },
      { type: 'TUNER_DIAL', weight: 1.3, variants: ['CLASSIC', 'DualBand'], label: 'Tala Nada Filter Resonansi' },
      { type: 'REFLOW', weight: 1.3, variants: ['LeadFreeRamp', 'CLASSIC'], label: 'Panaskan Ulang Chip DAC' },
      { type: 'CIRCUIT_ROUTE', weight: 1.0, variants: ['SHIFTING_OBSTACLE', 'CLASSIC'], label: 'Rute Bus DAC Nada', requiredPart: 'copperWire' },
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['QUICK_POLARITY', 'CLASSIC'], label: 'Kapasitor Envelope Filter', requiredPart: 'capacitor' },
      { type: 'FLOW_TILES', weight: 1.1, variants: ['TwoSources', 'CLASSIC'], label: 'Matriks Rute LFO' },
    ],
  },
  crt_portable: {
    deviceId: 'crt_portable',
    signatureTypes: ['DISCHARGE', 'TUBE_WARMUP', 'REFLOW'],
    pool: [
      { type: 'DISCHARGE', weight: 1.8, variants: ['CLASSIC'], label: 'Buang Muatan Anoda Tabung CRT' },
      { type: 'TUBE_WARMUP', weight: 1.3, variants: ['FluctuatingLoad', 'CLASSIC'], label: 'Stabilkan Filamen Flyback' },
      { type: 'REFLOW', weight: 1.3, variants: ['CLASSIC', 'BgaArray'], label: 'Panaskan Solderan Flyback' },
      { type: 'OSCILLOSCOPE', weight: 1.1, variants: ['MOVING_SIGNAL', 'CLASSIC'], label: 'Sinkronisasi Scan Horizontal' },
      { type: 'CIRCUIT_ROUTE', weight: 1.0, variants: ['CLASSIC'], label: 'Rute Defleksi Vertikal', requiredPart: 'copperWire' },
    ],
  },
  kamera_film: {
    deviceId: 'kamera_film',
    signatureTypes: ['LENS_WIPE', 'GEAR_MESH', 'BELT_PULLEY'],
    pool: [
      { type: 'LENS_WIPE', weight: 1.7, variants: ['CLASSIC'], label: 'Bersihkan Optik Jamur Lensa' },
      { type: 'GEAR_MESH', weight: 1.4, variants: ['CompactChamber', 'ReverseGear'], label: 'Roda Gigi Kokang Film' },
      { type: 'BELT_PULLEY', weight: 1.2, variants: ['MovingPulley', 'CLASSIC'], label: 'Mekanik Gulungan Shutter', requiredPart: 'batteryBelt' },
      { type: 'CIRCUIT_ROUTE', weight: 1.0, variants: ['LIMITED_WIRE', 'CLASSIC'], label: 'Fleksibel Lightmeter', requiredPart: 'copperWire' },
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['WRONG_SLOT', 'CLASSIC'], label: 'Baterai Lightmeter PX625', requiredPart: 'batteryBelt' },
    ],
  },
  jam_dinding_neon: {
    deviceId: 'jam_dinding_neon',
    signatureTypes: ['FLOW_TILES', 'GEAR_MESH', 'SOLDERING'],
    pool: [
      { type: 'FLOW_TILES', weight: 1.4, variants: ['CLASSIC'], label: 'Jalur Inverter Neon' },
      { type: 'GEAR_MESH', weight: 1.3, variants: ['CLASSIC'], label: 'Gir Penggerak Jarum' },
      { type: 'SOLDERING', weight: 1.0, variants: ['CLASSIC'], label: 'Kaki Trafo Neon', requiredPart: 'solderTin' },
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['CLASSIC'], label: 'Resistor Pembatas Tabung', requiredPart: 'resistor' },
    ],
  },
  senter_led_industri: {
    deviceId: 'senter_led_industri',
    signatureTypes: ['LENS_WIPE', 'PROBE_HUNT', 'CIRCUIT_ROUTE'],
    pool: [
      { type: 'PROBE_HUNT', weight: 1.4, variants: ['LampRow', 'CLASSIC'], label: 'Cari LEDArray Mati' },
      { type: 'LENS_WIPE', weight: 1.4, variants: ['CLASSIC'], label: 'Bersihkan Kaca Lensa Tebal' },
      { type: 'CIRCUIT_ROUTE', weight: 1.0, variants: ['CLASSIC'], label: 'Jalur Booster Lampu Kerja', requiredPart: 'copperWire' },
      { type: 'SOLDERING', weight: 1.0, variants: ['CLASSIC'], label: 'Terminal Baterai Berat', requiredPart: 'solderTin' },
    ],
  },
  tape_recorder_k: {
    deviceId: 'tape_recorder_k',
    signatureTypes: ['BELT_PULLEY', 'TUNER_DIAL', 'SOLDERING'],
    pool: [
      { type: 'BELT_PULLEY', weight: 1.5, variants: ['CLASSIC'], label: 'Sabuk Motor Penggulung', requiredPart: 'batteryBelt' },
      { type: 'TUNER_DIAL', weight: 1.3, variants: ['CLASSIC'], label: 'Penyelaras Head Rekaman' },
      { type: 'SOLDERING', weight: 1.0, variants: ['CLASSIC'], label: 'Soket Head Rekaman', requiredPart: 'solderTin' },
    ],
  },
  mesin_giling_kopi: {
    deviceId: 'mesin_giling_kopi',
    signatureTypes: ['GEAR_MESH', 'DISCHARGE', 'COMPONENT_SWAP'],
    pool: [
      { type: 'GEAR_MESH', weight: 1.6, variants: ['CompactChamber', 'CLASSIC'], label: 'Gir Torsi Penggiling' },
      { type: 'DISCHARGE', weight: 1.2, variants: ['CLASSIC'], label: 'Buang Muatan Kapasitor Motor' },
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['CLASSIC'], label: 'Kapasitor Start Motor', requiredPart: 'capacitor' },
      { type: 'CIRCUIT_ROUTE', weight: 1.0, variants: ['CLASSIC'], label: 'Kabel Sensor Pengaman', requiredPart: 'copperWire' },
    ],
  },
  pedal_efek_gitar: {
    deviceId: 'pedal_efek_gitar',
    signatureTypes: ['COLOR_CODE', 'TUNER_DIAL', 'FLOW_TILES'],
    pool: [
      { type: 'COLOR_CODE', weight: 1.4, variants: ['CLASSIC', 'CapacitorCode'], label: 'Filter Nada Overdrive', requiredPart: 'capacitor' },
      { type: 'TUNER_DIAL', weight: 1.3, variants: ['CLASSIC'], label: 'Potensio Tone & Gain' },
      { type: 'FLOW_TILES', weight: 1.2, variants: ['CLASSIC'], label: 'Rute True Bypass' },
      { type: 'OSCILLOSCOPE', weight: 1.0, variants: ['CLASSIC'], label: 'Kalibrasi Gain & Klipping' },
      { type: 'SOLDERING', weight: 1.0, variants: ['SERIAL_PINS'], label: 'Jack Output 6.5mm', requiredPart: 'solderTin' },
    ],
  },
  dekoder_sinyal: {
    deviceId: 'dekoder_sinyal',
    signatureTypes: ['REFLOW', 'PROBE_HUNT', 'OSCILLOSCOPE'],
    pool: [
      { type: 'REFLOW', weight: 1.5, variants: ['CLASSIC', 'LeadFreeRamp'], label: 'Reflow IC Dekoder' },
      { type: 'PROBE_HUNT', weight: 1.4, variants: ['CLASSIC'], label: 'Lacak Jalur Data Hilang' },
      { type: 'OSCILLOSCOPE', weight: 1.2, variants: ['CLASSIC', 'DUAL_CHANNEL'], label: 'Sinkronisasi Fase Audio' },
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['CLASSIC'], label: 'IC Dekoder Suara', requiredPart: 'icChip' },
    ],
  },
  timbangan_digital: {
    deviceId: 'timbangan_digital',
    signatureTypes: ['PROBE_HUNT', 'FLOW_TILES', 'REFLOW'],
    pool: [
      { type: 'PROBE_HUNT', weight: 1.4, variants: ['KeypadMatrix', 'CLASSIC'], label: 'Titik Mati Load Cell' },
      { type: 'FLOW_TILES', weight: 1.4, variants: ['LockedTile', 'CLASSIC'], label: 'Jalur Jembatan Wheatstone' },
      { type: 'REFLOW', weight: 1.2, variants: ['CLASSIC'], label: 'Reflow Amplifier ADC' },
      { type: 'SOLDERING', weight: 1.0, variants: ['SERIAL_PINS'], label: 'Pin Kabel Load Cell', requiredPart: 'solderTin' },
    ],
  },
  gps_handheld: {
    deviceId: 'gps_handheld',
    signatureTypes: ['REFLOW', 'TUNER_DIAL', 'CIRCUIT_ROUTE'],
    pool: [
      { type: 'REFLOW', weight: 1.5, variants: ['BgaArray', 'CLASSIC'], label: 'Reflow Chip Penerima Satelit' },
      { type: 'TUNER_DIAL', weight: 1.4, variants: ['DualBand', 'DriftingStation'], label: 'Kunci Sinyal L1 Navigasi' },
      { type: 'CIRCUIT_ROUTE', weight: 1.1, variants: ['LIMITED_WIRE', 'CLASSIC'], label: 'Jalur Antena Keramik', requiredPart: 'copperWire' },
      { type: 'OSCILLOSCOPE', weight: 1.1, variants: ['MOVING_SIGNAL'], label: 'Lock Sinyal Kompas' },
    ],
  },
  pemancar_fm: {
    deviceId: 'pemancar_fm',
    signatureTypes: ['TUNER_DIAL', 'TUBE_WARMUP', 'OSCILLOSCOPE'],
    pool: [
      { type: 'TUNER_DIAL', weight: 1.6, variants: ['DualBand', 'DriftingStation'], label: 'Tala Frekuensi Pembawa' },
      { type: 'TUBE_WARMUP', weight: 1.4, variants: ['DualTube', 'FluctuatingLoad'], label: 'Pemanasan Tahap Driver' },
      { type: 'OSCILLOSCOPE', weight: 1.2, variants: ['DUAL_CHANNEL', 'MOVING_SIGNAL'], label: 'Kalibrasi Modulasi' },
      { type: 'SOLDERING', weight: 1.0, variants: ['DRIFTING_GOLD'], label: 'Solder Koaksial Output', requiredPart: 'solderTin' },
    ],
  },
  hard_drive_tua: {
    deviceId: 'hard_drive_tua',
    signatureTypes: ['BELT_PULLEY', 'GEAR_MESH', 'REFLOW'],
    pool: [
      { type: 'REFLOW', weight: 1.6, variants: ['BgaArray', 'LeadFreeRamp'], label: 'Reflow Controller Piringan' },
      { type: 'GEAR_MESH', weight: 1.3, variants: ['CompactChamber', 'ReverseGear'], label: 'Kalibrasi Aktuator Lengan' },
      { type: 'BELT_PULLEY', weight: 1.2, variants: ['MovingPulley', 'CLASSIC'], label: 'Sabuk & Bantalan Spindle', requiredPart: 'batteryBelt' },
      { type: 'PROBE_HUNT', weight: 1.2, variants: ['CLASSIC'], label: 'Pindai Sektor Pin Kontrol' },
    ],
  },
  jam_kuku_antik: {
    deviceId: 'jam_kuku_antik',
    signatureTypes: ['GEAR_MESH', 'SOLDERING'],
    pool: [
      { type: 'GEAR_MESH', weight: 1.8, variants: ['CLASSIC', 'ReverseGear'], label: 'Susun Roda Gigi Lonceng' },
      { type: 'SOLDERING', weight: 1.0, variants: ['CLASSIC', 'BROKEN_WIRE'], label: 'Kabel Sensor Pukul 12', requiredPart: 'solderTin' },
      { type: 'BELT_PULLEY', weight: 1.1, variants: ['CLASSIC'], label: 'Tali Bandul Mekanik', requiredPart: 'batteryBelt' },
      { type: 'COLOR_CODE', weight: 1.0, variants: ['CLASSIC'], label: 'Resistor Timer Bunyi', requiredPart: 'resistor' },
    ],
  },
  lampu_lava_retro: {
    deviceId: 'lampu_lava_retro',
    signatureTypes: ['COLOR_CODE', 'TUBE_WARMUP', 'COMPONENT_SWAP'],
    pool: [
      { type: 'COLOR_CODE', weight: 1.6, variants: ['FuseLabel', 'CLASSIC'], label: 'Sekring Pembatas Panas', requiredPart: 'resistor' },
      { type: 'TUBE_WARMUP', weight: 1.3, variants: ['CLASSIC'], label: 'Stabilkan Filamen Pemanas' },
      { type: 'COMPONENT_SWAP', weight: 1.1, variants: ['CLASSIC'], label: 'Soket Pemanas Dasar', requiredPart: 'resistor' },
      { type: 'SOLDERING', weight: 1.0, variants: ['CLASSIC'], label: 'Terminal Kabel Dimmer', requiredPart: 'solderTin' },
    ],
  },
  mesin_jahit_mini: {
    deviceId: 'mesin_jahit_mini',
    signatureTypes: ['BELT_PULLEY', 'GEAR_MESH'],
    pool: [
      { type: 'BELT_PULLEY', weight: 1.7, variants: ['CLASSIC', 'DualBelt'], label: 'Sabuk Penggerak Roda', requiredPart: 'batteryBelt' },
      { type: 'GEAR_MESH', weight: 1.6, variants: ['CLASSIC', 'CompactChamber'], label: 'Gir Kopling Jarum' },
      { type: 'SOLDERING', weight: 1.0, variants: ['CLASSIC', 'BROKEN_WIRE'], label: 'Pedal Sakelar Kaki', requiredPart: 'solderTin' },
      { type: 'FLOW_TILES', weight: 1.0, variants: ['CLASSIC'], label: 'Alur Motor Maju-Mundur' },
    ],
  },
  kalkulator_tabung: {
    deviceId: 'kalkulator_tabung',
    signatureTypes: ['PROBE_HUNT', 'FLOW_TILES', 'COLOR_CODE'],
    pool: [
      { type: 'PROBE_HUNT', weight: 1.7, variants: ['KeypadMatrix', 'LampRow'], label: 'Matriks Tombol Angka' },
      { type: 'FLOW_TILES', weight: 1.5, variants: ['CLASSIC', 'LockedTile'], label: 'Alur Driver Layar VFD' },
      { type: 'COMPONENT_SWAP', weight: 1.0, variants: ['DRAWER_SORT', 'CLASSIC'], label: 'Resistor Pull-Up Keypad', requiredPart: 'resistor' },
      { type: 'SOLDERING', weight: 1.0, variants: ['TIGHT_PINS', 'SERIAL_PINS'], label: 'Pin Kaki Tabung VFD', requiredPart: 'solderTin' },
    ],
  },
  radio_mobil_tua: {
    deviceId: 'radio_mobil_tua',
    signatureTypes: ['TUNER_DIAL', 'BELT_PULLEY', 'OSCILLOSCOPE'],
    pool: [
      { type: 'TUNER_DIAL', weight: 1.7, variants: ['DriftingStation', 'CLASSIC'], label: 'Tuner Frekuensi AM/FM' },
      { type: 'BELT_PULLEY', weight: 1.4, variants: ['CLASSIC', 'DualBelt'], label: 'Sabuk Mekanik Kaset', requiredPart: 'batteryBelt' },
      { type: 'OSCILLOSCOPE', weight: 1.1, variants: ['CLASSIC', 'DUAL_CHANNEL'], label: 'Filter Derau Pengapian' },
      { type: 'COLOR_CODE', weight: 1.0, variants: ['CLASSIC'], label: 'Kode Kapasitor Power', requiredPart: 'capacitor' },
    ],
  },
  pemutar_piringan: {
    deviceId: 'pemutar_piringan',
    signatureTypes: ['BELT_PULLEY', 'TUBE_WARMUP', 'TUNER_DIAL'],
    pool: [
      { type: 'BELT_PULLEY', weight: 1.6, variants: ['MovingPulley', 'CLASSIC'], label: 'Sabuk Platter Piringan', requiredPart: 'batteryBelt' },
      { type: 'TUBE_WARMUP', weight: 1.6, variants: ['DualTube', 'FluctuatingLoad'], label: 'Tabung Preamp Phono' },
      { type: 'OSCILLOSCOPE', weight: 1.2, variants: ['MOVING_SIGNAL', 'CLASSIC'], label: 'Penyelaras Pitch 33 RPM' },
      { type: 'DISCHARGE', weight: 1.1, variants: ['CLASSIC'], label: 'Buang Muatan Catu Daya' },
    ],
  },
  proyektor_slide: {
    deviceId: 'proyektor_slide',
    signatureTypes: ['LENS_WIPE', 'DISCHARGE', 'REFLOW'],
    pool: [
      { type: 'DISCHARGE', weight: 1.5, variants: ['CLASSIC'], label: 'Kapasitor Ballast Lampu' },
      { type: 'REFLOW', weight: 1.5, variants: ['BgaArray', 'LeadFreeRamp'], label: 'Kontroler Motor Slide BGA' },
      { type: 'LENS_WIPE', weight: 1.7, variants: ['CLASSIC'], label: 'Bersihkan Lensa Kondensor' },
      { type: 'GEAR_MESH', weight: 1.3, variants: ['ReverseGear', 'CLASSIC'], label: 'Mekanik Penggeser Bingkai' },
    ],
  },
};

export const FALLBACK_MODULE_POOL: readonly DeviceModuleOption[] = [
  { type: 'SOLDERING', weight: 1, variants: ['CLASSIC'], label: 'Titik Solder Utama', requiredPart: 'solderTin' },
  { type: 'COMPONENT_SWAP', weight: 1, variants: ['CLASSIC'], label: 'Komponen Pengganti', requiredPart: 'resistor' },
  { type: 'CIRCUIT_ROUTE', weight: 1, variants: ['CLASSIC'], label: 'Jalur Tembaga PCB', requiredPart: 'copperWire' },
  { type: 'OSCILLOSCOPE', weight: 1, variants: ['CLASSIC'], label: 'Kalibrasi Sinyal' },
  { type: 'PROBE_HUNT', weight: 1, variants: ['CLASSIC'], label: 'Pelacakan Titik Mati' },
  { type: 'COLOR_CODE', weight: 1, variants: ['CLASSIC'], label: 'Kode Pita Resistor', requiredPart: 'resistor' },
  { type: 'FLOW_TILES', weight: 1, variants: ['CLASSIC'], label: 'Susun Jalur Arus' },
  { type: 'BELT_PULLEY', weight: 1, variants: ['CLASSIC'], label: 'Penyelarasan Sabuk', requiredPart: 'batteryBelt' },
  { type: 'GEAR_MESH', weight: 1, variants: ['CLASSIC'], label: 'Roda Gigi Mekanik' },
  { type: 'TUBE_WARMUP', weight: 1, variants: ['CLASSIC'], label: 'Pemanasan Tabung' },
  { type: 'DISCHARGE', weight: 1, variants: ['CLASSIC'], label: 'Buang Muatan Tinggi' },
  { type: 'TUNER_DIAL', weight: 1, variants: ['CLASSIC'], label: 'Kalibrasi Dial Frekuensi' },
  { type: 'REFLOW', weight: 1, variants: ['CLASSIC'], label: 'Kurva Panas Reflow' },
  { type: 'LENS_WIPE', weight: 0.9, variants: ['CLASSIC'], label: 'Pembersihan Optik & Sensor' },
];
