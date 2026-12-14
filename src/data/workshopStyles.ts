import { WorkbenchTool, WorkshopStyleId, MiniGameType } from '../types/game';
import { XP_LEVEL_BALANCE } from './balance';
import type { TechniqueModifiers } from './techniques';

export interface WorkshopStyleEffects {
  tipBonusRate?: number;
  screwSpeedDelta?: number;
  brushCleanDelta?: number;
  patienceDelta?: number;
  focusDecayDelta?: number;
  solderGoldZoneDelta?: number;
  solderSpeedScaleDelta?: number;
  oscToleranceDelta?: number;
  tinSaveDelta?: number;
  falseReadingMultiplierDelta?: number;
  craftSellBonusRate?: number;
  commissionBonusRate?: number;
  commissionJelasBonus?: number;
  heirloomStageBonus?: number;
  secretMemoryChanceDelta?: number;
  startingFocusDelta?: number;
  xpBonusRate?: number;
  rustScrubRadiusDelta?: number;
  symptomDetailBonus?: number;
}

export interface WorkshopStylePerk {
  id: string;
  rank: 1 | 2 | 3 | 4 | 5 | 6;
  minLevel: number;
  name: string;
  description: string;
  effects: WorkshopStyleEffects;
}

export interface WorkshopStyleDefinition {
  id: WorkshopStyleId;
  name: string;
  tagline: string;
  description: string;
  accentHex: string;
  perks: readonly WorkshopStylePerk[];
}

export interface ToolLoadoutModDefinition {
  id: string;
  tool: WorkbenchTool;
  name: string;
  description: string;
  upsideText: string;
  tradeOffText: string;
  unlockHint: string;
  starterUnlocked?: boolean;
  unlockLevel?: number;
  effects: WorkshopStyleEffects;
}

export interface LegacyTechniqueDefinition {
  id: string;
  heirloomId: string;
  requiresGrade: 'ISTIMEWA';
  moduleType: MiniGameType;
  name: string;
  description: string;
  upsideText: string;
  tradeOffText: string;
  modifiers: TechniqueModifiers;
}

export type ToolPatinaTierId = 'BARU' | 'TERPAKAI' | 'BERPATINA' | 'LEGENDARIS';

export interface ToolPatinaMeta {
  tier: ToolPatinaTierId;
  label: string;
  badgeHex: string;
  description: string;
}

export const TOOL_MOD_SLOTS_PER_TOOL = 2;

