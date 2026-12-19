import { DEVICES } from './devices';
import { MemoryFragment } from '../types/game';

interface DeviceMemoryTuple {
  f1: { title: string; authorLabel: string; text: string };
  f2: { title: string; authorLabel: string; text: string };
  f3: { title: string; authorLabel: string; text: string; unlockHint: string };
}

const RAW_DEVICE_MEMORIES: Record<string, DeviceMemoryTuple> = {
  senter_jadul: {
    f1: {
      title: 'Teras Belakang Nenek',
      authorLabel: 'Pemilik Lama — Teras Gang Melati',
      text: 'Dulu setiap hujan mati lampu, senter ini ditaruh telentang di meja makan supaya siling dapur berubah jadi rembulan kuning.',
    },
    f2: {
      title: 'Sakelar Kuningan Baru',
      authorLabel: 'Catatan Bengkel',
      text: 'Begitu titik sakelarnya rapat lagi, sorotnya memantul rata tanpa kedip — seperti waktu aki sepeda ontel baru diisi ulang.',
    },
    f3: {
      title: 'Coretan Kapur di Tutup Baterai',
      authorLabel: 'Inisial "W.S. 1998"',
      text: 'Di balik tutup ulirnya ada catatan kapur: "Jangan dipinjamkan ke pos ronda, nanti balik tinggal gagangnya."',
      unlockHint: 'Selesaikan tantangan opsional atau gunakan komponen langka pada Senter LED Jadul.',
    },
  },
  radio_saku: {
    f1: {
      title: 'Siaran Baju Seragam',
      authorLabel: 'Anak Kos Lantai Dua',
      text: 'Pukul lima pagi, radio kecil ini selalu berdesis di samping bantal hanya untuk memastikan hari ini tidak telat upacara.',
    },
    f2: {
      title: 'Frekuensi Bebas Desis',
      authorLabel: 'Catatan Bengkel',
      text: 'Jarum tunernya berhenti persis di tengah lagu lama tanpa suara gerimis statis yang mengganggunya sejak bulan lalu.',
    },
    f3: {
      title: 'Kertas Lipat di Rumah Baterai',
      authorLabel: 'Pesan Pendengar Malam',
      text: 'Ada potongan sobekan kertas bertuliskan nomor telepon warung mi dan angka 104.7 FM yang nyaris pudar terkena keringat saku.',
      unlockHint: 'Selesaikan tantangan opsional atau gunakan komponen langka pada Radio Saku.',
    },
  },
  jam_digital: {
    f1: {
      title: 'Angka 00:00 Setiap Hujan',
      authorLabel: 'Meja Belajar Tengah Malam',
      text: 'Pemiliknya mengaku lebih sering mengira-ngira waktu dari suara tukang sekoteng daripada mempercayai layar jam ini.',
    },
    f2: {
      title: 'Tujuh Segmen Utuh',
      authorLabel: 'Catatan Bengkel',
      text: 'Ketujuh batang angkanya kini menyala terang dan memori cadangannya menahan waktu melewati jeda pemadaman.',
    },
    f3: {
      title: 'Alarm Pukul 03:15',
      authorLabel: 'Pengatur Alarm Lama',
      text: 'Di memori chip-nya tersimpan setelan alarm harian 03:15 — bukan buat sahur, melainkan jadwal membalik adonan kue basah.',
      unlockHint: 'Selesaikan tantangan opsional atau pasang komponen langka pada Jam Digital Meja.',
    },
  },
  kipas_mini: {
    f1: {
      title: 'Ritual Tepuk Pelan',
      authorLabel: 'Penjaga Toko Buku',
      text: 'Baling-balingnya selalu minta ditepuk dua kali dari samping sebelum mau berputar menghalau pengap bulan Oktober.',
    },
    f2: {
      title: 'Putaran Hening',
      authorLabel: 'Catatan Bengkel',
      text: 'Kini sakelar level satu langsung membawa angin sejuk tanpa bunyi geretak dinamo yang bikin ngantuk buyar.',
    },
    f3: {
      title: 'Stiker Bintang Pudar',
      authorLabel: 'Bekas Kado Wisuda',
      text: 'Di balik jaring pelindung belakang menempel stiker kecil: "Biar skripsi nggak ikut panas kepala."',
      unlockHint: 'Temukan lewat tantangan opsional atau komponen langka pada Kipas Mini Ngambek.',
    },
  },
  senter_tahan_banting: {
    f1: {
      title: 'Penjaga Pos Gang',
      authorLabel: 'Pak RT Shift Malam',
      text: 'Pernah jatuh dua kali ke selokan saat banjir kecil, tetap menyala meski harus diganjal karet gelang di lehernya.',
    },
    f2: {
      title: 'Kedap Air Kembali',
      authorLabel: 'Catatan Bengkel',
      text: 'Gasket karetnya bersih dari kerak lumpur dan sakelar tekan berbunyi mantap menembus hujan deras.',
    },
    f3: {
      title: 'Kode Ketukan Bambu',
      authorLabel: 'Catatan Pos Ronda',
      text: 'Pada gagang karetnya terukir garis kecil tiga-tiga — pengingat sinyal keliling jam dua malam biar warga tahu semua aman.',
      unlockHint: 'Buka dengan tantangan opsional atau komponen langka pada Senter Tahan Banting.',
    },
  },
  walkman: {
    f1: {
      title: 'Pita Kusut Pensil',
      authorLabel: 'Penumpang Kereta Ekonomi',
      text: 'Sebuah pensil kayu tua selalu disimpan bersama kaset di tas selempang, siap menggulung pita kusut setiap peron berganti.',
    },
    f2: {
      title: 'Kecepatan Pita Stabil',
      authorLabel: 'Catatan Bengkel',
      text: 'Sabuk karetnya pas kencangnya; suara vokal tidak lagi mendayu turun seperti kaset kepanasan.',
    },
    f3: {
      title: 'Mixtape Sisi B',
      authorLabel: 'Tulisan Spidol Biru',
      text: 'Saat casing ditutup kembali, teringat label kaset kosong yang sering tertinggal di dalamnya: "Untuk jalan pulang pas gerimis."',
      unlockHint: 'Buka melalui tantangan opsional atau komponen langka pada Walkman Kaset.',
    },
  },
  game_handheld: {
    f1: {
      title: 'Layar Hijau di Bawah Selimut',
      authorLabel: 'Kakak Beradik 2001',
      text: 'Tombol A-nya paling aus karena dulu dipakai bergantian menunggu ayah pulang kerja sambil menebak skor tertinggi.',
    },
    f2: {
      title: 'Kontras Layar Tajam',
      authorLabel: 'Catatan Bengkel',
      text: 'Semua piksel monokromnya kembali tegas dan tombol arah merespons ringan tanpa perlu ditekan sekuat tenaga.',
    },
    f3: {
      title: 'Baterai Bekas Berkarat',
      authorLabel: 'Isi Laci Lemari',
      text: 'Pemiliknya menitipkan pesan lucu: kalau nyala, jangan hapus rekor "ADI 99400" yang tersisa di kartrid tua.',
      unlockHint: 'Tuntaskan tantangan opsional atau pasang komponen langka pada Game Handheld.',
    },
  },
  pager: {
    f1: {
      title: 'Kode Angka 143',
      authorLabel: 'Dokter Jaga Puskesmas',
      text: 'Dulu setiap getar di pinggang berarti harus berlari mencari telepon koin terdekat sambil meminjam payung satpam.',
    },
    f2: {
      title: 'Layar Pesan Terbaca',
      authorLabel: 'Catatan Bengkel',
      text: 'Layar hijau pucatnya menampilkan baris karakter jernih lagi, dan bunyi bip panggilan terdengar renyah.',
    },
    f3: {
      title: 'Pesan Tersimpan Terakhir',
      authorLabel: 'Arsip Memori Pager',
      text: 'Di memori terakhir masih tertinggal satu baris singkat dari tahun 99: "PULANG BAWA MARTABAK KACANG."',
      unlockHint: 'Selesaikan tantangan opsional atau komponen langka pada Pager Malam.',
    },
  },
  blender: {
    f1: {
      title: 'Sambal Tengah Malam',
      authorLabel: 'Dapur Kontrakan',
      text: 'Suaranya cukup keras untuk membangunkan tetangga, tapi justru itu penanda besok pagi ada sarapan soto buatan ibu.',
    },
    f2: {
      title: 'Motor Bertenaga Halus',
      authorLabel: 'Catatan Bengkel',
      text: 'Tidak ada lagi bau hangus dari lilitan atau percikan sikat karbon saat putaran pindah ke kecepatan tinggi.',
    },
    f3: {
      title: 'Tanda Ukur Spidol',
      authorLabel: 'Resep Rahasia',
      text: 'Pada kaki tabungnya ada garis spidol tipis bertuliskan "Takaran Jus Jambu Malam Minggu" yang hampir terhapus sabun.',
      unlockHint: 'Buka dengan tantangan opsional atau komponen langka pada Blender Dapur.',
    },
  },
  radio_tabung: {
    f1: {
      title: 'Menunggu Tabung Hangat',
      authorLabel: 'Ruang Tamu Kayu Jati',
      text: 'Butuh tiga puluh detik penuh sebelum filamen jingganya membara dan suara keroncong menyebar di ruang tamu tua.',
    },
    f2: {
      title: 'Pendar Oranye Sempurna',
      authorLabel: 'Catatan Bengkel',
      text: 'Pijar tabungnya rata dan hangat; suara bass kayu kembali bulat seolah penyanyinya berdiri di sudut ruangan.',
    },
    f3: {
      title: 'Skema Kertas Menguning',
      authorLabel: 'Teknisi Tahun 1976',
      text: 'Tertempel rapi di dinding dalam lemari kayu: bagan diagram asli dengan tulisan tangan "Diganti elko Philips, Mei 76".',
      unlockHint: 'Buka lewat tantangan opsional atau komponen langka pada Radio Tabung Antik.',
    },
  },
  mini_synth: {
    f1: {
      title: 'Kunci Plastik Menempel',
      authorLabel: 'Musisi Kamar Loteng',
      text: 'Pernah ketumpahan teh manis waktu mencari progresi akord jam dua pagi, tapi justru dari situ lahir lagu pembuka demo.',
    },
    f2: {
      title: 'Gelombang Gigi Gergaji Jernih',
      authorLabel: 'Catatan Bengkel',
      text: 'Filter resonansinya bersih menyapu frekuensi tanpa letupan statis ketika kenop diputar cepat.',
    },
    f3: {
      title: 'Preset Nomor Empat',
      authorLabel: 'Catatan Pita Kertas',
      text: 'Di bawah alas tuts terselip potongan kertas berisi setelan kenop: "Suara Hujan Di Atap Seng."',
      unlockHint: 'Raih melalui tantangan opsional atau komponen langka pada Mini Synth Analog.',
    },
  },
  crt_portable: {
    f1: {
      title: 'Bulu Kucing di Layar Cembung',
      authorLabel: 'Penjaga Kios Kopi',
      text: 'Dulu sering disentuh ujung jari hanya untuk merasakan sengatan listrik statis kecil saat acara bola tengah malam usai.',
    },
    f2: {
      title: 'Garis Scan Lurus Sempurna',
      authorLabel: 'Catatan Bengkel',
      text: 'Sinkronisasi vertikalnya mengunci tegak tanpa gambar bergulung, mengembalikan warna fosfor hangat khas layar kaca.',
    },
    f3: {
      title: 'Antena Gantungan Baju',
      authorLabel: 'Kenangan Piala Dunia 2002',
      text: 'Soket antenanya masih menyimpan lilitan kawat tembaga bekas gantungan baju aluminium agar siaran tidak bersemut.',
      unlockHint: 'Buka dengan tantangan opsional atau komponen langka pada CRT Portable.',
    },
  },
  kamera_film: {
    f1: {
      title: 'Tiga Puluh Enam Bingkai',
      authorLabel: 'Pelancong Stasiun Lama',
      text: 'Tidak pernah bisa meninjau ulang hasil jepretan — pemiliknya baru tahu siapa yang memejamkan mata dua minggu kemudian.',
    },
    f2: {
      title: 'Klik Rana Presisi',
      authorLabel: 'Catatan Bengkel',
      text: 'Pengukur cahayanya kembali responsif dan tirai rana menutup tepat seperlima ratus detik tanpa nyangkut.',
    },
    f3: {
      title: 'Catatan Gulungan Ke-14',
      authorLabel: 'Saku Tas Kanvas',
      text: 'Pada jendela pengingat film belakang terpasang sobekan tutup kotak ISO 400 bertuliskan "Foto wisuda + gerimis stasiun."',
      unlockHint: 'Selesaikan tantangan opsional atau gunakan komponen langka pada Kamera Film Otomatis.',
    },
  },
  jam_dinding_neon: {
    f1: {
      title: 'Detak Kedai Bu Sari',
      authorLabel: 'Bu Sari — Seberang Jalan',
      text: 'Tamu kedai selalu menengok jam ini tiap lima menit kalau hujan tak kunjung reda, berharap ojek terakhir belum pulang.',
    },
    f2: {
      title: 'Lingkar Neon Hangat',
      authorLabel: 'Catatan Bengkel',
      text: 'Cahaya kuningnya memantul ramah pada dinding kayu kedai, tanpa dengung balast yang biasanya membuat telinga pegal.',
    },
    f3: {
      title: 'Tanda Paku Bengkok',
      authorLabel: 'Sejarah Kedai 24 Jam',
      text: 'Di balik bodi logamnya ada tiga bekas goresan paku — tanda tiga kali pindah tembok sebelum kedai akhirnya menetap di gang ini.',
      unlockHint: 'Buka via tantangan opsional atau komponen langka pada Jam Dinding Neon.',
    },
  },
  senter_led_industri: {
    f1: {
      title: 'Sorot Menara Hujan',
      authorLabel: 'Raka — Teknisi Menara',
      text: 'Kalau angin di atas boks pemancar terlalu kencang, cahaya senter ini satu-satunya cara memberi kode ke rekan di bawah.',
    },
    f2: {
      title: 'Driver Arus Kokoh',
      authorLabel: 'Catatan Bengkel',
      text: 'Solderan papan dayanya padat mengunci pendingin aluminium; nyala penuh tak lagi meredup ketika diguncang.',
    },
    f3: {
      title: 'Nomor Proyek Cat Putih',
      authorLabel: 'Label Stensil Raka',
      text: 'Pada ekor gagangnya tertulis "SEKTOR-4B" dengan cat korektor — wilayah menara paling jauh di pinggiran kota.',
      unlockHint: 'Selesaikan tantangan opsional atau komponen langka pada Senter LED Industri.',
    },
  },
  tape_recorder_k: {
    f1: {
      title: 'Putaran Tanpa Nama',
      authorLabel: 'Penitip Misterius "K"',
      text: 'Tidak ada nama penyanyi pada cangkangnya; hanya dua detik suara pintu berderit sebelum rekaman berhenti.',
    },
    f2: {
      title: 'Kepala Pita Terkalibrasi',
      authorLabel: 'Catatan Bengkel',
      text: 'Pergerakan kapstan halus nyaris tak bersuara — cukup siap memutar apa pun tanpa memutus sehelai pita pun.',
    },
    f3: {
      title: 'Sisa Stiker Kertas Robek',
      authorLabel: 'Arsip Tahun Tak Dikenal',
      text: 'Di sudut tutup baterai tersisa seperempat huruf stempel merah yang buram, seolah pemiliknya sengaja menghormati batas rahasia.',
      unlockHint: 'Tuntaskan tantangan opsional atau pasang komponen langka pada Tape Recorder Tanpa Label.',
    },
  },
  mesin_giling_kopi: {
    f1: {
      title: 'Aroma Pukul Dua Pagi',
      authorLabel: 'Bu Sari — Kedai Seberang',
      text: 'Setiap gilingan kedua selalu membuat wangi robusta merembes lewat sela pintu hingga ke meja kerja bengkel sebelah.',
    },
    f2: {
      title: 'Gigi Baja Seimbang',
      authorLabel: 'Catatan Bengkel',
      text: 'Kapasitor start-nya sigap mengangkat beban biji sangrai keras tanpa pernah membuat motor berdengung tertahan.',
    },
    f3: {
      title: 'Biji Kopi Terselip',
      authorLabel: 'Sisa Sangrai Pertama',
      text: 'Di celah dudukan motor terselip dua butir kopi gosong dari hari pembukaan kedai enam tahun yang lalu.',
      unlockHint: 'Buka dengan tantangan opsional atau komponen langka pada Mesin Penggiling Kopi.',
    },
  },
  pedal_efek_gitar: {
    f1: {
      title: 'Lampu Merah Panggung Kecil',
      authorLabel: 'Mira — Kamar Kos Nomor 7',
      text: 'Saat lampu kecil ini menyala, suara gitar murahan pun terasa seperti mengisi panggung festival hujan.',
    },
    f2: {
      title: 'Nada Hangat Tanpa Dengung',
      authorLabel: 'Catatan Bengkel',
      text: 'Ground-nya bersih total; gema delay menyapu lembut tanpa bunyi "tek" keras ketika sakelar besi diinjak.',
    },
    f3: {
      title: 'Plester di Bawah Sakelar',
      authorLabel: 'Catatan Lagu Pertama',
      text: 'Di alas karetnya menempel plester kain bertuliskan urutan lagu pertama yang berhasil Mira rekam semalam suntuk.',
      unlockHint: 'Buka dengan tantangan opsional atau komponen langka pada Pedal Efek Gitar.',
    },
  },
  dekoder_sinyal: {
    f1: {
      title: 'Kotak Penjaga Frekuensi',
      authorLabel: 'Pak Hendra — Ruang Dengar',
      text: 'Dulu diletakkan tepat di atas meja penyiar agar pembacaan sinyal tetap tenang meski badai petir lewat di atas atap seng.',
    },
    f2: {
      title: 'Kunci Fase Sempurna',
      authorLabel: 'Catatan Bengkel',
      text: 'Jarum indikator sinyalnya berdiri tegak tanpa getar di osiloskop; siaran lama tak pernah sejelas ini sebelumnya.',
    },
    f3: {
      title: 'Catatan Tanggal Siaran Terakhir',
      authorLabel: 'Arsip Studio RRI Lokal',
      text: 'Di bagian dalam pelat penutup terdapat tanda tangan teknisi siaran disertai tanggal penutupan studio 1994.',
      unlockHint: 'Buka lewat tantangan opsional atau komponen langka pada Dekoder Sinyal Analog.',
    },
  },
  timbangan_digital: {
    f1: {
      title: 'Takaran Pas Tak Pernah Pelit',
      authorLabel: 'Bu Sari — Rak Kopi',
      text: 'Bu Sari mengaku lebih sering menambahkan setengah sendok ekstra daripada membiarkan angka layar turun satu gram.',
    },
    f2: {
      title: 'Sensor Beban Stabil',
      authorLabel: 'Catatan Bengkel',
      text: 'Angka gramnya diam tenang saat cangkir diletakkan; tidak lagi melompat liar karena kelembapan uap kopi.',
    },
    f3: {
      title: 'Goresan Nomor Seri Lama',
      authorLabel: 'Bekas Pasar Pagi',
      text: 'Di balik baki baja ada cap toko peralatan dapur tua yang tutup dua dekade silam — saksi setia tiap pagi.',
      unlockHint: 'Tuntaskan tantangan opsional atau pasang komponen langka pada Timbangan Digital.',
    },
  },
  gps_handheld: {
    f1: {
      title: 'Penunjuk Arah Kabut',
      authorLabel: 'Raka — Rute Menara Utara',
      text: 'Kompasnya sering berputar bingung kalau hujan lebat menutup bukit, membuat Raka hapal nama setiap warung kopi di lereng.',
    },
    f2: {
      title: 'Penguncian Satelit Cepat',
      authorLabel: 'Catatan Bengkel',
      text: 'Jalur antenanya tersambung rapi tanpa hambatan; peta monokromnya menampilkan koordinat mantap dalam sekejap.',
    },
    f3: {
      title: 'Titik Koordinat Favorit',
      authorLabel: 'Waypoint "TEH PANAS"',
      text: 'Satu-satunya titik tersimpan di luar daftar menara bernama "TEH PANAS", berkoordinat tepat di gang bengkel ini.',
      unlockHint: 'Selesaikan tantangan opsional atau komponen langka pada GPS Handheld.',
    },
  },
  pemancar_fm: {
    f1: {
      title: 'Siaran Lima Ratus Meter',
      authorLabel: 'Pak Hendra — Siaran Lingkungan',
      text: 'Jangkauannya mungkin hanya dua blok gang, namun cukup untuk menemani mereka yang masih terjaga di balik tirai hujan.',
    },
    f2: {
      title: 'Modulasi Bersih & Hangat',
      authorLabel: 'Catatan Bengkel',
      text: 'Gelombang pembawanya rapi tepat di titik tengah osiloskop; lagu pelan mengalir tanpa bocor ke saluran sebelah.',
    },
    f3: {
      title: 'Pesan Pembuka Siaran',
      authorLabel: 'Kertas Catatan Pak Hendra',
      text: 'Terlipat di dekat trafo kecil: "Kalau ada yang dengar jam satu malam, semoga kopimu masih hangat."',
      unlockHint: 'Raih via tantangan opsional atau komponen langka pada Pemancar Mini FM.',
    },
  },
  hard_drive_tua: {
    f1: {
      title: 'Desing Piringan Tahun 2004',
      authorLabel: 'Pelanggan Lama Kota Ini',
      text: 'Di dalamnya tersimpan foto acara perpisahan beresolusi rendah dan daftar lagu yang dulu butuh tiga jam untuk diunduh.',
    },
    f2: {
      title: 'Putaran Spindle Hening',
      authorLabel: 'Catatan Bengkel',
      text: 'Kepala bacanya tak lagi mengetuk bingkai; seluruh arsip tua terbaca mulus tanpa satu pun sektor gagal baru.',
    },
    f3: {
      title: 'Folder "Jangan Dihapus"',
      authorLabel: 'Label Bakti Data',
      text: 'Pemilik sebelumnya sempat menempelkan isolasi kertas bertuliskan "Surat Untuk Aku Lima Tahun Lagi" tepat di papan kontrolnya.',
      unlockHint: 'Buka dengan tantangan opsional atau komponen langka pada Hard Drive / Modul Memori Tua.',
    },
  },
  jam_kuku_antik: {
    f1: {
      title: 'Detak Pukul Tujuh',
      authorLabel: 'Kakek Pemilik Jam',
      text: 'Dulu burung kayunya selalu keluar tiap cucu pulang sekolah. Kini bunyinya bukan "kuk-kuk", melainkan "krek-hengg" yang jujur.',
    },
    f2: {
      title: 'Roda Gigi Senyap',
      authorLabel: 'Catatan Bengkel',
      text: 'Seluruh gir kembali berputar presisi; jarum pendek dan panjang akhirnya sepakat menuju angka dua belas.',
    },
    f3: {
      title: 'Inisial di Pintu Burung',
      authorLabel: 'Ukir Kayu Kecil',
      text: 'Di balik daun pintu burung terdapat coretan kapur: "Jangan telat makan siang lagi, Nak — Ibu 1998."',
      unlockHint: 'Buka lewat tantangan opsional atau komponen langka pada Jam Beko Mekanik Mini.',
    },
  },
  lampu_lava_retro: {
    f1: {
      title: 'Lilin Oranye Jam Dua Malam',
      authorLabel: 'Mahasiswa Arsitektur',
      text: 'Katanya gelembung lilin itu satu-satunya hal yang bergerak pelan saat deadline gambar teknik menuntut serba cepat.',
    },
    f2: {
      title: 'Cahaya Pemanas Seimbang',
      authorLabel: 'Catatan Bengkel',
      text: 'Sekring baru menjaga suhu pas; lilin naik turun anggun tanpa kepanasan di leher botol kaca.',
    },
    f3: {
      title: 'Resep Kopi di Dasar Dudukan',
      authorLabel: 'Stiker Bawah',
      text: 'Tertempel stiker pudar: "Jika lampu ini mati, tandanya sudah saatnya tidur, bukan tambah kopi."',
      unlockHint: 'Buka lewat tantangan opsional atau komponen langka pada Lampu Lava Retro.',
    },
  },
  mesin_jahit_mini: {
    f1: {
      title: 'Jahitan Seragam Sekolah',
      authorLabel: 'Penjahit Sudut Gang',
      text: 'Mesin kecil ini menambal ratusan saku celana anak sekolah yang pulang terlalu riuh dari lapangan becek.',
    },
    f2: {
      title: 'Jarum Stabil Tanpa Selip',
      authorLabel: 'Catatan Bengkel',
      text: 'Sabuk karet dan kopling menggigit halus; ritme tusukannya rapat dan rata seperti detak jantung tenang.',
    },
    f3: {
      title: 'Benang Sisa Warna Cyan',
      authorLabel: 'Gulungan Dalam',
      text: 'Terselip gulungan benang kecil yang dulu dipakai menjahit tirai pintu pertama kali bengkel ini buka.',
      unlockHint: 'Buka lewat tantangan opsional atau komponen langka pada Mesin Jahit Meja Mini.',
    },
  },
  kalkulator_tabung: {
    f1: {
      title: 'Pendar Hijau Toko Kelontong',
      authorLabel: 'Kasir Pasar Pagi',
      text: 'Angka delapan pendar hijaunya selalu menghibur tiap malam saat merekap nota hutang kerupuk dan minyak goreng.',
    },
    f2: {
      title: 'Layar VFD Terang Utuh',
      authorLabel: 'Catatan Bengkel',
      text: 'Semua segmen menyala serempak dan keypad empuk tanpa ketukan ganda.',
    },
    f3: {
      title: 'Angka Favorit di Memori M+',
      authorLabel: 'Catatan Dalam Tutup',
      text: 'Di dalam tutup baterai tertempel nomor telepon rumah lama dengan pesan: "Telepon Ibu kalau hujan deras."',
      unlockHint: 'Buka lewat tantangan opsional atau komponen langka pada Kalkulator Meja Hijau.',
    },
  },
  radio_mobil_tua: {
    f1: {
      title: 'Teman Tol Tengah Malam',
      authorLabel: 'Sopir Truk Lintas Kota',
      text: 'Saat jalanan luar kota gelap gulita, hanya radio ini dan kaset campursari lusuh yang bikin mata tetap terbuka.',
    },
    f2: {
      title: 'Bebas Derau Busi',
      authorLabel: 'Catatan Bengkel',
      text: 'Filter pengapian redam sempurna; suara penyiar jernih tanpa suara berdesing mengikuti putaran mesin.',
    },
    f3: {
      title: 'Koin Lima Ratus Terjepit',
      authorLabel: 'Slot Kaset Dalam',
      text: 'Ditemukan koin logam lama di celah mekanik kaset—konon jadi jimat keberuntungan agar tidak mogok di tanjakan.',
      unlockHint: 'Buka lewat tantangan opsional atau komponen langka pada Radio Tape Mobil Klasik.',
    },
  },
  pemutar_piringan: {
    f1: {
      title: 'Putaran 33 RPM Malam Hujan',
      authorLabel: 'Kolektor Vinil Tua',
      text: 'Ada hangat tersendiri dari suara jarum menyentuh piringan hitam yang tidak pernah bisa ditiru berkas digital.',
    },
    f2: {
      title: 'Nada Hangat Tabung Preamp',
      authorLabel: 'Catatan Bengkel',
      text: 'Kecepatan platter terkunci sempurna tanpa goyang, dan suara preamp tabung mengalun empuk.',
    },
    f3: {
      title: 'Catatan di Bawah Karet Platter',
      authorLabel: 'Kartu Kecil',
      text: 'Kartu pos bertuliskan: "Putar sisi B di hari kau paling lelah; lagu ke-3 selalu menunggu."',
      unlockHint: 'Buka lewat tantangan opsional atau komponen langka pada Turntable Piringan Hitam.',
    },
  },
  proyektor_slide: {
    f1: {
      title: 'Dinding Putih Ruang Tamu',
      authorLabel: 'Keluarga Pemilik Proyektor',
      text: 'Dulu setiap lebaran sepuluh orang berdesakan di karpet menonton foto liburan tahun sembilan puluhan di dinding ruang tamu.',
    },
    f2: {
      title: 'Sorot Lensa Jernih',
      authorLabel: 'Catatan Bengkel',
      text: 'Kapasitor aman, IC slide responsif, dan cahaya menembus optik bersih tanpa bayangan kabut.',
    },
    f3: {
      title: 'Satu Slide Tertinggal di Rel',
      authorLabel: 'Bingkai Plastik No. 14',
      text: 'Tertinggal satu bingkai foto bengkel tua yang lampunya menyala sendirian di tengah gang saat hujan deras.',
      unlockHint: 'Buka lewat tantangan opsional atau komponen langka pada Proyektor Slide Keluarga.',
    },
  },
};

