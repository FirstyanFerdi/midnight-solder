import { ComponentKey, MiniGameType } from '../types/game';
import { COMPONENT_PACK_SIZE, COMPONENT_PRICES } from './balance';

export type CraftBuffKind =
  | 'FOCUS_START'
  | 'BLACKOUT_HELP'
  | 'PATIENCE_TINY'
  | 'DIAGNOSIS_HINT';

export interface CraftBuffSpec {
  kind: CraftBuffKind;
  label: string;
  description: string;
  value: number;
}

export interface BlueprintUnlockRule {
  kind: 'DEFAULT' | 'LEVEL' | 'MEMORIES' | 'VENDOR_OR_LEVEL' | 'AFFINITY_OR_LEVEL';
  level?: number;
  memoriesCount?: number;
  vendorId?: string;
  customerId?: string;
  affinity?: number;
  label: string;
}

export interface CraftBlueprint {
  id: string;
  name: string;
  shortName: string;
  tagline: string;
  loreNote: string;
  spriteId: string;
  iconKind:
    | 'RADIO'
    | 'LAMP'
    | 'BELL'
    | 'FAN'
    | 'TORCH'
    | 'SPEAKER'
    | 'CLOCK'
    | 'CAT_SENSOR'
    | 'THERMO'
    | 'COMPASS';
  materials: Partial<Record<ComponentKey, number>>;
  rarePartsRequired?: number;
  modules: readonly MiniGameType[];
  baseSellPrice: number;
  unlockRule: BlueprintUnlockRule;
  favoriteOfMainIds: readonly string[];
  favoriteTraitLabels: readonly string[];
  benchBuff?: CraftBuffSpec;
}