export const WORKSHOP_STYLES: readonly WorkshopStyleDefinition[] = [
  {
    id: 'MONTIR_CEPAT',
    name: 'Montir Cepat',
    tagline: 'Baut berputar, meja bersih, antrean jalan terus.',
    description:
      'Jalur bagi teknisi yang mengandalkan ritme kerja cekatan dan perputaran pelanggan tinggi. Kesabaran sedikit dipangkas sebagai imbalan kecepatan dan tip servis kilat.',
    accentHex: '#F5A623',
    perks: [
      {
        id: 'mc_1',
        rank: 1,
        minLevel: 1,
        name: 'Tangan Gesit I',
        description: 'Baut terbuka +12% lebih cepat; waktu tunggu pelanggan terasa -3% lebih ketat.',
        effects: { screwSpeedDelta: 0.12, patienceDelta: -0.03 },
      },
      {
        id: 'mc_2',
        rank: 2,
        minLevel: 3,
        name: 'Sapuan Kilat',
        description: 'Kuas membersihkan debu +12% lebih luas tiap ayunan.',
        effects: { brushCleanDelta: 0.12 },
      },
      {
        id: 'mc_3',
        rank: 3,
        minLevel: 5,
        name: 'Bonus Servis Cepat',
        description: 'Tip pelanggan naik +3%, tetapi konsumsi Fokus sedikit naik +3%.',
        effects: { tipBonusRate: 0.03, focusDecayDelta: 0.03 },
      },
      {
        id: 'mc_4',
        rank: 4,
        minLevel: 7,
        name: 'Tangan Gesit II',
        description: 'Kecepatan putar baut bertambah +10% lagi dan XP perbaikan +4%.',
        effects: { screwSpeedDelta: 0.1, xpBonusRate: 0.04 },
      },
      {
        id: 'mc_5',
        rank: 5,
        minLevel: 9,
        name: 'Meja Tanpa Noda',
        description: 'Sapuan kuas & gosok karat +10% lebih cepat.',
        effects: { brushCleanDelta: 0.1, rustScrubRadiusDelta: 0.1 },
      },
      {
        id: 'mc_6',
        rank: 6,
        minLevel: 10,
        name: 'Ritme Tengah Malam',
        description: 'Tambahan tip +3% dan +3 Fokus awal setiap malam buka.',
        effects: { tipBonusRate: 0.03, startingFocusDelta: 3 },
      },
    ],
  },
  {
    id: 'PENYELARAS',
    name: 'Penyelaras',
    tagline: 'Dengar dengungnya, jaga stabilnya, hemat timahmu.',
    description:
      'Jalur bagi teknisi presisi dan audio. Memperlebar kendali osiloskop dan solder serta menjaga Fokus tetap tenang, dengan kecepatan bongkar sedikit lebih santai.',
    accentHex: '#4EF0D0',
    perks: [
      {
        id: 'py_1',
        rank: 1,
        minLevel: 1,
        name: 'Kuping Tenang I',
        description: 'Toleransi target osiloskop +8%; membongkar baut lebih pelan -4%.',
        effects: { oscToleranceDelta: 0.08, screwSpeedDelta: -0.04 },
      },
      {
        id: 'py_2',
        rank: 2,
        minLevel: 3,
        name: 'Suhu Stabil',
        description: 'Zona emas solder melebar +6% berkat tangan yang tenang.',
        effects: { solderGoldZoneDelta: 0.06 },
      },
      {
        id: 'py_3',
        rank: 3,
        minLevel: 5,
        name: 'Pernapasan Dalam',
        description: 'Laju penurunan Fokus malam berkurang -8%.',
        effects: { focusDecayDelta: -0.08 },
      },
      {
        id: 'py_4',
        rank: 4,
        minLevel: 7,
        name: 'Tetes Timah Cermat',
        description: 'Peluang hemat timah +7% dan akurasi pembacaan debu membaik.',
        effects: { tinSaveDelta: 0.07, falseReadingMultiplierDelta: -0.1 },
      },
      {
        id: 'py_5',
        rank: 5,
        minLevel: 9,
        name: 'Kuping Tenang II',
        description: 'Toleransi osiloskop +8% tambahan dan kejernihan JELAS Pesanan Khusus +4.',
        effects: { oscToleranceDelta: 0.08, commissionJelasBonus: 4 },
      },
      {
        id: 'py_6',
        rank: 6,
        minLevel: 10,
        name: 'Nada Sejati',
        description: 'Pelanggan memuji suara jernih: tip +4% dan zona emas solder +5%.',
        effects: { tipBonusRate: 0.04, solderGoldZoneDelta: 0.05 },
      },
    ],
  },
  {
    id: 'RESTORATOR',
    name: 'Restorator',
    tagline: 'Karat tua bukan sampah — hanya butuh kesabaran.',
    description:
      'Jalur bagi penjaga memori barang antik. Mengangkat skor tahap Pusaka, memancing fragmen Kenangan tersembunyi, dan menenangkan pelanggan yang menunggu.',
    accentHex: '#C084FC',
    perks: [
      {
        id: 'rs_1',
        rank: 1,
        minLevel: 1,
        name: 'Polesan Awal',
        description: 'Skor tahap Pusaka +4 dan radius gosok karat +10%.',
        effects: { heirloomStageBonus: 4, rustScrubRadiusDelta: 0.1 },
      },
      {
        id: 'rs_2',
        rank: 2,
        minLevel: 3,
        name: 'Ruang Tunggu Nyaman',
        description: 'Kesabaran pelanggan bertambah +7%.',
        effects: { patienceDelta: 0.07 },
      },
      {
        id: 'rs_3',
        rank: 3,
        minLevel: 5,
        name: 'Ingatan Sirkuit',
        description: 'Peluang membuka Kenangan tersembunyi naik +5% (pesanan khusus -2% tip cepat).',
        effects: { secretMemoryChanceDelta: 0.05, commissionBonusRate: -0.02 },
      },
      {
        id: 'rs_4',
        rank: 4,
        minLevel: 7,
        name: 'Sentuhan Antik',
        description: 'Skor tahap Pusaka +4 lagi dan kebersihan sapuan +10%.',
        effects: { heirloomStageBonus: 4, brushCleanDelta: 0.1 },
      },
      {
        id: 'rs_5',
        rank: 5,
        minLevel: 9,
        name: 'Teh Malam Hangat',
        description: 'Mulai malam dengan +4 Fokus dan +5% kesabaran pelanggan.',
        effects: { startingFocusDelta: 4, patienceDelta: 0.05 },
      },
      {
        id: 'rs_6',
        rank: 6,
        minLevel: 10,
        name: 'Penjaga Pusaka',
        description: 'Tip penghargaan +4% dan XP perbaikan +4%.',
        effects: { tipBonusRate: 0.04, xpBonusRate: 0.04 },
      },
    ],
  },
  {
    id: 'PENGRAJIN',
    name: 'Pengrajin',
    tagline: 'Dari komponen sisa, lahirlah benda yang punya jiwa.',
    description:
      'Jalur perakit dan desainer alat kustom. Mengoptimalkan nilai karya Bangku Proyek serta Pesanan Khusus, dengan sedikit beban Fokus karena merancang detail.',
    accentHex: '#F97316',
    perks: [
      {
        id: 'pg_1',
        rank: 1,
        minLevel: 1,
        name: 'Tangan Rakitan I',
        description: 'Harga jual karya pajangan +8%; Fokus turun +3% lebih terasa saat larut.',
        effects: { craftSellBonusRate: 0.08, focusDecayDelta: 0.03 },
      },
      {
        id: 'pg_2',
        rank: 2,
        minLevel: 3,
        name: 'Baca Brief Tajam',
        description: 'Bayaran Pesanan Khusus +5% dan JELAS pesanan +3.',
        effects: { commissionBonusRate: 0.05, commissionJelasBonus: 3 },
      },
      {
        id: 'pg_3',
        rank: 3,
        minLevel: 5,
        name: 'Timah Efisien',
        description: 'Peluang hemat timah +6% di meja solder.',
        effects: { tinSaveDelta: 0.06 },
      },
      {
        id: 'pg_4',
        rank: 4,
        minLevel: 7,
        name: 'Tangan Rakitan II',
        description: 'Harga jual karya pajangan bertambah +6% lagi dan tip +2%.',
        effects: { craftSellBonusRate: 0.06, tipBonusRate: 0.02 },
      },
      {
        id: 'pg_5',
        rank: 5,
        minLevel: 9,
        name: 'Spesifikasi Pas',
        description: 'Bayaran Pesanan Khusus +5% dan kejelasan inspeksi +1.',
        effects: { commissionBonusRate: 0.05, symptomDetailBonus: 1 },
      },
      {
        id: 'pg_6',
        rank: 6,
        minLevel: 10,
        name: 'Cap Pengrajin',
        description: 'Pelanggan menghargai karya unik: tip +3% dan XP +4%.',
        effects: { tipBonusRate: 0.03, xpBonusRate: 0.04 },
      },
    ],
  },
];

