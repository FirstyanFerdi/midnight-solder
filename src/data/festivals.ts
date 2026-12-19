import { FestivalId, ShopThemeId } from '../types/game';

export interface FestivalActivitySpec {
  id: string;
  title: string;
  description: string;
  boardPoints: number;
  rewardNote: string;
}

export interface FestivalCustomerActSpec {
  act: 1 | 2;
  customerName: string;
  deviceId: string;
  requestLine: string;
  completionLine: string;
}

export interface FestivalCrossSystemLinks {
  exhibitionBonusHint: string;
  rivalChallengeHint: string;
  mysteryCaseHint: string;
  dayPhaseHint: string;
  mixtapeMoodHint: string;
}

export interface FestivalSpec {
  id: FestivalId;
  orderIndex: number;
  name: string;
  tagline: string;
  description: string;
  suggestedThemeId: ShopThemeId;
  boardTarget: number;
  landmarkStageLabel: string;
  rewardDecorId: string;
  rewardFurnitureId: string;
  rewardTapeTrackId: string;
  rewardTrackTitle: string;
  rewardMemoryIds: readonly [string, string, string, string, string];
  boardSummaryComplete: string;
  boardSummaryRelaxed: string;
  activities: readonly FestivalActivitySpec[];
  themedCustomerActs: readonly [FestivalCustomerActSpec, FestivalCustomerActSpec];
  crossSystemLinks: FestivalCrossSystemLinks;
}

