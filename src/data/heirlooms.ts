import { HEIRLOOM_BALANCE } from './balance';
import { DECOR_ITEMS } from './decorations';
import { MUSIC_CASSETTES } from './musicTracks';
import { GANG_SPOTS_BY_ID } from './neighborhood';
import { ComponentKey, HeirloomSpec, MiniGameType } from '../types/game';

const VALID_COMPONENT_KEYS: ReadonlySet<ComponentKey> = new Set([
  'solderTin',
  'resistor',
  'capacitor',
  'copperWire',
  'icChip',
  'batteryBelt',
  'scrapPart',
]);

export const HEIRLOOMS_CATALOG: readonly HeirloomSpec[] = [
  {
    id: 'heirloom_radio_sultan_1962',
    name: 'Radio Tabung "Sultan" 1962',
    eraYear: 1962,
    oldOwnerName: 'Pak Hendra & Mas Tono',
    oldOwnerRole: 'Pensiunan Penyiar Malam',
    introSummary:
      'Kabinet kayu jati seberat delapan kilo dengan jendela dial kuning yang dulunya menemani siaran tengah malam sekampung.',
    unlockSource: 'STORY_HENDRA',
    minDay: HEIRLOOM_BALANCE.unlockDay,
    stages: [
      {
        id: 'sultan_1_bongkar',
        label: 'Bongkar & Sortir Kapasitor Kertas',
        moduleType: 'COMPONENT_SWAP',
        stageKind: 'BONGKAR',
        materials: { capacitor: 1, scrapPart: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 1,
      },
      {
        id: 'sultan_2_karat',
        label: 'Rendam & Gosok Sasis Kuningan',
        moduleType: 'RUST_SCRUB',
        stageKind: 'RUST_SCRUB',
        materials: { scrapPart: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'sultan_3_kumparan',
        label: 'Gulung Ulang Trafo Keluaran',
        moduleType: 'COIL_WINDING',
        stageKind: 'COIL_WINDING',
        materials: { copperWire: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'sultan_4_tabung',
        label: 'Pemanasan Tabung 6AQ5',
        moduleType: 'TUBE_WARMUP',
        stageKind: 'PENALAAN',
        materials: { resistor: 1 },
        rareParts: 1,
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'sultan_5_tuner',
        label: 'Penalaan Dial Gelombang Pendek',
        moduleType: 'TUNER_DIAL',
        stageKind: 'PENALAAN',
        materials: { copperWire: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'sultan_6_uji',
        label: 'Solder Terminal & Uji Daya Akhir',
        moduleType: 'SOLDERING',
        stageKind: 'UJI_BERTAHAP',
        materials: { solderTin: 2 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 3,
      },
    ],
    storyFragments: [
      {
        stageIndex: 0,
        title: 'Nota Pembelian 1962',
        text: 'Di balik papan belakang tertempel nota lama bertuliskan nama Tono—adik Pak Hendra yang membeli radio ini dari gaji pertamanya sebagai tukang ketik pelabuhan.',
      },
      {
        stageIndex: 1,
        title: 'Noda Kopi di Atas Jati',
        text: 'Lingkaran bekas cangkir kopi membekas di sudut kanan kabinet; tiap kali siaran bola dimulai, Tono selalu menaruh cangkir sengnya persis di situ.',
      },
      {
        stageIndex: 2,
        title: 'Lilitan Tangan',
        text: 'Kawat tembaganya pernah disambung darurat memakai lilitan pancing saat krisis suku cadang tahun tujuh puluh empat.',
      },
      {
        stageIndex: 4,
        title: 'Tanda Pensil di Skala 7.2 MHz',
        text: 'Ada goresan pensil kecil tepat di atas angka gelombang pendek—tempat mereka dulu menunggu berita cuaca kapal yang berlayar pulang.',
      },
      {
        stageIndex: 5,
        title: 'Pijar Kuning yang Kembali',
        text: 'Begitu filamen tabung menyala jingga hangat tanpa dengung, suara gerimis di luar jendela seolah ikut mengantre mendengarkan.',
      },
    ],
    completionReward: {
      trackId: 'kopi_tubruk',
      decorId: 'decor_radio_kecil',
      gangSpot: 'rumah_hendra',
    },
  },
  {
    id: 'heirloom_mesin_jahit_antik',
    name: 'Mesin Jahit Antik "Merpati 58"',
    eraYear: 1958,
    oldOwnerName: 'Nenek Munirah',
    oldOwnerRole: 'Penjahit Kebaya Gang Melati',
    introSummary:
      'Bodi besi cor hitam berukir bunga emas pudar dengan roda gila berat dan pedal kayu yang menggerakkan setengah pakaian sekolah gang ini.',
    unlockSource: 'FLEA_MARKET',
    minDay: 6,
    stages: [
      {
        id: 'jahit_1_probe',
        label: 'Periksa Titik Macet Sakelar Pedal',
        moduleType: 'PROBE_HUNT',
        stageKind: 'BONGKAR',
        materials: { scrapPart: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 1,
      },
      {
        id: 'jahit_2_karat',
        label: 'Gosok Karat Roda Gila Besi Cor',
        moduleType: 'RUST_SCRUB',
        stageKind: 'RUST_SCRUB',
        materials: { scrapPart: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'jahit_3_gigi',
        label: 'Susun Ulang Roda Gigi Pengumpan',
        moduleType: 'GEAR_MESH',
        stageKind: 'BONGKAR',
        materials: { resistor: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'jahit_4_kumparan',
        label: 'Gulung Kumparan Motor Pedal',
        moduleType: 'COIL_WINDING',
        stageKind: 'COIL_WINDING',
        materials: { copperWire: 2 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'jahit_5_sabuk',
        label: 'Pasang Sabuk Penggerak Kulit Baru',
        moduleType: 'BELT_PULLEY',
        stageKind: 'UJI_BERTAHAP',
        materials: { batteryBelt: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'jahit_6_poles',
        label: 'Poles Ornamen Emas & Lampu Jahit',
        moduleType: 'LENS_WIPE',
        stageKind: 'POLES',
        materials: { solderTin: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
    ],
    storyFragments: [
      {
        stageIndex: 0,
        title: 'Laci Kancing Perca',
        text: 'Di bawah plat jarum masih terselip benang biru tua dan tiga kancing kemeja sekolah yang jatuh entah pada tahun berapa.',
      },
      {
        stageIndex: 1,
        title: 'Cat Emas yang Bertahan',
        text: 'Begitu kerak karat terangkat, lukisan daun keemasan di leher besi cornya masih mengilap—dulu Nenek Munirah melarang cucunya menaruh gelas es di atasnya.',
      },
      {
        stageIndex: 3,
        title: 'Bunyi Pedal Menjelang Lebaran',
        text: 'Menurut Bu Sari, suara berderit mesin inilah penanda malam takbiran paling jujur: makin cepat bunyinya, makin dekat subuh.',
      },
      {
        stageIndex: 5,
        title: 'Jarum Kembali Menari',
        text: 'Roda gila berputar mulus tanpa tersentak, meninggalkan dengung lembut motor tua yang terdengar bangga bisa bekerja lagi.',
      },
    ],
    completionReward: {
      decorId: 'decor_teko_tanah',
      gangSpot: 'kedai_sari',
      skinId: 'skin_screw_chrome',
    },
  },
  {
    id: 'heirloom_proyektor_8mm',
    name: 'Proyektor Film 8mm "Surya Keliling"',
    eraYear: 1971,
    oldOwnerName: 'Mas Darmawan',
    oldOwnerRole: 'Operator Layar Tancap Kampung',
    introSummary:
      'Kotak aluminium penyok berisi gulungan film 8mm, lensa kondensor berjamur, dan kipas pendingin yang dulu menerangi dinding putih balai warga.',
    unlockSource: 'NIGHT_EVENT',
    minDay: 7,
    stages: [
      {
        id: 'proj_1_poles',
        label: 'Lap Lensa Kondensor Berjamur',
        moduleType: 'LENS_WIPE',
        stageKind: 'POLES',
        materials: { scrapPart: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'proj_2_sabuk',
        label: 'Tegang Ulang Sabuk Rol Film',
        moduleType: 'BELT_PULLEY',
        stageKind: 'BONGKAR',
        materials: { batteryBelt: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'proj_3_gigi',
        label: 'Selaraskan Gigi Pengait Rangka Film',
        moduleType: 'GEAR_MESH',
        stageKind: 'BONGKAR',
        materials: { resistor: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'proj_4_jalur',
        label: 'Sambung Alur Lampu Proyeksi',
        moduleType: 'FLOW_TILES',
        stageKind: 'SAMBUNG_JALUR',
        materials: { copperWire: 1, capacitor: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'proj_5_tabung',
        label: 'Hangatkan Balast Lampu Halogen',
        moduleType: 'TUBE_WARMUP',
        stageKind: 'PENALAAN',
        materials: { solderTin: 2 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 3,
      },
    ],
    storyFragments: [
      {
        stageIndex: 0,
        title: 'Bingkai Sisa di Gerbang Film',
        text: 'Satu potongan seluloid tersangkut di gate proyektor—gambar anak-anak berlari di lapangan sepak bola becek sambil tertawa ke arah kamera.',
      },
      {
        stageIndex: 2,
        title: 'Ritme 18 Bingkai per Detik',
        text: 'Saat roda gigi kembali sejajar, bunyi tik-tik-tik rana proyektor terdengar persis seperti detak jantung bioskop lapangan.',
      },
      {
        stageIndex: 3,
        title: 'Kertas Tiket Merah Muda',
        text: 'Di balik penutup kipas terselip sobekan karcis seharga dua ratus rupiah dengan cap "Hujan Batal Pindah Balai".',
      },
      {
        stageIndex: 4,
        title: 'Sorot Putih di Dinding Bengkel',
        text: 'Ketika lampu halogen hangat memantul ke dinding bata bengkel, bayangan tangan yang lewat mendadak terasa seperti adegan film bisu.',
      },
    ],
    completionReward: {
      trackId: 'neon_basah',
      decorId: 'decor_lilin_aroma',
      gangSpot: 'kos_mira',
    },
  },
  {
    id: 'heirloom_gramofon_kayu',
    name: 'Gramofon Piringan Kayu "Harmoni"',
    eraYear: 1966,
    oldOwnerName: 'Ibu Halimah',
    oldOwnerRole: 'Guru Musik Sekolah Dasar',
    introSummary:
      'Peti piringan hitam lapis vinir mahoni lengkap dengan lengan jarum berat dan pengatur kecepatan 33/45 RPM yang lama tertidur di loteng.',
    unlockSource: 'FLEA_MARKET',
    minDay: 8,
    stages: [
      {
        id: 'gram_1_karat',
        label: 'Gosok Karat Tuas Engkol & Jarum',
        moduleType: 'RUST_SCRUB',
        stageKind: 'RUST_SCRUB',
        materials: { scrapPart: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'gram_2_gigi',
        label: 'Susun Governor Pengatur Kecepatan',
        moduleType: 'GEAR_MESH',
        stageKind: 'BONGKAR',
        materials: { batteryBelt: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'gram_3_kumparan',
        label: 'Gulung Spul Kartrid Magnetik',
        moduleType: 'COIL_WINDING',
        stageKind: 'COIL_WINDING',
        materials: { copperWire: 2 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 3,
      },
      {
        id: 'gram_4_warna',
        label: 'Tentukan Resistor Preamp Phono',
        moduleType: 'COLOR_CODE',
        stageKind: 'GANTI_LANGKA',
        materials: { resistor: 2 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'gram_5_solder',
        label: 'Solder Jalur Audio Lengan Nada',
        moduleType: 'SOLDERING',
        stageKind: 'SAMBUNG_JALUR',
        materials: { solderTin: 2, capacitor: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'gram_6_osc',
        label: 'Uji Kecepatan Putar 33⅓ RPM',
        moduleType: 'OSCILLOSCOPE',
        stageKind: 'UJI_BERTAHAP',
        materials: { icChip: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 3,
      },
    ],
    storyFragments: [
      {
        stageIndex: 0,
        title: 'Sampul Piringan Tanpa Piringan',
        text: 'Di bagian dalam tutup peti masih ada catatan daftar lagu tulisan tangan rapi memakai tinta biru tua: lagu wajib kemerdekaan di sisi A, keroncong hujan di sisi B.',
      },
      {
        stageIndex: 2,
        title: 'Kumparan Sebesar Kancing Baju',
        text: 'Ibu Halimah selalu berpesan ke muridnya: jarum kecil hanya menyentuh lekuk vinil selembut ujung bulu, tapi sanggup mengisi satu aula sekolah.',
      },
      {
        stageIndex: 4,
        title: 'Kotoran Lilin di Sekrup Penyeimbang',
        text: 'Dulu murid-murid meneteskan sedikit lilin ulang tahun di pangkal lengan agar jarum tidak meloncat ketika kereta lewat di dekat sekolah.',
      },
      {
        stageIndex: 5,
        title: 'Desis Vinil Tanpa Goyangan Nada',
        text: 'Begitu stroboskop menunjukkan kecepatan tepat, bunyi berderak hangat terdengar tenang sebelum nada pertama keluar jernih.',
      },
    ],
    completionReward: {
      decorId: 'decor_gramofon_mini',
      trackId: 'jam_3_pagi',
      gangSpot: 'warung_rokok',
    },
  },
  {
    id: 'heirloom_kamera_lipat',
    name: 'Kamera Lipat Klasik 1954',
    eraYear: 1954,
    oldOwnerName: 'Oom Hadi',
    oldOwnerRole: 'Juru Potret Taman Kota',
    introSummary:
      'Kamera bellows kulit lipat dengan jendela bidik optik ganda dan lampu kilat terpisah yang dulu menangkap potret wisuda dan keluarga sekelurahan.',
    unlockSource: 'MAILBOX',
    minDay: 8,
    stages: [
      {
        id: 'kam_1_poles',
        label: 'Bersihkan Jamur Lensa Bellows',
        moduleType: 'LENS_WIPE',
        stageKind: 'POLES',
        materials: { scrapPart: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'kam_2_karat',
        label: 'Gosok Rel Lipat Pelat Baja',
        moduleType: 'RUST_SCRUB',
        stageKind: 'RUST_SCRUB',
        materials: { scrapPart: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'kam_3_buang',
        label: 'Kosongkan Kapasitor Flash Lama',
        moduleType: 'DISCHARGE',
        stageKind: 'BONGKAR',
        materials: { resistor: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'kam_4_tukar',
        label: 'Pasang Kapasitor Pemicu Blitz',
        moduleType: 'COMPONENT_SWAP',
        stageKind: 'GANTI_LANGKA',
        materials: { capacitor: 2 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'kam_5_solder',
        label: 'Solder Kontak Sinkronisasi Rana',
        moduleType: 'SOLDERING',
        stageKind: 'UJI_BERTAHAP',
        materials: { solderTin: 1, copperWire: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
    ],
    storyFragments: [
      {
        stageIndex: 0,
        title: 'Debu Taman Kota 1982',
        text: 'Di sela lipatan kulit bellows ada serbuk kertas krep warna-warni dari hari perayaan kemerdekaan empat puluh tahun lalu.',
      },
      {
        stageIndex: 1,
        title: 'Klik Rana Mekanik Seperlimapuluh',
        text: 'Oom Hadi biasa menghitung detak rana memakai bisikan "satu ketup" sebelum meminta anak-anak melepaskan senyum kakunya.',
      },
      {
        stageIndex: 3,
        title: 'Kapasitor Seukuran Baterai Senter',
        text: 'Lampu kilatnya dulu butuh tujuh detik mengisi daya sambil berdengung pelan—cukup lama untuk membuat semua orang berkedip duluan.',
      },
      {
        stageIndex: 4,
        title: 'Kilat Hangat di Meja Bengkel',
        text: 'Satu tekan tombol melepas bunyi "klak" renyah disusul kilatan putih singkat; Baut sampai melompat kecil di atas kardus.',
      },
    ],
    completionReward: {
      decorId: 'decor_poster_hujan',
      gangSpot: 'kios_fotokopi',
      skinId: 'skin_multi_phosphor',
    },
  },
  {
    id: 'heirloom_jam_berlonceng',
    name: 'Jam Meja Listrik Berlonceng',
    eraYear: 1969,
    oldOwnerName: 'Pak Karto (Penjaga Stasiun Lama)',
    oldOwnerRole: 'Kepala Peron Jalur Timur',
    introSummary:
      'Jam sinkron bermotor kumparan tembaga dengan lonceng kuningan kembar yang berdentang tiap pergantian jam malam.',
    unlockSource: 'SEASON',
    minDay: 9,
    stages: [
      {
        id: 'jam_1_probe',
        label: 'Lacak Jalur Putus Papan Timer',
        moduleType: 'PROBE_HUNT',
        stageKind: 'BONGKAR',
        materials: { scrapPart: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'jam_2_karat',
        label: 'Gosok Karat Lonceng Kuningan Kembar',
        moduleType: 'RUST_SCRUB',
        stageKind: 'RUST_SCRUB',
        materials: { scrapPart: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'jam_3_kumparan',
        label: 'Gulung Motor Sinkron 50 Hz',
        moduleType: 'COIL_WINDING',
        stageKind: 'COIL_WINDING',
        materials: { copperWire: 2 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 3,
      },
      {
        id: 'jam_4_routing',
        label: 'Rangkai Ulang Jalur Lonceng Per Jam',
        moduleType: 'CIRCUIT_ROUTE',
        stageKind: 'SAMBUNG_JALUR',
        materials: { copperWire: 1, resistor: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'jam_5_reflow',
        label: 'Reflow IC Pembagi Frekuensi',
        moduleType: 'REFLOW',
        stageKind: 'GANTI_LANGKA',
        materials: { icChip: 1, solderTin: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 3,
      },
      {
        id: 'jam_6_osc',
        label: 'Kalibrasi Detak 1 Detik Osiloskop',
        moduleType: 'OSCILLOSCOPE',
        stageKind: 'PENALAAN',
        materials: { capacitor: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
      {
        id: 'jam_7_poles',
        label: 'Poles Kaca Cembung & Uji Dentang',
        moduleType: 'LENS_WIPE',
        stageKind: 'UJI_BERTAHAP',
        materials: { solderTin: 1 },
        focusCostEvening: HEIRLOOM_BALANCE.morningFocusCost,
        minutesNight: HEIRLOOM_BALANCE.nightMinutesCost,
        difficulty: 2,
      },
    ],
    storyFragments: [
      {
        stageIndex: 0,
        title: 'Jadwal Kereta Malam 1978',
        text: 'Di balik penutup bel tertempel stiker kertas lusuh berisi jam kedatangan kereta batu bara pukul 01:40 yang dicoret pena merah.',
      },
      {
        stageIndex: 1,
        title: 'Goresan Palu Kecil',
        text: 'Sisi kanan lonceng kuningan sedikit cekung di satu titik—tanda jam ini betul-betul berdentang tanpa henti selama tiga dekade penuh.',
      },
      {
        stageIndex: 3,
        title: 'Sakelar Senyap Tengah Malam',
        text: 'Pak Karto menambahkan sakelar kuningan kecil sendiri agar lonceng tidak membangunkan cucunya saat malam terlalu larut.',
      },
      {
        stageIndex: 4,
        title: 'IC Pengganti dari Jakarta',
        text: 'Di bungkus komponen cadangan di dalam casing tertulis "Beli di Glodok, ongkos bis lebih mahal dari chip-nya".',
      },
      {
        stageIndex: 6,
        title: 'Dentang Bersih Pukul Tepat',
        text: 'Begitu jarum panjang menyentuh angka dua belas, lonceng kuningan berdentang satu kali—ringan, bulat, dan tidak terburu-buru.',
      },
    ],
    completionReward: {
      decorId: 'decor_globe_kecil',
      gangSpot: 'menara_raka',
      skinId: 'skin_solder_brass',
    },
  },
];

export const HEIRLOOMS_BY_ID: Record<string, HeirloomSpec> = Object.fromEntries(
  HEIRLOOMS_CATALOG.map((h) => [h.id, h])
);

export function getHeirloomById(id: string): HeirloomSpec | undefined {
  return HEIRLOOMS_BY_ID[id];
}

export function validateHeirloomsRegistry(
  moduleRegisteredChecker?: (type: MiniGameType) => boolean
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (HEIRLOOMS_CATALOG.length < 6) {
    errors.push(`Minimal 6 Pusaka diperlukan, saat ini ${HEIRLOOMS_CATALOG.length}.`);
  }

  const decorIds = new Set(DECOR_ITEMS.map((d) => d.id));
  const trackIds = new Set(MUSIC_CASSETTES.map((t) => t.id));
  const seenIds = new Set<string>();
  const seenOwners = new Set<string>();

  for (const h of HEIRLOOMS_CATALOG) {
    if (seenIds.has(h.id)) {
      errors.push(`ID Pusaka duplikat: ${h.id}`);
    }
    seenIds.add(h.id);

    if (seenOwners.has(h.oldOwnerName)) {
      errors.push(`Pemilik lama duplikat: ${h.oldOwnerName}`);
    }
    seenOwners.add(h.oldOwnerName);

    if (h.stages.length < 5 || h.stages.length > 7) {
      errors.push(`Pusaka ${h.id} harus punya 5-7 tahap, saat ini ${h.stages.length}.`);
    }
    if (h.storyFragments.length < 4 || h.storyFragments.length > 6) {
      errors.push(
        `Pusaka ${h.id} harus punya 4-6 fragmen cerita, saat ini ${h.storyFragments.length}.`
      );
    }

    const stageIds = new Set<string>();
    for (const s of h.stages) {
      if (stageIds.has(s.id)) {
        errors.push(`Tahap duplikat ${s.id} pada ${h.id}`);
      }
      stageIds.add(s.id);
      if (moduleRegisteredChecker && !moduleRegisteredChecker(s.moduleType)) {
        errors.push(`Tahap ${s.id} menunjuk modul tidak terdaftar: ${s.moduleType}`);
      }
      for (const [partKey, qty] of Object.entries(s.materials)) {
        if (!VALID_COMPONENT_KEYS.has(partKey as ComponentKey) || (qty ?? 0) < 0) {
          errors.push(`Bahan tidak valid pada tahap ${s.id}: ${partKey}`);
        }
      }
    }

    let prevStageIdx = -1;
    for (const frag of h.storyFragments) {
      if (frag.stageIndex < 0 || frag.stageIndex >= h.stages.length) {
        errors.push(`Fragmen ${frag.title} stageIndex di luar jangkauan pada ${h.id}`);
      }
      if (frag.stageIndex <= prevStageIdx) {
        errors.push(`Urutan stageIndex fragmen pada ${h.id} harus menaik`);
      }
      prevStageIdx = frag.stageIndex;
      if (!frag.text.trim()) {
        errors.push(`Fragmen kosong pada ${h.id}`);
      }
    }

    if (h.completionReward.decorId && !decorIds.has(h.completionReward.decorId)) {
      errors.push(`Dekor reward tidak dikenal pada ${h.id}: ${h.completionReward.decorId}`);
    }
    if (h.completionReward.trackId && !trackIds.has(h.completionReward.trackId)) {
      errors.push(`Track reward tidak dikenal pada ${h.id}: ${h.completionReward.trackId}`);
    }
    if (h.completionReward.gangSpot && !GANG_SPOTS_BY_ID[h.completionReward.gangSpot]) {
      errors.push(`Gang spot tidak dikenal pada ${h.id}: ${h.completionReward.gangSpot}`);
    }
  }

  return { valid: errors.length === 0, errors };
}