export const EXTRA_SPECIAL_MEMORIES: readonly MemoryFragment[] = [
  { id: 'mem_f10_01', deviceId: 'senter_jadul', orderIndex: 3, title: 'Senter Patroli Gang Selatan', authorLabel: 'Arsip Pos Ronda', text: 'Pernah dipakai menyinari jalan mencari anak kucing tersesat di got dekat taman, dan malam itu berakhir hangat di teras rumah Pak RT.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_02', deviceId: 'radio_saku', orderIndex: 3, title: 'Siaran Bola di Kursi Tukang Cukur', authorLabel: 'Pendengar Setia Gang', text: 'Setiap minggu sore empat orang mengelilingi kursi cukur hanya untuk mendengarkan komentar pertandingan lewat speaker dua inci ini.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_03', deviceId: 'jam_digital', orderIndex: 3, title: 'Layar Redup Pukul Tiga', authorLabel: 'Meja Tukang Roti', text: 'Angka merahnya menandai saat ragi di baskom aluminium mulai naik dan hujan di jendela pelan-pelan reda.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_04', deviceId: 'kipas_mini', orderIndex: 3, title: 'Angin Kencang untuk Cat Akrilik', authorLabel: 'Seniman Poster Kios', text: 'Baling-baling biru ini dulu diletakkan di depan spanduk toko kelontong supaya cat emasnya kering sebelum subuh.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_05', deviceId: 'walkman', orderIndex: 3, title: 'Sisi B Penuh Rekaman Hujan', authorLabel: 'Penumpang Kereta Malam', text: 'Ternyata pemilik sebelumnya sengaja menyisakan lima menit kosong di akhir kaset hanya untuk merekam bunyi stasiun saat hujan.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_06', deviceId: 'blender', orderIndex: 3, title: 'Smoothie Mangga Hari Minggu', authorLabel: 'Dapur Kedai Bu Sari', text: 'Suara motornya yang menderu kencang sempat jadi alarm resmi tanda Bu Sari siap menyapa pelanggan pertama.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_07', deviceId: 'tape_recorder_k', orderIndex: 3, title: 'Tombol Rekam yang Dilakban', authorLabel: 'Studio Loteng 1994', text: 'Selembar selotip kertas di atas tombol REC menyimpan kenangan rekaman kaset ulang tahun kakak yang nyaris tertimpa lagu dangdut.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_08', deviceId: 'radio_tabung', orderIndex: 3, title: 'Kaca Hangat di Ruang Jahit', authorLabel: 'Nenek Pembuat Kebaya', text: 'Lampu jingga di dalam kotak kayunya bukan cuma menyiarkan lagu keroncong—kadang cukup membuat tangan tua tetap merasa ditemani.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_09', deviceId: 'crt_portable', orderIndex: 3, title: 'Semut Putih Jam Satu Pagi', authorLabel: 'Antena Kertas Aluminium', text: 'Dulu ujung antenanya pernah dililit bungkus rokok supaya tayangan film tengah malam tidak berkedip waktu angin berhembus.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_10', deviceId: 'game_handheld', orderIndex: 3, title: 'Skor Tertinggi di Ruang Tunggu', authorLabel: 'Kakak Adik Kosan', text: 'Permainan puzzle balok di layar hijaunya menyelamatkan dua bersaudara dari bosan tiga jam menunggu kereta telat saat hujan.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_11', deviceId: 'kamera_film', orderIndex: 3, title: 'Bingkai ke-36 yang Dihemat', authorLabel: 'Pemburu Senja Gang', text: 'Selalu tersisa satu foto terakhir di rol film yang disimpan berbulan-bulan menunggu momen keluarga kumpul lengkap.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_12', deviceId: 'lampu_lava_retro', orderIndex: 3, title: 'Lingkar Kuning Buku Catatan', authorLabel: 'Mahasiswa Tahun Akhir', text: 'Di bawah tudung logam hijau ini tersimpan ratusan coretan rumus yang entah bagaimana selesai sebelum wisuda.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_13', deviceId: 'mini_synth', orderIndex: 3, title: 'Bass Pelan di Teras Sore', authorLabel: 'Musisi Jalanan Gang', text: 'Mira sering menyambungkan pedal gitar kecil ke speaker ini setiap latihan akustik di luar kedai.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_14', deviceId: 'radio_mobil_tua', orderIndex: 3, title: 'Siaran Mudik Jalur Selatan', authorLabel: 'Sopir Truk Malam', text: 'Di antara bunyi mesin diesel, radio mobil ini jadi kompas waktu terbaik sepanjang rute berliku.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_15', deviceId: 'pemutar_piringan', orderIndex: 3, title: 'Sampul Vinil Tepi Aus', authorLabel: 'Arsip Pribadi Pak Hendra', text: 'Sudut sampul kartonnya agak terkelupas karena terlalu sering dipinjam antar sesama penggemar jazz tua.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_16', deviceId: 'proyektor_slide', orderIndex: 3, title: 'Bayangan Jari di Tembok', authorLabel: 'Malam Lampu Padam', text: 'Sebelum slide foto dipasang, anak-anak sering bermain bayangan kelinci dan burung di depan cahaya proyektor.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_17', deviceId: 'senter_jadul', orderIndex: 3, title: 'Karet Pengaman Baut', authorLabel: 'Catatan Bengkel', text: 'Si Baut pernah mengejar pantulan senter ini melintasi dua rak komponen sebelum jatuh tertidur sendiri.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_18', deviceId: 'radio_saku', orderIndex: 3, title: 'Antena Teleskopik Bengkok', authorLabel: 'Penjaga Toko Buku', text: 'Ujung antenanya sedikit miring karena pernah dipakai menunjuk rak buku tertinggi tanpa bangku.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_19', deviceId: 'jam_digital', orderIndex: 3, title: 'Detik Tanpa Suara', authorLabel: 'Perpustakaan Mini', text: 'Angka tujuh segmen dipilih karena pemiliknya ingin melihat waktu tanpa bunyi detak jarum sama sekali.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_20', deviceId: 'walkman', orderIndex: 3, title: 'Busa Earphone Warna Jingga', authorLabel: 'Anak Kuliah 1996', text: 'Busanya sudah diganti empat kali dengan warna oranye terang supaya tidak gampang terselip di tas ransel.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_21', deviceId: 'blender', orderIndex: 3, title: 'Santan Pagi Pasar Subuh', authorLabel: 'Tukang Kue Basah', text: 'Pisau bajanya sudah mengolah ribuan butir kelapa sebelum akhirnya butuh kapasitor starter baru malam ini.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_22', deviceId: 'tape_recorder_k', orderIndex: 3, title: 'Jarum VU Menari Pelan', authorLabel: 'Penghuni Loteng Utara', text: 'Cahaya kuning pada jarum pengukur desibel tetap mempesona setiap kali rekaman kaset lama diputar ulang.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_23', deviceId: 'radio_tabung', orderIndex: 3, title: 'Bau Hangat Bakelit Tua', authorLabel: 'Ruang Tamu Kakek', text: 'Begitu kotak kayunya mulai panas lima menit, seisi ruang tengah langsung tahu acara lagu nostalgia dimulai.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_24', deviceId: 'crt_portable', orderIndex: 3, title: 'Tombol Putar VHF yang Berat', authorLabel: 'Pemilik Kosan Lama', text: 'Suara *klok-klok* keras setiap ganti saluran televisi memberi kepastian mekanik yang tidak pernah bohong.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_25', deviceId: 'game_handheld', orderIndex: 3, title: 'Baterai Pinjaman Remote TV', authorLabel: 'Pelajar SMP 2001', text: 'Dua baterai AA di dalamnya berpindah pulang-pergi antara remote ruang keluarga dan konsol mini ini setiap malam minggu.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_26', deviceId: 'kamera_film', orderIndex: 3, title: 'Catatan Tangan di Tas Kulit', authorLabel: 'Jurnalis Lokal', text: 'Di dasar tas kameranya terselip tabel kecepatan rana tulisan tangan agar tidak ragu memotret saat mendung.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_27', deviceId: 'lampu_lava_retro', orderIndex: 3, title: 'Engsel Pegas yang Setia', authorLabel: 'Arsitek Pensiunan', text: 'Lengan besinya ditekuk ratusan kali menyorot cetak biru, namun tak pernah melorot sedikit pun setelah bautnya dirawat.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_28', deviceId: 'mini_synth', orderIndex: 3, title: 'Lagu Penutup Kedai Malam', authorLabel: 'Kawan Lama Gang', text: 'Saat kursi sudah dibalik di atas meja kedai, speaker ini memutar satu lagu terakhir sebelum lampu dimatikan.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_29', deviceId: 'pemutar_piringan', orderIndex: 3, title: 'Piringan Retak Hampir Utuh', authorLabel: 'Kolektor Ujung Jalan', text: 'Lagu pembuka di sisi A punya dua klik kecil setiap delapan detik—persis di situ seluruh keluarga selalu ikut bertepuk tangan.', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  { id: 'mem_f10_30', deviceId: 'proyektor_slide', orderIndex: 3, title: 'Bungkus Kertas Slide Tahun 1992', authorLabel: 'Kelompok Foto Kota', text: 'Tertulis dengan pena biru rapi: "Lampu bengkel gang selatan saat gerimis pertama bulan November."', unlockHint: 'Terbuka lewat Momen Bersama, Warga Tetap, atau Suasana Nyaman.', triggerType: 'SECRET' },
  // Fase 12: 30 Fragmen Kenangan Kasus Misteri ("Berkas Gang" — 24 standar + 6 Kasus Dingin)
  { id: 'mem_case_01_senter', deviceId: 'senter_jadul', orderIndex: 3, title: 'Uji Angin di Ambang Gardu', authorLabel: 'Arsip Kasus · Pak Darma', text: 'Senter tua itu hanya menguji kesabaran udara dingin pos ronda sebelum timah kecil di cincin negatifnya kembali bersatu.', unlockHint: 'Tuntaskan kasus "Senter Pos Ronda yang Pilih-Pilih Waktu".', triggerType: 'SECRET' },
  { id: 'mem_case_02_radio', deviceId: 'radio_saku', orderIndex: 3, title: 'Dua Menit Menuju Subuh', authorLabel: 'Arsip Kasus · Mbak Rina', text: 'Siaran dangdut pagi di warung berhenti terdengar seperti peluit ketel begitu dua kapasitor tua diganti tanpa ragu.', unlockHint: 'Tuntaskan kasus "Radio Saku dengan Bunyi Siulan Hantu".', triggerType: 'SECRET' },
  { id: 'mem_case_03_dekoder', deviceId: 'dekoder_sinyal', orderIndex: 3, title: 'Selotip Kertas di Kaki Konektor', authorLabel: 'Arsip Kasus · Pak Hendrik', text: 'Bukan salah pasang sang pemilik, melainkan garam hujan yang merangkak diam-diam di sela kaki PCB.', unlockHint: 'Tuntaskan kasus "Dekoder Sinyal yang Nyetrum Tipis Tiap Mendung".', triggerType: 'SECRET' },
  { id: 'mem_case_04_jam', deviceId: 'jam_digital', orderIndex: 3, title: 'Kedipan Listrik Jam Satu Pagi', authorLabel: 'Arsip Kasus · Tania', text: 'Jam kos yang terus kembali ke 00:00 itu cuma butuh koin penyangga memori baru agar sanggup mengingat pagi.', unlockHint: 'Tuntaskan kasus "Jam Meja yang Berhenti Persis Pukul Dua".', triggerType: 'SECRET' },
  { id: 'mem_case_05_kipas', deviceId: 'kipas_mini', orderIndex: 3, title: 'Tekukan Leher Lemari Bumbu', authorLabel: 'Arsip Kasus · Mbak Rina', text: 'Serabut kabel di balik selongsong karetnya mengajarkan satu hal: jangan menjepit kabel di pintu laci bawang.', unlockHint: 'Tuntaskan kasus "Kipas Mini yang Baru Mau Muter Kalau Diketuk Kiri".', triggerType: 'SECRET' },
  { id: 'mem_case_06_senter_banting', deviceId: 'senter_tahan_banting', orderIndex: 3, title: 'Tas Jas Hujan Bercahaya', authorLabel: 'Arsip Kasus · Pak Darma', text: 'Dua tetes embun di balik seal karet cukup bikin senter menyala sendiri diam-diam sepanjang jalan ronda.', unlockHint: 'Tuntaskan kasus "Senter Tahan Banting yang Terkadang Terang Sendiri di Tas".', triggerType: 'SECRET' },
  { id: 'mem_case_07_radio_garasi', deviceId: 'radio_saku', orderIndex: 3, title: 'Berita Pagi vs Iklan Jamu', authorLabel: 'Arsip Kasus · Pak Yusuf', text: 'Begitu selektivitas tunernya dikembalikan, penyiar berita dan penjual jamu sepakat tidak berbicara di saat yang sama.', unlockHint: 'Tuntaskan kasus "Radio Saku yang Menangkap Dua Stasiun Sekaligus".', triggerType: 'SECRET' },
  { id: 'mem_case_08_jam_kos', deviceId: 'jam_digital', orderIndex: 3, title: 'Malam Panjang Menit Ke-03', authorLabel: 'Arsip Kasus · Melati', text: 'Sebutir debu timah liar menyatukan jalur satuan dan bel buzzer, mengubah kamar kos jadi latihan bangun mendadak.', unlockHint: 'Tuntaskan kasus "Jam Digital yang Berbunyi Tepat di Angka Ganjil".', triggerType: 'SECRET' },
  { id: 'mem_case_09_kipas_warung', deviceId: 'kipas_mini', orderIndex: 3, title: 'Gelang Cokelat Yang Tertukar', authorLabel: 'Arsip Kasus · Ibu Ningsih', text: 'Siapa sangka satu kesalahan membaca warna gelang resistor sanggup membuat kecepatan tiga terasa lebih pemalu dari satu.', unlockHint: 'Tuntaskan kasus "Kipas Mini yang Berputar Lebih Pelan di Kecepatan Tiga".', triggerType: 'SECRET' },
  { id: 'mem_case_10_senter_keluarga', deviceId: 'senter_jadul', orderIndex: 3, title: 'Tiga Detik Cahaya Lilin', authorLabel: 'Arsip Kasus · Bima', text: 'Resistor retak karbon membuat sorot senter mengecil malu-malu tepat ketika halaman buku mulai terbaca.', unlockHint: 'Tuntaskan kasus "Senter Jaga yang Terang Sepersekian Detik Lalu Meredup".', triggerType: 'SECRET' },
  { id: 'mem_case_11_lava', deviceId: 'lampu_lava_retro', orderIndex: 3, title: 'Gelembung Lilin yang Mematung', authorLabel: 'Arsip Kasus · Ibu Wati', text: 'Kerak tua di fitting soket meredam panas bola lampu sehingga gelembung kaca cuma menatap diam hingga dini hari.', unlockHint: 'Tuntaskan kasus "Lampu Lava Retro yang Cairannya Membeku Seperti Agar-Agar".', triggerType: 'SECRET' },
  { id: 'mem_case_12_bel_kos', deviceId: 'senter_tahan_banting', orderIndex: 3, title: 'Senter Yang Hanya Hormat Saat Tengkurap', authorLabel: 'Arsip Kasus · Mas Arya', text: 'Kabel jumper lentur baru mengakhiri syarat aneh yang memaksa senter selalu diletakkan terbalik di rak besi.', unlockHint: 'Tuntaskan kasus "Senter Pintu Kos yang Hanya Nyala Saat Posisi Tengkurap".', triggerType: 'SECRET' },
  { id: 'mem_case_13_walkman', deviceId: 'walkman', orderIndex: 3, title: 'Kaset Yang Berjalan Setengah Tempo', authorLabel: 'Arsip Kasus · Tania', text: 'Bukan band kampusnya yang bermain sambil mengantuk, melainkan sabuk karet tua yang melar tiga milimeter.', unlockHint: 'Tuntaskan kasus "Walkman yang Memutar Lagu Seperti Rekaman Kaset Lambat Tengah Malam".', triggerType: 'SECRET' },
  { id: 'mem_case_14_handheld', deviceId: 'game_handheld', orderIndex: 3, title: 'Loncatan Ke Arah Tak Terduga', authorLabel: 'Arsip Kasus · Bima', text: 'Sepintas seperti kutukan kontroler tua, padahal cuma satu jalur tombol yang merembes tipis ke tetangganya.', unlockHint: 'Tuntaskan kasus "Game Handheld yang Melompat Ke Kanan Tiap Tombol A Ditekan".', triggerType: 'SECRET' },
  { id: 'mem_case_15_pager', deviceId: 'pager', orderIndex: 3, title: 'Kode Rahasia Jalan Gang', authorLabel: 'Arsip Kasus · Mas Bagas', text: 'Ketika osilatornya melenceng beberapa kilohertz, setiap pesan pengantaran terdengar seperti sandi novel spionase.', unlockHint: 'Tuntaskan kasus "Pager Kurir yang Bergetar Keras Tapi Pesannya Terpotong Separuh".', triggerType: 'SECRET' },
  { id: 'mem_case_16_blender', deviceId: 'blender', orderIndex: 3, title: 'Gigi Kopling Versus Es Subuh', authorLabel: 'Arsip Kasus · Ibu Ningsih', text: 'Motornya tetap bertenaga penuh meski gigi kopling atas sudah gundul rata gara-gara es batu bongkahan.', unlockHint: 'Tuntaskan kasus "Blender Warung yang Meraung Penuh Tapi Pisaunya Tidak Ikut Berputar".', triggerType: 'SECRET' },
  { id: 'mem_case_17_timbangan', deviceId: 'timbangan_digital', orderIndex: 3, title: 'Empat Puluh Gram Dari Lampu Meja', authorLabel: 'Arsip Kasus · Bu Lestari', text: 'Retakan timah sekecil debu pada chip beban sanggup mengubah takaran kue bolu setiap dapur mulai hangat.', unlockHint: 'Tuntaskan kasus "Timbangan Kue Digital yang Selalu Menambah 40 Gram Saat Lampu Meja Dinyalakan".', triggerType: 'SECRET' },
  { id: 'mem_case_18_pedal', deviceId: 'pedal_efek_gitar', orderIndex: 3, title: 'Suara Hujan Saat Pedal Dimatikan', authorLabel: 'Arsip Kasus · Tania', text: 'Ironis: efek distorsi menyalak penuh, justru jalur bersih bypass-nya yang berdesis seperti gerimis seng.', unlockHint: 'Tuntaskan kasus "Pedal Efek Gitar yang Mengeluarkan Suara Hujan Saat Bypass Aktif".', triggerType: 'SECRET' },
  { id: 'mem_case_19_giling', deviceId: 'mesin_giling_kopi', orderIndex: 3, title: 'Stator Yang Gentar Melihat Biji Sangrai', authorLabel: 'Arsip Kasus · Ibu Ningsih', text: 'Kosong berputar gagah, ketemu sepuluh biji kopi langsung mengeluh 60 Hz — tanda gulungan bantu minta digulung ulang.', unlockHint: 'Tuntaskan kasus "Mesin Giling Kopi yang Berputar Sekuat Tenaga Tapi Berhenti Saat Biji Masuk".', triggerType: 'SECRET' },
  { id: 'mem_case_20_radio_tabung', deviceId: 'radio_tabung', orderIndex: 3, title: 'Pijar Putih Yang Terlalu Bersemangat', authorLabel: 'Arsip Kasus · Pak Hendrik', text: 'Filamen tabung tua butuh kehangatan secukupnya; melewati batasnya sedikit saja, suaranya langsung parau kelelahan.', unlockHint: 'Tuntaskan kasus "Radio Tabung Ruang Tamu yang Menggeliat Terlalu Terang di Menit Ketiga".', triggerType: 'SECRET' },
  { id: 'mem_case_21_crt', deviceId: 'crt_portable', orderIndex: 3, title: 'Titik Putih Penjaga Tengah Layar', authorLabel: 'Arsip Kasus · Pak Yusuf', text: 'Tanpa resistor pembuang muatan yang sehat, tabung gambar masih menyimpan sisa malam jauh sesudah steker dicabut.', unlockHint: 'Tuntaskan kasus "TV Tabung Mini yang Gambarnya Mencubit Tengah Setelah Dimatikan".', triggerType: 'SECRET' },
  { id: 'mem_case_22_synth', deviceId: 'mini_synth', orderIndex: 3, title: 'Solo Nada F# Tanpa Pemain', authorLabel: 'Arsip Kasus · Melati', text: 'Satu kaki IC yang sedikit terangkat di papan cukup membuat mini synth berimprovisasi solo tanpa izin.', unlockHint: 'Tuntaskan kasus "Mini Synth yang Bermain Sendiri Satu Nada Saat Suhu Kamar Hangat".', triggerType: 'SECRET' },
  { id: 'mem_case_23_gps', deviceId: 'gps_handheld', orderIndex: 3, title: 'Koordinat Tengah Sungai Pukul Satu', authorLabel: 'Arsip Kasus · Mas Arya', text: 'Kristal pewaktu yang goyah terkena embun memindahkan jembatan gang seratus meter ke dalam aliran kali.', unlockHint: 'Tuntaskan kasus "GPS Handheld yang Selalu Mengarahkan Kurir ke Tengah Sungai Setiap Pukul Satu".', triggerType: 'SECRET' },
  { id: 'mem_case_24_pemancar', deviceId: 'pemancar_fm', orderIndex: 3, title: 'Siaran Eksklusif Sebatas Dapur Sebelah', authorLabel: 'Arsip Kasus · Mas Galih', text: 'Bukan sprei atap yang menahan gelombang udara, melainkan kapasitor penyesuai beban yang patah segelnya.', unlockHint: 'Tuntaskan kasus "Pemancar Mini FM yang Mengirim Siaran Ke Dapur Sebelah Bukan Ke Menara".', triggerType: 'SECRET' },
  { id: 'mem_case_cold_01', deviceId: 'kamera_film', orderIndex: 3, title: 'Kasus Dingin: Pelumas Tahun Sembilan Puluhan', authorLabel: 'Arsip Dingin · Mas Bagas', text: 'Kamera paman itu menunggu hampir sepuluh tahun sampai ada yang menebak bahwa gemuk lamanya membeku persis lewat tengah malam.', unlockHint: 'Tuntaskan Kasus Dingin Kamera Lipat.', triggerType: 'SECRET' },
  { id: 'mem_case_cold_02', deviceId: 'pemutar_piringan', orderIndex: 3, title: 'Kasus Dingin: Sabuk Licin di Lagu Keempat', authorLabel: 'Arsip Dingin · Pak Hendrik', text: 'Dua jarum baru sempat disalahkan sebelum sabuk karet penggerak yang mengeras licin terbukti sebagai dalangnya.', unlockHint: 'Tuntaskan Kasus Dingin Pemutar Piringan.', triggerType: 'SECRET' },
  { id: 'mem_case_cold_03', deviceId: 'proyektor_slide', orderIndex: 3, title: 'Kasus Dingin: Kabut Di Dalam Lensa Kondensor', authorLabel: 'Arsip Dingin · Bu Lestari', text: 'Setelah kabut jamur halus di sisi dalam optik terangkat, senyum seluruh keluarga di slide 1992 kembali tampak tajam.', unlockHint: 'Tuntaskan Kasus Dingin Proyektor Slide.', triggerType: 'SECRET' },
  { id: 'mem_case_cold_04', deviceId: 'hard_drive_tua', orderIndex: 3, title: 'Kasus Dingin: Arsip Skripsi Tiga Menit', authorLabel: 'Arsip Dingin · Mas Arya', text: 'Tiga menit dingin cukup untuk memancing dua kaki kontroler, lalu satu kurva reflow tenang menyambungkan kenangan yang nyaris beku.', unlockHint: 'Tuntaskan Kasus Dingin Modul Memori Tua.', triggerType: 'SECRET' },
  { id: 'mem_case_cold_05', deviceId: 'kalkulator_tabung', orderIndex: 3, title: 'Kasus Dingin: Tetesan Teh Manis Tiga Tahun Lalu', authorLabel: 'Arsip Dingin · Ibu Wati', text: 'Karat manis dari teh meja kasir akhirnya mengalah di bawah gosokan halus berirama.', unlockHint: 'Tuntaskan Kasus Dingin Kalkulator Tabung Nixie.', triggerType: 'SECRET' },
  { id: 'mem_case_cold_06', deviceId: 'jam_kuku_antik', orderIndex: 3, title: 'Kasus Dingin: Empat Belas Kicauan Tengah Malam', authorLabel: 'Arsip Dingin · Pak Darma', text: 'Begitu kumparan pengait hitung digulung rapat kembali, burung kayu mungil kembali tahu kapan waktunya berhenti berkicau.', unlockHint: 'Tuntaskan Kasus Dingin Jam Kuku Antik.', triggerType: 'SECRET' },
  // Fase 12: 3 Fragmen Kenangan Rivalitas Bang Jarot
  { id: 'mem_jarot_lomba_perdana', deviceId: 'radio_saku', orderIndex: 3, title: 'Piala Seng Dari Seberang Jalan', authorLabel: 'Bang Jarot · Lomba Servis', text: 'Kemenangan perdana melawan Bang Jarot ditutup dengan dua gelas teh manis panas dan saling memuji kerapihan kaki kapasitor.', unlockHint: 'Menangi Lomba Servis melawan Bang Jarot.', triggerType: 'SECRET' },
  { id: 'mem_jarot_tanding_ulang', deviceId: 'senter_jadul', orderIndex: 3, title: 'Duel Tiga Ronde Bawah Gerimis', authorLabel: 'Bang Jarot · Bengkel Seberang', text: 'Setiap ronde seri tipis hanya memancing Bang Jarot membetulkan letak kacamatanya dan meminta tanding ulang minggu depan.', unlockHint: 'Kembali menangi Lomba Servis melawan Bang Jarot.', triggerType: 'SECRET' },
  { id: 'mem_jarot_tips_kalah', deviceId: 'jam_digital', orderIndex: 3, title: 'Catatan Tangan "Saran Dari Jarot"', authorLabel: 'Bang Jarot · Kawan Bengkel', text: 'Meski sempat tertinggal sepersekian detik, Bang Jarot langsung merobek selembar kertas berisi trik menstabilkan solder untukmu.', unlockHint: 'Selesaikan Lomba Servis saat Bang Jarot unggul tipis.', triggerType: 'SECRET' },
  { id: 'mem_exhibition_perdana', deviceId: 'kamera_film', orderIndex: 3, title: 'Malam Lampu Pamer Pertama', authorLabel: 'Catatan Kurasi Gang Selatan', text: 'Enam sudut papan gabus yang tadinya kosong berubah menjadi ruang obrolan hangat bagi sembilan warga sepanjang hujan malam itu.', unlockHint: 'Gelar Pameran Gang pertama kali dengan minimal 1 karya pajangan.', triggerType: 'SECRET' },
  // Fase 12: 8 Fragmen Kenangan Peristiwa Langit
  { id: 'mem_sky_01_pelangi', deviceId: 'senter_jadul', orderIndex: 3, title: 'Lengkungan Cahaya Lampu Jalan', authorLabel: 'Pengamat Langit · Bengkel Selatan', text: 'Ketika gerimis tipis menahan bias merkuri jalan raya, pelangi malam melengkung diam-diam di atas atap seng Bu Sari.', unlockHint: 'Saksikan peristiwa langit Pelangi Malam Tipis di Konter.', triggerType: 'SECRET' },
  { id: 'mem_sky_02_meteor', deviceId: 'gps_handheld', orderIndex: 3, title: 'Tiga Garis Terang Pukul Satu', authorLabel: 'Pengamat Langit · Menara Timur', text: 'Raka mengirim pesan singkat bahwa tiga lintasan meteor malam itu melintasi persis garis antena atas bengkel.', unlockHint: 'Saksikan peristiwa langit Hujan Meteor Tenang di Konter.', triggerType: 'SECRET' },
  { id: 'mem_sky_03_gerhana', deviceId: 'jam_digital', orderIndex: 3, title: 'Sabit Teduh Di Balik Kaca', authorLabel: 'Pengamat Langit · Tengah Malam', text: 'Seperempat jam bulan sabit tertutup bayangan halus, menyisakan warna biru neon di kaca pintu lebih tajam daripada biasanya.', unlockHint: 'Saksikan peristiwa langit Gerhana Bulan Sabit di Konter.', triggerType: 'SECRET' },
  { id: 'mem_sky_04_kabut', deviceId: 'kipas_mini', orderIndex: 3, title: 'Selimut Putih Gang Selatan', authorLabel: 'Pengamat Langit · Pukul Dua', text: 'Kabut rendah berjalan pelan melewati ambang pintu hingga papan Warung Sari tampak mengapung di awan dingin.', unlockHint: 'Saksikan peristiwa langit Kabut Tebal Pukul Dua di Konter.', triggerType: 'SECRET' },
  { id: 'mem_sky_05_bulan_merah', deviceId: 'radio_tabung', orderIndex: 3, title: 'Bulan Pijar Warna Tembaga', authorLabel: 'Pengamat Langit · Pak Hendra', text: 'Pak Hendra memutar musik instrumen lebih pelan ketika bulan berwarna bata menggantung di ujung menara.', unlockHint: 'Saksikan peristiwa langit Bulan Pijar Merah Bata di Konter.', triggerType: 'SECRET' },
  { id: 'mem_sky_06_kunang', deviceId: 'lampu_lava_retro', orderIndex: 3, title: 'Kerlip Kecil Di Seberang Parit', authorLabel: 'Pengamat Langit · Catatan Baut', text: 'Sekawanan kunang-kunang bermain tepat di depan semak basah, membuat Si Baut lupa cara berkedip selama lima menit.', unlockHint: 'Saksikan peristiwa langit Kawanan Kunang-Kunang Gang di Konter.', triggerType: 'SECRET' },
  { id: 'mem_sky_07_jingga', deviceId: 'walkman', orderIndex: 3, title: 'Pantulan Hangat Awan Kota', authorLabel: 'Pengamat Langit · Mira', text: 'Langit berwarna oranye redup membuat sore seolah menolak berakhir, menemani kaset lo-fi berputar tanpa jeda.', unlockHint: 'Saksikan peristiwa langit Langit Jingga Refleksi Kota di Konter.', triggerType: 'SECRET' },
  { id: 'mem_sky_08_layang', deviceId: 'mini_synth', orderIndex: 3, title: 'Lampu Kecil Di Ekor Layangan', authorLabel: 'Pengamat Langit · Anak Gang', text: 'Seutas benang menahan LED kancing menyala tenang melawan angin malam — penanda bahwa ada yang belum tidur menjaga atap rumah.', unlockHint: 'Saksikan peristiwa langit Layang-Layang Berlampung di Konter.', triggerType: 'SECRET' },
  // Fase 13 (M10): 26 Fragmen Kenangan Arsip Seberang (jam 02:00, aman untuk mode tanpa supranatural)
  { id: 'mem_arsip_01_a', deviceId: 'radio_saku', orderIndex: 3, title: 'Gelombang Subuh 1989', authorLabel: 'Arsip Seberang · Darwis', text: 'Di balik knop volume yang mulai longgar terselip catatan frekuensi siaran pelabuhan timur lengkap dengan jam pasang surut.', unlockHint: 'Layani tamu pukul 02:00: Darwis (Radio Saku AM/FM).', triggerType: 'SECRET' },
  { id: 'mem_arsip_01_b', deviceId: 'radio_saku', orderIndex: 3, title: 'Thermos Kaleng Pos Jaga', authorLabel: 'Arsip Seberang · Darwis', text: 'Tali gantung radio ini berbekas bau teh panas dan garam laut dari ratusan malam piket menunggu kapal barang berlabuh.', unlockHint: 'Capai Masterwork atau Babak 2 bersama tamu 02:00 Darwis.', triggerType: 'SECRET' },
  { id: 'mem_arsip_01_c', deviceId: 'radio_saku', orderIndex: 3, title: 'Tanda Tangan Kapur Putih', authorLabel: 'Arsip Seberang · Darwis', text: 'Di sisi dalam tutup baterai terdapat tanggal pensiun regu malam lengkap dengan tiga nama yang menuliskan: "Kopi selalu hangat di meja pojok."', unlockHint: 'Selesaikan alur penuh tamu 02:00 Darwis.', triggerType: 'SECRET' },
  { id: 'mem_arsip_02_a', deviceId: 'pager', orderIndex: 3, title: 'Nomor Panggil Koridor Barat', authorLabel: 'Arsip Seberang · Mbak Ratna', text: 'Memori cadangannya masih menyimpan dua puluh kode singkat shift malam: bukan laporan darurat, melainkan giliran jaga makan malam bersama.', unlockHint: 'Layani tamu pukul 02:00: Mbak Ratna (Pager Luntur).', triggerType: 'SECRET' },
  { id: 'mem_arsip_02_b', deviceId: 'pager', orderIndex: 3, title: 'Pesan Singkat Pukul Dua', authorLabel: 'Arsip Seberang · Mbak Ratna', text: 'Begitu layarnya kembali terang, muncul draf pesan lama: "Jangan lupa bawa jaket tebal, gerimis turun di selatan."', unlockHint: 'Capai Masterwork atau Babak 2 bersama Mbak Ratna jam 02:00.', triggerType: 'SECRET' },
  { id: 'mem_arsip_02_c', deviceId: 'pager', orderIndex: 3, title: 'Klip Besi Di Saku Jas', authorLabel: 'Arsip Seberang · Mbak Ratna', text: 'Di sela pegas penjepit sabuknya menempel stiker senyum kecil hadiah pasien anak-anak yang sembuh lebih cepat.', unlockHint: 'Selesaikan alur penuh tamu 02:00 Mbak Ratna.', triggerType: 'SECRET' },
  { id: 'mem_arsip_03_a', deviceId: 'kamera_film', orderIndex: 3, title: 'Klise Aspal Basah Pertama', authorLabel: 'Arsip Seberang · Bang Toro', text: 'Penghitung bingkainya tertahan tepat di angka 24: foto terakhir sebelum persimpangan gang diaspal ulang dan lampu jalan diganti kuning.', unlockHint: 'Layani tamu pukul 02:00: Bang Toro (Kamera Film).', triggerType: 'SECRET' },
  { id: 'mem_arsip_03_b', deviceId: 'kamera_film', orderIndex: 3, title: 'Tinta Tanggal Di Tas Lensa', authorLabel: 'Arsip Seberang · Bang Toro', text: 'Bang Toro menuliskan catatan exposure khusus memotret pantulan hujan di genangan tanpa memakai lampu kilat sama sekali.', unlockHint: 'Capai Masterwork atau Babak 2 bersama Bang Toro jam 02:00.', triggerType: 'SECRET' },
  { id: 'mem_arsip_04_a', deviceId: 'walkman', orderIndex: 3, title: 'Demo Akustik Sisi B', authorLabel: 'Arsip Seberang · Nia', text: 'Di akhir sisi B terdengar hitungan ketuk kaki dan suara hujan menimpa atap seng yang sengaja tidak dipotong dari kaset.', unlockHint: 'Layani tamu pukul 02:00: Nia (Walkman Retro).', triggerType: 'SECRET' },
  { id: 'mem_arsip_04_b', deviceId: 'walkman', orderIndex: 3, title: 'Judul Lagu Tanpa Nama', authorLabel: 'Arsip Seberang · Nia', text: 'Kertas sampulnya cuma bertuliskan satu kalimat sederhana: "Buat yang masih melek mendengarkan kabel menyala di tengah malam."', unlockHint: 'Capai Masterwork atau Babak 2 bersama Nia jam 02:00.', triggerType: 'SECRET' },
  { id: 'mem_arsip_04_c', deviceId: 'walkman', orderIndex: 3, title: 'Petikan Gitar Ruang Sudut', authorLabel: 'Arsip Seberang · Nia', text: 'Pin jack-nya kembali rapat tanpa berdengung, membuat rekaman petikan gitar paling lirih terdengar seperti baru direkam kemarin sore.', unlockHint: 'Selesaikan alur penuh tamu 02:00 Nia.', triggerType: 'SECRET' },
  { id: 'mem_arsip_05_a', deviceId: 'jam_dinding_neon', orderIndex: 3, title: 'Jadwal Kereta Terakhir', authorLabel: 'Arsip Seberang · Pak Kusno', text: 'Di balik bodi logam jam menempel potongan kertas jadwal persilangan rel malam dengan tulisan rapi berpena biru.', unlockHint: 'Layani tamu pukul 02:00: Pak Kusno (Jam Dinding Neon).', triggerType: 'SECRET' },
  { id: 'mem_arsip_05_b', deviceId: 'jam_dinding_neon', orderIndex: 3, title: 'Tabung Cahaya Teduh', authorLabel: 'Arsip Seberang · Pak Kusno', text: 'Setelah kapasitor pembagi tegangannya diganti, nyala neon tidak lagi berkedip liar—cukup lembut sebagai lentera pos malam.', unlockHint: 'Capai Masterwork atau Babak 2 bersama Pak Kusno jam 02:00.', triggerType: 'SECRET' },
  { id: 'mem_arsip_05_c', deviceId: 'jam_dinding_neon', orderIndex: 3, title: 'Stempel Tahun Stasiun Selatan', authorLabel: 'Arsip Seberang · Pak Kusno', text: 'Di pelat belakang tertera nomor inventaris ruang jaga selatan yang konon jamnya tidak pernah terlambat satu detik pun selama dua dekade.', unlockHint: 'Selesaikan alur penuh tamu 02:00 Pak Kusno.', triggerType: 'SECRET' },
  { id: 'mem_arsip_06_a', deviceId: 'lampu_lava_retro', orderIndex: 3, title: 'Aroma Jahe Di Tepi Kaca', authorLabel: 'Arsip Seberang · Teh Wulan', text: 'Kaki logam lampunya menyimpan sisa harum cengkih dan jahe bakar karena selalu diletakkan di sebelah panci wedang keliling.', unlockHint: 'Layani tamu pukul 02:00: Teh Wulan (Lampu Lava Retro).', triggerType: 'SECRET' },
  { id: 'mem_arsip_06_b', deviceId: 'lampu_lava_retro', orderIndex: 3, title: 'Gelembung Pertama Pukul Dua', authorLabel: 'Arsip Seberang · Teh Wulan', text: 'Begitu bohlam pemanasnya kembali stabil, lilin kuning di dalam kaca naik pelan persis seperti asap gelas teh panas.', unlockHint: 'Capai Masterwork atau Babak 2 bersama Teh Wulan jam 02:00.', triggerType: 'SECRET' },
  { id: 'mem_arsip_07_a', deviceId: 'senter_tahan_banting', orderIndex: 3, title: 'Garis Kapur Pagar Ujung', authorLabel: 'Arsip Seberang · Kang Ujang', text: 'Setiap tiga malam sekali senter ini dipakai menandai papan meteran air agar tidak ada warga yang kebanjiran saat selokan meluap.', unlockHint: 'Layani tamu pukul 02:00: Kang Ujang (Senter Tahan Banting).', triggerType: 'SECRET' },
  { id: 'mem_arsip_07_b', deviceId: 'senter_tahan_banting', orderIndex: 3, title: 'Karet Pengikat Pergelangan', authorLabel: 'Arsip Seberang · Kang Ujang', text: 'Tali anyaman di pangkalnya dijalin tiga lapis oleh petugas pos agar tidak terlepas waktu menyeberangi parit deras.', unlockHint: 'Capai Masterwork atau Babak 2 bersama Kang Ujang jam 02:00.', triggerType: 'SECRET' },
  { id: 'mem_arsip_08_a', deviceId: 'tape_recorder_k', orderIndex: 3, title: 'Rekaman Hujan Pasar Lama', authorLabel: 'Arsip Seberang · Mbah Yanto', text: 'Kaset yang tertahan di mekanik motornya menyimpan suara langkah gerobak dan obrolan penjual sayur setengah lima pagi tahun 1993.', unlockHint: 'Layani tamu pukul 02:00: Mbah Yanto (Tape Recorder Tua).', triggerType: 'SECRET' },
  { id: 'mem_arsip_08_b', deviceId: 'tape_recorder_k', orderIndex: 3, title: 'Sabuk Motor Yang Kembali Mantap', authorLabel: 'Arsip Seberang · Mbah Yanto', text: 'Putaran dinamo kembali stabil di angka normal—rekaman suara tertawa warga gang terdengar bersih tanpa efek seret.', unlockHint: 'Capai Masterwork atau Babak 2 bersama Mbah Yanto jam 02:00.', triggerType: 'SECRET' },
  { id: 'mem_arsip_08_c', deviceId: 'tape_recorder_k', orderIndex: 3, title: 'Indeks Kertas Kardus', authorLabel: 'Arsip Seberang · Mbah Yanto', text: 'Di kompartemen mikrofon terselip daftar 12 kaset suara gang dari suara tukang bakso hingga petir musim barat.', unlockHint: 'Selesaikan alur penuh tamu 02:00 Mbah Yanto.', triggerType: 'SECRET' },
  { id: 'mem_arsip_09_a', deviceId: 'jam_kuku_antik', orderIndex: 3, title: 'Tirai Belakang Panggung', authorLabel: 'Arsip Seberang · Tante Marni', text: 'Jam kecil ini menjadi penanda jeda antarbabadk teater warga sejak lampu sorot gang masih memakai baterai aki.', unlockHint: 'Layani tamu pukul 02:00: Tante Marni (Jam Kuku Antik).', triggerType: 'SECRET' },
  { id: 'mem_arsip_09_b', deviceId: 'jam_kuku_antik', orderIndex: 3, title: 'Pegas Lonceng Yang Ringan', authorLabel: 'Arsip Seberang · Tante Marni', text: 'Begitu kabel pemicunya terurai rapi, burung kayunya mengetuk dua kali lembut tanpa macet di pintu.', unlockHint: 'Capai Masterwork atau Babak 2 bersama Tante Marni jam 02:00.', triggerType: 'SECRET' },
  { id: 'mem_arsip_10_a', deviceId: 'pemutar_piringan', orderIndex: 3, title: 'Lagu Terakhir Sisi Kedua', authorLabel: 'Arsip Seberang · Bung Adi', text: 'Piringan vinyl tujuh inci itu hanya berisi satu nomor instrumen gitar lembut berdurasi empat menit tepat untuk menutup kedai.', unlockHint: 'Layani tamu pukul 02:00: Bung Adi (Pemutar Piringan Vinyl).', triggerType: 'SECRET' },
  { id: 'mem_arsip_10_b', deviceId: 'pemutar_piringan', orderIndex: 3, title: 'Jarum Safir Baru', authorLabel: 'Arsip Seberang · Bung Adi', text: 'Begitu kecepatannya tenang di 33 RPM, setiap petikan nada tinggi terdengar bulat dan mengundang tenang seluruh ruangan.', unlockHint: 'Capai Masterwork atau Babak 2 bersama Bung Adi jam 02:00.', triggerType: 'SECRET' },
  { id: 'mem_arsip_10_c', deviceId: 'pemutar_piringan', orderIndex: 3, title: 'Label Kaset Jam 2 Pagi', authorLabel: 'Arsip Seberang · Bung Adi', text: 'Ditulis tangan di punggung kaset bonusnya: "Untuk bengkel yang lampunya tetap menyala ketika jalanan gang tertidur."', unlockHint: 'Selesaikan alur penuh tamu 02:00 Bung Adi.', triggerType: 'SECRET' },
  // Fase 14 (M10): 30 Fragmen Kenangan Festival Gang (5 per festival)
  { id: 'mem_fest_pasar_1', deviceId: 'radio_saku', orderIndex: 3, title: 'Lampu Kuning Tiang Bambu', authorLabel: 'Pasar Malam · Mang Oleh', text: 'Mang Oleh selalu menggantung lima bohlam pijar lima watt di dekat penggorengan martabak supaya pembelinya melihat warna keemasan kulit adonan.', unlockHint: 'Ikuti Festival Pasar Malam Gang.', triggerType: 'SECRET' },
  { id: 'mem_fest_pasar_2', deviceId: 'walkman', orderIndex: 3, title: 'Kaset Dagelan Pengkolan', authorLabel: 'Pasar Malam · Bu RT', text: 'Pemutar kaset pasar malam sempat seret sampai sabuk karet barunya membuat seluruh warga tertawa serentak mendengar rekaman lawas itu.', unlockHint: 'Selesaikan kegiatan Pasar Malam Gang.', triggerType: 'SECRET' },
  { id: 'mem_fest_pasar_3', deviceId: 'game_handheld', orderIndex: 3, title: 'Hadiah Utama Melempar Gelang', authorLabel: 'Pasar Malam · Dika', text: 'Bukan boneka besar yang Dika incar, melainkan konsol mini koin yang nyala lagi setelah pin baterainya disolder rapi.', unlockHint: 'Rayakan Pasar Malam Gang hingga selesai.', triggerType: 'SECRET' },
  { id: 'mem_fest_pasar_4', deviceId: 'lampu_lava_retro', orderIndex: 3, title: 'Stand Kaca Cairan Merah', authorLabel: 'Pasar Malam · Mbak Siska', text: 'Di lapak pernak-pernik sudut gang, lampu lava hangat menjadi penanda lokasi tukar kupon anak-anak sepanjang malam.', unlockHint: 'Capai partisipasi Pasar Malam Gang.', triggerType: 'SECRET' },
  { id: 'mem_fest_pasar_5', deviceId: 'tape_recorder_k', orderIndex: 3, title: 'Rekaman Sorak Bianglala Mini', authorLabel: 'Pasar Malam · Pak Hendra', text: 'Pak Hendra sempat merekam dua menit suara gerobak pasar malam sebagai penanda bahwa gang masih suka merayakan hal-hal kecil.', unlockHint: 'Rampungkan Pasar Malam Gang.', triggerType: 'SECRET' },

  { id: 'mem_fest_hajat_1', deviceId: 'mesin_giling_kopi', orderIndex: 3, title: 'Tiga Teko Tubruk Malam Syukuran', authorLabel: 'Malam Syukuran · Bu Sari', text: 'Sebelum warga datang membawa piring, penggiling kopi Bu Sari berputar mantap menyiapkan dua stoples bubuk halus untuk satu RT.', unlockHint: 'Ikuti Festival Malam Syukuran Gang.', triggerType: 'SECRET' },
  { id: 'mem_fest_hajat_2', deviceId: 'tape_recorder_k', orderIndex: 3, title: 'Mikrofon Sambutan Tanpa Dengung', authorLabel: 'Malam Syukuran · Pak Darma', text: 'Biasanya tape pengumuman balai RT selalu disertai bunyi dengung panjang, tetapi malam itu cuma terdengar suara batuk canggung sebelum tertawa bersama.', unlockHint: 'Selesaikan kegiatan Malam Syukuran Gang.', triggerType: 'SECRET' },
  { id: 'mem_fest_hajat_3', deviceId: 'kamera_film', orderIndex: 3, title: 'Foto Bersama Di Tikar Plastik', authorLabel: 'Malam Syukuran · Bang Toro', text: 'Sebelas wajah duduk berdempetan dalam satu bingkai tiga puluh lima mili sambil mengacungkan cangkir teh hangat masing-masing.', unlockHint: 'Rayakan Malam Syukuran Gang.', triggerType: 'SECRET' },
  { id: 'mem_fest_hajat_4', deviceId: 'pemutar_piringan', orderIndex: 3, title: 'Piringan Kroncong Halaman Balai', authorLabel: 'Malam Syukuran · Mbah Yanto', text: 'Jarum safirnya menelusuri alur kroncong pelan yang pernah diputar di acara syukuran kemerdekaan empat puluh tahun lalu.', unlockHint: 'Capai partisipasi Malam Syukuran Gang.', triggerType: 'SECRET' },
  { id: 'mem_fest_hajat_5', deviceId: 'jam_dinding_neon', orderIndex: 3, title: 'Jam Balai Yang Tidak Lagi Tertinggal', authorLabel: 'Malam Syukuran · Ibu Ningsih', text: 'Setiap malam syukuran jam dinding balai selalu telat sebelas menit sampai akhirnya kapasitornya diganti tenang di bengkel.', unlockHint: 'Rampungkan Malam Syukuran Gang.', triggerType: 'SECRET' },

  { id: 'mem_fest_lomba_1', deviceId: 'jam_digital', orderIndex: 3, title: 'Stopwatch Lomba Balap Kelereng', authorLabel: 'Pesta Rakyat · Raka', text: 'Raka membantu menyambung ulang tombol pause stopwatch supaya keputusan juara satu dan dua tidak lagi berdasarkan tebakan mata.', unlockHint: 'Ikuti Pesta Rakyat Kemerdekaan.', triggerType: 'SECRET' },
  { id: 'mem_fest_lomba_2', deviceId: 'pager', orderIndex: 3, title: 'Aba-Aba Panitia Lintas Blok', authorLabel: 'Pesta Rakyat · Mas Bagas', text: 'Panitia blok timur dan selatan mengirim giliran peserta memakai pager tua karena suara megafon kalah ramai oleh sorak anak-anak.', unlockHint: 'Selesaikan kegiatan Pesta Rakyat Kemerdekaan.', triggerType: 'SECRET' },
  { id: 'mem_fest_lomba_3', deviceId: 'senter_led_industri', orderIndex: 3, title: 'Lampu Sorot Tiang Panjat', authorLabel: 'Pesta Rakyat · Bang Jarot', text: 'Bang Jarot dan kamu sempat adu cepat menyolder kabel lampu sorot tepat sepuluh menit sebelum lomba malam dimulai.', unlockHint: 'Rayakan Pesta Rakyat Kemerdekaan.', triggerType: 'SECRET' },
  { id: 'mem_fest_lomba_4', deviceId: 'kipas_mini', orderIndex: 3, title: 'Kipas Meja Meja Juri', authorLabel: 'Pesta Rakyat · Bu Lestari', text: 'Angin stabil dari kipas tua membantu lembaran kertas skor lomba makan kerupuk tidak basah oleh keringat juri.', unlockHint: 'Capai partisipasi Pesta Rakyat Kemerdekaan.', triggerType: 'SECRET' },
  { id: 'mem_fest_lomba_5', deviceId: 'radio_tabung', orderIndex: 3, title: 'Lagu Perjuangan Tabung Pijar', authorLabel: 'Pesta Rakyat · Pak Hendrik', text: 'Begitu filamen tabungnya memanas ke titik hangat, suara terompet perayaan mengalir bersih melewati pintu bengkel yang terbuka.', unlockHint: 'Rampungkan Pesta Rakyat Kemerdekaan.', triggerType: 'SECRET' },

  { id: 'mem_fest_bazar_1', deviceId: 'kalkulator_tabung', orderIndex: 3, title: 'Kalkulator Meja Kasir Bazar', authorLabel: 'Bazar Amal · Bu Laras', text: 'Setiap transaksi bazar barang layak pakai dicatat di atas kalkulator tabung oranye agar anak-anak bisa menghitung kembalian bersama.', unlockHint: 'Ikuti Festival Bazar Barang Layak Pakai.', triggerType: 'SECRET' },
  { id: 'mem_fest_bazar_2', deviceId: 'mesin_jahit_mini', orderIndex: 3, title: 'Kain Taplak Meja Donasi', authorLabel: 'Bazar Amal · Ibu Wati', text: 'Setelah motor mesin jahit mini kembali berputar stabil, selusin kain donasi dijahit tepinya dengan rapi sebelum dipajang di rak sudut baca.', unlockHint: 'Selesaikan kegiatan Bazar Barang Layak Pakai.', triggerType: 'SECRET' },
  { id: 'mem_fest_bazar_3', deviceId: 'blender', orderIndex: 3, title: 'Jus Jambu Untuk Relawan Muda', authorLabel: 'Bazar Amal · Dimas', text: 'Dimas kebagian tugas mengurus minuman relawan sesudah gear kopling blender tua terpasang tanpa selip lagi.', unlockHint: 'Rayakan Bazar Barang Layak Pakai.', triggerType: 'SECRET' },
  { id: 'mem_fest_bazar_4', deviceId: 'timbangan_digital', orderIndex: 3, title: 'Kotak Paket Buku Bacaan', authorLabel: 'Bazar Amal · Mbak Ratna', text: 'Timbangan digital meja bazar membantu membagi rata paket buku dongeng untuk tiga pos belajar di ujung gang.', unlockHint: 'Capai partisipasi Bazar Barang Layak Pakai.', triggerType: 'SECRET' },
  { id: 'mem_fest_bazar_5', deviceId: 'crt_portable', orderIndex: 3, title: 'Putar Film Edukasi Sore', authorLabel: 'Bazar Amal · Pak Kusno', text: 'TV tabung mungil sudut baca menayangkan dokumenter pendek tentang cara merawat benda elektronik agar tidak berakhir di tempat sampah.', unlockHint: 'Rampungkan Bazar Barang Layak Pakai.', triggerType: 'SECRET' },

  { id: 'mem_fest_hujan_1', deviceId: 'senter_tahan_banting', orderIndex: 3, title: 'Siluet Senter Penunjuk Jalan', authorLabel: 'Musim Hujan · Kang Ujang', text: 'Tiga sorot senter menyilang dari pos ronda menuju warung memastikan warga tua tidak tergelincir melewati genangan air.', unlockHint: 'Ikuti Festival Musim Hujan.', triggerType: 'SECRET' },
  { id: 'mem_fest_hujan_2', deviceId: 'senter_jadul', orderIndex: 3, title: 'Cahaya Kuning Pagar Gang', authorLabel: 'Musim Hujan · Pak Darma', text: 'Lapisan karet penutup tombol yang baru menahan cipratan air selama berjam-jam tugas keliling malam.', unlockHint: 'Selesaikan kegiatan Festival Musim Hujan.', triggerType: 'SECRET' },
  { id: 'mem_fest_hujan_3', deviceId: 'mini_synth', orderIndex: 3, title: 'Melodi Tetes Atap Seng', authorLabel: 'Musim Hujan · Mira', text: 'Mira mengambil sampel suara hujan di teras bengkel untuk dipadukan dengan synth analog mungilnya menjadi lagu pengantar tidur.', unlockHint: 'Rayakan Festival Musim Hujan.', triggerType: 'SECRET' },
  { id: 'mem_fest_hujan_4', deviceId: 'pedal_efek_gitar', orderIndex: 3, title: 'Gema Hangat Teras Basah', authorLabel: 'Musim Hujan · Tania', text: 'Begitu reverb-nya tidak lagi berdengung, petikan gitar Tania dari warung sebelah terasa menyatu langsung dengan deru hujan.', unlockHint: 'Capai partisipasi Festival Musim Hujan.', triggerType: 'SECRET' },
  { id: 'mem_fest_hujan_5', deviceId: 'pemancar_fm', orderIndex: 3, title: 'Siaran Prakiraan Cuaca Warga', authorLabel: 'Musim Hujan · Mas Galih', text: 'Siaran mini radius seratus meter memberi tahu warga bagian gang mana yang air paritnya mulai surut.', unlockHint: 'Rampungkan Festival Musim Hujan.', triggerType: 'SECRET' },

  { id: 'mem_fest_tahun_1', deviceId: 'jam_kuku_antik', orderIndex: 3, title: 'Burung Kayu Pukul Dua Belas', authorLabel: 'Tutup Tahun · Tante Marni', text: 'Ketukan lonceng dua belas kali disambut tepuk tangan pelan tanpa kembang api memekakkan telinga.', unlockHint: 'Ikuti Festival Malam Lentera Tutup Tahun.', triggerType: 'SECRET' },
  { id: 'mem_fest_tahun_2', deviceId: 'proyektor_slide', orderIndex: 3, title: 'Kilas Balik Foto Gang Setahun', authorLabel: 'Tutup Tahun · Bang Toro', text: 'Tiga puluh enam slide foto warga diproyeksikan di dinding putih warung Bu Sari hingga pukul satu lewat.', unlockHint: 'Selesaikan kegiatan Malam Lentera Tutup Tahun.', triggerType: 'SECRET' },
  { id: 'mem_fest_tahun_3', deviceId: 'gps_handheld', orderIndex: 3, title: 'Catatan Peta Rute Ronda Baru', authorLabel: 'Tutup Tahun · Mas Arya', text: 'Menandai sembilan titik lampu gang yang sudah kembali menyala terang sepanjang tahun yang baru dilewati.', unlockHint: 'Rayakan Malam Lentera Tutup Tahun.', triggerType: 'SECRET' },
  { id: 'mem_fest_tahun_4', deviceId: 'dekoder_sinyal', orderIndex: 3, title: 'Frekuensi Tenang Awal Kalender', authorLabel: 'Tutup Tahun · K', text: 'Bahkan K menyempatkan diri mengirim kartu ucapan singkat tanpa alamat pengirim beserta sekering emas cadangan.', unlockHint: 'Capai partisipasi Malam Lentera Tutup Tahun.', triggerType: 'SECRET' },
  { id: 'mem_fest_tahun_5', deviceId: 'hard_drive_tua', orderIndex: 3, title: 'Arsip Tahun Pertama Midnight Solder', authorLabel: 'Tutup Tahun · Catatan Bengkel', text: 'Seluruh foto, kaset campuran, dan daftar servis tahun itu tersimpan aman sebagai pengingat mengapa lampu meja selalu dinyalakan.', unlockHint: 'Rampungkan Malam Lentera Tutup Tahun.', triggerType: 'SECRET' },
];

export const MEMORY_FRAGMENTS: readonly MemoryFragment[] = [
  ...Object.keys(DEVICES).flatMap((deviceId) => {
    const devName = DEVICES[deviceId]?.name ?? deviceId;
    const entry = RAW_DEVICE_MEMORIES[deviceId];
    if (!entry) return [];

    return [
      {
        id: `mem_${deviceId}_1`,
        deviceId,
        orderIndex: 1 as const,
        title: entry.f1.title,
        text: entry.f1.text,
        authorLabel: entry.f1.authorLabel,
        unlockHint: `Selesaikan perbaikan ${devName} tanpa hasil Botched.`,
        triggerType: 'NON_BOTCHED' as const,
      },
      {
        id: `mem_${deviceId}_2`,
        deviceId,
        orderIndex: 2 as const,
        title: entry.f2.title,
        text: entry.f2.text,
        authorLabel: entry.f2.authorLabel,
        unlockHint: `Raih kualitas Masterwork (Q >= 90) pada ${devName}.`,
        triggerType: 'MASTERWORK' as const,
      },
      {
        id: `mem_${deviceId}_3`,
        deviceId,
        orderIndex: 3 as const,
        title: entry.f3.title,
        text: entry.f3.text,
        authorLabel: entry.f3.authorLabel,
        unlockHint: entry.f3.unlockHint,
        triggerType: 'SECRET' as const,
      },
    ];
  }),
  ...EXTRA_SPECIAL_MEMORIES,
];

export const MEMORIES_BY_ID: Record<string, MemoryFragment> = MEMORY_FRAGMENTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, MemoryFragment>
);