export const FESTIVALS_CATALOG: readonly FestivalSpec[] = [
  {
    id: 'PASAR_MALAM_GANG',
    orderIndex: 0,
    name: 'Pasar Malam Gang',
    tagline: 'Lampu untai, kaset komedi lawas, dan gerobak martabak di pengkolan.',
    description:
      'Gang selatan memasang bohlam warna-warni sepanjang teras. Warga membawa mainan mekanik dan radio portabel yang butuh disegarkan sebelum malam ramai.',
    suggestedThemeId: 'NEON_BASAH',
    boardTarget: 100,
    landmarkStageLabel: 'Tiang Lampu Untai Pasar Malam',
    rewardDecorId: 'decor_fest_lampion_pasar',
    rewardFurnitureId: 'furn_fest_gerobak_mini',
    rewardTapeTrackId: 'fest_pasar_malam',
    rewardTrackTitle: 'Roda Bianglala Gang',
    rewardMemoryIds: [
      'mem_fest_pasar_1',
      'mem_fest_pasar_2',
      'mem_fest_pasar_3',
      'mem_fest_pasar_4',
      'mem_fest_pasar_5',
    ],
    boardSummaryComplete: 'Bohlam pasar malam menyala rata hingga ujung gang!',
    boardSummaryRelaxed: 'Cukup dua tiga untai lampu, tetangga sudah tersenyum menikmati martabak.',
    activities: [
      {
        id: 'act_pasar_bohlam',
        title: 'Uji Kabel Bohlam Untai',
        description: 'Bantu cek kabel lampu teras warung supaya tidak berkedip.',
        boardPoints: 35,
        rewardNote: '+35 Poin Gotong Royong · +Rp8.000 · Kehangatan',
      },
      {
        id: 'act_pasar_speaker',
        title: 'Setel Speaker Panggung Kecil',
        description: 'Kurangi dengung pengumuman agar musik pasar terdengar hangat.',
        boardPoints: 35,
        rewardNote: '+35 Poin Gotong Royong · +10 XP',
      },
      {
        id: 'act_pasar_donasi',
        title: 'Sumbang Timah & Sekering Cadangan',
        description: 'Taruh 1 sekering cadangan di kotak darurat pos ronda.',
        boardPoints: 30,
        rewardNote: '+30 Poin Gotong Royong · Kehangatan +2',
      },
    ],
    themedCustomerActs: [
      {
        act: 1,
        customerName: 'Mang Oleh (Lapak Martabak)',
        deviceId: 'radio_saku',
        requestLine: 'Kaset radio gerobak mati sebelah, Mas—katanya biar malam pengkolan nggak sepi.',
        completionLine: 'Nah, jernih! Martabaknya jadi terasa lebih gurih kalau radionya nyanyi lagi.',
      },
      {
        act: 2,
        customerName: 'Mbak Siska (Stan Gelang)',
        deviceId: 'lampu_lava_retro',
        requestLine: 'Lampu meja lapak cuma berkedip pelan. Anak-anak nunggu warna oranyenya nyala penuh.',
        completionLine: 'Cakep! Stan malam ini kelihatan dari ujung jalan tanpa harus pasang spanduk!',
      },
    ],
    crossSystemLinks: {
      exhibitionBonusHint: 'Pameran Gang mendapat bonus +5 Kurasi saat Tema Neon Basah aktif.',
      rivalChallengeHint: 'Bang Jarot siap diajak tanding santai adu cepat rakit kabel bohlam.',
      mysteryCaseHint: 'Rumah lapak menyimpan petunjuk tambahan kasus Lampu Lava & Walkman.',
      dayPhaseHint: 'Saat Keliling Siang, sapa warga di Kedai Bu Sari untuk cerita pasar malam.',
      mixtapeMoodHint: 'Rekam Mixtape bertempo 80 BPM untuk melengkapi suasana pasar malam.',
    },
  },
  {
    id: 'MALAM_HAJATAN',
    orderIndex: 1,
    name: 'Malam Syukuran Gang',
    tagline: 'Tumpeng hangat, obrolan panjang, dan kaset akustik tetangga.',
    description:
      'Warga menggelar syukuran bersama di halaman balai RT. Banyak mikrofon kabel dan teko pemanas yang minta dicek pelan-pelan.',
    suggestedThemeId: 'KAYU_HANGAT',
    boardTarget: 100,
    landmarkStageLabel: 'Lampion Syukuran & Plakat RW',
    rewardDecorId: 'decor_fest_plakat_rukun',
    rewardFurnitureId: 'furn_fest_meja_kopi_rukun',
    rewardTapeTrackId: 'fest_syukuran',
    rewardTrackTitle: 'Teh Manis Halaman Balai',
    rewardMemoryIds: [
      'mem_fest_hajat_1',
      'mem_fest_hajat_2',
      'mem_fest_hajat_3',
      'mem_fest_hajat_4',
      'mem_fest_hajat_5',
    ],
    boardSummaryComplete: 'Balai gang terang benderang dengan aroma kopi dan gorengan hangat!',
    boardSummaryRelaxed: 'Walau persiapan sederhana, tawa warga membuat malam syukuran terasa lengkap.',
    activities: [
      {
        id: 'act_hajat_mic',
        title: 'Bersihkan Jack Mikrofon',
        description: 'Hilangkan suara kresek sebelum sambutan Pak Ketua RT.',
        boardPoints: 35,
        rewardNote: '+35 Poin Gotong Royong · +Rp8.000',
      },
      {
        id: 'act_hajat_kopi',
        title: 'Bagikan Cangkir Teh Hangat',
        description: 'Bantu Bu Sari menata termos cadangan di meja tamu.',
        boardPoints: 30,
        rewardNote: '+30 Poin Gotong Royong · Fokus +8',
      },
      {
        id: 'act_hajat_foto',
        title: 'Dokumentasi Pojok Syukuran',
        description: 'Ambil kenang-kenangan suasana rukun untuk album gang.',
        boardPoints: 35,
        rewardNote: '+35 Poin Gotong Royong · +10 XP',
      },
    ],
    themedCustomerActs: [
      {
        act: 1,
        customerName: 'Bu Sari',
        deviceId: 'mesin_giling_kopi',
        requestLine: 'Penggiling kopinya ngadat pas tamu mulai datang—tolong ya, jangan sampai ketahuan cuma pakai kopi saset.',
        completionLine: 'Harumnya langsung keluar! Nanti kutitip kue tampah buat di mejamu.',
      },
      {
        act: 2,
        customerName: 'Pak Darma',
        deviceId: 'tape_recorder_k',
        requestLine: 'Pemutar kaset & mik balai RT ini cuma berdengung 50 Hz. Takutnya nanti dikira kulkas baru datang.',
        completionLine: 'Mantap! Sekarang sambutan pendeknya pasti kedengaran tanpa perlu teriak.',
      },
    ],
    crossSystemLinks: {
      exhibitionBonusHint: 'Pameran Gang mendapat bonus +5 Kurasi saat Tema Kayu Hangat aktif.',
      rivalChallengeHint: 'Bang Jarot menitip salam damai dan meminjamkan obeng ekstra.',
      mysteryCaseHint: 'Wawancara di balai RT memberi petunjuk kasus Mesin Giling Kopi.',
      dayPhaseHint: 'Antar barang lewat Keliling Siang terasa makin dihargai warga balai.',
      mixtapeMoodHint: 'Kaset "Teh Manis Halaman Balai" melengkapi Mixtape bernuansa Hangat.',
    },
  },
  {
    id: 'LOMBA_AGUSTUSAN',
    orderIndex: 2,
    name: 'Pesta Rakyat Kemerdekaan',
    tagline: 'Umbul-umbul berkibar, timer lomba analog, dan speaker keliling.',
    description:
      'Malam lomba rakyat yang ramah dan tanpa tekanan: stopwatch tua, megafon karatan, dan lampu sorot lapangan butuh sentuhan bengkel.',
    suggestedThemeId: 'AMBER_KLASIK',
    boardTarget: 100,
    landmarkStageLabel: 'Umbul-Umbul Merah Putih & Sorot Tugu',
    rewardDecorId: 'decor_fest_umbul_rakyat',
    rewardFurnitureId: 'furn_fest_piala_kaleng',
    rewardTapeTrackId: 'fest_pesta_rakyat',
    rewardTrackTitle: 'Baris Lampu Teras 17',
    rewardMemoryIds: [
      'mem_fest_lomba_1',
      'mem_fest_lomba_2',
      'mem_fest_lomba_3',
      'mem_fest_lomba_4',
      'mem_fest_lomba_5',
    ],
    boardSummaryComplete: 'Lapangan gang ramai bersorak dengan lampu sorot yang stabil sepanjang malam!',
    boardSummaryRelaxed: 'Lomba tetap berjalan santai dengan megafon cadangan dan tawa warga.',
    activities: [
      {
        id: 'act_lomba_stopwatch',
        title: 'Kalibrasi Stopwatch Mekanik',
        description: 'Pastikan jarum penunjuk detik lomba kembali tepat di nol.',
        boardPoints: 35,
        rewardNote: '+35 Poin Gotong Royong · +12 XP',
      },
      {
        id: 'act_lomba_megafon',
        title: 'Perbaiki Baterai Megafon Panitia',
        description: 'Ganti kontak baterai yang berkarat agar suara aba-aba jelas.',
        boardPoints: 35,
        rewardNote: '+35 Poin Gotong Royong · +Rp8.000',
      },
      {
        id: 'act_lomba_lampu',
        title: 'Ikat Umbul-Umbul Pintu Bengkel',
        description: 'Pasang pita warna hangat di ambang jendela konter.',
        boardPoints: 30,
        rewardNote: '+30 Poin Gotong Royong · Kehangatan +2',
      },
    ],
    themedCustomerActs: [
      {
        act: 1,
        customerName: 'Raka (Seksi Lomba)',
        deviceId: 'jam_digital',
        requestLine: 'Stopwatch digital panitia cuma menampilkan 88:88. Anak-anak protes lomba balap karungnya nggak adil.',
        completionLine: 'Detiknya presisi lagi! Hadiah kerupuk malam ini terselamatkan!',
      },
      {
        act: 2,
        customerName: 'Mas Bagas',
        deviceId: 'pager',
        requestLine: 'Pager koordinator blok selatan telat bunyi melulu—lomba selesai duluan baru pesannya masuk.',
        completionLine: 'Sip! Akhirnya suara pengumuman sampai berbarengan di dua sisi gang.',
      },
    ],
    crossSystemLinks: {
      exhibitionBonusHint: 'Pameran Gang mendapat bonus +5 Kurasi saat Tema Amber Klasik aktif.',
      rivalChallengeHint: 'Malam Lomba Servis khusus melawan Bang Jarot lebih meriah digelar malam ini.',
      mysteryCaseHint: 'Arsip panitia lama menyimpan bukti kasus Pager & Kipas Mini.',
      dayPhaseHint: 'Pos Ronda ramai relawan saat Keliling Siang.',
      mixtapeMoodHint: 'Kaset "Baris Lampu Teras 17" menambah semangat Ceria di Tape Deck.',
    },
  },
  {
    id: 'BAZAR_AMAL',
    orderIndex: 3,
    name: 'Bazar Barang Layak Pakai',
    tagline: 'Merawat ulang barang lama untuk perpustakaan dan pos belajar anak.',
    description:
      'Warga mengumpulkan radio belajar, lampu meja, dan kalkulator lama untuk disumbangkan ke sudut baca gang. Semua diperbaiki dengan hati-hati.',
    suggestedThemeId: 'KEBUN_KECIL',
    boardTarget: 100,
    landmarkStageLabel: 'Kotak Berbagi & Lentera Sudut Baca',
    rewardDecorId: 'decor_fest_rak_donasi',
    rewardFurnitureId: 'furn_fest_kotak_buku',
    rewardTapeTrackId: 'fest_bazar_amal',
    rewardTrackTitle: 'Kotak Suku Cadang Berbagi',
    rewardMemoryIds: [
      'mem_fest_bazar_1',
      'mem_fest_bazar_2',
      'mem_fest_bazar_3',
      'mem_fest_bazar_4',
      'mem_fest_bazar_5',
    ],
    boardSummaryComplete: 'Seluruh rak bazar penuh dengan barang laik pakai bagi anak-anak gang!',
    boardSummaryRelaxed: 'Satu lampu meja menyala saja sudah cukup menerangi satu meja belajar malam ini.',
    activities: [
      {
        id: 'act_bazar_lampu',
        title: 'Servis Lampu Baca Donasi',
        description: 'Pasang ulang sakelar lampu belajar sumbangan warga.',
        boardPoints: 35,
        rewardNote: '+35 Poin Gotong Royong · Kehangatan +3',
      },
      {
        id: 'act_bazar_sortir',
        title: 'Sortir Kotak Suku Cadang Gratis',
        description: 'Kemas resistor cadangan untuk kelas prakarya anak.',
        boardPoints: 35,
        rewardNote: '+35 Poin Gotong Royong · +12 XP',
      },
      {
        id: 'act_bazar_label',
        title: 'Tulis Kartu Nama Barang Donasi',
        description: 'Sertakan pesan hangat di balik tiap benda yang dilelang ramah.',
        boardPoints: 30,
        rewardNote: '+30 Poin Gotong Royong · Fokus +6',
      },
    ],
    themedCustomerActs: [
      {
        act: 1,
        customerName: 'Bu Dokter Laras',
        deviceId: 'kalkulator_tabung',
        requestLine: 'Kalkulator kasir bazar anak ini layarnya redup sebelah. Jangan sampai sumbangan buku salah hitung.',
        completionLine: 'Oranye hangatnya menyala lagi! Anak-anak pasti berebut mengetik angka nol.',
      },
      {
        act: 2,
        customerName: 'Mbak Ratna',
        deviceId: 'timbangan_digital',
        requestLine: 'Timbangan paket buku donasi loncat-loncat angkanya sejak kena gerimis.',
        completionLine: 'Tepat di gramnya! Semua kotak bacaan besok bisa dibagikan rata.',
      },
    ],
    crossSystemLinks: {
      exhibitionBonusHint: 'Pameran Gang mendapat bonus +5 Kurasi saat Tema Kebun Kecil aktif.',
      rivalChallengeHint: 'Bang Jarot ikut menyumbang stok kabel jumper untuk peserta bazar.',
      mysteryCaseHint: 'Kotak hibah warga berpotensi membuka petunjuk kasus Timbangan Kue & TV Tabung.',
      dayPhaseHint: 'Bantu tetangga di Keliling Siang menyumbang langsung ke Papan Gotong Royong.',
      mixtapeMoodHint: 'Kaset "Kotak Suku Cadang Berbagi" selaras dengan Mixtape bertempo tenang.',
    },
  },
  {
    id: 'PANEN_HUJAN',
    orderIndex: 4,
    name: 'Festival Musim Hujan',
    tagline: 'Payung warna hangat, seduhan jahe, dan deru hujan di atas seng.',
    description:
      'Saat musim hujan sedang deras-derasnya, gang merayakan keteduhan dengan pos kopi keliling, senter ronda tahan air, dan pemutar kaset.',
    suggestedThemeId: 'PANGGUNG_LOFI',
    boardTarget: 100,
    landmarkStageLabel: 'Payung Teras & Lampu Kabut Amber',
    rewardDecorId: 'decor_fest_payung_kain',
    rewardFurnitureId: 'furn_fest_rak_payung',
    rewardTapeTrackId: 'fest_panen_hujan',
    rewardTrackTitle: 'Senandung Atap Seng',
    rewardMemoryIds: [
      'mem_fest_hujan_1',
      'mem_fest_hujan_2',
      'mem_fest_hujan_3',
      'mem_fest_hujan_4',
      'mem_fest_hujan_5',
    ],
    boardSummaryComplete: 'Pos ronda dan warung bersinar lembut menembus tirai hujan malam!',
    boardSummaryRelaxed: 'Gerimis di luar tetap bersahabat saat teh hangat dibagikan pelan-pelan.',
    activities: [
      {
        id: 'act_hujan_senter',
        title: 'Rapatkan Karet Senter Ronda',
        description: 'Lindungi celah baterai dari embun supaya tahan hujan lebat.',
        boardPoints: 35,
        rewardNote: '+35 Poin Gotong Royong · +Rp9.000',
      },
      {
        id: 'act_hujan_penghangat',
        title: 'Cek Pemanas Termos Pos Ronda',
        description: 'Pastikan elemen pemanas aman dan tidak korslet.',
        boardPoints: 35,
        rewardNote: '+35 Poin Gotong Royong · Fokus +8',
      },
      {
        id: 'act_hujan_payung',
        title: 'Buka Terpal Berteduh Konter',
        description: 'Beri ruang kering bagi tamu yang menitip barang.',
        boardPoints: 30,
        rewardNote: '+30 Poin Gotong Royong · Kehangatan +2',
      },
    ],
    themedCustomerActs: [
      {
        act: 1,
        customerName: 'Kang Ujang (Ronda Selatan)',
        deviceId: 'senter_tahan_banting',
        requestLine: 'Hujannya turun berjam-jam, Mas—karet penutup senter ini kemasukan uap di tengah patroli.',
        completionLine: 'Cahayanya fokus kembali! Selokan aman dipantau semalaman.',
      },
      {
        act: 2,
        customerName: 'Mira',
        deviceId: 'mini_synth',
        requestLine: 'Lagi ngerekam suara hujan buat kaset baru, eh synth mini malah ikutan basah berdesis.',
        completionLine: 'Pas banget! Suara atap sengnya sekarang nyatu manis sama nada bas.',
      },
    ],
    crossSystemLinks: {
      exhibitionBonusHint: 'Pameran Gang mendapat bonus +5 Kurasi saat Tema Panggung Lo-Fi aktif.',
      rivalChallengeHint: 'Jarot mengajak lomba servis tahan basah bertempo santai.',
      mysteryCaseHint: 'Kondisi lembap memudahkan penemuan bukti kasus Senter Kos & Pedal Efek.',
      dayPhaseHint: 'Saat Keliling Siang hujan, kios fotokopi tetap buka berteduh bersama warga.',
      mixtapeMoodHint: 'Putar "Senandung Atap Seng" atau naikkan slider Hujan di Mixtape Maker.',
    },
  },
  {
    id: 'PERGANTIAN_TAHUN',
    orderIndex: 5,
    name: 'Malam Lentera Tutup Tahun',
    tagline: 'Lonceng jam dinding bersama, rekaman kenangan, dan harapan tenang.',
    description:
      'Malam pergantian kalender gang tanpa petasan memekakkan: hanya jam meja disinkronkan bersama, lentera kertas, dan musik lo-fi hangat.',
    suggestedThemeId: 'LAB_RETRO',
    boardTarget: 100,
    landmarkStageLabel: 'Mahkota Lentera Penuh Tugu Gang',
    rewardDecorId: 'decor_fest_lentera_tahun',
    rewardFurnitureId: 'furn_fest_jam_tugu',
    rewardTapeTrackId: 'fest_tutup_tahun',
    rewardTrackTitle: 'Lonceng Pukul Dua Belas',
    rewardMemoryIds: [
      'mem_fest_tahun_1',
      'mem_fest_tahun_2',
      'mem_fest_tahun_3',
      'mem_fest_tahun_4',
      'mem_fest_tahun_5',
    ],
    boardSummaryComplete: 'Tugu Lampu Gang memancarkan cahaya penuh saat seluruh jam berdentang bersama!',
    boardSummaryRelaxed: 'Hening tengah malam yang hangat menjadi penutup tahun paling damai di gang.',
    activities: [
      {
        id: 'act_tahun_jam',
        title: 'Sinkronkan Jam Dinding Warga',
        description: 'Samakan detik tiga jam antik sebelum pergantian pukul 00:00.',
        boardPoints: 35,
        rewardNote: '+35 Poin Gotong Royong · +14 XP',
      },
      {
        id: 'act_tahun_lentera',
        title: 'Ganti Bohlam Lentera Kertas',
        description: 'Pasang LED suhu hangat bebas kedip untuk arak-arakan santai.',
        boardPoints: 35,
        rewardNote: '+35 Poin Gotong Royong · Kehangatan +3',
      },
      {
        id: 'act_tahun_kaset',
        title: 'Putar Rekaman Kilas Balik Gang',
        description: 'Siapkan pita kenangan untuk diputar di sudut konter.',
        boardPoints: 30,
        rewardNote: '+30 Poin Gotong Royong · Fokus +10',
      },
    ],
    themedCustomerActs: [
      {
        act: 1,
        customerName: 'Tante Marni',
        deviceId: 'jam_kuku_antik',
        requestLine: 'Tolong pastikan burung kayunya keluar pas pukul dua belas, jangan jam satu lewat seperempat.',
        completionLine: 'Tepat detikannya! Jam malam kita semua akhirnya menyanyi serempak.',
      },
      {
        act: 2,
        customerName: 'Bang Toro',
        deviceId: 'proyektor_slide',
        requestLine: 'Kita mau mutar foto gang setahun penuh di dinding Bu Sari. Lampu proyektornya minta disetel.',
        completionLine: 'Tajam sekali warnanya! Selamat masuk tahun baru tanpa tergesa-gesa.',
      },
    ],
    crossSystemLinks: {
      exhibitionBonusHint: 'Pameran Gang mendapat bonus +5 Kurasi saat Tema Lab Retro aktif.',
      rivalChallengeHint: 'Bang Jarot mengundangmu lomba persahabatan penutup tahun.',
      mysteryCaseHint: 'Arsip klise tutup tahun menyambung kasus Proyektor & Memori Tua.',
      dayPhaseHint: 'Ambil foto penanda tutup tahun di titik pengamatan Keliling Siang.',
      mixtapeMoodHint: 'Kaset "Lonceng Pukul Dua Belas" cocok dipadukan dengan progressi Misterius atau Hangat.',
    },
  },
];

export const FESTIVALS_BY_ID: Readonly<Record<FestivalId, FestivalSpec>> = Object.fromEntries(
  FESTIVALS_CATALOG.map((f) => [f.id, f])
) as Readonly<Record<FestivalId, FestivalSpec>>;
