import { MiniGameType } from '../types/game';

export interface TechniqueModifiers {
  xpMultiplier: number; // e.g., 1.15 or 0.90
  goldZoneWidthScale?: number; // 0.85..1.20
  speedScale?: number; // 0.75..1.30
  mistakeForgiveness?: number; // 0 or 1
  freeHintCount?: number; // 0 or 1
  assistToleranceBonus?: number; // e.g., 0.08
}

export interface TechniqueDefinition {
  id: string;
  moduleType: MiniGameType;
  name: string;
  requiredRank: 1 | 2 | 3;
  description: string;
  upsideText: string;
  tradeOffText: string;
  modifiers: TechniqueModifiers;
}

export interface SecretVariantDefinition {
  moduleType: MiniGameType;
  variantId: string;
  label: string;
  hint: string;
  minMasteryRank: number;
  minFlawlessCount: number;
}

export const PRIMARY_TWELVE_MODULES: readonly MiniGameType[] = [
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
] as const;

/**
 * 36 Teknik seimbang (3 per modul untuk 12 modul utama).
 * Setiap Teknik memiliki trade-off nyata sehingga tidak ada pilihan yang selalu dominan.
 */
export const TECHNIQUES_CATALOG: readonly TechniqueDefinition[] = [
  // 1. SOLDERING
  {
    id: 'tech_solder_light',
    moduleType: 'SOLDERING',
    name: 'Sentuhan Ringan',
    requiredRank: 1,
    description: 'Zona emas lebih ramping tetapi suhu naik lebih terukur.',
    upsideText: 'Kecepatan panik turun -20% & XP modul +15%',
    tradeOffText: 'Zona emas menyempit -12%',
    modifiers: { xpMultiplier: 1.15, goldZoneWidthScale: 0.88, speedScale: 0.8 },
  },
  {
    id: 'tech_solder_fast',
    moduleType: 'SOLDERING',
    name: 'Panas Kilat',
    requiredRank: 2,
    description: 'Ujung solder lebih cepat matang untuk teknisi cekatan.',
    upsideText: 'Waktu leleh +25% cepat & XP modul +10%',
    tradeOffText: 'Butuh lepas tepat (zona emas -10%)',
    modifiers: { xpMultiplier: 1.1, goldZoneWidthScale: 0.9, speedScale: 1.25 },
  },
  {
    id: 'tech_solder_steady',
    moduleType: 'SOLDERING',
    name: 'Tumpuan Karet',
    requiredRank: 3,
    description: 'Pergelangan bertumpu di bantalan agar aman dari overheat.',
    upsideText: 'Zona emas +15% & stabilitas ekstra',
    tradeOffText: 'XP modul -12%',
    modifiers: { xpMultiplier: 0.88, goldZoneWidthScale: 1.15, speedScale: 0.92 },
  },

  // 2. COMPONENT_SWAP
  {
    id: 'tech_swap_sorted',
    moduleType: 'COMPONENT_SWAP',
    name: 'Laci Teratur',
    requiredRank: 1,
    description: 'Menandai polaritas lebih jelas di atas papan PCB.',
    upsideText: 'Toleransi salah posisi +1 kali',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, mistakeForgiveness: 1, assistToleranceBonus: 0.08 },
  },
  {
    id: 'tech_swap_agile',
    moduleType: 'COMPONENT_SWAP',
    name: 'Pinset Gesit',
    requiredRank: 2,
    description: 'Memasang komponen berurutan tanpa jeda pengecekan.',
    upsideText: 'XP modul +15% & ritme lebih cepat',
    tradeOffText: 'Toleransi salah posisi berkurang',
    modifiers: { xpMultiplier: 1.15, speedScale: 1.2, goldZoneWidthScale: 0.9 },
  },
  {
    id: 'tech_swap_verify',
    moduleType: 'COMPONENT_SWAP',
    name: 'Cek Polaritas Ganda',
    requiredRank: 3,
    description: 'Mengunci klik kanan sekali untuk memastikan tanda +/-.',
    upsideText: 'Toleransi +12% sebelum salah pasang',
    tradeOffText: 'Gerak sedikit lambat (-15% speed) & XP -8%',
    modifiers: { xpMultiplier: 0.92, speedScale: 0.85, assistToleranceBonus: 0.12 },
  },

  // 3. CIRCUIT_ROUTE
  {
    id: 'tech_route_bird',
    moduleType: 'CIRCUIT_ROUTE',
    name: 'Mata Burung',
    requiredRank: 1,
    description: 'Memvisualkan kontras jalur tembaga lebih terang di awal.',
    upsideText: '1 petunjuk jalur awal gratis',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, freeHintCount: 1 },
  },
  {
    id: 'tech_route_lean',
    moduleType: 'CIRCUIT_ROUTE',
    name: 'Jalur Ketat',
    requiredRank: 2,
    description: 'Memotong jarak kabel sehemat mungkin tanpa bantu garis.',
    upsideText: 'XP modul +18%',
    tradeOffText: 'Salah belok langsung dihitung penalti penuh',
    modifiers: { xpMultiplier: 1.18, goldZoneWidthScale: 0.9 },
  },
  {
    id: 'tech_route_shield',
    moduleType: 'CIRCUIT_ROUTE',
    name: 'Selongsong Aman',
    requiredRank: 3,
    description: 'Melapisi kabel agar aman menyinggung tepian gosong sekali.',
    upsideText: 'Toleransi benturan obstacle +1',
    tradeOffText: 'XP modul -12%',
    modifiers: { xpMultiplier: 0.88, mistakeForgiveness: 1 },
  },

  // 4. OSCILLOSCOPE
  {
    id: 'tech_osc_calm',
    moduleType: 'OSCILLOSCOPE',
    name: 'Redam Getar',
    requiredRank: 1,
    description: 'Memperlambat drift gelombang agar kalibrasi tidak lompat.',
    upsideText: 'Toleransi kunci +12% & gelombang lebih tenang',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, goldZoneWidthScale: 1.12, speedScale: 0.82 },
  },
  {
    id: 'tech_osc_sweep',
    moduleType: 'OSCILLOSCOPE',
    name: 'Sapuan Kilat',
    requiredRank: 2,
    description: 'Mengurangi jeda tahan kunci saat frekuensi sudah bertemu.',
    upsideText: 'Kunci gelombang 20% lebih cepat & XP +14%',
    tradeOffText: 'Jendela toleransi -12%',
    modifiers: { xpMultiplier: 1.14, speedScale: 1.2, goldZoneWidthScale: 0.88 },
  },
  {
    id: 'tech_osc_harm',
    moduleType: 'OSCILLOSCOPE',
    name: 'Filter Harmonik',
    requiredRank: 3,
    description: 'Menyaring derau berlebih pada kanal osiloskop.',
    upsideText: 'Toleransi harmonik +15%',
    tradeOffText: 'Dial memutar lebih berat (-10% speed) & XP -8%',
    modifiers: { xpMultiplier: 0.92, speedScale: 0.9, assistToleranceBonus: 0.15 },
  },

  // 5. PROBE_HUNT
  {
    id: 'tech_probe_hunch',
    moduleType: 'PROBE_HUNT',
    name: 'Firasat Teknis',
    requiredRank: 1,
    description: 'Membaca sisa fluks di papan untuk mengendus satu titik aman.',
    upsideText: '1 petunjuk sel aman otomatis',
    tradeOffText: 'XP modul -12%',
    modifiers: { xpMultiplier: 0.88, freeHintCount: 1 },
  },
  {
    id: 'tech_probe_bold',
    moduleType: 'PROBE_HUNT',
    name: 'Probe Tanpa Ragu',
    requiredRank: 2,
    description: 'Menguji tanpa jeda beep panjang demi bonus pengalaman.',
    upsideText: 'XP modul +16%',
    tradeOffText: 'Toleransi kejut listrik berkurang (-10%)',
    modifiers: { xpMultiplier: 1.16, goldZoneWidthScale: 0.9 },
  },
  {
    id: 'tech_probe_insul',
    moduleType: 'PROBE_HUNT',
    name: 'Sarung Probe Karet',
    requiredRank: 3,
    description: 'Mengurangi dampak skor dari satu sentuhan kejut pertama.',
    upsideText: 'Pengampunan kejut pertama',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, mistakeForgiveness: 1 },
  },

  // 6. COLOR_CODE
  {
    id: 'tech_color_chart',
    moduleType: 'COLOR_CODE',
    name: 'Kartu Tabel Saku',
    requiredRank: 1,
    description: 'Membuka penanda angka lebih besar di samping cincin.',
    upsideText: 'Pengampunan 1 salah baca pertama',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, mistakeForgiveness: 1 },
  },
  {
    id: 'tech_color_sharp',
    moduleType: 'COLOR_CODE',
    name: 'Pembaca Kilat',
    requiredRank: 2,
    description: 'Menukar kartu legenda dengan fokus penajaman warna cepat.',
    upsideText: 'XP modul +16% bila sekali tebak benar',
    tradeOffText: 'Toleransi salah pilih turun',
    modifiers: { xpMultiplier: 1.16, goldZoneWidthScale: 0.88 },
  },
  {
    id: 'tech_color_filter',
    moduleType: 'COLOR_CODE',
    name: 'Filter Laci Cepat',
    requiredRank: 3,
    description: 'Menandai kategori komponen terdekat di baki.',
    upsideText: '1 petunjuk kategori komponen',
    tradeOffText: 'XP modul -8%',
    modifiers: { xpMultiplier: 0.92, freeHintCount: 1 },
  },

  // 7. FLOW_TILES
  {
    id: 'tech_flow_trace',
    moduleType: 'FLOW_TILES',
    name: 'Sketsa Kapur',
    requiredRank: 1,
    description: 'Menandai satu ubin jalur kritis yang tidak perlu diubah.',
    upsideText: '1 petunjuk ubin benar',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, freeHintCount: 1 },
  },
  {
    id: 'tech_flow_rush',
    moduleType: 'FLOW_TILES',
    name: 'Putar Cepat',
    requiredRank: 2,
    description: 'Menantang penyelesaian dengan langkah seminim mungkin.',
    upsideText: 'XP modul +18%',
    tradeOffText: 'Batas langkah efisien lebih ketat',
    modifiers: { xpMultiplier: 1.18, goldZoneWidthScale: 0.88 },
  },
  {
    id: 'tech_flow_fuse',
    moduleType: 'FLOW_TILES',
    name: 'Sekering Jaga',
    requiredRank: 3,
    description: 'Mencegah penalti besar saat tersambung ubin korslet sekali.',
    upsideText: '1 pengampunan ubin merah',
    tradeOffText: 'XP modul -12%',
    modifiers: { xpMultiplier: 0.88, mistakeForgiveness: 1 },
  },

  // 8. BELT_PULLEY
  {
    id: 'tech_belt_soft',
    moduleType: 'BELT_PULLEY',
    name: 'Karet Lentur',
    requiredRank: 1,
    description: 'Memberi rentang ketegangan sabuk yang sedikit lebih ramah.',
    upsideText: 'Zona ketegangan ideal +12%',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, goldZoneWidthScale: 1.12 },
  },
  {
    id: 'tech_belt_tight',
    moduleType: 'BELT_PULLEY',
    name: 'Tarikan Presisi',
    requiredRank: 2,
    description: 'Mengencangkan sabuk sesuai torsi studio audio.',
    upsideText: 'XP modul +15%',
    tradeOffText: 'Zona ketegangan ideal -12%',
    modifiers: { xpMultiplier: 1.15, goldZoneWidthScale: 0.88 },
  },
  {
    id: 'tech_belt_guide',
    moduleType: 'BELT_PULLEY',
    name: 'Penuntun Roda',
    requiredRank: 3,
    description: 'Menampilkan petunjuk pulley berikutnya dengan jelas.',
    upsideText: '1 petunjuk urutan otomatis',
    tradeOffText: 'XP modul -8% & gerak pelan (-10%)',
    modifiers: { xpMultiplier: 0.92, speedScale: 0.9, freeHintCount: 1 },
  },

  // 9. GEAR_MESH
  {
    id: 'tech_gear_snap',
    moduleType: 'GEAR_MESH',
    name: 'Poros Magnetik',
    requiredRank: 1,
    description: 'Gigi roda masuk lebih halus ke pin tanpa goyang.',
    upsideText: 'Toleransi pasang +12%',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, assistToleranceBonus: 0.12 },
  },
  {
    id: 'tech_gear_express',
    moduleType: 'GEAR_MESH',
    name: 'Rakit Efisien',
    requiredRank: 2,
    description: 'Memaksimalkan efisiensi jumlah roda gigi terpakai.',
    upsideText: 'XP modul +15%',
    tradeOffText: 'Salah pasang mengurangi skor sedikit lebih dalam',
    modifiers: { xpMultiplier: 1.15, goldZoneWidthScale: 0.9 },
  },
  {
    id: 'tech_gear_oil',
    moduleType: 'GEAR_MESH',
    name: 'Minyak Jahit',
    requiredRank: 3,
    description: 'Melumasi poros agar satu roda macet tidak merusak rasio.',
    upsideText: '1 pengampunan uji macet',
    tradeOffText: 'XP modul -8%',
    modifiers: { xpMultiplier: 0.92, mistakeForgiveness: 1 },
  },

  // 10. TUBE_WARMUP
  {
    id: 'tech_tube_calm',
    moduleType: 'TUBE_WARMUP',
    name: 'Pemanas Stabil',
    requiredRank: 1,
    description: 'Meredam lonjakan suhu filamen agar mudah dikawal.',
    upsideText: 'Fluktuasi suhu -20% & zona hangat +10%',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, speedScale: 0.8, goldZoneWidthScale: 1.1 },
  },
  {
    id: 'tech_tube_hot',
    moduleType: 'TUBE_WARMUP',
    name: 'Filamen Agresif',
    requiredRank: 2,
    description: 'Tabung cepat menyala tapi rentan terlalu putih panas.',
    upsideText: 'Respons panas +25% & XP +16%',
    tradeOffText: 'Zona hangat -12%',
    modifiers: { xpMultiplier: 1.16, speedScale: 1.25, goldZoneWidthScale: 0.88 },
  },
  {
    id: 'tech_tube_bias',
    moduleType: 'TUBE_WARMUP',
    name: 'Bias Otomatis',
    requiredRank: 3,
    description: 'Membantu menahan tegangan katoda saat beban naik turun.',
    upsideText: 'Toleransi beban ekstra +12%',
    tradeOffText: 'XP modul -12%',
    modifiers: { xpMultiplier: 0.88, assistToleranceBonus: 0.12 },
  },

  // 11. DISCHARGE
  {
    id: 'tech_dis_stone',
    moduleType: 'DISCHARGE',
    name: 'Tangan Mantap',
    requiredRank: 1,
    description: 'Redam getaran ujung resistor agar tidak menyentuh tepi.',
    upsideText: 'Stabilitas gerak +20%',
    tradeOffText: 'Gerak maksimum lebih lambat & XP -8%',
    modifiers: { xpMultiplier: 0.92, speedScale: 0.8, goldZoneWidthScale: 1.08 },
  },
  {
    id: 'tech_dis_bleed',
    moduleType: 'DISCHARGE',
    name: 'Resistor Watt Besar',
    requiredRank: 2,
    description: 'Menyedot muatan kapasitor CRT jauh lebih cepat saat kontak.',
    upsideText: 'Laju pengosongan +20% & XP +15%',
    tradeOffText: 'Jalur terasa 10% lebih sensitif',
    modifiers: { xpMultiplier: 1.15, speedScale: 1.2, goldZoneWidthScale: 0.9 },
  },
  {
    id: 'tech_dis_guard',
    moduleType: 'DISCHARGE',
    name: 'Batas Aman Jalur',
    requiredRank: 3,
    description: 'Menahan satu percikan ringan saat menyenggol pinggir.',
    upsideText: 'Pengampunan 1 sentuhan tepi pertama',
    tradeOffText: 'XP modul -12%',
    modifiers: { xpMultiplier: 0.88, mistakeForgiveness: 1 },
  },

  // 12. TUNER_DIAL
  {
    id: 'tech_tuner_ear',
    moduleType: 'TUNER_DIAL',
    name: 'Telinga Emas',
    requiredRank: 1,
    description: 'Menangkap dengung stasiun asli sedikit lebih lebar.',
    upsideText: 'Lebar tangkap sinyal +12%',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, goldZoneWidthScale: 1.12 },
  },
  {
    id: 'tech_tuner_fast',
    moduleType: 'TUNER_DIAL',
    name: 'Dial Bebas Gesek',
    requiredRank: 2,
    description: 'Memutar frekuensi mulus dengan hadiah pengalaman lebih tinggi.',
    upsideText: 'XP modul +16% & putar cepat',
    tradeOffText: 'Lebar tangkap -10%',
    modifiers: { xpMultiplier: 1.16, speedScale: 1.2, goldZoneWidthScale: 0.9 },
  },
  {
    id: 'tech_tuner_notch',
    moduleType: 'TUNER_DIAL',
    name: 'Penyaring Stasiun Palsu',
    requiredRank: 3,
    description: 'Menjinakkan satu siaran pengecoh agar cepat terbedakan.',
    upsideText: '1 petunjuk perbedaan sinyal',
    tradeOffText: 'XP modul -8%',
    modifiers: { xpMultiplier: 0.92, freeHintCount: 1 },
  },

  // 13-18. 12 Teknik Fase 12 untuk 6 Modul Lanjutan (REFLOW, TWEEZER_SALVAGE, LENS_WIPE, RUST_SCRUB, COIL_WINDING, BREW)
  {
    id: 'tech_reflow_steady',
    moduleType: 'REFLOW',
    name: 'Nozel Lebar Tenang',
    requiredRank: 1,
    description: 'Menjaga aliran udara panas tetap merata tanpa mengejutkan kaki IC.',
    upsideText: 'Pita kurva target +12%',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, goldZoneWidthScale: 1.12 },
  },
  {
    id: 'tech_reflow_hot',
    moduleType: 'REFLOW',
    name: 'Ramp Suhu Agresif',
    requiredRank: 2,
    description: 'Pemanasan menanjak lebih sigap untuk leleh BGA cepat.',
    upsideText: 'XP modul +16% & respons suhu +20%',
    tradeOffText: 'Pita aman menyempit -10%',
    modifiers: { xpMultiplier: 1.16, speedScale: 1.2, goldZoneWidthScale: 0.9 },
  },
  {
    id: 'tech_tweezer_soft',
    moduleType: 'TWEEZER_SALVAGE',
    name: 'Pinset Berlapis Karet',
    requiredRank: 1,
    description: 'Mengurangi risiko kaki kapasitor patah saat tarikan pertama agak miring.',
    upsideText: 'Pengampunan 1 salah urutan pertama',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, mistakeForgiveness: 1 },
  },
  {
    id: 'tech_tweezer_swift',
    moduleType: 'TWEEZER_SALVAGE',
    name: 'Bongkar Sekali Tarik',
    requiredRank: 2,
    description: 'Mengangkat komponen cepat langsung dari papan donor tanpa jeda.',
    upsideText: 'XP modul +15% & kecepatan cabut +15%',
    tradeOffText: 'Batas salah pegang lebih ketat (-10%)',
    modifiers: { xpMultiplier: 1.15, speedScale: 1.15, goldZoneWidthScale: 0.9 },
  },
  {
    id: 'tech_lens_micro',
    moduleType: 'LENS_WIPE',
    name: 'Serat Mikro Tebal',
    requiredRank: 1,
    description: 'Mengusap embun dan noda minyak dengan jangkauan kain lebih lembut.',
    upsideText: 'Toleransi usap +12%',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, assistToleranceBonus: 0.12 },
  },
  {
    id: 'tech_lens_polish',
    moduleType: 'LENS_WIPE',
    name: 'Poles Optik Kilap',
    requiredRank: 2,
    description: 'Gerakan presisi di sudut kaca lensa untuk hasil sebening baru.',
    upsideText: 'XP modul +15%',
    tradeOffText: 'Toleransi pinggir noda -10%',
    modifiers: { xpMultiplier: 1.15, goldZoneWidthScale: 0.9 },
  },
  {
    id: 'tech_rust_gentle',
    moduleType: 'RUST_SCRUB',
    name: 'Sikat Serat Halus',
    requiredRank: 1,
    description: 'Mengikis karat perlahan tanpa mudah menggores pelat asli pusaka.',
    upsideText: 'Pita tekanan +12% & pengampunan 1 goresan',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, goldZoneWidthScale: 1.12, mistakeForgiveness: 1 },
  },
  {
    id: 'tech_rust_coarse',
    moduleType: 'RUST_SCRUB',
    name: 'Ampelas Tembaga Cepat',
    requiredRank: 2,
    description: 'Menyapu kerak tebal dengan kecepatan tinggi bagi tangan terlatih.',
    upsideText: 'XP modul +16% & gosokan +18% cepat',
    tradeOffText: 'Zona tekanan aman menyempit -12%',
    modifiers: { xpMultiplier: 1.16, speedScale: 1.18, goldZoneWidthScale: 0.88 },
  },
  {
    id: 'tech_coil_guide',
    moduleType: 'COIL_WINDING',
    name: 'Pemandu Benang Tembaga',
    requiredRank: 1,
    description: 'Menjaga jarak lilitan agar jarang menumpuk keluar jalur.',
    upsideText: 'Lebar toleransi lilitan +12%',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, goldZoneWidthScale: 1.12 },
  },
  {
    id: 'tech_coil_tight',
    moduleType: 'COIL_WINDING',
    name: 'Kumparan Rapat Presisi',
    requiredRank: 2,
    description: 'Memutar poros lebih kencang untuk efisiensi kumparan maksimum.',
    upsideText: 'XP modul +16% & putaran +20% cepat',
    tradeOffText: 'Toleransi celah lilitan -12%',
    modifiers: { xpMultiplier: 1.16, speedScale: 1.2, goldZoneWidthScale: 0.88 },
  },
  {
    id: 'tech_brew_aroma',
    moduleType: 'BREW',
    name: 'Seduh Pelan Tengah Malam',
    requiredRank: 1,
    description: 'Mengontrol uap ketel agar pita suhu seduh lebih pemaaf.',
    upsideText: 'Zona suhu ideal +14%',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, goldZoneWidthScale: 1.14 },
  },
  {
    id: 'tech_brew_barista',
    moduleType: 'BREW',
    name: 'Takaran Kedai Bu Sari',
    requiredRank: 2,
    description: 'Mengejar titik didih sempit demi ekstrak rasa paling mantap.',
    upsideText: 'XP modul +16%',
    tradeOffText: 'Zona suhu ideal menyempit -12%',
    modifiers: { xpMultiplier: 1.16, goldZoneWidthScale: 0.88 },
  },
  // Fase 13: 3 Teknik seimbang untuk modul ke-19 SCAVENGE ("Cari di Tumpukan")
  {
    id: 'tech_scavenge_magnet_lebar',
    moduleType: 'SCAVENGE',
    name: 'Sapuan Magnet Lebar',
    requiredRank: 1,
    description: 'Memperlebar radius pemindai agar benda tersembunyi lebih mudah terasa.',
    upsideText: 'Radius sapuan efektif +16%',
    tradeOffText: 'XP modul -10%',
    modifiers: { xpMultiplier: 0.9, goldZoneWidthScale: 1.16 },
  },
  {
    id: 'tech_scavenge_detektor_cepat',
    moduleType: 'SCAVENGE',
    name: 'Ujung Tarik Kilat',
    requiredRank: 2,
    description: 'Mengandalkan deteksi sempit demi tarikan cepat dan poin keahlian lebih tinggi.',
    upsideText: 'XP modul +16% & respons cepat +18%',
    tradeOffText: 'Lebar target presisi -12%',
    modifiers: { xpMultiplier: 1.16, speedScale: 1.18, goldZoneWidthScale: 0.88 },
  },
  {
    id: 'tech_scavenge_hati_hati',
    moduleType: 'SCAVENGE',
    name: 'Sortir Halus Tumpukan',
    requiredRank: 3,
    description: 'Mengurangi risiko komponen rapuh tergores saat mengorek bagian dasar.',
    upsideText: 'Toleransi jarak tarik +14% & tanpa getar',
    tradeOffText: 'Kecepatan gerak -12%',
    modifiers: { xpMultiplier: 1.0, speedScale: 0.88, goldZoneWidthScale: 1.14 },
  },
];