export const TOOL_LOADOUT_MODS: readonly ToolLoadoutModDefinition[] = [
  {
    id: 'mod_screw_torque',
    tool: 'SCREWDRIVER',
    name: 'Gigi Torsi Ringan',
    description: 'Mekanisme ratchet ringan mempercepat putaran pembukaan sekrup.',
    upsideText: 'Kecepatan buka baut +14%',
    tradeOffText: 'Kesabaran sedikit terasa -2% karena suara klik',
    unlockHint: 'Terbuka sejak awal.',
    starterUnlocked: true,
    effects: { screwSpeedDelta: 0.14, patienceDelta: -0.02 },
  },
  {
    id: 'mod_screw_magnet',
    tool: 'SCREWDRIVER',
    name: 'Ujung Bermagnet',
    description: 'Menahan baut kecil agar tak jatuh ke celah PCB, bekerja lebih pelan.',
    upsideText: 'Tip kerapian +2% & kurangi false reading -5%',
    tradeOffText: 'Putaran baut -5% lebih pelan',
    unlockHint: 'Terbuka pada Level Bengkel 3.',
    unlockLevel: 3,
    effects: { tipBonusRate: 0.02, falseReadingMultiplierDelta: -0.05, screwSpeedDelta: -0.05 },
  },
  {
    id: 'mod_brush_goat',
    tool: 'BRUSH',
    name: 'Bulu Halus Antik',
    description: 'Bulu lembut mengangkat debu lebih luas tanpa menggores papan.',
    upsideText: 'Area sapu debu +16% & kesabaran +2%',
    tradeOffText: 'Fokus berkurang +2% lebih cepat karena hati-hati',
    unlockHint: 'Terbuka sejak awal.',
    starterUnlocked: true,
    effects: { brushCleanDelta: 0.16, patienceDelta: 0.02, focusDecayDelta: 0.02 },
  },
  {
    id: 'mod_brush_carbon',
    tool: 'BRUSH',
    name: 'Serat Karbon Kering',
    description: 'Efektif untuk kerak keras dan membantu tahap gosok karat.',
    upsideText: 'Radius gosok karat +14% & sapu debu +8%',
    tradeOffText: 'Pelanggan kurang suka bunyi gesekannya (-2% sabar)',
    unlockHint: 'Terbuka pada Level Bengkel 4.',
    unlockLevel: 4,
    effects: { rustScrubRadiusDelta: 0.14, brushCleanDelta: 0.08, patienceDelta: -0.02 },
  },
  {
    id: 'mod_multi_gold',
    tool: 'MULTIMETER',
    name: 'Jarum Ujung Emas',
    description: 'Konduktivitas tajam menembus lapisan debu tipis.',
    upsideText: 'Peluang salah baca debu turun -20%',
    tradeOffText: 'Perlu perawatan ekstra (+2% laju Fokus)',
    unlockHint: 'Terbuka pada Level Bengkel 2.',
    unlockLevel: 2,
    effects: { falseReadingMultiplierDelta: -0.2, focusDecayDelta: 0.02 },
  },
  {
    id: 'mod_multi_probe',
    tool: 'MULTIMETER',
    name: 'Klip Pengait Cepat',
    description: 'Menjepit kaki IC dengan mantap sambil membaca gejala lebih rinci.',
    upsideText: 'Akurasi estimasi gejala +1 & salah baca -10%',
    tradeOffText: 'Putaran baut terasa -3%',
    unlockHint: 'Terbuka pada Level Bengkel 5.',
    unlockLevel: 5,
    effects: { symptomDetailBonus: 1, falseReadingMultiplierDelta: -0.1, screwSpeedDelta: -0.03 },
  },
  {
    id: 'mod_solder_fast',
    tool: 'SOLDER',
    name: 'Mata Panas-Cepat',
    description: 'Ujung keramik memanaskan timah lebih cepat, butuh refleks sigap.',
    upsideText: 'Laju panas solder +18% & XP +4%',
    tradeOffText: 'Zona emas lebih sempit -6%',
    unlockHint: 'Terbuka sejak awal.',
    starterUnlocked: true,
    effects: { solderSpeedScaleDelta: 0.18, xpBonusRate: 0.04, solderGoldZoneDelta: -0.06 },
  },
  {
    id: 'mod_solder_fine',
    tool: 'SOLDER',
    name: 'Mata Dingin-Presisi',
    description: 'Suhu naik pelan agar zona emas lebih lebar dan mudah ditahan.',
    upsideText: 'Zona emas solder +10% & Fokus tenang -4%',
    tradeOffText: 'Pemanasan solder -12% lebih lambat',
    unlockHint: 'Terbuka sejak awal.',
    starterUnlocked: true,
    effects: { solderGoldZoneDelta: 0.1, focusDecayDelta: -0.04, solderSpeedScaleDelta: -0.12 },
  },
  {
    id: 'mod_solder_brass',
    tool: 'SOLDER',
    name: 'Selongsong Kuningan',
    description: 'Menjaga panas merata sehingga timah lebih irit.',
    upsideText: 'Hemat timah +8% & zona emas +4%',
    tradeOffText: 'Pemanasan awal -5% lebih santai',
    unlockHint: 'Terbuka pada Level Bengkel 6.',
    unlockLevel: 6,
    effects: { tinSaveDelta: 0.08, solderGoldZoneDelta: 0.04, solderSpeedScaleDelta: -0.05 },
  },
  {
    id: 'mod_pump_teflon',
    tool: 'DESOLDER_PUMP',
    name: 'Nozel Teflon Halus',
    description: 'Hisapan bersih tanpa merusak pad PCB lama.',
    upsideText: 'Tip hasil rapi +2% & hemat timah +4%',
    tradeOffText: 'Fokus turun +2%',
    unlockHint: 'Terbuka pada Level Bengkel 3.',
    unlockLevel: 3,
    effects: { tipBonusRate: 0.02, tinSaveDelta: 0.04, focusDecayDelta: 0.02 },
  },
  {
    id: 'mod_pump_spring',
    tool: 'DESOLDER_PUMP',
    name: 'Pegas Hisap Ganda',
    description: 'Sekali tekan langsung tersedot rapi, menenangkan meja.',
    upsideText: 'Kesabaran pelanggan +4%',
    tradeOffText: 'Zona solder -2% saat terburu-buru',
    unlockHint: 'Terbuka pada Level Bengkel 5.',
    unlockLevel: 5,
    effects: { patienceDelta: 0.04, solderGoldZoneDelta: -0.02 },
  },
  {
    id: 'mod_cable_braided',
    tool: 'CABLE',
    name: 'Kabel Anyam Fleksibel',
    description: 'Kabel berpelindung anyaman kain yang lentur mengikuti tangan.',
    upsideText: 'Toleransi osiloskop +6% & tip +2%',
    tradeOffText: 'Panas solder terasa -3%',
    unlockHint: 'Terbuka pada Level Bengkel 2.',
    unlockLevel: 2,
    effects: { oscToleranceDelta: 0.06, tipBonusRate: 0.02, solderSpeedScaleDelta: -0.03 },
  },
  {
    id: 'mod_cable_ferrite',
    tool: 'CABLE',
    name: 'Cincin Ferit Anti-Noise',
    description: 'Menyaring gangguan liar di sinyal osiloskop dan multimeter.',
    upsideText: 'Toleransi osiloskop +8% & salah baca -10%',
    tradeOffText: 'Sapu kuas terasa -3%',
    unlockHint: 'Terbuka pada Level Bengkel 7.',
    unlockLevel: 7,
    effects: { oscToleranceDelta: 0.08, falseReadingMultiplierDelta: -0.1, brushCleanDelta: -0.03 },
  },
];

