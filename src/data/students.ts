import { ClassStudentId, MiniGameType } from '../types/game';

export interface StudentGuidanceChoice {
  id: string;
  label: string;
  studentReply: string;
  skillGain: number;
}

export interface StudentGuidanceSession {
  id: string;
  prompt: string;
  choices: readonly [StudentGuidanceChoice, StudentGuidanceChoice];
}

export interface StudentArcAct {
  stage: 1 | 2 | 3;
  title: string;
  line: string;
  reflection: string;
}

export interface StudentProjectSpec {
  id: string;
  title: string;
  description: string;
  festivalTieIn: string;
  rewardFurnitureId: string;
}

export interface ClassStudentSpec {
  id: ClassStudentId;
  name: string;
  role: string;
  personality: string;
  skilledTitle: string;
  spriteId: string;
  demoModuleType: MiniGameType;
  demoModuleLabel: string;
  storyFlagOnDone?: 'MURID_SINTA_DONE' | 'MURID_BAYU_DONE' | 'MURID_NISA_DONE' | 'DIMAS_TA_CERTIFIED';
  project: StudentProjectSpec;
  arcActs: readonly [StudentArcAct, StudentArcAct, StudentArcAct];
  guidanceSessions: readonly [
    StudentGuidanceSession,
    StudentGuidanceSession,
    StudentGuidanceSession,
  ];
  examSimFocus: string;
}

