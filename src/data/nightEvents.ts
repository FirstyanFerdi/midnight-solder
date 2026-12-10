import { ComponentKey, GangSpotId, WeatherType } from '../types/game';

export interface NightEventChoice {
  id: string;
  label: string;
  outcomeText: string;
  moneyDelta?: number;
  focusDelta?: number;
  reputationDelta?: number;
  flowDelta?: number;
  partKey?: ComponentKey;
  partQty?: number;
  warmthSpot?: GangSpotId;
  warmthDelta?: number;
  positive?: boolean;
}

export interface NightEventDefinition {
  id: string;
  title: string;
  category: 'WARGA' | 'CUACA' | 'TEKNIS' | 'KUCING' | 'MISTERI';
  minDay?: number;
  weatherFilter?: WeatherType[];
  weekendOnly?: boolean;
  positive: boolean;
  description: string;
  choices: readonly NightEventChoice[];
}

export const NIGHT_EVENTS: readonly NightEventDefinition[] = [
  {
    id: 'ev_tukang_pos_hujan',
    title: 'Tukang Pos Berteduh',
    category: 'WARGA',
    positive: true,
    description:
      'Pak Maman si tukang pos malam berdiri di teras bengkel sambil mengibas-ngibas jas hujan plastik.',
    choices: [
      {
        id: 'teh',
        label: 'Tuangkan teh hangat sisa teko (-5rb / suasana hangat)',
        outcomeText: 'Pak Maman meneguk teh sambil menitip satu sekering bagus dari kantong jaket.',
        moneyDelta: -5_000,
        focusDelta: 4,
        reputationDelta: 2,
        partKey: 'resistor',
        partQty: 1,
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'tunggu',
        label: 'Silakan duduk sebentar di bangku depan',
        outcomeText: 'Ia beristirahat lima menit lalu melanjutkan ronda surat sebelum gerimis reda.',
        reputationDelta: 1,
        flowDelta: 0.5,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_atap_seng_bocor',
    title: 'Tetesan Dekat Papan Kabel',
    category: 'CUACA',
    weatherFilter: ['HEAVY_RAIN', 'THUNDERSTORM'],
    positive: false,
    description:
      'Dari celah genteng seng pojok kiri terdengar bunyi *tik... tik...* nyaris menetes ke rol kabel.',
    choices: [
      {
        id: 'ember',
        label: 'Pasang kaleng biskuit & kain lap cepat (-6 Fokus)',
        outcomeText: 'Kaleng menangkap tiap tetesan jadi irama lofi alami. Kabel aman kering.',
        focusDelta: -6,
        flowDelta: 0.5,
      },
      {
        id: 'lakban',
        label: 'Tambal sementara dengan isolasi & kabel cadangan',
        outcomeText: 'Tetesan berhenti meski harus merelakan satu petak gulungan.',
        partKey: 'copperWire',
        partQty: -1,
      },
    ],
  },
  {
    id: 'ev_anak_tetangga_pr',
    title: 'Reno Tanya PR Rangkaian',
    category: 'WARGA',
    positive: true,
    description:
      'Reno anak kos sebelah mengetuk kaca membawa buku IPA SD: "Mas, lampu seri sama paralel bedanya apa?"',
    choices: [
      {
        id: 'peragakan',
        label: 'Tunjukkan pakai dua LED tes di meja (-4 Fokus)',
        outcomeText: 'Matanya langsung berbinar. Ibunya besok pagi mampir beli kopi buatmu di kedai.',
        focusDelta: -4,
        reputationDelta: 3,
        warmthSpot: 'kos_mira',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'catat',
        label: 'Tulis diagram cepat di kertas bon bekas',
        outcomeText: 'Reno mengangguk paham dan lari pulang sebelum kehujanan lagi.',
        reputationDelta: 1,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_pln_keliling',
    title: 'Petugas PLN Cek Tiang Gang',
    category: 'CUACA',
    positive: true,
    description:
      'Senter helm kuning menyorot kaca depan; Mas Arif dari tim gangguan mengetuk pelan: "Tegangan aman di dalam?"',
    choices: [
      {
        id: 'kopi',
        label: 'Sapa & beri info trafo gang sempat mendengung',
        outcomeText: 'Mas Arif mencatat posisi gardu dan menyumbang 1 rol timah sisa kotak dinas.',
        partKey: 'solderTin',
        partQty: 5,
        reputationDelta: 2,
        warmthSpot: 'menara_raka',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'angguk',
        label: 'Acungkan jempol dari balik etalase',
        outcomeText: 'Lampu jalan depan berkedip mantap kembali setelah sekring tiang ia kencangkan.',
        focusDelta: 4,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_titip_kucing_tetangga',
    title: 'Teman Kucing Baut Berteduh',
    category: 'KUCING',
    positive: true,
    description:
      'Seekor kucing oranye basah kuyup duduk rapi di keset sementara Baut mengendus penasaran dari ambang meja.',
    choices: [
      {
        id: 'handuk',
        label: 'Keringkan pakai handuk bekas bersih',
        outcomeText: 'Dua kucing tidur melingkar dekat radiator hangat. Suasana bengkel terasa dua kali lebih damai.',
        focusDelta: 8,
        flowDelta: 0.5,
        positive: true,
      },
      {
        id: 'biskuit',
        label: 'Beri sedikit ikan kering titipan Bu Sari',
        outcomeText: 'Si oranye mendengkur keras lalu pulang saat gerimis mengecil.',
        reputationDelta: 1,
        warmthSpot: 'kedai_sari',
        warmthDelta: 1,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_radio_frekuensi_aneh',
    title: 'Siaran Kode Morse Lirih',
    category: 'MISTERI',
    minDay: 2,
    positive: true,
    description:
      'Radio uji di pojok rak tiba-tiba menangkap deretan titik-garis halus di antara statis malam.',
    choices: [
      {
        id: 'catat_kode',
        label: 'Dengarkan 20 detik sampai akhir transmisi',
        outcomeText: 'Ternyata tes antena komunitas amatir gang sebelah! Nada penutupnya bikin hati tenang.',
        focusDelta: 5,
        flowDelta: 0.5,
        warmthSpot: 'rumah_hendra',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'putar_dial',
        label: 'Putar pelan kenop ke stasiun musik malam',
        outcomeText: 'Static mereda digantikan gitar akustik pelan.',
        focusDelta: 3,
      },
    ],
  },
  {
    id: 'ev_pesta_gorengan_sari',
    title: 'Gorengan Kejutan Bu Sari',
    category: 'WARGA',
    positive: true,
    description:
      'Lonceng kedai seberang berdenting; Bu Sari menyodorkan bungkusan kertas minyak isi bakwan dan pisang goreng hangat.',
    choices: [
      {
        id: 'makan_sekarang',
        label: 'Santap selagi hangat bersama teh bengkel',
        outcomeText: 'Gula dan minyak hangat mengisi ulang tenaga tangan yang pegal.',
        focusDelta: 12,
        warmthSpot: 'kedai_sari',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'bagi_ronda',
        label: 'Titipkan setengahnya ke pos ronda gang',
        outcomeText: 'Bapak-bapak ronda langsung berteriak terima kasih dari ujung tiang bendera.',
        focusDelta: 6,
        reputationDelta: 3,
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_maling_sandal_salah_rumah',
    title: 'Kasus Sandal Kiri Tertukar',
    category: 'KUCING',
    positive: false,
    description:
      'Ada suara *gedebuk* pelan di teras—rupanya Baut menyeret satu sandal jepit milik pemuda pos ronda ke depan pintu.',
    choices: [
      {
        id: 'kembalikan',
        label: 'Keluar sebentar taruh kembali di pos ronda',
        outcomeText: 'Mas Dodi malah tertawa ngakak dan menyelipkan Rp10.000 buat jajan ikan Baut.',
        moneyDelta: 10_000,
        reputationDelta: 2,
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'tegur_baut',
        label: 'Beri tatapan tegas ke Baut & taruh di keset',
        outcomeText: 'Baut mengeong pendek tak merasa bersalah, tapi pemilik sandal menemukannya lima menit kemudian.',
        focusDelta: 2,
      },
    ],
  },
  {
    id: 'ev_pengamen_gitar_gerimis',
    title: 'Petikan Gitar di Trotoar',
    category: 'CUACA',
    positive: true,
    description:
      'Dua pengamen muda berteduh di atap bengkel sebelah tanpa menggedor, hanya memetik intro balada akustik pelan.',
    choices: [
      {
        id: 'tip_kecil',
        label: 'Berikan uang receh laci kas (Rp5.000)',
        outcomeText: 'Mereka memainkan melodi paling tenang selama sepuluh menit—serasa punya musisi pribadi.',
        moneyDelta: -5_000,
        focusDelta: 10,
        flowDelta: 1,
        positive: true,
      },
      {
        id: 'senyum',
        label: 'Beri anggukan hangat dari balik meja',
        outcomeText: 'Mereka tersenyum balik dan berpamitan sopan begitu hujan mengecil.',
        focusDelta: 4,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_penjual_kue_putu',
    title: 'Uap Bambu Kue Putu',
    category: 'WARGA',
    positive: true,
    description:
      'Bunyi peluit khas *nguiiiing* melambat tepat di depan bengkel, mengantarkan aroma daun pandan dan gula merah.',
    choices: [
      {
        id: 'beli_putu',
        label: 'Beli sebungkus putu panas (Rp8.000)',
        outcomeText: 'Gula jawa cair langsung menyegarkan kepala di tengah dinginnya tengah malam.',
        moneyDelta: -8_000,
        focusDelta: 14,
        warmthSpot: 'warung_rokok',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'sapa_penjual',
        label: 'Bantu sorot senter sebentar ke ban gerobaknya',
        outcomeText: 'Penjual kue tersenyum lega melihat paku hampir terserempet ban lalu memberi 1 kue bonus.',
        focusDelta: 6,
        reputationDelta: 1,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_ojol_numpang_tunggu',
    title: 'Abang Ojol Kehabisan Baterai HP',
    category: 'WARGA',
    positive: true,
    description:
      'Jaket hijau basah mendekat ragu: "Bang, numpang colok 10 menit aja, HP mati tinggal 1% buat selesaikan order."',
    choices: [
      {
        id: 'colok_fast',
        label: 'Pinjamkan kabel adaptor meja kerja',
        outcomeText: 'Ia berterima kasih berkali-kali dan mempromosikan bengkelmu di grup pangkalan.',
        reputationDelta: 3,
        moneyDelta: 5_000,
        warmthSpot: 'bengkel_motor',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'pinjam_power',
        label: 'Beri port USB depan + lap tangan kering',
        outcomeText: 'Ordernya tuntas tepat waktu; ia melambaikan tangan penuh semangat.',
        reputationDelta: 2,
        flowDelta: 0.5,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_fotokopi_tinta_habis',
    title: 'Kertas Macet Kios Fotokopi',
    category: 'WARGA',
    positive: true,
    description:
      'Mas Jono dari kios fotokopi datang berlari kecil: "Bang, roller sensor kertas macet padahal ada skripsi mahasiswa butuh dicetak!"',
    choices: [
      {
        id: 'pinjam_pinset',
        label: 'Pinjamkan pinset panjang & 1 kapasitor kecil',
        outcomeText: 'Lima menit kemudian ia mengembalikan pinset plus bayaran ganti Rp22.000.',
        moneyDelta: 22_000,
        reputationDelta: 2,
        warmthSpot: 'kios_fotokopi',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'ajar_trik',
        label: 'Beri tahu titik rol sensornya dari jarak jauh',
        outcomeText: 'Mas Jono langsung ingat dan berhasil membereskan mesinnya sendiri.',
        reputationDelta: 2,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_solder_kurang_panas',
    title: 'Tegangan Listik Turun Sebentar',
    category: 'TEKNIS',
    positive: false,
    description:
      'Lampu neon bengkel sedikit meredup 5 detik karena tetangga menyalakan pompa air serentak.',
    choices: [
      {
        id: 'tunggu_stabil',
        label: 'Regangkan jari sejenak tunggu tegangan normal',
        outcomeText: 'Pompa air padam, tegangan stabil 220V lagi.',
        focusDelta: 3,
      },
      {
        id: 'bersih_ujung',
        label: 'Manfaatkan jeda buat membersihkan ujung mata solder',
        outcomeText: 'Mata solder mengkilap bersih siap untuk pekerjaan presisi berikutnya.',
        flowDelta: 0.5,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_lampu_gang_kedip',
    title: 'Lampu PJU Ujung Gang Berkedip',
    category: 'CUACA',
    positive: true,
    description:
      'Lampu merkuri di tiang ujung gang memancarkan irama kedip aneh sebelum angin menggeser ranting pohon mangga.',
    choices: [
      {
        id: 'lapor_ronda',
        label: 'Kabari pos ronda buat ditegur besok siang',
        outcomeText: 'Pak RT mencatat laporanmu sebagai warga paling peduli malam ini.',
        reputationDelta: 2,
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'nikmati',
        label: 'Biarkan pantulannya melintas tenang di kaca toko',
        outcomeText: 'Cahaya jingga-kuning memantul ritmis di permukaan cutting mat.',
        focusDelta: 4,
      },
    ],
  },
  {
    id: 'ev_mahasiswa_skripsi_telat',
    title: 'Mahasiswi Cari Sekering Adaptor',
    category: 'WARGA',
    positive: true,
    description:
      'Seorang mahasiswi mengetuk panik: adaptor laptopnya mati lampu indikator tepat sebelum pengumpulan tugas tengah malam.',
    choices: [
      {
        id: 'jual_murah',
        label: 'Bantu cek cepat & ganti resistor (-1 resistor, +Rp18rb)',
        outcomeText: 'Lampu indikator adaptor menyala hijau kembali! Ia hampir menangis lega.',
        partKey: 'resistor',
        partQty: -1,
        moneyDelta: 18_000,
        reputationDelta: 3,
        warmthSpot: 'kos_mira',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'pinjam_charger',
        label: 'Pinjamkan adaptor universal cadangan sampai subuh',
        outcomeText: 'Ia berjanji mengembalikan besok sore bersama sekotak teh celup.',
        reputationDelta: 2,
        focusDelta: 4,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_baut_temukan_resistor',
    title: 'Temuan Harta Karun Kolong Rak',
    category: 'KUCING',
    positive: true,
    description:
      'Baut menyodorkan benda berkilau pakai hidungnya dari bawah lemari perkakas tua.',
    choices: [
      {
        id: 'pungut',
        label: 'Ambil & elus kepala Baut',
        outcomeText: 'Lumayan! Ada 1 Kapasitor utuh yang jatuh beberapa bulan lalu terselip di sudut.',
        partKey: 'capacitor',
        partQty: 1,
        focusDelta: 5,
        positive: true,
      },
      {
        id: 'cek_semua',
        label: 'Senter sekalian seluruh kolong lemari (-3 Fokus)',
        outcomeText: 'Ketemu 1 Kapasitor dan uang logam terselip Rp7.500!',
        partKey: 'capacitor',
        partQty: 1,
        moneyDelta: 7_500,
        focusDelta: -3,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_bengkel_motor_pinjam_multi',
    title: 'Montir Sebelah Cari Multimeter',
    category: 'WARGA',
    positive: true,
    description:
      'Bang Ujang dari bengkel motor ujung gang muncul dengan tangan penuh oli: "Bos, pinjam avometer cek spul sebentar?"',
    choices: [
      {
        id: 'pinjamkan',
        label: 'Pinjamkan tester cadangan di laci bawah',
        outcomeText: 'Sepuluh menit kemudian kembali utuh beserta 1 sabuk karet fan cadangan!',
        partKey: 'batteryBelt',
        partQty: 1,
        reputationDelta: 2,
        warmthSpot: 'bengkel_motor',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'ukur_bareng',
        label: 'Bantu baca jarum dari balik pintu konter',
        outcomeText: 'Masalah kabel kelistrikannya langsung ketemu dan beres.',
        reputationDelta: 2,
        flowDelta: 0.5,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_kaset_kusut_mira',
    title: 'Pesan Suara di Pita Bekas',
    category: 'MISTERI',
    minDay: 3,
    positive: true,
    description:
      'Saat menguji pita kaset tua, terdengar rekaman suara tahun 1998: *"Jangan lupa matiin solder sebelum tidur, Dik."*',
    choices: [
      {
        id: 'senyum_simpan',
        label: 'Putar sekali lagi sambil memeriksa stopkontak',
        outcomeText: 'Pesan sederhana dari pemilik meja kerja sebelumnya terasa hangat di dada.',
        focusDelta: 7,
        positive: true,
      },
      {
        id: 'beritahu_hendra',
        label: 'Catat tanggal pita kaset buat obrolan dengan Pak Hendra',
        outcomeText: 'Satu bahan cerita baru tersimpan rapi untuk malam berikutnya.',
        reputationDelta: 1,
        warmthSpot: 'rumah_hendra',
        warmthDelta: 1,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_bau_karet_gosong_luar',
    title: 'Bau Kabel dari Arah Jalan',
    category: 'CUACA',
    positive: false,
    description:
      'Angin hujan membawa bau isolasi plastik hangat dari teras—sempat bikin waswas sebelum kamu memeriksa.',
    choices: [
      {
        id: 'periksa_luar',
        label: 'Cek papan sekering & teras bengkel (-4 Fokus)',
        outcomeText: 'Aman! Ternyata hanya pembakaran sampah ranting basah jauh di seberang parit.',
        focusDelta: -4,
        flowDelta: 0.5,
      },
      {
        id: 'periksa_meja',
        label: 'Pastikan ujung solder berdiri aman di dudukannya',
        outcomeText: 'Semua peralatan aman di tempatnya; tenang bekerja lagi.',
        focusDelta: 2,
      },
    ],
  },
  {
    id: 'ev_baterai_jam_ronda',
    title: 'Jam Dinding Pos Ronda Berhenti',
    category: 'WARGA',
    positive: true,
    description:
      'Pak RT mampir membawa jam dinding besar berframe kayu: "Jarum detiknya diam di angka dua belas pas."',
    choices: [
      {
        id: 'ganti_baterai',
        label: 'Sumbang 1 baterai cadangan & bersihkan kontaknya',
        outcomeText: 'Jam langsung berdetak *tik-tok* teratur. Pak RT mengacungkan dua jempol.',
        partKey: 'batteryBelt',
        partQty: -1,
        reputationDelta: 4,
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'amplas_kuningan',
        label: 'Kikir karat pegas baterai sampai menyala lagi',
        outcomeText: 'Baterai lamanya ternyata masih kuat sebulan lagi!',
        reputationDelta: 2,
        focusDelta: 3,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_raka_lembur_lempar_snack',
    title: 'Paket Kacang Rebus dari Raka',
    category: 'WARGA',
    minDay: 2,
    positive: true,
    description:
      'Motor Raka berhenti 15 detik depan bengkel sebelum melanjutkan shift menara. Ia menitip bungkusan kacang rebus masih hangat.',
    choices: [
      {
        id: 'cicipi',
        label: 'Makan segenggam sambil menjaga suhu ruang',
        outcomeText: 'Selingan asin-hangat yang bikin mata kembali segar menatap pin IC.',
        focusDelta: 10,
        warmthSpot: 'menara_raka',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'simpan_nanti',
        label: 'Simpan di samping teko untuk penutup malam',
        outcomeText: 'Rasa tenang mengetahui ada kawan jaga malam di menara atas sana.',
        flowDelta: 0.5,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_angin_kencang_pintu',
    title: 'Angin Kencang Menggoyang Pintu Kaca',
    category: 'CUACA',
    weatherFilter: ['HEAVY_RAIN', 'THUNDERSTORM'],
    positive: false,
    description:
      'Hembusan angin malam mengguncang pintu kaca hingga lonceng toko berbunyi bertubi-tubi sendiri.',
    choices: [
      {
        id: 'ganjal_karet',
        label: 'Pasang ganjal karet di rel bawah pintu',
        outcomeText: 'Pintu kembali sunyi mantap meski angin di gang masih berdesir.',
        focusDelta: 3,
      },
      {
        id: 'cek_hujan',
        label: 'Pastikan talang depan tidak meluap ke dalam',
        outcomeText: 'Air lancar mengalir ke selokan; lantai teras tetap aman.',
        flowDelta: 0.5,
      },
    ],
  },
  {
    id: 'ev_warung_rokok_tukar_receh',
    title: 'Tukar Uang Kembalian Warung',
    category: 'WARGA',
    positive: true,
    description:
      'Cik Mei dari warung kelontong mengetuk: "Ada receh seribuan nggak? Pelanggan malem bayarnya pecahan gede semua nih."',
    choices: [
      {
        id: 'tukar',
        label: 'Tukar receh dari laci kas dengan uang kertas rapi',
        outcomeText: 'Cik Mei sangat terbantu dan memberi bonus satu bungkus permen jahe.',
        focusDelta: 6,
        reputationDelta: 2,
        warmthSpot: 'warung_rokok',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'beri_tips_qr',
        label: 'Tawarkan bantu catat kasir sebentar',
        outcomeText: 'Warung kembali lancar dan Cik Mei melambaikan tangan riang.',
        reputationDelta: 1,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_surat_salah_alamat',
    title: 'Amplop Cokelat Salah Nomor',
    category: 'MISTERI',
    positive: true,
    description:
      'Sebuah amplop bertuliskan *"Untuk Bengkel Nomor 17B"* terselip di bawah pintu—padahal ruko ini nomor 17A.',
    choices: [
      {
        id: 'antar_sebelah',
        label: 'Simpan rapi untuk dititipkan ke penghuni 17B besok',
        outcomeText: 'Ternyata berisi buku katalog sparepart jadul—pemiliknya langsung bilang kamu boleh memfotokopi.',
        reputationDelta: 2,
        warmthSpot: 'kios_fotokopi',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'baca_catatan_luar',
        label: 'Tempel pesan kecil di kaca agar pengirim lihat besok',
        outcomeText: 'Pengantar surat berterima kasih di buku harian warga.',
        reputationDelta: 1,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_pelanggan_bawa_stiker',
    title: 'Stiker Komunitas Elektronika Lokal',
    category: 'WARGA',
    minDay: 4,
    positive: true,
    description:
      'Dua anak SMK elektronika lewat sepulang lomba robotik dan menawari stiker neon "Solder Jangan Padam".',
    choices: [
      {
        id: 'tempel_kaca',
        label: 'Tempel di sudut etalase & beri semangat (Rp5.000)',
        outcomeText: 'Mereka girang bukan main dan menanya-nanya cara ukur kapasitor.',
        moneyDelta: -5_000,
        reputationDelta: 3,
        flowDelta: 0.5,
        positive: true,
      },
      {
        id: 'ngobrol_singkat',
        label: 'Beri satu tips jitu menyolder komponen SMD',
        outcomeText: 'Mereka mencatat di buku saku sambil tersenyum kagum.',
        reputationDelta: 2,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_petir_dekat_atappohon',
    title: 'Kilat Putih & Hening Tiga Detik',
    category: 'CUACA',
    weatherFilter: ['THUNDERSTORM'],
    positive: false,
    description:
      'Cahaya kilat menerangi seluruh gang selama sedetik, disusul guntur pelan yang menggetarkan kaca etalase.',
    choices: [
      {
        id: 'tarik_napas',
        label: 'Lepas obeng sebentar & tarik napas dalam',
        outcomeText: 'Tangan tetap tenang. Kamu mencabut sementara colokan perangkat sensitif hingga guntur lewat.',
        focusDelta: 4,
      },
      {
        id: 'cek_baut',
        label: 'Tenangkan Baut yang bersembunyi di bawah meja',
        outcomeText: 'Baut menempel ke kaki celanamu lalu segera tenang mendengar suara hujan.',
        flowDelta: 0.5,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_lampu_neon_berdengung',
    title: 'Lampu Neon Mulai Berkedip',
    category: 'TEKNIS',
    positive: false,
    description:
      'Lampu meja sebelah mulai bergetar dengan dengungan 50Hz yang sedikit mengganggu fokus mata.',
    choices: [
      {
        id: 'putar_starter',
        label: 'Putar kencangkan starter lampu dengan tangan mantap',
        outcomeText: '*Klik!* Cahaya neon kembali mulus tanpa getaran.',
        focusDelta: 6,
        positive: true,
      },
      {
        id: 'nyalakan_lampu_kecil',
        label: 'Ganti sementara pakai lampu baca kuning hangat',
        outcomeText: 'Suasana justru terasa lebih teduh dan cozy.',
        focusDelta: 4,
      },
    ],
  },
  {
    id: 'ev_paket_pasar_loak_nyasar',
    title: 'Kardus Sisa Dari Pasar Sore',
    category: 'WARGA',
    minDay: 2,
    positive: true,
    description:
      'Koh Ahmad menitip kardus kecil lewat tukang becak karena kamu sering membeli komponen darinya tanpa menawar kejam.',
    choices: [
      {
        id: 'buka_kardus',
        label: 'Buka kotak kardus di meja konter',
        outcomeText: 'Ada 2 gulungan kawat tembaga dan catatan tangan: *"Buat stok darurat hujan."*!',
        partKey: 'copperWire',
        partQty: 2,
        positive: true,
      },
      {
        id: 'kirim_pesan_makasih',
        label: 'Titipkan ucapan terima kasih lewat pengantar',
        outcomeText: 'Hubungan dengan pedagang pasar semakin akrab.',
        reputationDelta: 2,
        partKey: 'resistor',
        partQty: 1,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_mira_nitip_lirik',
    title: 'Catatan Lirik Lagu Terbang di Teras',
    category: 'MISTERI',
    minDay: 4,
    positive: true,
    description:
      'Selembar kertas kusut bertuliskan akor gitar dan bait lagu hujan menempel di kusen pintu.',
    choices: [
      {
        id: 'selipkan_album',
        label: 'Simpan hati-hati untuk dikembalikan ke Mira',
        outcomeText: 'Judul coretannya: *"Lampu Jalan Nomor Tiga"*. Kamu tersenyum membacanya.',
        warmthSpot: 'kos_mira',
        warmthDelta: 1,
        focusDelta: 5,
        positive: true,
      },
      {
        id: 'taruh_meja',
        label: 'Jepit di samping kalender supaya mudah terlihat',
        outcomeText: 'Satu kisah kecil lagi dari penghuni gang malam ini.',
        reputationDelta: 1,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_tukang_bubur_subuh',
    title: 'Gerobak Bubur Lewat Awal',
    category: 'WARGA',
    positive: true,
    description:
      'Aroma kaldu ayam hangat muncul mendadak di jam 01:45—Mang Udin baru mulai bersiap keliling subuh.',
    choices: [
      {
        id: 'hangatkan_tangan',
        label: 'Beli setengah porsi bubur polos (Rp7.000)',
        outcomeText: 'Hangatnya bubur ayam mengusir dingin jam dua pagi jauh lebih baik daripada kafein biasa.',
        moneyDelta: -7_000,
        focusDelta: 14,
        positive: true,
      },
      {
        id: 'beri_semangat',
        label: 'Lambaikan tangan beri semangat ronda subuh',
        outcomeText: 'Mang Udin membunyikan mangkuknya dua kali sambil tersenyum.',
        focusDelta: 4,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_jam_dinding_mundur',
    title: 'Baut Bermain dengan Gulungan Kabel',
    category: 'KUCING',
    positive: false,
    description:
      'Dari pojok meja terdengar suara *glinding*—Baut sedang menggiring spul kabel cadangan seperti bola kecil.',
    choices: [
      {
        id: 'alihkan_bola_kertas',
        label: 'Buatkan bola kertas bon bekas sebagai gantinya',
        outcomeText: 'Baut puas mengejar bola kertas; kabelmu selamat rapi tergulung.',
        focusDelta: 5,
        positive: true,
      },
      {
        id: 'biarkan_sebentar',
        label: 'Perhatikan lucunya tingkahnya 10 detik',
        outcomeText: 'Kelelahan menatap solder seketika menguap.',
        flowDelta: 0.5,
        focusDelta: 4,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_ronda_malam_minggu',
    title: 'Obrolan Gitar di Pos Ronda',
    category: 'WARGA',
    weekendOnly: true,
    positive: true,
    description:
      'Malam Minggu membuat bapak-bapak ronda dan anak muda gang berkumpul main catur sambil menyeruput teh.',
    choices: [
      {
        id: 'titip_senter_pinjam',
        label: 'Pinjamkan senter bengkel yang paling terang',
        outcomeText: 'Warga bersorak kagum dan mengirim kembali sekotak gorengan malam Minggu.',
        focusDelta: 10,
        reputationDelta: 3,
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
        positive: true,
      },
      {
        id: 'nikmati_ramai',
        label: 'Buka jendela kaca sedikit agar suasana ramai masuk',
        outcomeText: 'Gelak tawa ringan membuat shift Malam Minggu terasa tidak sepi.',
        flowDelta: 0.5,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_pelanggan_lama_singgah',
    title: 'Lambaian Dari Seberang Jalan',
    category: 'WARGA',
    minDay: 5,
    positive: true,
    description:
      'Pelanggan minggu lalu melintas memayungi istrinya, berhenti sebentar mengangkat radio saku yang masih menyala bening.',
    choices: [
      {
        id: 'balas_lambaian',
        label: 'Lambaikan obeng balik dengan bangga',
        outcomeText: 'Rasanya hangat melihat hasil perbaikan minggu lalu masih terus bekerja setiap hari.',
        focusDelta: 8,
        reputationDelta: 2,
        flowDelta: 1,
        positive: true,
      },
      {
        id: 'catatan_kecil',
        label: 'Tulis tanggalnya di catatan dinding bengkel',
        outcomeText: 'Alasan kecil mengapa toko kecil di gang ini layak terus menyala.',
        focusDelta: 6,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_tes_antena_hendra',
    title: 'Pesan Tes Antena dari Rumah Pak Hendra',
    category: 'TEKNIS',
    minDay: 4,
    positive: true,
    description:
      'Lampu indikator FM di sudut etalase menyala hijau terang selama beberapa detik—tanda Pak Hendra sedang mengetes pemancar tabungnya.',
    choices: [
      {
        id: 'kedip_senter',
        label: 'Kedipkan senter bengkel ke arah atap genteng seberang',
        outcomeText: 'Terdengar ketukan dua kali manis di gelombang FM—kode *"Sinyal jernih, kawan!"*',
        warmthSpot: 'rumah_hendra',
        warmthDelta: 1,
        focusDelta: 6,
        positive: true,
      },
      {
        id: 'catat_frekuensi',
        label: 'Catat angka MHz-nya di kertas tempel',
        outcomeText: 'Frekuensi stabil dan sangat bersih dari noise hujan.',
        flowDelta: 0.5,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_kabel_ground_teras',
    title: 'Uji Sentuh Tanah Teras Basah',
    category: 'TEKNIS',
    weatherFilter: ['HEAVY_RAIN', 'THUNDERSTORM'],
    positive: false,
    description:
      'Saat lantai depan tergenang tipis, kabel ground pengaman bengkel bergetar ringan memberi tanda.',
    choices: [
      {
        id: 'kencangkan_baut',
        label: 'Kencangkan baut tembaga ke patok besi (-4 Fokus)',
        outcomeText: 'Arus liar langsung terbuang aman ke tanah.',
        focusDelta: -4,
        reputationDelta: 1,
      },
      {
        id: 'tambah_kawat',
        label: 'Pasang 1 jumper pembumian ekstra',
        outcomeText: 'Grounding bengkel kini terasa jauh lebih mantap.',
        partKey: 'copperWire',
        partQty: -1,
        flowDelta: 0.5,
        positive: true,
      },
    ],
  },
  {
    id: 'ev_hujan_reda_sejenak',
    title: 'Langit Gang Bening Lima Menit',
    category: 'CUACA',
    minDay: 3,
    positive: true,
    description:
      'Hujan tiba-tiba reda seketika. Aroma aspal basah dan daun mangga masuk menggantikan uap panas solder.',
    choices: [
      {
        id: 'buka_pintu',
        label: 'Hirup udara segar sejenak di ambang pintu',
        outcomeText: 'Kejernihan kecil tengah malam ini menyegarkan kepala untuk sisa order terakhir.',
        focusDelta: 10,
        flowDelta: 0.5,
        positive: true,
      },
      {
        id: 'lap_kaca',
        label: 'Lap embun kaca etalase supaya lampu toko lebih hangat terlihat',
        outcomeText: 'Sinar kuning lampu bengkel kini menerangi separuh trotoar gang.',
        reputationDelta: 2,
        warmthSpot: 'warung_rokok',
        warmthDelta: 1,
        positive: true,
      },
    ],
  },
  // === +24 Kejadian Malam Tambahan (Fase 10) ===
  {
    id: 'ev_tukang_martabak_malam',
    title: 'Martabak Telat Tutup',
    category: 'WARGA',
    minDay: 2,
    positive: true,
    description: 'Bang Udin tukang martabak ujung jalan mampir membawa dua potong sisa loyang terakhir.',
    choices: [
      { id: 'terima', label: 'Terima dan buatkan kopi panas gratis', outcomeText: 'Dua potong martabak hangat membuat tangan langsung bertenaga lagi.', focusDelta: 14, warmthSpot: 'warung_rokok', warmthDelta: 1, positive: true },
      { id: 'bayar', label: 'Beli sekalian dengan uang kas (Rp8.000)', outcomeText: 'Bang Udin pulang senang dan memuji lampumu terang malam ini.', moneyDelta: -8_000, focusDelta: 18, reputationDelta: 2, positive: true },
    ],
  },
  {
    id: 'ev_mahasiswa_skripsi_charger',
    title: 'Darurat Adaptor Laptop Jam Satu',
    category: 'TEKNIS',
    minDay: 2,
    positive: true,
    description: 'Seorang mahasiswa ngos-ngosan mengetuk kaca karena ujung adaptornya longgar sebelum sidang pagi.',
    choices: [
      { id: 'solder_cepat', label: 'Kencangkan ulang ujung kabel secepatnya (-1 kabel)', outcomeText: 'Lampu indikator charger langsung menyala hijau; ia berterima kasih berkali-kali.', partKey: 'copperWire', partQty: -1, moneyDelta: 18_000, reputationDelta: 2, warmthSpot: 'kos_mira', warmthDelta: 1, positive: true },
      { id: 'pinjam', label: 'Bantu lilit isolasi tahan panas gratis', outcomeText: 'Sambungan cukup aman sampai besok siang; ia janji mampir lagi.', reputationDelta: 3, flowDelta: 0.5, positive: true },
    ],
  },
  {
    id: 'ev_kumbang_kaca',
    title: 'Kumbang Malam di Papan Neon',
    category: 'CUACA',
    minDay: 2,
    positive: true,
    description: 'Seekor kumbang tanduk kecil menempel tenang di tepi papan lampu Midnight Solder setelah badai reda.',
    choices: [
      { id: 'pindah', label: 'Pindahkan pelan ke daun tanaman depan', outcomeText: 'Kumbang merayap aman ke pot depan; meja kerja terasa lebih tenang.', focusDelta: 6, positive: true },
      { id: 'biarkan', label: 'Biarkan berjemur di pendar neon', outcomeText: 'Baut mengawasi serangga itu lima menit penuh tanpa berkedip.', flowDelta: 0.5, positive: true },
    ],
  },
  {
    id: 'ev_ronda_senter_pinjam',
    title: 'Ronda Tengah Malam Kehabisan Baterai',
    category: 'WARGA',
    minDay: 3,
    positive: true,
    description: 'Pak RT mengetuk jendela meminta pinjaman baterai senter karena gang belakang gelap.',
    choices: [
      { id: 'beri_baterai', label: 'Berikan 1 baterai sabuk cadangan', outcomeText: 'Tim ronda langsung bersorak; sepanjang malam gang aman terkendali.', partKey: 'batteryBelt', partQty: -1, reputationDelta: 3, warmthSpot: 'pos_ronda', warmthDelta: 2, positive: true },
      { id: 'cas', label: 'Isi cepat senter lama mereka dengan adaptor bengkel', outcomeText: 'Lima menit terisi cukup untuk satu putaran blok.', warmthSpot: 'pos_ronda', warmthDelta: 1, focusDelta: -2, positive: true },
    ],
  },
  {
    id: 'ev_bau_flux_tetangga',
    title: 'Tanya Soal Bau Manis Fluks',
    category: 'TEKNIS',
    minDay: 3,
    positive: true,
    description: 'Ibu tetangga bertanya dari balik pintu, mengira kamu sedang memanggang kue tengah malam.',
    choices: [
      { id: 'jelaskan', label: 'Jelaskan itu aroma fluks pinus & pasang kipas kecil', outcomeText: 'Beliau tertawa lega dan menitip satu resistor cadangan dari laci almarhum suaminya.', partKey: 'resistor', partQty: 2, positive: true },
      { id: 'canda', label: 'Bercanda: "Resep rahasia agar radio tidak batuk."', outcomeText: 'Obrolan singkat menghangatkan teras sebelum beliau kembali masuk.', warmthSpot: 'kedai_sari', warmthDelta: 1, flowDelta: 0.5, positive: true },
    ],
  },
  {
    id: 'ev_baut_kotak_resistor',
    title: 'Kotak Resistor Digulingkan Mandor',
    category: 'KUCING',
    minDay: 2,
    positive: false,
    description: 'Baut berlagak membantu merapikan laci dengan menjatuhkan wadah kecil berisi resistor campur aduk.',
    choices: [
      { id: 'pilah', label: 'Pilah pelan sambil senyum pasrah', outcomeText: 'Ternyata terselip dua resistor bagus di sudut paling belakang kotak!', focusDelta: -3, partKey: 'resistor', partQty: 2, positive: true },
      { id: 'nanti', label: 'Sapukan ke baki dulu dan lanjut servis', outcomeText: 'Meja tetap bersih; Baut langsung pura-pura tidur.', flowDelta: 0.5, positive: true },
    ],
  },
  {
    id: 'ev_petir_korslet_papan',
    title: 'Lonjakan Tegangan di Jalur Kabel',
    category: 'CUACA',
    weatherFilter: ['THUNDERSTORM'],
    minDay: 4,
    positive: false,
    description: 'Petir menyambar gardu gang; sekering stabilisator di bawah meja berbunyi "klik" pengaman.',
    choices: [
      { id: 'reset', label: 'Tunggu lima detik lalu naikkan sakelar pelan', outcomeText: 'Alat kerja aman berkat stabilisator; tidak ada sekering putus.', focusDelta: 4, positive: true },
      { id: 'ganti_cadangan', label: 'Pasang 1 kapasitor peredam kejut', outcomeText: 'Tegangan meja kini sangat stabil sepanjang badai.', partKey: 'capacitor', partQty: -1, flowDelta: 1, positive: true },
    ],
  },
  {
    id: 'ev_penjual_sekoteng',
    title: 'Dentang Mangkuk Sekoteng',
    category: 'WARGA',
    minDay: 3,
    weatherFilter: ['DRIZZLE', 'HEAVY_RAIN'],
    positive: true,
    description: 'Gerobak sekoteng Pak Mamat melintas pelan meski jam sudah lewat pukul dua belas.',
    choices: [
      { id: 'beli_hangat', label: 'Beli semangkuk sekoteng jahe (Rp7.000)', outcomeText: 'Jahe hangat mengembalikan konsentrasi seketika!', moneyDelta: -7_000, focusDelta: 16, positive: true },
      { id: 'lambaikan', label: 'Sapa hangat dan bantu betulkan bel sepedanya', outcomeText: 'Bel berdentang nyaring lagi; Pak Mamat mendoakan bengkel ramai.', reputationDelta: 2, warmthSpot: 'kedai_sari', warmthDelta: 1, positive: true },
    ],
  },
  {
    id: 'ev_fotokopi_lembur',
    title: 'Mas Jono Kios Fotokopi Mampir',
    category: 'WARGA',
    minDay: 4,
    positive: true,
    description: 'Mas Jono berjalan pulang sambil membawa satu papan timer lampu yang sudah lama mati.',
    choices: [
      { id: 'tukar', label: 'Tukar jasa dengan 2 gulung timah cadangan miliknya', outcomeText: 'Deal cepat antar tetangga—kotak timah bengkel langsung terisi.', partKey: 'solderTin', partQty: 2, warmthSpot: 'kios_fotokopi', warmthDelta: 1, positive: true },
      { id: 'cek', label: 'Periksa cepat titik putusnya gratis', outcomeText: 'Hanya kabel putus kecil; Jono janji sering merekomendasikan bengkelmu.', reputationDelta: 3, warmthSpot: 'kios_fotokopi', warmthDelta: 2, positive: true },
    ],
  },
  {
    id: 'ev_stiker_anak_sd',
    title: 'Titipan Gambar Robot dari Adik Tetangga',
    category: 'WARGA',
    minDay: 3,
    positive: true,
    description: 'Seorang ibu lewat sore-malem menitipkan gambar robot krayon buatan anaknya untuk ditempel di dinding bengkel.',
    choices: [
      { id: 'tempel', label: 'Tempel di samping jendela konter', outcomeText: 'Gambar robot bergigi dua itu langsung membuat pelanggan pertama tersenyum.', reputationDelta: 2, flowDelta: 0.5, warmthSpot: 'rumah_hendra', warmthDelta: 1, positive: true },
      { id: 'hadiah', label: 'Berikan 1 LED bekas tidak terpakai buat prakarya', outcomeText: 'Besoknya anak itu pasti memamerkan lampu "mata robot" ke satu kelas.', focusDelta: 8, positive: true },
    ],
  },
  {
    id: 'ev_angin_pintu_derit',
    title: 'Engsel Pintu Berderit Keras',
    category: 'TEKNIS',
    minDay: 2,
    positive: true,
    description: 'Setiap pelanggan membuka pintu, bunyi deritnya terdengar seperti pintu film misteri.',
    choices: [
      { id: 'minyak', label: 'Beri setetes pelumas obeng di engsel pintu', outcomeText: 'Sekarang yang terdengar hanya denting bel pintu yang renyah.', focusDelta: 6, positive: true },
      { id: 'biarkan_unik', label: 'Biarkan—itu efek suara dramatis gratis', outcomeText: 'Baut kelihatan kecewa drama malamnya berkurang atau justru lega.', flowDelta: 0.5, positive: true },
    ],
  },
  {
    id: 'ev_kaset_pita_kusut',
    title: 'Kaset Lawas Kusut di Teras',
    category: 'MISTERI',
    minDay: 5,
    positive: true,
    description: 'Sepulang dari warung, seseorang meninggalkan kotak kaset tanpa nama berisi rekaman hujan & gitar pelan.',
    choices: [
      { id: 'gulung', label: 'Gulung rapi memakai pensil dan bersihkan pita', outcomeText: 'Suaranya bening hangat—terima kasih untuk misteri kecil malam ini.', focusDelta: 10, flowDelta: 0.5, positive: true },
      { id: 'simpan', label: 'Simpan di rak pajangan kaset gang', outcomeText: 'Rak kaset terlihat makin penuh dan berkarakter.', reputationDelta: 2, positive: true },
    ],
  },
  {
    id: 'ev_lampu_jalan_kedip',
    title: 'Lampu Jalan Depan Berkedip Seperti Kode Morse',
    category: 'MISTERI',
    minDay: 5,
    positive: true,
    description: 'Lampu merkuri di tiang seberang berkedip ritmis tepat di genangan aspal basah.',
    choices: [
      { id: 'catat', label: 'Catat ritmenya di buku catatan kecil', outcomeText: 'Ternyata hanya refleks starter lampu tua—atau memang menyapa balik.', focusDelta: 5, flowDelta: 0.5, positive: true },
      { id: 'lapor', label: 'Kabari Pak RT buat pengaduan siang nanti', outcomeText: 'Pak RT langsung menandai jadwal cek listrik warga.', warmthSpot: 'pos_ronda', warmthDelta: 1, reputationDelta: 1, positive: true },
    ],
  },
  {
    id: 'ev_bengkel_motor_pinjam_kunci',
    title: 'Bengkel Sebelah Pinjam Solder Kabel',
    category: 'WARGA',
    minDay: 4,
    positive: true,
    description: 'Montir bengkel motor sebelah mampir membawa kabel klakson putus tengah malam.',
    choices: [
      { id: 'bantu_solder', label: 'Solderkan langsung biar besok bisa dipakai narik (-1 timah)', outcomeText: 'Mereka memberi satu buah bohlam indikator & ucapan terima kasih keras.', partKey: 'solderTin', partQty: -1, moneyDelta: 15_000, warmthSpot: 'bengkel_motor', warmthDelta: 2, positive: true },
      { id: 'pinjam_tang', label: 'Pinjamkan alat potong kabel sebentar', outcomeText: 'Hubungan antar-bengkel sebelah makin kompak!', warmthSpot: 'bengkel_motor', warmthDelta: 1, positive: true },
    ],
  },
  {
    id: 'ev_hujan_es_kecil',
    title: 'Suara Genting seperti Berondong Jagung',
    category: 'CUACA',
    weatherFilter: ['HEAVY_RAIN', 'THUNDERSTORM'],
    minDay: 6,
    positive: true,
    description: 'Hujan sangat lebat mengetuk seng depan beberapa menit sampai suara di konter terdengar dramatis.',
    choices: [
      { id: 'seduh_teh', label: 'Nikmati pemandangan tirai air di kaca sambil rehat', outcomeText: 'Ritme kerja kembali seimbang dan tenang.', focusDelta: 12, positive: true },
      { id: 'cek_tampias', label: 'Geser kotak kardus jauh dari jendela', outcomeText: 'Semua komponen tetap kering dan aman.', partKey: 'capacitor', partQty: 1, positive: true },
    ],
  },
  {
    id: 'ev_baut_bawa_sekrup',
    title: 'Hadiah Sekrup Misterius dari Baut',
    category: 'KUCING',
    minDay: 3,
    positive: true,
    description: 'Baut meletakkan satu komponen resistor utuh entah dari sudut mana tepat di samping papan ketikmu.',
    choices: [
      { id: 'uji', label: 'Uji pakai multimeter—ternyata masih bagus!', outcomeText: 'Mandor Baut resmi menyumbang stok bengkel malam ini.', partKey: 'resistor', partQty: 1, flowDelta: 0.5, positive: true },
      { id: 'elus_terima', label: 'Elus kepalanya sebagai "upah logistik"', outcomeText: 'Baut mendengkur puas di sebelah lampu meja.', focusDelta: 8, positive: true },
    ],
  },
  {
    id: 'ev_pemuda_malam_minggu',
    title: 'Rombongan Gitar Akustik Lewat',
    category: 'WARGA',
    weekendOnly: true,
    minDay: 3,
    positive: true,
    description: 'Dua pemuda pulang dari kedai Bu Sari menyanyikan lagu pelan di ujung gang sambil memandang papan neonmu.',
    choices: [
      { id: 'senyum', label: 'Acungkan jempol dari balik kaca jendela', outcomeText: 'Suasana Malam Minggu terasa ringan dan bersahabat.', flowDelta: 0.5, warmthSpot: 'kedai_sari', warmthDelta: 1, positive: true },
      { id: 'pesan_air', label: 'Tawarkan botol air mineral cadangan', outcomeText: 'Mereka berterima kasih dan janji mampir servis speaker besok.', reputationDelta: 2, positive: true },
    ],
  },
  {
    id: 'ev_listrik_kembali_normal',
    title: 'Dengung Gardu kembali Stabil',
    category: 'TEKNIS',
    minDay: 5,
    positive: true,
    description: 'Setelah beberapa hari fluktuatif, tegangan listrik di gang malam ini membaca tepat 220 volt rata.',
    choices: [
      { id: 'kalibrasi', label: 'Manfaatkan tegangan rata untuk uji coba alat', outcomeText: 'Kalibrasi alat terasa ekstra tajam malam ini.', focusDelta: 10, flowDelta: 0.5, positive: true },
      { id: 'hemat', label: 'Matikan lampu tambahan yang tidak perlu', outcomeText: 'Tagihan listrik malam ini terasa sedikit lebih ramah.', moneyDelta: 6_000, positive: true },
    ],
  },
  {
    id: 'ev_penjaga_malam_kos',
    title: 'Penjaga Kos Sebelah Cari Karet Sabuk',
    category: 'WARGA',
    minDay: 4,
    positive: true,
    description: 'Pak Asep penjaga kos butuh satu sabuk/baterai kecil untuk bel gerbang yang macet.',
    choices: [
      { id: 'jual_murah', label: 'Berikan harga tetangga (dapat Rp12.000, -1 batteryBelt)', outcomeText: 'Bel kos kembali berfungsi; anak kos jadi ingat alamat bengkelmu.', partKey: 'batteryBelt', partQty: -1, moneyDelta: 12_000, warmthSpot: 'kos_mira', warmthDelta: 1, positive: true },
      { id: 'kasih_saran', label: 'Sarankan pakai tali gelang sementara & pinjam obeng', outcomeText: 'Solusi sementara berhasil dan Pak Asep berterima kasih.', reputationDelta: 2, positive: true },
    ],
  },
  {
    id: 'ev_benda_kecil_laci_bawah',
    title: 'Penemuan di Sudut Laci Bawah',
    category: 'TEKNIS',
    minDay: 6,
    positive: true,
    description: 'Saat mencari sekrup jatuh, kamu menemukan bungkusan plastik lama dari pemilik kios sebelumnya.',
    choices: [
      { id: 'buka_plastik', label: 'Buka pelan—isinya 1 IC cadangan terbungkus spons anti-statis!', outcomeText: 'Rezeki tidak terduga di laci paling berdebu.', partKey: 'icChip', partQty: 1, positive: true },
      { id: 'rapikan_laci', label: 'Rapikan isinya sekaligus tata laci alat', outcomeText: 'Mencari komponen sisa malam jadi jauh lebih cepat.', focusDelta: 10, positive: true },
    ],
  },
  {
    id: 'ev_suara_kereta_kejauhan',
    title: 'Peluit Kereta Terakhir Lewat',
    category: 'MISTERI',
    minDay: 2,
    positive: true,
    description: 'Dari kejauhan rel terdengar peluit pelan kereta barang terakhir membelah hujan malam.',
    choices: [
      { id: 'dengarkan', label: 'Jeda dua detik mendengarkan gema peluit', outcomeText: 'Momen kecil yang mengingatkan kenapa kamu suka buka di jam malam.', focusDelta: 7, positive: true },
      { id: 'lanjut_kerja', label: 'Sambut dengan detak solder berirama', outcomeText: 'Tangan tetap tenang dan terfokus.', flowDelta: 0.5, positive: true },
    ],
  },
  {
    id: 'ev_pembeli_kaleng_kosong',
    title: 'Kolektor Kaleng Biskuit Vintage',
    category: 'WARGA',
    minDay: 5,
    positive: true,
    description: 'Seseorang melirik kaleng tempatmu menaruh mur-baut—katanya gambar retro di kaleng itu cukup langka.',
    choices: [
      { id: 'jual_kaleng', label: 'Relakan kaleng cadangan (+Rp14.000)', outcomeText: 'Uang masuk kas dan masih ada mangkuk magnet pengganti baut.', moneyDelta: 14_000, positive: true },
      { id: 'simpan_kenangan', label: 'Simpan—itu peninggalan laci pertama toko', outcomeText: 'Kaleng tua tetap setia menjaga sekrup kecil di mejamu.', focusDelta: 6, positive: true },
    ],
  },
  {
    id: 'ev_kabut_jam_dua',
    title: 'Kabut Tipis Merayap di Aspal',
    category: 'CUACA',
    minDay: 7,
    positive: true,
    description: 'Udara mendadak dingin dan kabut tipis membuat cahaya neon papan nama berpendar lembut di trotoar.',
    choices: [
      { id: 'nikmati', label: 'Teguk teh hangat terakhir malam ini', outcomeText: 'Rasa hangat terasa sampai ujung jari.', focusDelta: 10, positive: true },
      { id: 'foto_mental', label: 'Abadikan suasananya dalam catatan Buku Teknisi', outcomeText: 'Malam kerja tenang menambah ketenangan hati.', flowDelta: 0.5, positive: true },
    ],
  },
  {
    id: 'ev_tukang_sate_lewat',
    title: 'Asap Sate Lewat Sela Pintu',
    category: 'WARGA',
    minDay: 3,
    positive: true,
    description: 'Aroma bumbu kacang mendadak menggantikan bau fluks selama tiga puluh detik penuh.',
    choices: [
      { id: 'beli_sate', label: 'Beli setengah porsi buat begadang (Rp10.000)', outcomeText: 'Perut hangat, Baut pun dapat potongan mentah kecil—fokus naik tajam.', moneyDelta: -10_000, focusDelta: 20, positive: true },
      { id: 'tahan_fokus', label: 'Tarik napas tabah dan tuntaskan solderan', outcomeText: 'Disiplin bengkel menang, meski cacing perut ikut protes tipis.', flowDelta: 1, positive: true },
    ],
  },
];

export const NIGHT_EVENTS_BY_ID: Record<string, NightEventDefinition> = Object.fromEntries(
  NIGHT_EVENTS.map((ev) => [ev.id, ev])
);

export function validateNightEventsRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (NIGHT_EVENTS.length < 36) {
    errors.push(`Minimal 36 kejadian malam diperlukan, saat ini ${NIGHT_EVENTS.length}.`);
  }
  const seen = new Set<string>();
  for (const ev of NIGHT_EVENTS) {
    if (seen.has(ev.id)) errors.push(`ID kejadian malam duplikat: ${ev.id}`);
    seen.add(ev.id);
    if (!ev.title.trim() || !ev.description.trim()) {
      errors.push(`Kejadian ${ev.id} punya judul atau deskripsi kosong.`);
    }
    if (ev.choices.length < 2 || ev.choices.length > 3) {
      errors.push(`Kejadian ${ev.id} harus punya 2–3 pilihan (${ev.choices.length}).`);
    }
    for (const ch of ev.choices) {
      if ((ch.moneyDelta ?? 0) < -20_000) {
        errors.push(`Pilihan ${ev.id}:${ch.id} menghukum uang terlalu besar (${ch.moneyDelta}).`);
      }
      if ((ch.focusDelta ?? 0) < -10) {
        errors.push(`Pilihan ${ev.id}:${ch.id} menghukum Fokus terlalu besar (${ch.focusDelta}).`);
      }
    }
  }
  return { valid: errors.length === 0, errors };
}