export const TECHNIQUES_BY_ID: Record<string, TechniqueDefinition> = Object.fromEntries(
  TECHNIQUES_CATALOG.map((t) => [t.id, t])
);

export const SECRET_VARIANTS: readonly SecretVariantDefinition[] = [
  {
    moduleType: 'SOLDERING',
    variantId: 'SOLDER_BAYANGAN',
    label: 'Solder Bayangan',
    hint: 'Capai Peringkat 3 Solder Presisi & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
  {
    moduleType: 'COMPONENT_SWAP',
    variantId: 'POLARITAS_CERMIN',
    label: 'Polaritas Cermin',
    hint: 'Capai Peringkat 3 Tukar Komponen & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
  {
    moduleType: 'CIRCUIT_ROUTE',
    variantId: 'JALUR_RETRO_BGA',
    label: 'Jalur Retro-BGA',
    hint: 'Capai Peringkat 3 Routing PCB & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
  {
    moduleType: 'OSCILLOSCOPE',
    variantId: 'RESONANSI_HARMONI',
    label: 'Resonansi Harmoni',
    hint: 'Capai Peringkat 3 Osiloskop & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
  {
    moduleType: 'PROBE_HUNT',
    variantId: 'MATRIKS_MISTERI',
    label: 'Matriks Misteri',
    hint: 'Capai Peringkat 3 Cari Titik Mati & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
  {
    moduleType: 'COLOR_CODE',
    variantId: 'PITA_EMAS_ANTIK',
    label: 'Pita Emas Antik',
    hint: 'Capai Peringkat 3 Baca Pita Warna & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
  {
    moduleType: 'FLOW_TILES',
    variantId: 'SIRKUIT_SPIRAL',
    label: 'Sirkuit Spiral',
    hint: 'Capai Peringkat 3 Alur Arus & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
  {
    moduleType: 'BELT_PULLEY',
    variantId: 'SABUK_DUA_JALUR',
    label: 'Sabuk Dua Jalur',
    hint: 'Capai Peringkat 3 Sabuk Karet & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
  {
    moduleType: 'GEAR_MESH',
    variantId: 'RODA_KRONOGRAF',
    label: 'Roda Kronograf',
    hint: 'Capai Peringkat 3 Roda Gigi & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
  {
    moduleType: 'TUBE_WARMUP',
    variantId: 'TABUNG_VAKUM_SENJA',
    label: 'Tabung Vakum Senja',
    hint: 'Capai Peringkat 3 Pemanasan Tabung & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
  {
    moduleType: 'DISCHARGE',
    variantId: 'TEGANGAN_KILAT',
    label: 'Tegangan Kilat',
    hint: 'Capai Peringkat 3 Buang Muatan & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
  {
    moduleType: 'TUNER_DIAL',
    variantId: 'FREKUENSI_TENGAH_MALAM',
    label: 'Frekuensi Tengah Malam',
    hint: 'Capai Peringkat 3 Cari Stasiun & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
  {
    moduleType: 'SCAVENGE',
    variantId: 'JEJAK_TERTIMBUN',
    label: 'Jejak Tertimbun Pagi',
    hint: 'Capai Peringkat 3 Cari di Tumpukan & 5x Flawless.',
    minMasteryRank: 3,
    minFlawlessCount: 5,
  },
];

export function getTechniquesForModule(moduleType: MiniGameType): TechniqueDefinition[] {
  return TECHNIQUES_CATALOG.filter((t) => t.moduleType === moduleType);
}

export function getSecretVariantForModule(
  moduleType: MiniGameType
): SecretVariantDefinition | undefined {
  return SECRET_VARIANTS.find((v) => v.moduleType === moduleType);
}

export function validateTechniquesRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const mod of PRIMARY_TWELVE_MODULES) {
    const list = getTechniquesForModule(mod);
    if (list.length < 3) {
      errors.push(`Modul ${mod} hanya punya ${list.length} Teknik (minimal 3).`);
    }
    const sec = getSecretVariantForModule(mod);
    if (!sec) errors.push(`Modul ${mod} tidak punya Varian Rahasia.`);
  }
  for (const tech of TECHNIQUES_CATALOG) {
    if (seen.has(tech.id)) errors.push(`ID teknik duplikat: ${tech.id}`);
    seen.add(tech.id);
    if (!tech.tradeOffText.trim()) errors.push(`Teknik ${tech.id} tidak punya tradeOffText.`);
    // Pastikan tidak ada teknik yang memaksimalkan semua nilai sekaligus tanpa trade-off
    const hasUpsideXp = tech.modifiers.xpMultiplier > 1;
    const hasPenalizedScale =
      (tech.modifiers.goldZoneWidthScale ?? 1) < 1 || tech.modifiers.xpMultiplier < 1;
    if (hasUpsideXp && !hasPenalizedScale) {
      errors.push(`Teknik ${tech.id} punya bonus XP tanpa trade-off zona/presisi.`);
    }
  }
  return { valid: errors.length === 0, errors };
}
