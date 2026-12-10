import { DialogueNode, Effect, StoryCharacterId } from '../../types/game';
import { getCustomerProfile } from '../customers';
import { STORY_FLAGS, StoryFlag } from '../storyFlags';

export interface MomenBersamaSpec {
  id: string;
  characterId: StoryCharacterId;
  title: string;
  minAffinity: 8 | 12 | 16;
  flag: StoryFlag;
  n1: string[];
  n2: string[];
  choices: [
    {
      id: string;
      label: string;
      reply: string[];
      effects: Effect[];
    },
    {
      id: string;
      label: string;
      reply: string[];
      effects: Effect[];
    },
  ];
  n4: string[];
}

export interface CrossSceneSpec {
  id: string;
  title: string;
  primarySpeakerId: StoryCharacterId;
  secondarySpeakerId: StoryCharacterId;
  requiredAffinity: { customerId: StoryCharacterId; value: number }[];
  flag: StoryFlag;
  n1: string[];
  n2: string[];
  n3: string[];
  choices: [
    {
      id: string;
      label: string;
      reply: string[];
      effects: Effect[];
    },
    {
      id: string;
      label: string;
      reply: string[];
      effects: Effect[];
    },
  ];
  n5: string[];
}

/**
 * 15 Adegan After-Hours Momen Bersama (3 per tokoh utama pada affinity 8, 12, dan 16).
 */
