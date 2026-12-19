import { FestivalId, ShopThemeId } from '../types/game';

export interface FestivalActivitySpec {
  id: string;
  title: string;
  description: string;
  boardPoints: number;
  rewardNote: string;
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
  boardSummaryComplete: string;
  boardSummaryRelaxed: string;
  activities: readonly FestivalActivitySpec[];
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
  },
];

export const FESTIVALS_BY_ID: Readonly<Record<FestivalId, FestivalSpec>> = Object.fromEntries(
  FESTIVALS_CATALOG.map((f) => [f.id, f])
) as Readonly<Record<FestivalId, FestivalSpec>>;