export const LEGACY_TECHNIQUES: readonly LegacyTechniqueDefinition[] = [
  {
    id: 'tech_warisan_radio_sultan',
    heirloomId: 'heirloom_radio_sultan_1962',
    requiresGrade: 'ISTIMEWA',
    moduleType: 'TUBE_WARMUP',
    name: 'Warisan: Filamen Sultan',
    description: 'Teknik penyetelan hangat dari Radio Tabung 1962 bermutu Istimewa.',
    upsideText: 'Zona nyaman tabung melebar +12% & kestabilan ekstra',
    tradeOffText: 'XP modul -8% karena irama santai',
    modifiers: { xpMultiplier: 0.92, assistToleranceBonus: 0.12, speedScale: 0.9 },
  },
  {
    id: 'tech_warisan_mesin_jahit',
    heirloomId: 'heirloom_mesin_jahit_antik',
    requiresGrade: 'ISTIMEWA',
    moduleType: 'BELT_PULLEY',
    name: 'Warisan: Langkah Kayuh Stabil',
    description: 'Memahami tarikan sabuk dari restorasi Mesin Jahit Antik Istimewa.',
    upsideText: 'Toleransi ketegangan sabuk +14% & XP +8%',
    tradeOffText: 'Penanda zona ketegangan menyempit -10%',
    modifiers: { xpMultiplier: 1.08, goldZoneWidthScale: 0.9, assistToleranceBonus: 0.14 },
  },
  {
    id: 'tech_warisan_proyektor',
    heirloomId: 'heirloom_proyektor_8mm',
    requiresGrade: 'ISTIMEWA',
    moduleType: 'LENS_WIPE',
    name: 'Warisan: Usap Kaca 8mm',
    description: 'Gerak melingkar lembut yang menjaga lapisan optik proyektor antik.',
    upsideText: 'Toleransi sapuan +15% & XP +6%',
    tradeOffText: 'Butuh tekanan lebih konstan (zona -8%)',
    modifiers: { xpMultiplier: 1.06, goldZoneWidthScale: 0.92, assistToleranceBonus: 0.15 },
  },
  {
    id: 'tech_warisan_gramofon',
    heirloomId: 'heirloom_gramofon_kayu',
    requiresGrade: 'ISTIMEWA',
    moduleType: 'TUNER_DIAL',
    name: 'Warisan: Jarum Kuningan Hangat',
    description: 'Menangkap resonansi halus seperti piringan 78 RPM yang dipugar sempurna.',
    upsideText: 'Toleransi gelombang stasiun +12% & XP +10%',
    tradeOffText: 'Penanda sinyal utama lebih sensitif (-12%)',
    modifiers: { xpMultiplier: 1.1, goldZoneWidthScale: 0.88, assistToleranceBonus: 0.12 },
  },
  {
    id: 'tech_warisan_kamera',
    heirloomId: 'heirloom_kamera_lipat',
    requiresGrade: 'ISTIMEWA',
    moduleType: 'GEAR_MESH',
    name: 'Warisan: Rana Mekanik',
    description: 'Kesejajaran gigi rana kamera 1954 membuat setiap kait roda gigi terasa pas.',
    upsideText: 'Pengampunan salah kait 1x & toleransi gigi +10%',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, mistakeForgiveness: 1, assistToleranceBonus: 0.1 },
  },
  {
    id: 'tech_warisan_jam',
    heirloomId: 'heirloom_jam_berlonceng',
    requiresGrade: 'ISTIMEWA',
    moduleType: 'COIL_WINDING',
    name: 'Warisan: Pegas Lonceng',
    description: 'Ketelitian lilitan kumparan tembaga seirama detak jam dinding tua.',
    upsideText: 'Zona kerapatan lilitan +12% & ketenangan ekstra',
    tradeOffText: 'XP modul -8%',
    modifiers: { xpMultiplier: 0.92, assistToleranceBonus: 0.12, speedScale: 0.94 },
  },
];