export const MOMEN_BERSAMA_CATALOG: readonly MomenBersamaSpec[] = [
  // BU SARI (3)
  {
    id: 'momen_sari_1',
    characterId: 'char_sari',
    title: 'Minyak Panas Sebelum Tutup',
    minAffinity: 8,
    flag: STORY_FLAGS.MOMEN_SARI_1,
    n1: [
      'Bu Sari mengetuk kaca pelan sambil membawa panci kecil berbalut handuk.',
      '"Kedai baru saja tutup, Nak. Ibu kepikiran sisa tempe tadi belum sempat diantar."',
    ],
    n2: [
      '"Kadang kedai jam segini cuma tinggal dengung kulkas tua sama bau minyak goreng."',
      '"Lihat lampu bengkelmu masih nyala bikin gang depan nggak terasa sepi sendirian."',
    ],
    choices: [
      {
        id: 'teh_hangat',
        label: '"Duduk dulu, Bu. Saya seduhkan teh tawar hangat."',
        reply: ['"Enaknya... kadang yang kerja jaga malam cuma butuh teman diam lima menit."'],
        effects: [{ type: 'giveItem', item: 'coffeeBuff', amount: 2 }],
      },
      {
        id: 'tanya_kompor',
        label: '"Bagaimana kabar pemantik kompor kedai minggu ini, Bu?"',
        reply: ['"Lancar jaya sejak kau gantikan kabelnya! Ini sedikit sekering cadangan dari laci kedai."'],
        effects: [{ type: 'giveItem', item: 'resistor', amount: 3 }],
      },
    ],
    n4: [
      'Sepiring kecil tempe hangat dan obrolan pelan menandai tutupnya shift dengan senyum.',
    ],
  },
  {
    id: 'momen_sari_2',
    characterId: 'char_sari',
    title: 'Catatan Bon Lama Warung',
    minAffinity: 12,
    flag: STORY_FLAGS.MOMEN_SARI_2,
    n1: [
      'Di meja konter, Bu Sari membuka buku kas bersampul plastik bening yang sudutnya melengkung.',
      '"Lihat deh, hampir separuh pelanggan kedai malam itu orang yang barangnya pernah kau sembuhkan."',
    ],
    n2: [
      '"Anak kos sekarang lebih betah duduk minum susu jahe karena speaker kedai nggak kresek lagi."',
    ],
    choices: [
      {
        id: 'bagi_tips',
        label: '"Warung yang nyaman juga bikin orang tetap mampir ke bengkel saya, Bu."',
        reply: ['"Kita saling jaga sudut jalan ini, Nak. Ini bonus uang kopi buat bengkelmu."'],
        effects: [{ type: 'addMoney', amount: 20_000 }],
      },
      {
        id: 'catat_resep',
        label: '"Boleh minta catatan racikan wedang jahe kedai buat malam hujan berat?"',
        reply: ['"Boleh dong! Ibu tuliskan takaran gulanya—dan kopi tubruk gratis dua hari!"'],
        effects: [{ type: 'giveItem', item: 'coffeeBuff', amount: 2 }],
      },
    ],
    n4: [
      'Bu Sari menutup buku bon sambil menitip salam untuk si kucing Baut yang tertidur di kursi.',
    ],
  },
  {
    id: 'momen_sari_3',
    characterId: 'char_sari',
    title: 'Lampu Teras Pukul Dua',
    minAffinity: 16,
    flag: STORY_FLAGS.MOMEN_SARI_3,
    n1: [
      'Hujan rintik mengetuk atap seng ketika Bu Sari mengantar termos baru berisi kopi pahit wangi.',
      '"Nak, janji satu hal ya sama Ibu—jangan cuma barang orang lain yang kau rawat sampai mengilap."',
    ],
    n2: [
      '"Kalau capek, tutup pintu setengah jam lebih cepat juga satu gang nggak bakal marah."',
    ],
    choices: [
      {
        id: 'janji_santai',
        label: '"Siap, Bu. Saya juga sudah mulai belajar berhenti saat tangan lelah."',
        reply: ['"Bagus. Tetangga paling tenang kalau tukang solder kesayangannya sehat."'],
        effects: [{ type: 'addReputation', delta: 4 }],
      },
      {
        id: 'hadiah_kabel',
        label: '"Terima kasih, Bu—sebagai gantinya kabel kedai nanti saya cek berkala."',
        reply: ['"Dasar tukang bengkel, dikasih nasihat masih mikirin kabel juga!"'],
        effects: [{ type: 'giveItem', item: 'copperWire', amount: 3 }],
      },
    ],
    n4: [
      'Cangkir hangat tetap mengepul di konter selagi lampu teras Bu Sari menyala tenang di seberang.',
    ],
  },

  // PAK HENDRA (3)
  {
    id: 'momen_hendra_1',
    characterId: 'char_hendra',
    title: 'Pita Master Berdebu',
    minAffinity: 8,
    flag: STORY_FLAGS.MOMEN_HENDRA_1,
    n1: [
      'Pak Hendra menaruh kotak kaset kaleng yang cat birunya nyaris terkelupas.',
      '"Ini rekaman uji siaran pertama saya tiga puluh tahun lalu. Masih ada suara jangkrik di belakang studio."',
    ],
    n2: [
      '"Waktu itu saya hampir menyerah karena mikrofon tabungnya berdengung keras tiap hujan turun."',
    ],
    choices: [
      {
        id: 'dengarkan',
        label: '"Boleh dengar sebentar lewat speaker konter, Pak?"',
        reply: ['"Tentu! Dengarkan betapa jujurnya suara mikrofon analog lama itu."'],
        effects: [{ type: 'giveItem', item: 'capacitor', amount: 2 }],
      },
      {
        id: 'puji_arsip',
        label: '"Arsip beginilah yang bikin radio lokal terasa bernyawa, Pak Hendra."',
        reply: ['"Senang sekali ada generasi muda yang masih menghargai desis pita."'],
        effects: [{ type: 'addReputation', delta: 3 }],
      },
    ],
    n4: [
      'Kotak kaset tua kembali dimasukkan hati-hati ke tas kain cokelatnya.',
    ],
  },
  {
    id: 'momen_hendra_2',
    characterId: 'char_hendra',
    title: 'Surat Pendengar Tanpa Alamat',
    minAffinity: 12,
    flag: STORY_FLAGS.MOMEN_HENDRA_2,
    n1: [
      'Selepas antrean usai, Pak Hendra mengeluarkan beberapa kartu pos lama berstempel tahun 1995.',
      '"Orang dulu menulis surat ke penyiar cuma untuk bilang terima kasih karena tidak merasa sendirian waktu lembur."',
    ],
    n2: [
      '"Sekarang bengkelmu melakukan hal serupa—Cuma medianya solder dan secangkir kopi."',
    ],
    choices: [
      {
        id: 'simpan_semangat',
        label: '"Saya cuma menyambung kabel yang putus, Pak."',
        reply: ['"Kadang menyambung kabel sekaligus menyambung kenangan yang hampir hilang."'],
        effects: [{ type: 'giveItem', item: 'solderTin', amount: 3 }],
      },
      {
        id: 'tanya_teknik',
        label: '"Bagaimana Bapak dulu menjaga pita tetap bersih dari jamur?"',
        reply: ['"Simpan di tempat kering dan putar perlahan seminggu sekali—persis merawat komponen!"'],
        effects: [{ type: 'giveItem', item: 'icChip', amount: 1 }],
      },
    ],
    n4: [
      'Pak Hendra menepuk bahu konter ramah sebelum melangkah pelan pulang ke ujung jalan.',
    ],
  },
  {
    id: 'momen_hendra_3',
    characterId: 'char_hendra',
    title: 'Menyalakan Tabung Terakhir',
    minAffinity: 16,
    flag: STORY_FLAGS.MOMEN_HENDRA_3,
    n1: [
      'Malam ini Pak Hendra tidak membawa barang rusak—hanya dua botol air mineral dan senyum tenang.',
      '"Saya baru sadar, sejak bengkel ini buka lagi, suara radio saya sendiri jadi jauh lebih sering saya putar di rumah."',
    ],
    n2: [
      '"Terima kasih telah mengembalikan kepercayaan saya pada benda-benda tua bersuara hangat."',
    ],
    choices: [
      {
        id: 'sambut_hangat',
        label: '"Pintu bengkel selalu terbuka buat Bapak mampir cerita."',
        reply: ['"Kalau ada suku cadang tabung berlebih di rumah, akan saya kirimkan ke sini."'],
        effects: [{ type: 'giveItem', item: 'rarePart', amount: 1 }],
      },
      {
        id: 'pesan_siaran',
        label: '"Teruskan siaran malam Bapak—warga gang suka suasananya."',
        reply: ['"Selama ada pendengar yang menjaga lampu konter, gelombang itu tidak akan sunyi."'],
        effects: [{ type: 'addReputation', delta: 5 }],
      },
    ],
    n4: [
      'Gelombang AM di radio kecil konter berdengung lembut seakan mengiyakan percakapan malam itu.',
    ],
  },

  // MIRA (3)
  {
    id: 'momen_mira_1',
    characterId: 'char_mira',
    title: 'Senar Keempat & Kopi Saset',
    minAffinity: 8,
    flag: STORY_FLAGS.MOMEN_MIRA_1,
    n1: [
      'Mira duduk di bangku lipat konter sambil memetik perlahan gitar tanpa colokan.',
      '"Kak, dengar deh... progresi akord yang kutulis habis laptopku nyala lagi tempo hari."',
    ],
    n2: [
      '"Nada akhirnya agak menggantung, mirip hujan yang nggak jadi deras tapi betah rintik terus."',
    ],
    choices: [
      {
        id: 'dukung_musik',
        label: '"Nada minor akhirnya cocok banget sama lampu kuning toko."',
        reply: ['"Ih bener kan?! Besok ku-rekam demo kasetnya khusus buat bengkel ini!"'],
        effects: [{ type: 'addReputation', delta: 2 }],
      },
      {
        id: 'kasih_saran_jack',
        label: '"Kabel jack-nya jangan ditekuk tajam waktu ditaruh di tas kos ya."',
        reply: ['"Haha siap, Kak Dosen Solder! Nih ku-kasih kabel sisa hasil proyek kampus."'],
        effects: [{ type: 'giveItem', item: 'copperWire', amount: 3 }],
      },
    ],
    n4: [
      'Suara petikan pelan menyatu bersama rintik air sebelum Mira pamit lari kecil pulang kos.',
    ],
  },
  {
    id: 'momen_mira_2',
    characterId: 'char_mira',
    title: 'Draft Bab Lima & Stiker',
    minAffinity: 12,
    flag: STORY_FLAGS.MOMEN_MIRA_2,
    n1: [
      'Mira memeluk map biru tipis dengan wajah lega yang hampir tak bisa disembunyikan.',
      '"Revisi terakhir dosen pembimbing akhirnya disetujui, Kak! Terima kasih sudah jaga perangkat kosanku."',
    ],
    n2: [
      '"Rasanya kalau dulu speaker sama laptopku nggak terselamatkan malam itu, aku sudah nyerah semester lalu."',
    ],
    choices: [
      {
        id: 'selamat_mira',
        label: '"Selamat ya, Mira! Usaha begadangmu yang paling menentukan."',
        reply: ['"Makasih! Aku sisihin uang jajan buat beli komponen atau kopi bengkel ya."'],
        effects: [{ type: 'addMoney', amount: 22_000 }],
      },
      {
        id: 'minta_lagu',
        label: '"Berarti tinggal bikin satu rekaman kecil untuk merayakannya."',
        reply: ['"Pastinya! Jangan kaget kalau suatu hari terdengar di kaset lo-fi!"'],
        effects: [{ type: 'giveItem', item: 'lofiCassette', amount: 1 }],
      },
    ],
    n4: [
      'Mira menempelkan satu senyum puas di kaca depan sebelum kembali menembus gerimis.',
    ],
  },
  {
    id: 'momen_mira_3',
    characterId: 'char_mira',
    title: 'Konser Mini Teras Kos',
    minAffinity: 16,
    flag: STORY_FLAGS.MOMEN_MIRA_3,
    n1: [
      'Setelah jam tutup, Mira membawa dua botol teh dingin dan tersenyum cerah di ambang pintu.',
      '"Tadi malam anak kos lantai dua dan bawah kumpul mendengarkan lagu akustik pakai ampli yang kau betulkan!"',
    ],
    n2: [
      '"Lucunya hampir semua lagu baru kupikirkan suaranya lewat warna lampu bengkel ini."',
    ],
    choices: [
      {
        id: 'rayakan',
        label: '"Bengkel ini selalu punya tempat buat kaset buatanmu, Mira."',
        reply: ['"Yeay! Ini sekalian ada komponen langka dari studio audio kampus yang nggak terpakai."'],
        effects: [{ type: 'giveItem', item: 'rarePart', amount: 1 }],
      },
      {
        id: 'pesan_terus',
        label: '"Jangan berhenti bikin musik cuma karena skripsi selesai ya."',
        reply: ['"Nggak bakal! Selama masih ada hujan dan meja soldermu menyala."'],
        effects: [{ type: 'addReputation', delta: 4 }],
      },
    ],
    n4: [
      'Baut bahkan ikut mengibaskan ekor pelan mengantar langkah ringan Mira di ujung gang.',
    ],
  },

  // RAKA (3)
  {
    id: 'momen_raka_1',
    characterId: 'char_raka',
    title: 'Helmet Basah di Samping Konter',
    minAffinity: 8,
    flag: STORY_FLAGS.MOMEN_RAKA_1,
    n1: [
      'Raka menyeka visor helmnya dengan punggung lengan sambil menarik kursi di depan konter.',
      '"Rute timur barusan licin parah, Bang. Untung HT menara sudah jernih suaranya sejak kau kalibrasi."',
    ],
    n2: [
      '"Kadang dari atas menara aku lihat lampu bengkel ini tetap nyala pas blok lain udah gelap total."',
    ],
    choices: [
      {
        id: 'cek_helm',
        label: '"Hati-hati di tikungan rel, Raka. Nih istirahat lima menit dulu."',
        reply: ['"Siap! Nih nemu sabuk karet sama baterai bagus di kotak suku cadang menara."'],
        effects: [{ type: 'giveItem', item: 'batteryBelt', amount: 2 }],
      },
      {
        id: 'tanya_pemandangan',
        label: '"Enak nggak sih memantau hujan kota dari menara setinggi itu?"',
        reply: ['"Tenang sih, Bang—kayak lihat papan PCB raksasa penuh lampu kuning-biru."'],
        effects: [{ type: 'addReputation', delta: 2 }],
      },
    ],
    n4: [
      'Jaket anti-air Raka kembali berbunyi gemerisik saat ia tancap gas menuju pos berikutnya.',
    ],
  },
  {
    id: 'momen_raka_2',
    characterId: 'char_raka',
    title: 'Isi Kotak Rongsokan Menara',
    minAffinity: 12,
    flag: STORY_FLAGS.MOMEN_RAKA_2,
    n1: [
      'Raka membongkar tas kurirnya hati-hati—bukan pesanan rusak, melainkan kantong plastik penuh sparepart.',
      '"Atasan gudang mau buang komponen sisa panel pemancar lama. Kubawa ke sini siapa tahu masih kepakai."',
    ],
    n2: [
      '"Dari pada karatan di sudut gudang hujan, mending ketemu tanganmu yang sabar."',
    ],
    choices: [
      {
        id: 'ambil_ic',
        label: '"Wah, ada IC bersihnya masih utuh juga! Makasih banyak, Raka!"',
        reply: ['"Mantap kan! Anggap aja investasi biar barang menara nanti tetap ditolong."'],
        effects: [{ type: 'giveItem', item: 'icChip', amount: 2 }],
      },
      {
        id: 'bayar_bensin',
        label: '"Tunggu, kubayar ongkos bawanya dulu biar sama-sama enak."',
        reply: ['"Nggak usah gede-gede, Bang—nah sisanya kukembalikan kopi gratis saja."'],
        effects: [{ type: 'giveItem', item: 'coffeeBuff', amount: 2 }],
      },
    ],
    n4: [
      'Laci komponen terisi kembali dan Raka bersiul pelan melangkah keluar hujan.',
    ],
  },
  {
    id: 'momen_raka_3',
    characterId: 'char_raka',
    title: 'Jeda Lima Menit Tanpa Paket',
    minAffinity: 16,
    flag: STORY_FLAGS.MOMEN_RAKA_3,
    n1: [
      'Untuk pertama kalinya Raka datang berjalan kaki tanpa bawa tas kurir ataupun modul rusak.',
      '"Shift malam hari ini tutup agak awal, Bang. Pengin mampir aja sebentar, nggak servis apa-apa."',
    ],
    n2: [
      '"Lucu juga ya—dulu kukira aku cuma ngejar rute, ternyata yang paling kutunggu malah singgah ke sudut gang ini."',
    ],
    choices: [
      {
        id: 'ngobrol_santai',
        label: '"Kapan pun butuh tempat teduh sebentar, kursi depan selalu kosong, Rak."',
        reply: ['"Aman, Bang! Nih ada satu komponen langka cadangan dari panel tua buat bengkel."'],
        effects: [{ type: 'giveItem', item: 'rarePart', amount: 1 }],
      },
      {
        id: 'canda_baut',
        label: '"Bahkan Baut langsung duduk manis kalau kamu datang tanpa barang berisik."',
        reply: ['"Hahaha, hormat dulu sama mandor berkumis! Oke Bang, ketemu besok malam."'],
        effects: [{ type: 'addReputation', delta: 4 }],
      },
    ],
    n4: [
      'Pintu berdenting lembut di belakang Raka yang kini melangkah tanpa terburu-buru.',
    ],
  },

  // K (3)
  {
    id: 'momen_k_1',
    characterId: 'char_k',
    title: 'Jas Hujan Tanpa Tanda Nama',
    minAffinity: 8,
    flag: STORY_FLAGS.MOMEN_K_1,
    n1: [
      'Pintu terbuka nyaris tanpa suara. K berdiri menatap rak komponen beberapa detik sebelum berbicara.',
      '"Kamu tidak banyak bertanya hal-hal yang tidak perlu. Sifat langka di kota ini."',
    ],
    n2: [
      '"Hanya ingin memastikan—apakah meja kerjamu masih aman saat badai nanti turun lagi?"',
    ],
    choices: [
      {
        id: 'tenang_jawab',
        label: '"Selama timah masih cukup dan lampu darurat siaga, saya aman."',
        reply: ['"Bagus. Simpan sekering presisi ini di laci bawah."'],
        effects: [{ type: 'giveItem', item: 'capacitor', amount: 3 }],
      },
      {
        id: 'tanya_santai',
        label: '"Kenapa selalu datang saat orang lain hampir semuanya tidur?"',
        reply: ['"Karena barang elektronik tidak berbohong ketika jalanan sudah hening."'],
        effects: [{ type: 'addReputation', delta: 2 }],
      },
    ],
    n4: [
      'Ia mengetuk tepi konter dua kali sebagai tanda pamit lalu menghilang di balik tirai gerimis.',
    ],
  },
  {
    id: 'momen_k_2',
    characterId: 'char_k',
    title: 'Gema Frekuensi 87.9',
    minAffinity: 12,
    flag: STORY_FLAGS.MOMEN_K_2,
    n1: [
      'K meletakkan sebuah kaset polos di atas meja tanpa menanyakan bayaran apa pun.',
      '"Kalau radio bangku kerjamu sempat menangkap sinyal pendek di malam badai, jangan langsung dimatikan."',
    ],
    n2: [
      '"Kadang cuma catatan cuaca pribadi. Kadang tanda bahwa ada teknisi lain yang belum tidur."',
    ],
    choices: [
      {
        id: 'terima_pesan',
        label: '"Saya akan menjaga frekuensinya tetap bersih saat badai."',
        reply: ['"Terima kasih. Ini dua gulung timah murni yang jarang dijual di toko biasa."'],
        effects: [{ type: 'giveItem', item: 'solderTin', amount: 4 }],
      },
      {
        id: 'simpan_tenang',
        label: '"Tidak ada yang perlu khawatir di balik meja ini."',
        reply: ['"Saya tahu." Hanya dua kata, namun cukup hangat untuk ukuran K.'],
        effects: [{ type: 'addMoney', amount: 25_000 }],
      },
    ],
    n4: [
      'Ujung jas hujan gelapnya kembali menyatu dengan kabut jalanan gang selatan.',
    ],
  },
  {
    id: 'momen_k_3',
    characterId: 'char_k',
    title: 'Catatan Tinta Biru',
    minAffinity: 16,
    flag: STORY_FLAGS.MOMEN_K_3,
    n1: [
      'K berdiri di pintu, kali ini melepas tudung jas hujannya sejenak sampai tetesan air jatuh ke keset.',
      '"Bengkel seperti ini dulu hampir tidak bertahan di daerah kota mana pun. Kebanyakan tergantikan tempat serba cepat."',
    ],
    n2: [
      '"Terima kasih karena memilih menyolder ulang ketimbang membuang."',
    ],
    choices: [
      {
        id: 'buka_pintu_selalu',
        label: '"Selama barangnya masih punya kemungkinan menyala, akan selalu dicoba."',
        reply: ['"Saya titipkan komponen cadangan terbaik ini di tangan yang tepat."'],
        effects: [{ type: 'giveItem', item: 'rarePart', amount: 1 }],
      },
      {
        id: 'tawar_kopi',
        label: '"Masih mau kopi hitam sebelum pulang, K?"',
        reply: ['"...Satu tegukan sebelum gerimis naik lagi tidak ada salahnya."'],
        effects: [{ type: 'addReputation', delta: 5 }],
      },
    ],
    n4: [
      'Cangkir yang ditinggalkan di konter habis bersih, disertai rasa tenang yang sulit dijelaskan.',
    ],
  },
];

