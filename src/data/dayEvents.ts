import { DAY_PHASE_BALANCE } from './balance';
import { DAY_LOCATIONS_BY_ID } from './dayLocations';
import { MEMORIES_BY_ID } from './memories';
import { GANG_SPOTS_BY_ID } from './neighborhood';
import { DayEventSpec } from '../types/game';

/**
 * Pool >= 30 kejadian siang hari (Fase 13 — Keliling Gang).
 * Tone: hangat, humor kering, tidak sok manis; konsekuensi selalu lunak (tidak menghukum pemain).
 */
export const DAY_EVENTS: readonly DayEventSpec[] = [
  // === 1-4: kedai_sari ===
  {
    id: 'day_ev_sari_gorengan_sisa',
    locationId: 'kedai_sari',
    title: 'Tahu Isi Jam Dua Siang',
    description:
      'Bu Sari menggoreng tahu isi ekstra lalu baru sadar minyak wajannya sedikit terlalu semangat. Dua potong agak gosong pinggirannya, tapi masih renyah.',
    choices: [
      {
        id: 'cicipi',
        label: 'Cicipi bareng sambil cerita semalam',
        outcomeText: 'Tahu pinggiran renyah dipadu teh hangat mengembalikan fokus sebelum sore.',
        warmthSpot: 'kedai_sari',
        warmthDelta: 1,
        focusBonus: 5,
      },
      {
        id: 'bungkus_baut',
        label: 'Minta plastik kecil buat oleh-oleh bengkel',
        outcomeText: 'Bu Sari menyelipkan sekeping resistor cadangan bekas kotak musik kedai bersama bungkusan tahu.',
        warmthSpot: 'kedai_sari',
        warmthDelta: 1,
        partReward: 'resistor',
      },
    ],
  },
  {
    id: 'day_ev_sari_kembalian_bakso',
    locationId: 'kedai_sari',
    title: 'Tukang Bakso Kehabisan Kembalian',
    description:
      'Mas tukang bakso pikul berhenti depan kedai membawa selembar uang seratus ribuan lecek sambil menatap toples koin Bu Sari dengan penuh harap.',
    choices: [
      {
        id: 'tukar_pecahan',
        label: 'Tukar receh dari kantong celana',
        outcomeText: 'Sebagai balas jasa cepat, tukang bakso memberi tahu warga sekitar nanti malam banyak yang cari baterai.',
        warmthSpot: 'kedai_sari',
        warmthDelta: 2,
        rumorText: 'Kabar siang: nanti malam permintaan baterai koin dan resistor stabil naik tipis.',
      },
      {
        id: 'tawarkan_teh',
        label: 'Biarkan Bu Sari traktir sebentar, kamu jaga meja',
        outcomeText: 'Kedai terasa lebih guyub meski tidak ada uang berpindah.',
        warmthSpot: 'kedai_sari',
        warmthDelta: 1,
        focusBonus: 3,
      },
    ],
  },
  {
    id: 'day_ev_sari_hujan_bertahan',
    locationId: 'kedai_sari',
    title: 'Numpang Berteduh di Teras Seng',
    description:
      'Gerimis siang mendadak turun tanpa aba-aba; empat warga sekaligus merapat ke bawah kanopi kuning kedai sambil mengibaskan sandal.',
    weatherFilter: ['GERIMIS', 'HUJAN_DERAS'],
    choices: [
      {
        id: 'geser_kursi',
        label: 'Geser bangku kayu agar semua kebagian tempat',
        outcomeText: 'Obrolan ringan di bawah suara hujan membuat suasana gang menghangat cepat.',
        warmthSpot: 'kedai_sari',
        warmthDelta: 2,
        focusBonus: 4,
      },
      {
        id: 'catat_keluhan',
        label: 'Dengar keluhan barang elektronik mereka sambil berteduh',
        outcomeText: 'Satu warga menyerahkan gulungan kabel bekas pakai yang masih bagus utuh.',
        partReward: 'copperWire',
        warmthSpot: 'kedai_sari',
        warmthDelta: 1,
      },
    ],
  },
  {
    id: 'day_ev_sari_teko_longgar',
    locationId: 'kedai_sari',
    title: 'Tutup Teko Aluminium Longgar',
    description:
      'Engsel tutup teko air panas Bu Sari goyang seperti gigi susu mau tanggal.',
    choices: [
      {
        id: 'kencangkan',
        label: 'Kencangkan paku kelingnya pakai tang saku',
        outcomeText: 'Teko menutup klik kembali; Bu Sari menyelipkan upah jajan kecil.',
        warmthSpot: 'kedai_sari',
        warmthDelta: 1,
        moneyDelta: 3000,
      },
      {
        id: 'saran_baru',
        label: 'Beri ganjalan kawat tembaga tipis sementara',
        outcomeText: 'Murah meriah dan langsung beres dalam sepuluh detik.',
        focusBonus: 3,
        warmthSpot: 'kedai_sari',
        warmthDelta: 1,
      },
    ],
  },

  // === 5-8: pos_ronda ===
  {
    id: 'day_ev_ronda_kentongan',
    locationId: 'pos_ronda',
    title: 'Kentongan Bambu Miring Sebelah',
    description:
      'Tali gantungan kentongan RT hampir putus terkena lembap berbulan-bulan, sementara bapak piket bingung mencari tali rafia.',
    choices: [
      {
        id: 'ikat_jumper',
        label: 'Bantu ikat ulang pakai sisa kabel serabut tebal',
        outcomeText: 'Kentongan kembali tegak dan warga piket memuji kepiawaian mengikat simpul.',
        warmthSpot: 'pos_ronda',
        warmthDelta: 2,
        memoryId: 'mem_f10_01',
      },
      {
        id: 'pinjam_tang',
        label: 'Tawarkan sisa lembaran timah tua yang tergeletak di bangku',
        outcomeText: 'Warga malah menemukan gulungan timah asli tertinggal di laci pos dan memberikannya kepadamu.',
        partReward: 'solderTin',
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
      },
    ],
  },
  {
    id: 'day_ev_ronda_catur_hilang',
    locationId: 'pos_ronda',
    title: 'Bidak Kuda Catur Hilang Satu',
    description:
      'Papan catur pos ronda kekurangan satu kuda putih; sementara diganti baut M8 berkarat.',
    choices: [
      {
        id: 'ganti_kapasitor',
        label: 'Pasangkan kapasitor bekas jadi "Kuda Elektronik" cadangan',
        outcomeText: 'Semua tertawa; baut M8-nya boleh dibawa pulang tapi ternyata berisi satu baterai koin bersih.',
        partReward: 'batteryBelt',
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
      },
      {
        id: 'nonton_main',
        label: 'Tonton dua bapak bertanding lima menit sambil istirahat',
        outcomeText: 'Kepala jauh lebih segar melihat langkah kuda yang aneh.',
        focusBonus: 5,
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
      },
    ],
  },
  {
    id: 'day_ev_ronda_listrik_sebelah',
    locationId: 'pos_ronda',
    title: 'Listrik Gang Mati Sebelah Jalur',
    description:
      'Sisi utara pos mendadak padam tiga menit gara-gara MCB rumah kosong menjepret.',
    minDay: 4,
    choices: [
      {
        id: 'cek_panel',
        label: 'Tunjuk sekering pusat mana yang perlu dinaikkan aman',
        outcomeText: 'Lampu kembali menyala dan petugas pos menitip uang terima kasih tipis.',
        warmthSpot: 'pos_ronda',
        warmthDelta: 2,
        moneyDelta: 4000,
      },
      {
        id: 'pinjam_senter',
        label: 'Nyalakan senter HP sebentar sampai lampu normal',
        outcomeText: 'Rumor: jaringan selatan malam nanti kemungkinan agak turun naik saat hujan.',
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
        rumorText: 'Info pos ronda: berjaga-jagalah soal blackout mendadak kalau badai turun malam ini.',
      },
    ],
  },
  {
    id: 'day_ev_ronda_kardus_hibah',
    locationId: 'pos_ronda',
    title: 'Kardus Barang Hibah Pindahan',
    description:
      'Penghuni ujung gang yang baru pindah meninggalkan sekardus komponen tua di teras pos.',
    choices: [
      {
        id: 'sortir_rapi',
        label: 'Bantu pilah yang aman biar tidak kehujanan',
        outcomeText: 'Kamu berhak menyimpan dua komponen kecil terbaik sebagai upah merapikan.',
        partReward: 'capacitor',
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
      },
      {
        id: 'beri_label',
        label: 'Tulis label jelas "Barang Rongsok Gratis"',
        outcomeText: 'Cepat beres dan warga senang halamannya rapi lagi.',
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
      },
    ],
  },

  // === 9-12: warung_rokok ===
  {
    id: 'day_ev_mei_kerupuk',
    locationId: 'warung_rokok',
    title: 'Tutup Kaleng Kerupuk Macet',
    description:
      'Cik Mei berjuang membuka tutup kaleng kerupuk putih yang penyok setelah jatuh dari bangku kecil.',
    choices: [
      {
        id: 'ketok_halus',
        label: 'Luruskan bibir kaleng pelan-pelan pakai gagang obeng',
        outcomeText: 'Kerupuk terselamatkan; Cik Mei memberi dua bungkus kecil dan satu resistor.',
        warmthSpot: 'warung_rokok',
        warmthDelta: 1,
        partReward: 'resistor',
      },
      {
        id: 'beli_permen',
        label: 'Beli permen jahe sekalian bantu pegangin kaleng',
        outcomeText: 'Hangat di tenggorokan seharga receh.',
        moneyDelta: -1500,
        focusBonus: 6,
        warmthSpot: 'warung_rokok',
        warmthDelta: 1,
      },
    ],
  },
  {
    id: 'day_ev_mei_baterai_tercampur',
    locationId: 'warung_rokok',
    title: 'Sekotak Baterai Baru & Bekas Tercampur',
    description:
      'Anak tetangga tidak sengaja menumpahkan kotak baterai remote campur aduk di depan kasir Cik Mei.',
    choices: [
      {
        id: 'uji_cepat',
        label: 'Pisahkan yang masih tersegel rapat dengan yang bekas',
        outcomeText: 'Cik Mei memuji ketelitianmu dan menyerahkan satu baterai koin yang berlebih.',
        partReward: 'batteryBelt',
        warmthSpot: 'warung_rokok',
        warmthDelta: 2,
      },
      {
        id: 'ajak_rapi',
        label: 'Susun ulang kotaknya biar tidak gampang jatuh',
        outcomeText: 'Etalase jadi lebih rapi untuk pembeli sore.',
        warmthSpot: 'warung_rokok',
        warmthDelta: 1,
        focusBonus: 2,
      },
    ],
  },
  {
    id: 'day_ev_mei_kipas_kasir',
    locationId: 'warung_rokok',
    title: 'Kipas Kasir Berbunyi "Kletek"',
    description:
      'Kipas jepit kecil milik Cik Mei tersangkut label harga plastik di kisi baling-balingnya.',
    choices: [
      {
        id: 'bersihkan_kisi',
        label: 'Cabut steker lalu lepaskan potongan labelnya',
        outcomeText: 'Kipas berputar senyap kembali; Cik Mei memberi tip es teh botol dingin.',
        warmthSpot: 'warung_rokok',
        warmthDelta: 1,
        moneyDelta: 2500,
      },
      {
        id: 'cek_steker',
        label: 'Sekalian rapikan kabelnya biar nggak melilit etalase',
        outcomeText: 'Warung kelihatan lebih lega.',
        warmthSpot: 'warung_rokok',
        warmthDelta: 1,
      },
    ],
  },
  {
    id: 'day_ev_mei_kucing_etalase',
    locationId: 'warung_rokok',
    title: 'Kucing Tetangga Tidur di Kardus Indomie',
    description:
      'Seekor kucing oranye asing tertidur pulas persis di atas tumpukan kardus mi yang hendak dihitung Cik Mei.',
    choices: [
      {
        id: 'hitung_dari_samping',
        label: 'Bantu hitung stok dari sisi kardus biar kucing nggak bangun',
        outcomeText: 'Kucing aman, stok tercatat, suasana hati membaik.',
        warmthSpot: 'warung_rokok',
        warmthDelta: 1,
        focusBonus: 4,
      },
      {
        id: 'tanya_gosip',
        label: 'Tanya kabar pelanggan gang yang sering mampir siang',
        outcomeText: 'Cik Mei berbagi bisikan tren harga komponen besok.',
        warmthSpot: 'warung_rokok',
        warmthDelta: 1,
        rumorText: 'Rumor Warung Cik Mei: harga timah solder di supplier besok kabarnya cukup stabil.',
      },
    ],
  },

  // === 13-16: kios_fotokopi ===
  {
    id: 'day_ev_jono_kertas_macet',
    locationId: 'kios_fotokopi',
    title: 'Paper Jam Menjelang Skripsi',
    description:
      'Mas Jono panik pelan melihat dua puluh lembar kertas A4 terjepit rapi di rol pemanas mesin fotokopi sebelah kiri.',
    choices: [
      {
        id: 'tarik_seragam',
        label: 'Pegang kedua ujung kertas dan tarik pelan searah rol',
        outcomeText: 'Keluar utuh tanpa robek sedikit pun! Mas Jono menghadiahi sepotong kapasitor cadangan.',
        partReward: 'capacitor',
        warmthSpot: 'kios_fotokopi',
        warmthDelta: 2,
      },
      {
        id: 'kipas_rol',
        label: 'Bantu buka pintu samping biar mesin dingin dua menit',
        outcomeText: 'Selesai beres dan mahasiswa di sebelah ikut lega.',
        warmthSpot: 'kios_fotokopi',
        warmthDelta: 1,
        moneyDelta: 3000,
      },
    ],
  },
  {
    id: 'day_ev_jono_skema_1989',
    locationId: 'kios_fotokopi',
    title: 'Skema Audio Tahun 1989',
    description:
      'Di bagian bawah baki pengembalian kertas terselip fotokopi diagram amplifier radio lawas bercap luntur.',
    choices: [
      {
        id: 'salin_rapi',
        label: 'Fotokopi ulang separuh halaman buat koleksi catatan bengkel',
        outcomeText: 'Pengetahuan diagram lama menambah kejernihan analisis di malam hari.',
        focusBonus: 5,
        warmthSpot: 'kios_fotokopi',
        warmthDelta: 1,
      },
      {
        id: 'tanya_pemilik',
        label: 'Titipkan di papan cari pemilik milik Mas Jono',
        outcomeText: 'Mas Jono memberi rumor hangat soal barang unik yang bakal lewat minggu ini.',
        warmthSpot: 'kios_fotokopi',
        warmthDelta: 2,
        rumorText: 'Kios Fotokopi: mahasiswa kos sering mencari bengkel setelah jam sepuluh malam.',
      },
    ],
  },
  {
    id: 'day_ev_jono_toner_kosong',
    locationId: 'kios_fotokopi',
    title: 'Kocokan Kartrid Terakhir',
    description:
      'Toner tinggal sedikit; Mas Jono menggoyang kartrid hitamnya ke kiri-kanan bak pengocok minuman.',
    choices: [
      {
        id: 'bersih_kontak_kartrid',
        label: 'Lap kuningan chip kartrid pakai penghapus bersih',
        outcomeText: 'Cetakan skema kembali hitam pekat! Mas Jono membayar jasa kopi tipis.',
        moneyDelta: 3500,
        warmthSpot: 'kios_fotokopi',
        warmthDelta: 1,
      },
      {
        id: 'ambil_scrap',
        label: 'Minta izin ambil bekas tombol mesin rusak dari kolong meja',
        outcomeText: 'Lumayan dapat komponen bongkaran siap pakai.',
        partReward: 'scrapPart',
        warmthSpot: 'kios_fotokopi',
        warmthDelta: 1,
      },
    ],
  },
  {
    id: 'day_ev_jono_lampu_scanner',
    locationId: 'kios_fotokopi',
    title: 'Lampu Scanner Berkedip Pelan',
    description:
      'Cahaya hijau pemindai dokumen bergerak setengah langkah lalu berhenti malu-malu.',
    choices: [
      {
        id: 'cek_rel',
        label: 'Bersihkan debu di rel batang besi pemindai',
        outcomeText: 'Pergerakan rel langsung halus seketika.',
        warmthSpot: 'kios_fotokopi',
        warmthDelta: 2,
        focusBonus: 3,
      },
      {
        id: 'pinjam_katalog',
        label: 'Pinjam majalah elektronik jadul Mas Jono lima menit',
        outcomeText: 'Membaca daftar pin IC klasik lumayan memancing ide.',
        warmthSpot: 'kios_fotokopi',
        warmthDelta: 1,
        partReward: 'icChip',
      },
    ],
  },

  // === 17-20: bengkel_jarot ===
  {
    id: 'day_ev_jarot_stopwatch',
    locationId: 'bengkel_jarot',
    title: 'Stopwatch Pintu Bang Jarot Telat 2 Detik',
    description:
      'Bang Jarot mengutak-atik jam stopwatch raksasa di tiang pintunya karena merasa rekor soldernya terpotong dua detik oleh pegas berkarat.',
    choices: [
      {
        id: 'candaan_halus',
        label: 'Celetuk: "Atau tangannya aja yang tambah pelan, Bang?"',
        outcomeText: 'Bang Jarot terbahak keras lalu melempar gulungan kabel cadangan buat membalas.',
        partReward: 'copperWire',
        warmthSpot: 'bengkel_jarot',
        warmthDelta: 1,
      },
      {
        id: 'oles_pegas',
        label: 'Bantu tetesi sedikit minyak pada pegas tombol start-nya',
        outcomeText: 'Klik stopwatch jadi tajam lagi; Jarot tampak senang.',
        warmthSpot: 'bengkel_jarot',
        warmthDelta: 2,
        focusBonus: 4,
      },
    ],
  },
  {
    id: 'day_ev_jarot_solder_miring',
    locationId: 'bengkel_jarot',
    title: 'Ujung Mata Solder Bang Jarot Patah Ujung',
    description:
      'Bang Jarot menatap ujung soldernya yang mulai berlubang karena terlalu sering mencongkel tutup kaleng.',
    choices: [
      {
        id: 'tukar_spons',
        label: 'Bagikan teknik membersihkan spons basah tanpa mengikir ujung',
        outcomeText: 'Jarot mencatat di papan tulisnya sambil membalas dengan uang koin timah.',
        warmthSpot: 'bengkel_jarot',
        warmthDelta: 2,
        partReward: 'solderTin',
      },
      {
        id: 'tantang_ringan',
        label: 'Tanya resep rahasia solder kilatnya',
        outcomeText: 'Jawabannya cuma: "Jangan minum kopi terlalu dingin di meja."',
        focusBonus: 4,
        warmthSpot: 'bengkel_jarot',
        warmthDelta: 1,
      },
    ],
  },
  {
    id: 'day_ev_jarot_papan_tarif',
    locationId: 'bengkel_jarot',
    title: 'Kapurnya Patah di Papan Tarif',
    description:
      'Bang Jarot mencoba menulis daftar tarif perbaikan promo dengan potongan kapur sepanjang dua sentimeter.',
    choices: [
      {
        id: 'tuliskan',
        label: 'Pinjami spidol papan dari tas kerja',
        outcomeText: 'Tulisan tarifnya langsung terbaca dari seberang jalan!',
        warmthSpot: 'bengkel_jarot',
        warmthDelta: 1,
        moneyDelta: 2000,
      },
      {
        id: 'beri_stiker',
        label: 'Beri saran supaya harga jangan dibuat terlalu murah',
        outcomeText: 'Jarot mengangguk setuju demi kesehatan ekonomi dua bengkel di gang ini.',
        warmthSpot: 'bengkel_jarot',
        warmthDelta: 2,
        rumorText: 'Obrolan Bang Jarot: jangan lupa cek kelayakan order sebelum lembur.',
      },
    ],
  },
  {
    id: 'day_ev_jarot_musik_keras',
    locationId: 'bengkel_jarot',
    title: 'Radio Bang Jarot Salah Frekuensi',
    description:
      'Speaker bengkel seberang menyiarkan iklan obat kumur dengan volume terlalu semangat untuk jam dua siang.',
    choices: [
      {
        id: 'bantu_tala',
        label: 'Arahkan antena kawatnya seperempat putaran ke selatan',
        outcomeText: 'Siaran langsung berubah jernih jadi instrumen santai.',
        warmthSpot: 'bengkel_jarot',
        warmthDelta: 1,
        focusBonus: 5,
      },
      {
        id: 'biarkan',
        label: 'Tertawa kecil dari teras karena iklannya lumayan absurd',
        outcomeText: 'Humor absurd siang itu membuat beban malam terasa ringan.',
        warmthSpot: 'bengkel_jarot',
        warmthDelta: 1,
      },
    ],
  },

  // === 21-24: rumah_hendra ===
  {
    id: 'day_ev_hendra_layangan',
    locationId: 'rumah_hendra',
    title: 'Layangan Tersangkut di Antena Bambu',
    description:
      'Dua anak tetangga memandang ujung tiang antena Pak Hendra dengan wajah penuh rasa bersalah karena benang gelasan mereka melilit tepat di elemen pengarah.',
    choices: [
      {
        id: 'turunkan_pelan',
        label: 'Bantu kaitkan tongkat panjang untuk melepaskan layangan utuh',
        outcomeText: 'Anak-anak bersorak pulang dan Pak Hendra tersenyum lebar menghadiahi resistor audio langka.',
        partReward: 'resistor',
        warmthSpot: 'rumah_hendra',
        warmthDelta: 2,
      },
      {
        id: 'cek_swr',
        label: 'Pastikan kabel koaksial bawahnya tidak ikut tertarik putus',
        outcomeText: 'Antena aman terkendali; Pak Hendra menyuguhkan air minum sejuk.',
        warmthSpot: 'rumah_hendra',
        warmthDelta: 1,
        focusBonus: 5,
      },
    ],
  },
  {
    id: 'day_ev_hendra_catatan_radio',
    locationId: 'rumah_hendra',
    title: 'Buku Log Frekuensi Tahun 1995',
    description:
      'Pak Hendra sedang menjemur buku tulis bersampul cokelat yang mencatat sinyal-sinyal radio malam belasan tahun silam.',
    choices: [
      {
        id: 'dengarkan_kisah',
        label: 'Dengar dua cerita singkat soal penyiar tengah malam dulu',
        outcomeText: 'Pak Hendra menghadiahi sekilas arsip catatan lama yang menenangkan.',
        warmthSpot: 'rumah_hendra',
        warmthDelta: 2,
        memoryId: 'mem_f10_14',
      },
      {
        id: 'rapikan_sampul',
        label: 'Bantu jepit halamannya supaya tak terbang tertiup angin siang',
        outcomeText: 'Halaman selamat dari angin sore.',
        warmthSpot: 'rumah_hendra',
        warmthDelta: 1,
      },
    ],
  },
  {
    id: 'day_ev_hendra_kawat_tembaga',
    locationId: 'rumah_hendra',
    title: 'Gulungan Kawat Enamel Bekas Pak Hendra',
    description:
      'Di teras kayu tersedia dua gulung kawat tua bekas proyek radio kristal beliau yang sudah selesai.',
    choices: [
      {
        id: 'terima_kawat',
        label: 'Minta separuh gulung buat persediaan bengkel',
        outcomeText: 'Kabel tembaga berkilau hangat masuk ke tasmu.',
        partReward: 'copperWire',
        warmthSpot: 'rumah_hendra',
        warmthDelta: 1,
      },
      {
        id: 'tukar_tips',
        label: 'Ceritakan tentang restorasi pusaka yang ingin kamu kerjakan',
        outcomeText: 'Pak Hendra mendoakan agar meja bengkel tetap hangat dan telaten.',
        warmthSpot: 'rumah_hendra',
        warmthDelta: 2,
        focusBonus: 4,
      },
    ],
  },
  {
    id: 'day_ev_hendra_pot_gerabah',
    locationId: 'rumah_hendra',
    title: 'Air Tadah Hujan Di Depan Teras',
    description:
      'Angin mendung menggoyangkan pot suplir gantung tepat di atas bangku baca Pak Hendra.',
    weatherFilter: ['MENDUNG', 'GERIMIS', 'HUJAN_DERAS'],
    choices: [
      {
        id: 'pindah_pot',
        label: 'Bantu pindahkan ke sudut teduh agar tidak menumpahi buku',
        outcomeText: 'Kursi dan buku aman; Pak Hendra tampak tenang.',
        warmthSpot: 'rumah_hendra',
        warmthDelta: 2,
      },
      {
        id: 'lap_bangku',
        label: 'Sekalian seka bangku kayu biar nyaman diduduki sore',
        outcomeText: 'Suasana halaman langsung rapi.',
        focusBonus: 3,
        warmthSpot: 'rumah_hendra',
        warmthDelta: 1,
      },
    ],
  },

  // === 25-28: kos_mira ===
  {
    id: 'day_ev_mira_kabel_gitar',
    locationId: 'kos_mira',
    title: 'Jack Gitar Mira Berkresek Pelan',
    description:
      'Mira keluar teras kos membawa kabel akai tiga meter yang suaranya putus-nyambung setiap ditekuk lima derajat.',
    choices: [
      {
        id: 'tekuk_ujung',
        label: 'Tunjukkan bagian leher konektor mana yang kendor',
        outcomeText: 'Mira langsung paham dan memberi tip ucapan terima kasih plus senyuman hangat.',
        moneyDelta: 3000,
        warmthSpot: 'kos_mira',
        warmthDelta: 2,
      },
      {
        id: 'beri_kawat',
        label: 'Kasih selongsong pelindung kabel sisa dari saku',
        outcomeText: 'Mira bilang melodi gitarnya nanti malam bakal jauh lebih bersih.',
        warmthSpot: 'kos_mira',
        warmthDelta: 2,
        rumorText: 'Kabar Kos Mira: bila memutar kaset malam nanti, suasananya bisa terasa makin pas.',
      },
    ],
  },
  {
    id: 'day_ev_mira_jemuran_hujan',
    locationId: 'kos_mira',
    title: 'Penyelamatan Jemuran Kosan',
    description:
      'Tiga tetes rintik pertama jatuh ke kanopi seng tepat saat dua anak kos lain sedang di kampus.',
    weatherFilter: ['MENDUNG', 'GERIMIS', 'HUJAN_DERAS'],
    choices: [
      {
        id: 'bantu_angkat',
        label: 'Bantu Mira mengangkat tiga gantungan baju ke teras kering',
        outcomeText: 'Semua baju selamat sebelum deras! Kamu dapat satu baterai sisa dari meja belajar kos.',
        partReward: 'batteryBelt',
        warmthSpot: 'kos_mira',
        warmthDelta: 2,
      },
      {
        id: 'pegang_pintu',
        label: 'Pegangin pintu hijau kos yang suka menutup keras kena angin',
        outcomeText: 'Terima kasih hangat dari anak-anak kos.',
        warmthSpot: 'kos_mira',
        warmthDelta: 1,
        focusBonus: 4,
      },
    ],
  },
  {
    id: 'day_ev_mira_kaset_kosong',
    locationId: 'kos_mira',
    title: 'Kaset Kosong Pita Terlipat',
    description:
      'Salah satu kaset latihan band Mira pitanya tergulung keluar sedikit setelah diputar pemutar portabel tua.',
    choices: [
      {
        id: 'gulung_pensil',
        label: 'Gulung balik pelan memakai pulpen segi enam',
        outcomeText: 'Pita masuk mulus ke rumahnya lagi! Mira membuka kenangan kecil sore.',
        warmthSpot: 'kos_mira',
        warmthDelta: 2,
        memoryId: 'mem_f10_19',
      },
      {
        id: 'cek_roda_kaset',
        label: 'Periksa gigi penggulung kaset biar tak tersangkut lagi',
        outcomeText: 'Berhasil lancar tanpa memutus rekaman.',
        warmthSpot: 'kos_mira',
        warmthDelta: 1,
        focusBonus: 3,
      },
    ],
  },
  {
    id: 'day_ev_mira_stopkontak_rame',
    locationId: 'kos_mira',
    title: 'Terminal Stopkontak Penuh Enam Colokan',
    description:
      'Di ruang tengah kos tampak satu stopkontak menanggung beban laptop, rice cooker, dan dua charger sekaligus.',
    choices: [
      {
        id: 'sarankan_pindah',
        label: 'Sarankan pisahkan rice cooker ke colokan dinding terpisah',
        outcomeText: 'Anak kos langsung memindahkan stekernya sebelum malam.',
        warmthSpot: 'kos_mira',
        warmthDelta: 2,
        focusBonus: 3,
      },
      {
        id: 'cek_sakelar_merah',
        label: 'Uji apakah sakelar lampu neon stopkontaknya masih normal',
        outcomeText: 'Masih aman; mendapat kapasitor bekas dari laci meja kerja mereka.',
        partReward: 'capacitor',
        warmthSpot: 'kos_mira',
        warmthDelta: 1,
      },
    ],
  },

  // === 29-32: menara_raka & lapak_musiman ===
  {
    id: 'day_ev_raka_sinyal_bersih',
    locationId: 'menara_raka',
    title: 'Jendela Angin Bersih dari Arah Selatan',
    description:
      'Raka memperlihatkan layar pemantau spektrum di pos bawah menara; angin siang yang cerah membuat grafik noise turun rata.',
    weatherFilter: ['CERAH', 'MENDUNG'],
    choices: [
      {
        id: 'amati_spektrum',
        label: 'Amati pola gelombang referensi bersama Raka',
        outcomeText: 'Mata jadi lebih tajam mengenali puncak sinyal untuk malam nanti.',
        focusBonus: 6,
        warmthSpot: 'menara_raka',
        warmthDelta: 1,
      },
      {
        id: 'titip_pesan',
        label: 'Titip sapaan buat warga yang mendengarkan radio gang',
        outcomeText: 'Raka berjanji menyelipkan kabar baik sebelum pergantian malam.',
        warmthSpot: 'menara_raka',
        warmthDelta: 2,
        rumorText: 'Raka di Menara: kejernihan udara hari ini bagus buat proyek radio atau penalaan.',
      },
    ],
  },
  {
    id: 'day_ev_raka_lampu_suar',
    locationId: 'menara_raka',
    title: 'Kaca Penutup Lampu Suar Berembun',
    description:
      'Kaca merah penanda menara tampak sedikit berkabut oleh sisa hujan semalam.',
    choices: [
      {
        id: 'lap_halus',
        label: 'Sekakan kain lembut dari tas alat',
        outcomeText: 'Suar menara berkedip bersih kembali; Raka memberi sebungkus komponen cadangan menara.',
        partReward: 'icChip',
        warmthSpot: 'menara_raka',
        warmthDelta: 2,
      },
      {
        id: 'cek_baut_kotak',
        label: 'Kencangkan satu baut pengunci tutup kotak baterai',
        outcomeText: 'Kotak baterai aman sebelum gerimis turun lagi.',
        warmthSpot: 'menara_raka',
        warmthDelta: 1,
        moneyDelta: 3000,
      },
    ],
  },
  {
    id: 'day_ev_bazar_laci_tombol',
    locationId: 'lapak_musiman',
    title: 'Stoples Penuh Kenop Putar Antik',
    description:
      'Penjaga bazar membiarkan siapa saja memilah stoples kaca besar berisi kenop volume radio dan sekering lawas.',
    seasonOnly: true,
    choices: [
      {
        id: 'pilih_dua',
        label: 'Pilih dua komponen paling mulus dengan tarif ramah',
        outcomeText: 'Dapat barang bekas berkualitas nyaris baru.',
        partReward: 'resistor',
        moneyDelta: -1500,
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
      },
      {
        id: 'obrol_koleksi',
        label: 'Tukar cerita tentang perangkat tertua yang pernah singgah di bengkel',
        outcomeText: 'Penjaga lapak sangat terhibur dan menawari secangkir teh.',
        focusBonus: 5,
        warmthSpot: 'pos_ronda',
        warmthDelta: 1,
      },
    ],
  },
  {
    id: 'day_ev_raka_angin_rel',
    locationId: 'menara_raka',
    title: 'Kereta Barang Melintas Di Ujung Rel',
    description:
      'Kereta logistik siang melintas pelan membunyikan klakson dua kali, memicu getaran halus di lantai pelat besi menara.',
    choices: [
      {
        id: 'pegang_termos',
        label: 'Pegangi cangkir kopi di meja logam agar tak bergeser tumpah',
        outcomeText: 'Berhasil selamat tanpa setetes pun tumpah; momen sunyi yang pas untuk menyegarkan kepala.',
        focusBonus: 5,
        warmthSpot: 'menara_raka',
        warmthDelta: 1,
      },
      {
        id: 'kumpulkan_scrap',
        label: 'Pungut sekrup dan potongan timah bekas yang bergetar jatuh dari laci pos',
        outcomeText: 'Lumayan menghemat stok bahan meja kerja.',
        partReward: 'scrapPart',
        warmthSpot: 'menara_raka',
        warmthDelta: 1,
      },
    ],
  },
];