export function getWorkshopStyleById(
  id: WorkshopStyleId | null | undefined
): WorkshopStyleDefinition | undefined {
  if (!id) return undefined;
  return WORKSHOP_STYLES.find((s) => s.id === id);
}

export function getToolLoadoutModById(
  modId: string
): ToolLoadoutModDefinition | undefined {
  return TOOL_LOADOUT_MODS.find((m) => m.id === modId);
}

export function getToolModsForTool(tool: WorkbenchTool): ToolLoadoutModDefinition[] {
  return TOOL_LOADOUT_MODS.filter((m) => m.tool === tool);
}

export function getLegacyTechniqueById(
  techId: string | undefined | null
): LegacyTechniqueDefinition | undefined {
  if (!techId) return undefined;
  return LEGACY_TECHNIQUES.find((t) => t.id === techId);
}

export function getLegacyTechniquesForModule(
  moduleType: MiniGameType
): LegacyTechniqueDefinition[] {
  return LEGACY_TECHNIQUES.filter((t) => t.moduleType === moduleType);
}

export function getToolPatinaMeta(usesCount: number): ToolPatinaMeta {
  const uses = Math.max(0, Math.floor(usesCount));
  if (uses >= 120) {
    return {
      tier: 'LEGENDARIS',
      label: 'Pusaka Meja Kerja',
      badgeHex: '#F5A623',
      description: `Dipakai ${uses}x — gagang mengilap gelap oleh ribuan malam hujan.`,
    };
  }
  if (uses >= 50) {
    return {
      tier: 'BERPATINA',
      label: 'Klasik Berpatina',
      badgeHex: '#C084FC',
      description: `Dipakai ${uses}x — goresan halus menjadi tanda jam terbang.`,
    };
  }
  if (uses >= 15) {
    return {
      tier: 'TERPAKAI',
      label: 'Bekas Tangan Hangat',
      badgeHex: '#4EF0D0',
      description: `Dipakai ${uses}x — mulai pas di genggaman jari.`,
    };
  }
  return {
    tier: 'BARU',
    label: 'Kilap Baru',
    badgeHex: '#94A3B8',
    description: `Dipakai ${uses}x — masih licin seperti baru keluar dari kotak.`,
  };
}