export function getMemoriesForDevice(deviceId: string): MemoryFragment[] {
  return MEMORY_FRAGMENTS.filter((m) => m.deviceId === deviceId);
}

export function validateMemoriesRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (MEMORY_FRAGMENTS.length < 60) {
    errors.push(`Jumlah fragmen minimal 60, saat ini ${MEMORY_FRAGMENTS.length}.`);
  }

  const seenIds = new Set<string>();
  for (const frag of MEMORY_FRAGMENTS) {
    if (seenIds.has(frag.id)) {
      errors.push(`ID fragmen duplikat: ${frag.id}`);
    }
    seenIds.add(frag.id);
    if (!DEVICES[frag.deviceId]) {
      errors.push(`Fragmen ${frag.id} merujuk deviceId tidak dikenal: ${frag.deviceId}`);
    }
    if (!frag.title.trim() || !frag.text.trim() || !frag.unlockHint.trim()) {
      errors.push(`Fragmen ${frag.id} memiliki teks kosong.`);
    }
  }

  for (const deviceId of Object.keys(DEVICES)) {
    const count = MEMORY_FRAGMENTS.filter(
      (m) => m.deviceId === deviceId && m.id.startsWith(`mem_${deviceId}_`)
    ).length;
    if (count < 2 || count > 3) {
      errors.push(`Perangkat ${deviceId} memiliki ${count} fragmen inti (harus 2-3).`);
    }
  }

  return { valid: errors.length === 0, errors };
}