export const BLUEPRINTS: readonly CraftBlueprint[] = [
  {
    id: 'bp_radio_kristal',
    name: 'Radio Kristal Tanpa Baterai',
    shortName: 'Radio Kristal',
    tagline: 'Menangkap siaran AM dengan kumparan tembaga dan secubit dioda.',
    loreNote: 'Skema klasik majalah elektronika tahun 1984—nyala tanpa colokan listrik.',
    spriteId: 'craft_radio_kristal',
    iconKind: 'RADIO',
    materials: { copperWire: 3, resistor: 1, capacitor: 1 },
    modules: ['SOLDERING', 'TUNER_DIAL'],
    baseSellPrice: 44_000,
    unlockRule: { kind: 'DEFAULT', label: 'Terbuka sejak awal' },
    favoriteOfMainIds: ['char_hendra'],
    favoriteTraitLabels: ['Nostalgia', 'Tenang'],
  },
  {
    id: 'bp_lampu_kaleng',
    name: 'Lampu Baca Kaleng Biskuit',
    shortName: 'Lampu Kaleng',
    tagline: 'Kaleng legendaris bekas lebaran, kini jadi kap lampu meja hangat.',
    loreNote: 'Cahayanya tidak menyilaukan mata saat menyolder lewat jam dua pagi.',
    spriteId: 'craft_lampu_kaleng',
    iconKind: 'LAMP',
    materials: { resistor: 2, copperWire: 2, solderTin: 1 },
    modules: ['SOLDERING', 'CIRCUIT_ROUTE'],
    baseSellPrice: 36_000,
    unlockRule: { kind: 'DEFAULT', label: 'Terbuka sejak awal' },
    favoriteOfMainIds: ['char_sari'],
    favoriteTraitLabels: ['Hemat', 'Ramah'],
  },
  {
    id: 'bp_speaker_kardus',
    name: 'Speaker Kardus Mie',
    shortName: 'Speaker Kardus',
    tagline: 'Kotak akustik darurat dari karton tebal dan elko bekas.',
    loreNote: 'Bass-nya sedikit bergetar kalau ditaruh di meja seng, tapi suaranya hangat.',
    spriteId: 'craft_speaker_kardus',
    iconKind: 'SPEAKER',
    materials: { capacitor: 1, resistor: 1, copperWire: 2, solderTin: 1 },
    modules: ['SOLDERING', 'COLOR_CODE'],
    baseSellPrice: 42_000,
    unlockRule: { kind: 'DEFAULT', label: 'Terbuka sejak awal' },
    favoriteOfMainIds: ['char_sari', 'char_mira'],
    favoriteTraitLabels: ['Musik', 'Santai'],
  },
  {
    id: 'bp_alarm_pintu',
    name: 'Alarm Pintu Magnet Mini',
    shortName: 'Alarm Pintu',
    tagline: 'Bunyi ting pelan tiap kali engsel pintu kaca bengkel dibuka.',
    loreNote: 'Mencegah kamu kaget saat pelanggan masuk diam-diam di tengah hujan.',
    spriteId: 'craft_alarm_pintu',
    iconKind: 'BELL',
    materials: { resistor: 1, copperWire: 3, batteryBelt: 1 },
    modules: ['BELT_PULLEY', 'PROBE_HUNT'],
    baseSellPrice: 40_000,
    unlockRule: {
      kind: 'VENDOR_OR_LEVEL',
      vendorId: 'vendor_bang_joko',
      level: 3,
      label: 'Misi Bang Joko atau Level 3',
    },
    favoriteOfMainIds: ['char_raka'],
    favoriteTraitLabels: ['Teliti'],
    benchBuff: {
      kind: 'PATIENCE_TINY',
      label: 'Bel Pintu Ramah',
      description: 'Menambah +4% kesabaran dasar pelanggan di antrean.',
      value: 0.04,
    },
  },
  {
    id: 'bp_kipas_usb',
    name: 'Kipas Meja USB Kardus',
    shortName: 'Kipas USB',
    tagline: 'Motor bekas pemutar kaset dengan bilah plastik aman.',
    loreNote: 'Pas untuk mengusir asap rosin solder ke arah jendela gang.',
    spriteId: 'craft_kipas_usb',
    iconKind: 'FAN',
    materials: { copperWire: 2, batteryBelt: 1, resistor: 1 },
    modules: ['BELT_PULLEY', 'GEAR_MESH'],
    baseSellPrice: 39_000,
    unlockRule: {
      kind: 'VENDOR_OR_LEVEL',
      vendorId: 'vendor_koh_ahmad',
      level: 2,
      label: 'Misi Koh Ahmad atau Level 2',
    },
    favoriteOfMainIds: ['char_raka'],
    favoriteTraitLabels: ['Santai', 'Ramai'],
  },
  {
    id: 'bp_pemancar_lofi',
    name: 'Pemancar Lo-Fi Saku',
    shortName: 'Pemancar Lo-Fi',
    tagline: 'Pemancar FM jarak 3 meter khusus memutar kaset di radio meja.',
    loreNote: 'Favorit anak kos gang sebelah yang malas menggeser meja.',
    spriteId: 'craft_pemancar_lofi',
    iconKind: 'RADIO',
    materials: { capacitor: 1, icChip: 1, solderTin: 1 },
    modules: ['COMPONENT_SWAP', 'OSCILLOSCOPE', 'TUNER_DIAL'],
    baseSellPrice: 72_000,
    unlockRule: {
      kind: 'VENDOR_OR_LEVEL',
      vendorId: 'vendor_kak_nina',
      level: 4,
      label: 'Pasar Loak Kak Nina atau Level 4',
    },
    favoriteOfMainIds: ['char_mira'],
    favoriteTraitLabels: ['Musik', 'Nostalgia'],
    benchBuff: {
      kind: 'FOCUS_START',
      label: 'Gelombang Tenang',
      description: '+4 Fokus awal setiap membuka toko malam.',
      value: 4,
    },
  },
  {
    id: 'bp_senter_dinamo',
    name: 'Senter Putar Engkol Tangan',
    shortName: 'Senter Engkol',
    tagline: 'Cahaya kuning hangat dari dinamo kecil—anti mati listrik.',
    loreNote: 'Satu putaran engkol cukup menerangi satu papan PCB kecil.',
    spriteId: 'craft_senter_dinamo',
    iconKind: 'TORCH',
    materials: { copperWire: 3, batteryBelt: 1, resistor: 1 },
    modules: ['GEAR_MESH', 'DISCHARGE'],
    baseSellPrice: 41_000,
    unlockRule: { kind: 'LEVEL', level: 2, label: 'Level Bengkel 2' },
    favoriteOfMainIds: ['char_hendra'],
    favoriteTraitLabels: ['Sabar', 'Hemat'],
    benchBuff: {
      kind: 'BLACKOUT_HELP',
      label: 'Lentera Cadangan',
      description: 'Menambah +4 detik waktu tambahan saat mati lampu mendadak.',
      value: 4,
    },
  },
  {
    id: 'bp_jam_pasir',
    name: 'Jam Pasir LED Tengah Malam',
    shortName: 'Jam Pasir LED',
    tagline: 'Butir LED jingga jatuh pelan tiap detik lewat sensor miring.',
    loreNote: 'Mengukur jeda antara menyeduh kopi dan solder mulai panas.',
    spriteId: 'craft_jam_pasir',
    iconKind: 'CLOCK',
    materials: { resistor: 2, capacitor: 1, icChip: 1 },
    modules: ['CIRCUIT_ROUTE', 'FLOW_TILES'],
    baseSellPrice: 78_000,
    unlockRule: { kind: 'MEMORIES', memoriesCount: 8, label: 'Pasar Loak atau 8 Kenangan' },
    favoriteOfMainIds: ['char_k'],
    favoriteTraitLabels: ['Teliti', 'Tenang'],
  },
  {
    id: 'bp_lampu_ikan',
    name: 'Lampu Tidur Akuarium Neon',
    shortName: 'Lampu Akuarium',
    tagline: 'Siluet ikan mas berputar di balik mika kebiruan.',
    loreNote: 'Tidak perlu dikasih makan, tapi tetap menemani malam hujan.',
    spriteId: 'craft_lampu_ikan',
    iconKind: 'LAMP',
    materials: { capacitor: 1, resistor: 2, copperWire: 2 },
    modules: ['COLOR_CODE', 'LENS_WIPE', 'SOLDERING'],
    baseSellPrice: 52_000,
    unlockRule: { kind: 'LEVEL', level: 4, label: 'Level Bengkel 4' },
    favoriteOfMainIds: ['char_mira', 'char_sari'],
    favoriteTraitLabels: ['Tenang', 'Ramah'],
    benchBuff: {
      kind: 'FOCUS_START',
      label: 'Bias Cahaya Teduh',
      description: '+3 Fokus awal setiap membuka toko malam.',
      value: 3,
    },
  },
  {
    id: 'bp_kotak_musik',
    name: 'Kotak Musik Piringan Sirkuit',
    shortName: 'Kotak Musik',
    tagline: 'Memetik nada hujan dari cakram kuningan yang dilubangi sendiri.',
    loreNote: 'Setiap gigi tembaga disetel supaya nadanya tidak terlalu ceria.',
    spriteId: 'craft_kotak_musik',
    iconKind: 'SPEAKER',
    materials: { batteryBelt: 1, resistor: 2, capacitor: 1 },
    modules: ['GEAR_MESH', 'TUNER_DIAL', 'COMPONENT_SWAP'],
    baseSellPrice: 60_000,
    unlockRule: {
      kind: 'VENDOR_OR_LEVEL',
      vendorId: 'vendor_kak_nina',
      level: 5,
      label: 'Pasar Loak atau Level 5',
    },
    favoriteOfMainIds: ['char_mira'],
    favoriteTraitLabels: ['Musik', 'Nostalgia'],
  },
  {
    id: 'bp_detektor_kucing',
    name: 'Detektor Kucing Lewat',
    shortName: 'Detektor Baut',
    tagline: 'Sensor inframerah dekat rak bawah—bunyi bip lembut tiap Baut melintas.',
    loreNote: 'Baut sendiri sering pura-pura tidak tahu alat ini ada.',
    spriteId: 'craft_detektor_kucing',
    iconKind: 'CAT_SENSOR',
    materials: { icChip: 1, resistor: 1, copperWire: 2 },
    modules: ['PROBE_HUNT', 'CIRCUIT_ROUTE', 'DISCHARGE'],
    baseSellPrice: 66_000,
    unlockRule: {
      kind: 'VENDOR_OR_LEVEL',
      vendorId: 'vendor_oma_sinta',
      level: 5,
      label: 'Misi Oma Sinta atau Level 5',
    },
    favoriteOfMainIds: ['char_k', 'char_sari'],
    favoriteTraitLabels: ['Ramah', 'Teliti'],
    benchBuff: {
      kind: 'PATIENCE_TINY',
      label: 'Penyambut Kucing',
      description: 'Menambah +4% kesabaran pelanggan karena ikut tersenyum.',
      value: 0.04,
    },
  },
  {
    id: 'bp_pengingat_minum',
    name: 'Pengingat Minum Kopi Bunyi Bip',
    shortName: 'Timer Kopi Bip',
    tagline: 'Menyala kecil tiap dua jam agar kopi di cangkir tidak keburu dingin.',
    loreNote: 'Ada tombol tunda tiga menit kalau lagi tanggung menyolder IC.',
    spriteId: 'craft_pengingat_minum',
    iconKind: 'CLOCK',
    materials: { resistor: 2, batteryBelt: 1, solderTin: 1 },
    modules: ['TUBE_WARMUP', 'SOLDERING'],
    baseSellPrice: 45_000,
    unlockRule: { kind: 'MEMORIES', memoriesCount: 5, label: 'Pasar Loak atau 5 Kenangan' },
    favoriteOfMainIds: ['char_hendra', 'char_sari'],
    favoriteTraitLabels: ['Sibuk', 'Hemat'],
    benchBuff: {
      kind: 'FOCUS_START',
      label: 'Ritme Seduh Malam',
      description: '+4 Fokus awal saat shift malam dimulai.',
      value: 4,
    },
  },
  {
    id: 'bp_termometer_kamar',
    name: 'Termometer Hujan Ruang Bengkel',
    shortName: 'Termometer Gang',
    tagline: 'Membaca kelembapan udara gang untuk menduga korslet lebih cepat.',
    loreNote: 'Jarum analognya bergetar pelan tiap petir menyambar ujung atap.',
    spriteId: 'craft_termometer_kamar',
    iconKind: 'THERMO',
    materials: { resistor: 2, capacitor: 2, solderTin: 1 },
    modules: ['REFLOW', 'COLOR_CODE'],
    baseSellPrice: 62_000,
    unlockRule: { kind: 'LEVEL', level: 5, label: 'Level Bengkel 5' },
    favoriteOfMainIds: ['char_raka', 'char_hendra'],
    favoriteTraitLabels: ['Teliti', 'Sibuk'],
    benchBuff: {
      kind: 'DIAGNOSIS_HINT',
      label: 'Pembaca Lembap',
      description: 'Otomatis menandai 1 modul rusak saat menerima barang pelanggan.',
      value: 1,
    },
  },
  {
    id: 'bp_bel_angin',
    name: 'Bel Angin Piezo Tembaga',
    shortName: 'Bel Angin Piezo',
    tagline: 'Pipa kuningan pendek yang berdenting lirih saat angin berhembus.',
    loreNote: 'Piezo kecil di dalamnya menyalakan LED redup saat malam berangin.',
    spriteId: 'craft_bel_angin',
    iconKind: 'BELL',
    materials: { copperWire: 4, capacitor: 1 },
    modules: ['TWEEZER_SALVAGE', 'SOLDERING'],
    baseSellPrice: 38_000,
    unlockRule: {
      kind: 'AFFINITY_OR_LEVEL',
      customerId: 'char_sari',
      affinity: 3,
      level: 4,
      label: 'Affinity Bu Sari 3 atau Level 4',
    },
    favoriteOfMainIds: ['char_sari'],
    favoriteTraitLabels: ['Sabar', 'Tenang'],
  },
  {
    id: 'bp_amplifier_saku',
    name: 'Penguat Suara Kaset Saku',
    shortName: 'Amp Kaset Saku',
    tagline: 'Pre-amp tabung mini bertenaga adaptor 9V dengan suara jernih.',
    loreNote: 'Mampu menghidupkan kembali headphone tua yang nyaris pensiun.',
    spriteId: 'craft_amplifier_saku',
    iconKind: 'RADIO',
    materials: { icChip: 1, capacitor: 2, solderTin: 1 },
    modules: ['REFLOW', 'OSCILLOSCOPE', 'TUBE_WARMUP'],
    baseSellPrice: 82_000,
    unlockRule: { kind: 'LEVEL', level: 6, label: 'Level Bengkel 6' },
    favoriteOfMainIds: ['char_hendra', 'char_mira'],
    favoriteTraitLabels: ['Musik', 'Nostalgia'],
  },
  {
    id: 'bp_kompas_hujan',
    name: 'Kompas Petir Analog K',
    shortName: 'Kompas Petir',
    tagline: 'Penunjuk gangguan medan elektromagnetik kecil di radius 50 meter.',
    loreNote: 'Rangkaian tak lazim yang sempat ditinggalkan skemanya oleh K.',
    spriteId: 'craft_kompas_hujan',
    iconKind: 'COMPASS',
    materials: { icChip: 1, copperWire: 2, capacitor: 1 },
    rarePartsRequired: 1,
    modules: ['PROBE_HUNT', 'DISCHARGE', 'OSCILLOSCOPE'],
    baseSellPrice: 92_000,
    unlockRule: {
      kind: 'AFFINITY_OR_LEVEL',
      customerId: 'char_k',
      affinity: 3,
      level: 7,
      label: 'Affinity K 3 atau Level 7',
    },
    favoriteOfMainIds: ['char_k'],
    favoriteTraitLabels: ['Teliti'],
    benchBuff: {
      kind: 'BLACKOUT_HELP',
      label: 'Penangkal Gangguan',
      description: 'Menambah +5 detik waktu cadangan saat listrik gang padam.',
      value: 5,
    },
  },
];