/**
 * 6 Adegan Silang (Crossover) antar tokoh utama saat dual affinity tercapai.
 */
export const CROSS_SCENES_CATALOG: readonly CrossSceneSpec[] = [
  {
    id: 'cross_sari_hendra',
    title: 'Termos Kopi untuk Studio Lama',
    primarySpeakerId: 'char_raka',
    secondarySpeakerId: 'char_hendra',
    requiredAffinity: [
      { customerId: 'char_sari', value: 8 },
      { customerId: 'char_hendra', value: 8 },
    ],
    flag: STORY_FLAGS.CROSS_SARI_HENDRA,
    n1: [
      'Raka berhenti sebentar sambil mengangkat rantang kecil beraroma kopi tubruk kental dari kedai seberang.',
      '"Bang, ini titipan Bu Sari buat Pak Hendra sebelum saya naik rute selatan. Sekalian numpang teduh lima menit!"',
    ],
    n2: [
      'Pak Hendra kebetulan baru saja melangkah masuk untuk mengambil kabel cadangan.',
      '"Lho, Raka? Dan bau ini... racikan gula aren kedai Bu Sari, ya?"',
    ],
    n3: [
      'Kedua generasi di gang ini tertawa bersama di depan meja konter yang hangat.',
    ],
    choices: [
      {
        id: 'seduh_bersama',
        label: '"Tuangkan sekalian di tiga gelas di meja depan saja!"',
        reply: ['"Ide brilian! Jarang-jarang kurir, penyiar, dan teknisi duduk sejajar jam dua belas!"'],
        effects: [
          { type: 'addAffinity', customerId: 'char_sari', delta: 1 },
          { type: 'addAffinity', customerId: 'char_hendra', delta: 1 },
          { type: 'giveItem', item: 'coffeeBuff', amount: 2 },
        ],
      },
      {
        id: 'titip_salam',
        label: '"Jangan sampai dingin di motor, Raka—hati-hati di jalan."',
        reply: ['"Aman, Bang! Nih Pak Hendra sempat titip satu chip pre-amp buat stok toko."'],
        effects: [{ type: 'giveItem', item: 'icChip', amount: 1 }],
      },
    ],
    n5: [
      'Setelah termos berpindah tangan, seluruh teras terasa dua derajat lebih hangat malam itu.',
    ],
  },
  {
    id: 'cross_mira_raka',
    title: 'Kabel Panggung & Tangga Menara',
    primarySpeakerId: 'char_mira',
    secondarySpeakerId: 'char_raka',
    requiredAffinity: [
      { customerId: 'char_mira', value: 8 },
      { customerId: 'char_raka', value: 8 },
    ],
    flag: STORY_FLAGS.CROSS_MIRA_RAKA,
    n1: [
      'Mira sedang menguji colokan pedal gitarnya saat Raka mampir sambil melihat gulungan kabel di konter.',
      '"Lho, kabel speaker kosan itu yang dulu pernah ku-antar barangnya pas masih dalam kardus basah!"',
    ],
    n2: [
      'Mira menoleh cepat: "Berarti abang kurir yang menyelamatkan kotak hijau itu dari hujan deras ya?!"',
    ],
    n3: [
      'Keduanya langsung asyik membahas panjang kabel terbaik antara panggung kamar kos dan tiang pemancar.',
    ],
    choices: [
      {
        id: 'ajar_solder_dasar',
        label: '"Lain kali kalian berdua boleh belajar lilit kabel rapi di bangku bengkel."',
        reply: ['"Setuju! Daripada putus di tengah reff lagu atau di puncak menara!"'],
        effects: [
          { type: 'addAffinity', customerId: 'char_mira', delta: 1 },
          { type: 'addAffinity', customerId: 'char_raka', delta: 1 },
          { type: 'giveItem', item: 'copperWire', amount: 4 },
        ],
      },
      {
        id: 'tawarkan_kaset',
        label: '"Raka, coba dengar demo lo-fi Mira kapan-kapan pas naik shift."',
        reply: ['"Wajib itu! Cocok buat teman begadang di atas motor."'],
        effects: [{ type: 'addReputation', delta: 3 }],
      },
    ],
    n5: [
      'Percakapan hangat itu ditutup jabat tangan ringan antara musisi kamar dan kurir malam.',
    ],
  },
  {
    id: 'cross_hendra_k',
    title: 'Dua Penjaga Frekuensi Lama',
    primarySpeakerId: 'char_hendra',
    secondarySpeakerId: 'char_k',
    requiredAffinity: [
      { customerId: 'char_hendra', value: 10 },
      { customerId: 'char_k', value: 8 },
    ],
    flag: STORY_FLAGS.CROSS_HENDRA_K,
    n1: [
      'K baru hendak berbalik pergi ketika Pak Hendra masuk membawa gulungan skema lama.',
      'Langkah K terhenti satu detik. Mereka tidak berjabat tangan, hanya saling mengangguk perlahan.',
    ],
    n2: [
      'Pak Hendra berdeham pelan: "Jalur 87.9 belakangan terdengar cukup stabil menembus awan selatan."',
      'K menjawab datar namun sopan: "Hanya berkat satu penguat daya yang diperbaiki dengan hati-hati di meja ini."',
    ],
    n3: [
      'Selama satu menit penuh, kedua generasi penjelajah frekuensi berkomunikasi lewat istilah tabung dan trafo.',
    ],
    choices: [
      {
        id: 'dengarkan_diam',
        label: 'Menyipitkan mata tersenyum sambil menuang dua gelas air hangat',
        reply: ['K mengangguk kecil: "Tempat ini menemukan penjaga yang seimbang."'],
        effects: [
          { type: 'addAffinity', customerId: 'char_hendra', delta: 1 },
          { type: 'addAffinity', customerId: 'char_k', delta: 2 },
        ],
      },
      {
        id: 'catat_skema',
        label: '"Kalau butuh komponen tahan petir lagi, kabari lewat meja sini saja."',
        reply: ['Pak Hendra menaruh satu kapasitor mika langka di atas konter dengan bangga.'],
        effects: [{ type: 'giveItem', item: 'rarePart', amount: 1 }],
      },
    ],
    n5: [
      'Malam itu bengkel terasa menyimpan rahasia kecil terbaik di seluruh sisi selatan kota.',
    ],
  },
  {
    id: 'cross_sari_mira',
    title: 'Kue Subuh & Lirik Tengah Malam',
    primarySpeakerId: 'char_sari',
    secondarySpeakerId: 'char_mira',
    requiredAffinity: [
      { customerId: 'char_sari', value: 8 },
      { customerId: 'char_mira', value: 8 },
    ],
    flag: STORY_FLAGS.CROSS_SARI_MIRA,
    n1: [
      'Mira tampak menguap lelah di dekat pintu tepat saat Bu Sari masuk membawa nampan isi kue pisang.',
      '"Nah ini dia mahasiswi gitar yang jendela kosnya masih menyala jam dua pagi! Makan dulu, Nduk."',
    ],
    n2: [
      'Mira langsung terharu: "Bu Sari... maaf ya kalau suara gitaranku pernah kedengaran sampai kedai."',
      '"Malah enak didengerin sambil ngelap meja kedai, Nak! Bikin kedai nggak sepi!"',
    ],
    n3: [
      'Wangi kue pisang hangat membuat konter kecil terasa lebih mirip ruang keluarga.',
    ],
    choices: [
      {
        id: 'undang_duet',
        label: '"Kapan-kapan Mira boleh main akustik pelan di teras kedai Bu Sari!"',
        reply: ['"Ayo! Nanti Ibu siapkan teh manis seceret penuh buat anak kos!"'],
        effects: [
          { type: 'addAffinity', customerId: 'char_sari', delta: 2 },
          { type: 'addAffinity', customerId: 'char_mira', delta: 2 },
        ],
      },
      {
        id: 'bagikan_kue',
        label: '"Jangan lupa sisakan satu sudut kue buat Baut!"',
        reply: ['Bu Sari tertawa sambil memberi ekstra bonus kas syukuran kecil.'],
        effects: [{ type: 'addMoney', amount: 20_000 }],
      },
    ],
    n5: [
      'Kedai seberang dan kamar kos lantai dua kini punya jembatan persahabatan baru lewat kontermu.',
    ],
  },
  {
    id: 'cross_raka_k',
    title: 'Kompas Cuaca di Ujung Gang',
    primarySpeakerId: 'char_raka',
    secondarySpeakerId: 'char_k',
    requiredAffinity: [
      { customerId: 'char_raka', value: 10 },
      { customerId: 'char_k', value: 8 },
    ],
    flag: STORY_FLAGS.CROSS_RAKA_K,
    n1: [
      'K dan Raka sama-sama menatap barometer saku kecil yang baru selesai dikalibrasi di meja kerja.',
      'Raka: "Jadi... jalur barat bakal kena angin kencang dua jam lagi, Bang?"',
    ],
    n2: [
      'K mengangguk tipis: "Ambil jalan memutar lewat bawah jembatan tua jika membawa paket elektronik rapuh."',
    ],
    n3: [
      'Raka menyimpan rute aman itu di buku sakunya, merasa heran sekaligus berterima kasih.',
    ],
    choices: [
      {
        id: 'tambah_komponen',
        label: '"Tambahkan selubung anti-air di tas kurirmu sekalian, Rak."',
        reply: ['K menyelipkan gulungan timah & resistor cadangan buat perbaikan darurat.'],
        effects: [
          { type: 'addAffinity', customerId: 'char_raka', delta: 1 },
          { type: 'addAffinity', customerId: 'char_k', delta: 1 },
          { type: 'giveItem', item: 'resistor', amount: 3 },
        ],
      },
      {
        id: 'jaga_aman',
        label: '"Terima kasih infonya, K. Selamat bertugas hati-hati di jalan."',
        reply: ['"Sama-sama. Jaga lampu konter tetap menyala selama badai."'],
        effects: [{ type: 'addReputation', delta: 4 }],
      },
    ],
    n5: [
      'Dua pelintas malam berpisah ke arah berlawanan sambil membawa ketenangan kecil.',
    ],
  },
  {
    id: 'cross_gang_ensemble',
    title: 'Pertemuan Hujan di Depan Konter',
    primarySpeakerId: 'char_sari',
    secondarySpeakerId: 'char_mira',
    requiredAffinity: [
      { customerId: 'char_sari', value: 12 },
      { customerId: 'char_hendra', value: 10 },
      { customerId: 'char_mira', value: 10 },
      { customerId: 'char_raka', value: 10 },
    ],
    flag: STORY_FLAGS.CROSS_GANG_ENSEMBLE,
    n1: [
      'Hujan deras memaksa Bu Sari, Mira, Raka, dan Pak Hendra berteduh bersamaan tepat di teras sempit depan pintumu.',
      'Pak Hendra tersenyum melihat kerumunan akrab itu: "Lho, ini hampir seperti reuni tak terencana satu blok!"',
    ],
    n2: [
      'Bu Sari tertawa sambil menuang kopi termos, sedangkan Mira meminjam bangku konter sambil bercerita soal demo lagu barunya.',
      'Bahkan di bayangan tiang lampu ujung jalan, sosok berjas hujan gelap tampak ikut melirik tenang sebelum pergi.',
    ],
    n3: [
      'Untuk lima menit di tengah malam, bengkel kecil Midnight Solder menjadi jantung paling hangat di seluruh gang.',
    ],
    choices: [
      {
        id: 'abadikan_momen',
        label: '"Angkat gelas kopi hangat semuanya—untuk malam hujan yang bersahabat!"',
        reply: ['Semua bersorak kecil! Seluruh gang pun terasa jauh lebih ringan menghadapi minggu berikutnya.'],
        effects: [
          { type: 'addAffinity', customerId: 'char_sari', delta: 1 },
          { type: 'addAffinity', customerId: 'char_hendra', delta: 1 },
          { type: 'addAffinity', customerId: 'char_mira', delta: 1 },
          { type: 'addAffinity', customerId: 'char_raka', delta: 1 },
          { type: 'addReputation', delta: 5 },
        ],
      },
      {
        id: 'bagikan_kenangan',
        label: '"Semoga barang apa pun yang mampir di sini selalu ingat jalan pulang."',
        reply: ['Pak Hendra menaruh komponen langka peninggalan studio lama di tanganmu dengan penuh hormat.'],
        effects: [{ type: 'giveItem', item: 'rarePart', amount: 1 }],
      },
    ],
    n5: [
      'Satu per satu mereka melangkah pergi saat gerimis menipis, meninggalkan jejak hangat di konter.',
    ],
  },
];