export const DAY_EVENTS_BY_ID: Record<string, DayEventSpec> = Object.fromEntries(
  DAY_EVENTS.map((ev) => [ev.id, ev])
);

export function validateDayEventsCatalog(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (DAY_EVENTS.length < DAY_PHASE_BALANCE.minDayEventsCount) {
    errors.push(
      `Minimal ${DAY_PHASE_BALANCE.minDayEventsCount} kejadian siang diperlukan, saat ini ${DAY_EVENTS.length}.`
    );
  }
  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  for (const ev of DAY_EVENTS) {
    if (seenIds.has(ev.id)) errors.push(`ID kejadian siang duplikat: ${ev.id}`);
    seenIds.add(ev.id);
    if (seenTitles.has(ev.title)) errors.push(`Judul kejadian siang duplikat: ${ev.title}`);
    seenTitles.add(ev.title);
    if (!DAY_LOCATIONS_BY_ID[ev.locationId]) {
      errors.push(`Kejadian ${ev.id} menunjuk locationId tidak dikenal: ${ev.locationId}`);
    }
    if (!ev.description.trim() || ev.choices.length < 2) {
      errors.push(`Kejadian ${ev.id} deskripsi atau pilihan tidak lengkap.`);
    }
    for (const c of ev.choices) {
      if (!c.label.trim() || !c.outcomeText.trim()) {
        errors.push(`Kejadian ${ev.id} pilihan ${c.id} punya teks kosong.`);
      }
      if (c.warmthSpot && !GANG_SPOTS_BY_ID[c.warmthSpot]) {
        errors.push(`Kejadian ${ev.id} merujuk warmthSpot tidak dikenal: ${c.warmthSpot}`);
      }
      if (c.warmthDelta !== undefined && c.warmthDelta < 0) {
        errors.push(`Kejadian ${ev.id} dilarang menurunkan kehangatan gang.`);
      }
      if (c.moneyDelta !== undefined && c.moneyDelta < -8_000) {
        errors.push(`Kejadian ${ev.id} memiliki biaya terlalu besar (${c.moneyDelta}).`);
      }
      if (c.memoryId && !MEMORIES_BY_ID[c.memoryId]) {
        errors.push(`Kejadian ${ev.id} merujuk memoryId tidak ada: ${c.memoryId}`);
      }
    }
  }
  return { valid: errors.length === 0, errors };
}