export function validateWorkshopStylesData(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (WORKSHOP_STYLES.length !== 4) {
    errors.push(`Jumlah Gaya Bengkel harus 4, ada ${WORKSHOP_STYLES.length}.`);
  }
  const seenPerk = new Set<string>();
  for (const style of WORKSHOP_STYLES) {
    if (style.perks.length !== 6) {
      errors.push(`Gaya ${style.id} harus memiliki 6 perk, ada ${style.perks.length}.`);
    }
    for (const p of style.perks) {
      if (seenPerk.has(p.id)) errors.push(`Perk ID duplikat: ${p.id}`);
      if (p.minLevel < 1 || p.minLevel > XP_LEVEL_BALANCE.maxLevel) {
        errors.push(`Perk ${p.id} minLevel ${p.minLevel} di luar batas Level 1..${XP_LEVEL_BALANCE.maxLevel}.`);
      }
      seenPerk.add(p.id);
    }
  }
  for (const mod of TOOL_LOADOUT_MODS) {
    if (mod.unlockLevel && mod.unlockLevel > XP_LEVEL_BALANCE.maxLevel) {
      errors.push(`Mod ${mod.id} unlockLevel ${mod.unlockLevel} melebihi batas maxLevel.`);
    }
  }
  if (LEGACY_TECHNIQUES.length !== 6) {
    errors.push(`Teknik Warisan harus 6, ada ${LEGACY_TECHNIQUES.length}.`);
  }
  const seenHeirloom = new Set<string>();
  for (const lt of LEGACY_TECHNIQUES) {
    if (seenHeirloom.has(lt.heirloomId)) {
      errors.push(`Heirloom ID duplikat di LEGACY_TECHNIQUES: ${lt.heirloomId}`);
    }
    seenHeirloom.add(lt.heirloomId);
  }
  return { valid: errors.length === 0, errors };
}