export const MOMENTS_AND_CROSSOVERS_DIALOGUES: Record<string, DialogueNode> = {};

for (const m of MOMEN_BERSAMA_CATALOG) {
  const profile = getCustomerProfile(m.characterId);
  const n1 = `${m.id}_1`;
  const n2 = `${m.id}_2`;
  const end = `${m.id}_end`;

  MOMENTS_AND_CROSSOVERS_DIALOGUES[n1] = {
    id: n1,
    speakerId: m.characterId,
    speakerName: profile.name,
    speakerRole: profile.role,
    lines: m.n1,
    next: n2,
  };

  MOMENTS_AND_CROSSOVERS_DIALOGUES[n2] = {
    id: n2,
    speakerId: m.characterId,
    speakerName: profile.name,
    speakerRole: profile.role,
    lines: m.n2,
    choices: m.choices.map((ch) => {
      const rId = `${m.id}_r_${ch.id}`;
      MOMENTS_AND_CROSSOVERS_DIALOGUES[rId] = {
        id: rId,
        speakerId: m.characterId,
        speakerName: profile.name,
        speakerRole: profile.role,
        lines: ch.reply,
        effects: [
          ...ch.effects,
          { type: 'setFlag', flag: m.flag, value: true },
        ],
        next: end,
      };
      return {
        id: ch.id,
        label: ch.label,
        effects: [],
        next: rId,
      };
    }),
  };

  MOMENTS_AND_CROSSOVERS_DIALOGUES[end] = {
    id: end,
    speakerId: m.characterId,
    speakerName: profile.name,
    speakerRole: profile.role,
    lines: m.n4,
  };
}