export const CLASS_STUDENTS: readonly ClassStudentSpec[] = [
  {
    id: 'stud_dimas',
    name: 'Dimas Pradipta',
    role: 'Asisten Pengajar & Murid Senior',
    personality: 'Teratur, agak cemas kalau kabel berantakan, sangat setia mencatat.',
    skilledTitle: 'Asisten Teknik Tersertifikasi',
    spriteId: 'stud_dimas_idle',
    demoModuleType: 'SOLDERING',
    demoModuleLabel: 'Solder Titik Bersih',
    storyFlagOnDone: 'DIMAS_TA_CERTIFIED',
    project: {
      id: 'proj_dimas_tester',
      title: 'Tester Kabel Cepat Berindikator',
      description: 'Alat uji kontinuitas mini dua lampu LED untuk membantu murid pemula mengecek kabel putus.',
      festivalTieIn: 'Dipakai Dimas mengecek untai lampu di Pasar Malam & Pesta Rakyat.',
      rewardFurnitureId: 'furn_class_meja_prakarya',
    },
    arcActs: [
      {
        stage: 1,
        title: 'Babak 1 · Buku Catatan Baru',
        line: '"Mas, boleh nggak saya ikut duduk di sisi kanan sambil nyatet cara abang ngajarin warga lain?"',
        reflection: 'Dimas mulai menyusun daftar langkah perbaikan dasar tanpa istilah memusingkan.',
      },
      {
        stage: 2,
        title: 'Babak 2 · Membimbing Tanpa Menggurui',
        line: '"Ternyata lebih susah sabar nungguin orang megang pinset daripada nyolder sendiri ya, Mas..."',
        reflection: 'Kemampuan Dimas menenangkan murid gugup meningkat pesat di tiap sesi malam.',
      },
      {
        stage: 3,
        title: 'Babak 3 · Asisten Tetap Midnight',
        line: '"Sekarang kalau bengkel ramai, saya bisa pegang meja prakarya supaya nggak ada yang nunggu kedinginan."',
        reflection: 'Dimas resmi naik menjadi Asisten Pengajar Kelas Malam Gang Selatan.',
      },
    ],
    guidanceSessions: [
      {
        id: 'guid_dimas_1',
        prompt: 'Dimas bingung mengatur urutan ajar: ajarkan membaca nilai resistor dulu atau langsung pegang solder?',
        choices: [
          {
            id: 'kenal_komponen',
            label: '"Kenalkan bentuk komponen & bau amannya dulu sebelum panas solder."',
            studentReply: '"Bener juga! Jadi mereka nggak kaget pas liat asap rosin pertama kali."',
            skillGain: 7,
          },
          {
            id: 'praktik_aman',
            label: '"Pegang solder mati dulu sepuluh detik biar tangan nggak tegang."',
            studentReply: '"Aha! Latihan posisi tangan tanpa listrik—ide bagus untuk pemula!"',
            skillGain: 7,
          },
        ],
      },
      {
        id: 'guid_dimas_2',
        prompt: 'Satu murid minta diulang dua kali karena masih takut menyentuh papan PCB.',
        choices: [
          {
            id: 'pecah_langkah',
            label: '"Pecah jadi dua tahap kecil dan puji bagian yang sudah rapi."',
            studentReply: '"Siap, Mas! Papan catatannya langsung kubuat versi langkah mikro."',
            skillGain: 7,
          },
          {
            id: 'contoh_santai',
            label: '"Ceritakan salah solder pertamamu biar suasananya cair."',
            studentReply: '"Haha, boleh! Dulu aku hampir nyolder tatakan karet sampai bau gosong."',
            skillGain: 7,
          },
        ],
      },
      {
        id: 'guid_dimas_3',
        prompt: 'Menjelang simulasi ujian, Dimas menyiapkan kotak alat pinjaman.',
        choices: [
          {
            id: 'label_kotak',
            label: '"Beri label besar pakai spidol putih biar mata lelah tetap terbaca."',
            studentReply: '"Dicatat! Sekaligus kutaruh cadangan sekering kecil di pojok baki."',
            skillGain: 7,
          },
          {
            id: 'cek_kebersihan',
            label: '"Tambahkan kuas lembut ekstra supaya papan mereka bersih dulu."',
            studentReply: '"Setuju—meja bersih bikin pikiran tenang waktu simulasi jalan!"',
            skillGain: 7,
          },
        ],
      },
    ],
    examSimFocus: 'Kerapian sambungan solder & kepedulian mendampingi pemula.',
  },
  {
    id: 'stud_sinta',
    name: 'Sinta Marlina',
    role: 'Pengurus Pojok Baca RT 04',
    personality: 'Teliti, suka warna pastel & label rapi, tapi sering ragu saat harus menebak warna pudar.',
    skilledTitle: 'Warga Terampil: Perawat Lentera & Buku',
    spriteId: 'stud_sinta_idle',
    demoModuleType: 'COLOR_CODE',
    demoModuleLabel: 'Baca Pita Komponen',
    storyFlagOnDone: 'MURID_SINTA_DONE',
    project: {
      id: 'proj_sinta_lamp',
      title: 'Lampu Baca Jepit Hemat Daya',
      description: 'Lampu belajar memakai LED hangat dan sakelar besar untuk sudut baca anak gang.',
      festivalTieIn: 'Menyinari stan buku di Bazar Barang Layak Pakai.',
      rewardFurnitureId: 'furn_class_papan_skema_murid',
    },
    arcActs: [
      {
        stage: 1,
        title: 'Babak 1 · Takut Kesetrum Baterai Jam',
        line: '"Saya ke sini cuma ingin bisa ganti sakelar lampu baca anak-anak tanpa harus bolak-balik beli baru..."',
        reflection: 'Sinta belajar membedakan komponen dasar tanpa rasa takut.',
      },
      {
        stage: 2,
        title: 'Babak 2 · Kartu Legenda Pribadi',
        line: '"Saya gambar ulang pita warna resistor pakai pensil warna di buku kasir perpus. Sekarang jauh lebih jelas!"',
        reflection: 'Ketelitian Sinta dalam membaca spesifikasi komponen mulai melebihi rata-rata.',
      },
      {
        stage: 3,
        title: 'Babak 3 · Teknisi Sudut Baca',
        line: '"Kemarin dua lampu belajar di pos RW nyala lagi gara-gara saya benerin sendiri! Anak-anak sorak semua."',
        reflection: 'Sinta resmi meraih gelar Warga Terampil dan menjaga terang sudut baca.',
      },
    ],
    guidanceSessions: [
      {
        id: 'guid_sinta_1',
        prompt: 'Sinta kesulitan membedakan pita cokelat dan merah pada resistor tua di cahaya malam.',
        choices: [
          {
            id: 'arah_lampu',
            label: '"Geser lampu amber agak menyamping dan cek pola simbol ukirannya."',
            studentReply: '"Oh! Pantas tadi silau lurus. Dari samping garisnya langsung kelihatan!"',
            skillGain: 7,
          },
          {
            id: 'multimeter_cek',
            label: '"Jangan percaya mata saja—ukur ulang pakai multimeter biar pasti."',
            studentReply: '"Iya ya, angka di layar lebih jujur daripada lampu warung!"',
            skillGain: 7,
          },
        ],
      },
      {
        id: 'guid_sinta_2',
        prompt: 'Sinta cemas lampunya terlalu redup bila memakai resistor nilai besar.',
        choices: [
          {
            id: 'jelaskan_ohm',
            label: '"Resistor secukupnya melindungi LED biar tidak cepat putus di tengah malam."',
            studentReply: '"Jadi agak lembut justru bikin awet bertahun-tahun ya? Catat!"',
            skillGain: 7,
          },
          {
            id: 'coba_dua',
            label: '"Coba bandingkan nyala dua lampu berdampingan di meja."',
            studentReply: '"Yang kanan hangatnya pas di mata buat baca komik! Makasih, Mas."',
            skillGain: 7,
          },
        ],
      },
      {
        id: 'guid_sinta_3',
        prompt: 'Saat menata kabel lampu jepitnya, Sinta memilih pengikat kabel.',
        choices: [
          {
            id: 'selongsong_kain',
            label: '"Bungkus sambungan dengan selongsong rapi agar aman disentuh anak-anak."',
            studentReply: '"Sip! Keamanan nomor satu buat pojok baca kita."',
            skillGain: 7,
          },
          {
            id: 'sakelar_besar',
            label: '"Pakai tombol geser besar yang kliknya mantap."',
            studentReply: '"Anak-anak paling suka bunyi kliknya yang tegas itu!"',
            skillGain: 7,
          },
        ],
      },
    ],
    examSimFocus: 'Pembacaan kode nilai komponen & keamanan rakitan lampu.',
  },
  {
    id: 'stud_bayu',
    name: 'Bayu Prakoso',
    role: 'Kurir Sepeda Shift Sore',
    personality: 'Energik, sering terburu-buru ingin langsung coba, tetapi punya insting arah jalur sirkuit.',
    skilledTitle: 'Warga Terampil: Juru Rakit Lapangan',
    spriteId: 'stud_bayu_idle',
    demoModuleType: 'FLOW_TILES',
    demoModuleLabel: 'Susun Jalur Arus',
    storyFlagOnDone: 'MURID_BAYU_DONE',
    project: {
      id: 'proj_bayu_flashlight',
      title: 'Senter Sabuk Pos Ronda',
      description: 'Senter genggam bertali sabuk tahan gerimis dengan jalur sakelar darurat.',
      festivalTieIn: 'Andalan patroli warga di Festival Musim Hujan.',
      rewardFurnitureId: 'furn_class_rak_karya_warga',
    },
    arcActs: [
      {
        stage: 1,
        title: 'Babak 1 · Senter Yang Sering Padam Di Tanjakan',
        line: '"Saya nggak tahan kalau senter sepeda mati pas ngelewati rel kereta. Ajarin nyambung jalurnya dong, Bang!"',
        reflection: 'Bayu mulai memahami cara arus mengalir sebelum asal menempel kabel.',
      },
      {
        stage: 2,
        title: 'Babak 2 · Melambat Demi Kuat',
        line: '"Baru sadar: lima detik lebih lambat ngecek polaritas itu hemat setengah jam bongkar ulang."',
        reflection: 'Bayu belajar menenangkan tempo kerjanya agar hasil lebih tahan banting.',
      },
      {
        stage: 3,
        title: 'Babak 3 · Penyelamat Jalan Gelap',
        line: '"Tadi malam saya perbaiki tiga senter pos ronda dalam dua puluh menit! Kucing Baut saja sampai ikut ngangguk."',
        reflection: 'Bayu lulus menjadi Warga Terampil penjaga perlengkapan lapangan gang.',
      },
    ],
    guidanceSessions: [
      {
        id: 'guid_bayu_1',
        prompt: 'Bayu langsung memutar seluruh jalur arus sekaligus dan bingung di tengah papan.',
        choices: [
          {
            id: 'dari_baterai',
            label: '"Selalu urutkan jalur satu langkah demi satu langkah mulai dari baterai."',
            studentReply: '"Oh iya! Kalau diurutin dari sumber, ketemu belokannya jauh lebih cepat!"',
            skillGain: 7,
          },
          {
            id: 'tandai_merah',
            label: '"Hindari jalur pendek berbahaya dulu, baru sambung ke LED."',
            studentReply: '"Paham, Bang! Jangan nyentuh jalur merah dulu biar nggak kaget."',
            skillGain: 7,
          },
        ],
      },
      {
        id: 'guid_bayu_2',
        prompt: 'Karet penutup senter Bayu masih sedikit longgar saat uji kocok.',
        choices: [
          {
            id: 'ring_karet',
            label: '"Tambahkan cincin karet tipis di ulir tutup agar embun tidak masuk."',
            studentReply: '"Cakep! Kena gerimis deras pun baterainya tetap kering."',
            skillGain: 7,
          },
          {
            id: 'pegas_kencang',
            label: '"Tarik pegas kutub negatif sedikit agar tidak goyang di jalan berlubang."',
            studentReply: '"Mantap—lewat jalan berbatu pun cahayanya nggak kedip lagi!"',
            skillGain: 7,
          },
        ],
      },
      {
        id: 'guid_bayu_3',
        prompt: 'Bayu ingin mengecat bodi senter proyeknya.',
        choices: [
          {
            id: 'stiker_pantul',
            label: '"Tempelkan stiker kuning terang supaya mudah dicari kalau terjatuh di rumput."',
            studentReply: '"Cerdas! Hilang di pinggir parit pun langsung kelihatan!"',
            skillGain: 7,
          },
          {
            id: 'tali_nilon',
            label: '"Pasang tali pergelangan dari anyaman nilon bekas tas."',
            studentReply: '"Nyaman digantung di setang sepeda pas lagi hujan!"',
            skillGain: 7,
          },
        ],
      },
    ],
    examSimFocus: 'Logika arah jalur PCB & ketahanan mekanis barang lapangan.',
  },
  {
    id: 'stud_nisa',
    name: 'Bu Nisa',
    role: 'Penjahit & Pengusaha Kue Rumahan',
    personality: 'Sabar, humoris, sangat mahir merasakan getaran mesin dari bunyinya.',
    skilledTitle: 'Warga Terampil: Ahli Mesin Dapur',
    spriteId: 'stud_nisa_idle',
    demoModuleType: 'GEAR_MESH',
    demoModuleLabel: 'Susun Roda Gigi',
    storyFlagOnDone: 'MURID_NISA_DONE',
    project: {
      id: 'proj_nisa_mixer',
      title: 'Penstabil Dinamo Rumah Tangga',
      description: 'Modul gir & sekering pelindung ringan untuk mesin jahit serta blender warung.',
      festivalTieIn: 'Menjaga kelancaran persiapan hidangan Malam Syukuran Gang.',
      rewardFurnitureId: 'furn_class_piagam_kelas',
    },
    arcActs: [
      {
        stage: 1,
        title: 'Babak 1 · Kenal Bunyi Roda Gigi',
        line: '"Saya biasa dengar suara mesin jahit macet di rumah, Nak. Tapi pengen tahu dalamnya supaya nggak cuma nebak-nebak."',
        reflection: 'Bu Nisa membawa ketajaman pendengaran dapur ke meja rakitan roda gigi.',
      },
      {
        stage: 2,
        title: 'Babak 2 · Lemak Kering dan Gigi Halus',
        line: '"Ternyata ngerawat roda plastik kecil mirip bikin adonan lapis—kunci sabarnya ada di pelumas secukupnya!"',
        reflection: 'Bu Nisa mulai membantu tetangga sekitar memperbaiki mixer dan blender kecil.',
      },
      {
        stage: 3,
        title: 'Babak 3 · Ibu Penyelamat Dapur Gang',
        line: '"Sekarang kalau ibu-ibu blok sebelah panik blendernya batuk pas mau hajatan, tinggal mampir ke teras rumah saya!"',
        reflection: 'Bu Nisa meraih gelar Warga Terampil dengan catatan skor simulasi tertinggi.',
      },
    ],
    guidanceSessions: [
      {
        id: 'guid_nisa_1',
        prompt: 'Bu Nisa memutar dua roda gigi besar bersamaan dan terasa agak seret.',
        choices: [
          {
            id: 'perantara_kecil',
            label: '"Selipkan satu roda gigi kecil di tengah sebagai jembatan peredam beban."',
            studentReply: '"Wah, langsung enteng putarannya kayak pengocok telur baru dikasih minyak!"',
            skillGain: 7,
          },
          {
            id: 'cek_poros',
            label: '"Pastikan as tengah bersih dari serat benang yang melilit."',
            studentReply: '"Bener banget! Benang jahit sebiji saja kadang bikin dinamo teriak."',
            skillGain: 7,
          },
        ],
      },
      {
        id: 'guid_nisa_2',
        prompt: 'Ibu-ibu di gang sering memaksakan blender tetap menyala meski mulai panas.',
        choices: [
          {
            id: 'jeda_pulsa',
            label: '"Biasakan menekan tombol hidup-jeda tiap lima belas detik saat beban berat."',
            studentReply: '"Akan kusampaikan ke arisan minggu depan—hemat dinamo, hemat listrik!"',
            skillGain: 7,
          },
          {
            id: 'sekering_aman',
            label: '"Pasang sekering ringan yang putus manis sebelum gulungan terbakar."',
            studentReply: '"Bagus! Lebih rela ganti sekering seribuan daripada beli motor baru."',
            skillGain: 7,
          },
        ],
      },
      {
        id: 'guid_nisa_3',
        prompt: 'Bu Nisa membawa loyang bolu pandan sambil menata proyek akhirnya.',
        choices: [
          {
            id: 'tutup_bening',
            label: '"Pasang tutup transparan kecil supaya gerakan gir bisa dipakai mengajar warga."',
            studentReply: '"Cantik! Sekaligus buat pamer di rak bengkel sini ya, Nak."',
            skillGain: 7,
          },
          {
            id: 'alas_anti_geser',
            label: '"Berikan empat kaki karet kecil di bawah bodi supaya tidak lari di meja."',
            studentReply: '"Cocok untuk meja keramik dapur yang licin!"',
            skillGain: 7,
          },
        ],
      },
    ],
    examSimFocus: 'Presisi susunan roda mekanik & ketahanan pengaman beban.',
  },
];

export const CLASS_STUDENTS_BY_ID: Readonly<Record<ClassStudentId, ClassStudentSpec>> =
  Object.fromEntries(CLASS_STUDENTS.map((s) => [s.id, s])) as Readonly<
    Record<ClassStudentId, ClassStudentSpec>
  >;