export const BLUEPRINTS_BY_ID: Record<string, CraftBlueprint> = Object.fromEntries(
  BLUEPRINTS.map((bp) => [bp.id, bp])
);

export function computeBlueprintMaterialValue(bp: CraftBlueprint): number {
  let sum = 0;
  for (const [k, qty] of Object.entries(bp.materials)) {
    const key = k as ComponentKey;
    const count = qty ?? 0;
    const unitPrice =
      COMPONENT_PACK_SIZE[key] > 0
        ? Math.round(COMPONENT_PRICES[key] / COMPONENT_PACK_SIZE[key])
        : COMPONENT_PRICES[key];
    sum += unitPrice * count;
  }
  if (bp.rarePartsRequired) {
    sum += bp.rarePartsRequired * 25_000;
  }
  return sum;
}

export function validateBlueprintsRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (BLUEPRINTS.length < 16) {
    errors.push(`Minimal 16 cetak biru diperlukan, saat ini ${BLUEPRINTS.length}.`);
  }
  const seenIds = new Set<string>();
  const seenSprites = new Set<string>();

  for (const bp of BLUEPRINTS) {
    if (seenIds.has(bp.id)) errors.push(`ID cetak biru duplikat: ${bp.id}`);
    seenIds.add(bp.id);

    if (!/^[a-z0-9_]+$/.test(bp.spriteId)) {
      errors.push(`SpriteId tidak valid (${bp.id}): ${bp.spriteId}`);
    }
    if (seenSprites.has(bp.spriteId)) errors.push(`SpriteId duplikat: ${bp.spriteId}`);
    seenSprites.add(bp.spriteId);

    if (bp.modules.length < 2 || bp.modules.length > 3) {
      errors.push(`Cetak biru ${bp.id} harus punya 2–3 modul perakitan (${bp.modules.length}).`);
    }

    const matCost = computeBlueprintMaterialValue(bp);
    if (matCost <= 0 || bp.baseSellPrice > matCost * 2.2) {
      errors.push(
        `Harga jual cetak biru ${bp.id} (${bp.baseSellPrice}) berisiko eksploitatif dibanding bahan (${matCost}).`
      );
    }
  }

  return { valid: errors.length === 0, errors };
}