for (const cr of CROSS_SCENES_CATALOG) {
  const p1 = getCustomerProfile(cr.primarySpeakerId);
  const p2 = getCustomerProfile(cr.secondarySpeakerId);
  const n1 = `${cr.id}_1`;
  const n2 = `${cr.id}_2`;
  const n3 = `${cr.id}_3`;
  const end = `${cr.id}_end`;

  MOMENTS_AND_CROSSOVERS_DIALOGUES[n1] = {
    id: n1,
    speakerId: cr.primarySpeakerId,
    speakerName: p1.name,
    speakerRole: p1.role,
    lines: cr.n1,
    next: n2,
  };

  MOMENTS_AND_CROSSOVERS_DIALOGUES[n2] = {
    id: n2,
    speakerId: cr.secondarySpeakerId,
    speakerName: p2.name,
    speakerRole: p2.role,
    lines: cr.n2,
    next: n3,
  };

  MOMENTS_AND_CROSSOVERS_DIALOGUES[n3] = {
    id: n3,
    speakerId: cr.primarySpeakerId,
    speakerName: `${p1.name} & ${p2.name}`,
    speakerRole: 'Adegan Silang Gang',
    lines: cr.n3,
    choices: cr.choices.map((ch) => {
      const rId = `${cr.id}_r_${ch.id}`;
      MOMENTS_AND_CROSSOVERS_DIALOGUES[rId] = {
        id: rId,
        speakerId: cr.primarySpeakerId,
        speakerName: `${p1.name} & ${p2.name}`,
        speakerRole: 'Adegan Silang Gang',
        lines: ch.reply,
        effects: [
          ...ch.effects,
          { type: 'setFlag', flag: cr.flag, value: true },
        ],
        next: end,
      };
      return {
        id: ch.id,
        label: ch.label,
        effects: [],
        next: rId,
      };
    }),
  };

  MOMENTS_AND_CROSSOVERS_DIALOGUES[end] = {
    id: end,
    speakerId: cr.primarySpeakerId,
    speakerName: 'Catatan Malam Gang',
    speakerRole: 'Midnight Solder',
    lines: cr.n5,
  };
}
