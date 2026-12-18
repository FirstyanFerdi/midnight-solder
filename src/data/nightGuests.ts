import { NIGHT_GUEST_BALANCE } from './balance';
import { DEVICES } from './devices';
import { NightGuestMutatorId, NightGuestSpec } from '../types/game';

/**
 * Daftar kata yang dilarang muncul di seluruh teks mode `noSupernatural: true`
 * (termasuk nama, peran, deskripsi mutator, dan seluruh dialog).
 */
export const SUPERNATURAL_FORBIDDEN_REGEX =
  /\b(hantu|arwah|roh|gaib|mistis|setan|jin|gentayangan|supranatural|terkutuk|makhluk\s*halus|alam\s*seberang|alam\s*lain|siluman|pocong|kuntilanak|tuyul)\b/i;

export const NIGHT_GUESTS_CATALOG: readonly NightGuestSpec[] = [
  {
    id: 'guest_01',
    supernaturalName: 'Mas Darwis (Penjaga Jam Malam Lama)',
    realisticName: 'Pak Darwis (Pensiunan Operator Pelabuhan)',
    supernaturalRole: 'Sosok berseragam radio subuh 1989',
    realisticRole: 'Pendatang larut dengan radio saku warisan dinas',
    deviceId: 'radio_saku',
    mutatorId: 'WAKTU_LAMBAT',
    mutatorName: 'Detik Mengulur',
    mutatorDescSupernatural:
      'Jarum jam serasa melambat mengikuti cerita masa lalu di gelombang AM.',
    mutatorDescRealistic:
      'Ritme kerja melambat santai menyesuaikan radio tua yang lamban panas.',
    greetingSupernatural:
      'Dingin ya jam dua begini. Tolong cek radio saku ini, beritanya berhenti di siaran tahun delapan sembilan.',
    greetingRealistic:
      'Maaf mengetuk larut malam. Radio dinas lama saya ini mendadak bisu di bagian tuner AM.',
    act1TextSupernatural:
      'Dulu suara pelabuhan di radio ini jadi teman begadang paling setia sebelum dermaga lama ditutup.',
    act1TextRealistic:
      'Radio ini dulu menemani giliran jaga dermaga timur sampai pensiun—sayang kalau cuma jadi pengganjal laci.',
    act2TextSupernatural:
      'Kalau gelombangnya jernih lagi malam ini, serasa dengar langkah teman-teman satu pos pulang lewat gerimis.',
    act2TextRealistic:
      'Pas suaranya bersih barusan, saya langsung teringat obrolan kopi hangat bareng rekan shift subuh dulu.',
    closingSupernatural:
      'Terima kasih. Biar siaran subuhnya jalan terus di meja kerjamu—sampai hujan berikutnya.',
    closingRealistic:
      'Terima kasih banyak sudah sabar meladeni tamu kemalaman. Salam buat kopi tubrukmu.',
    rewardMemoryIds: ['mem_arsip_01_a', 'mem_arsip_01_b', 'mem_arsip_01_c'],
    rewardBlueprintId: 'bp_pemancar_lofi',
    rewardCosmeticId: 'hat_beanie',
    rewardLetterId: 'letter_ng_01',
    accentHex: '#7CC6FE',
  },
  {
    id: 'guest_02',
    supernaturalName: 'Mbak Ratna (Jaga IGD Lorong Barat)',
    realisticName: 'Mbak Ratna (Perawat Pensiun Shift Malam)',
    supernaturalRole: 'Tamu bertuliskan angka kamar yang sudah lama kosong',
    realisticRole: 'Warga blok ujung yang sering pulang jam dua',
    deviceId: 'pager',
    mutatorId: 'GEMA',
    mutatorName: 'Gema Lorong',
    mutatorDescSupernatural:
      'Bunyi bip pager memantul tipis seperti lorong rumah sakit sunyi jam dua pagi.',
    mutatorDescRealistic:
      'Sirkuit speaker kecilnya menimbulkan gema tipis setiap kali nada uji berbunyi.',
    greetingSupernatural:
      'Pager ini bergetar lagi tepat pukul dua, padahal nomor panggilannya sudah tidak pernah berdering sejak lama.',
    greetingRealistic:
      'Saya masih menyimpan pager lama untuk kenang-kenangan, tapi layarnya mulai buram dan berdengung.',
    act1TextSupernatural:
      'Katanya pesan paling penting selalu datang saat semua orang mengira koridor sudah kosong.',
    act1TextRealistic:
      'Dulu setiap kali benda kecil ini berbunyi jam dua pagi, kopi hangat di pos jaga langsung ditinggal setengah gelas.',
    act2TextSupernatural:
      'Pesan terakhir di layarnya ternyata cuma mengingatkan: "Jangan lupa makan sebelum pulang." Sederhana, tapi bikin hangat.',
    act2TextRealistic:
      'Pesan uji di memorinya masih utuh—ternyata catatan kecil dari teman satu regu: "Hati-hati hujan di tikungan."',
    closingSupernatural:
      'Sekarang layarnya tenang lagi. Jangan terlalu sering lembur tanpa minum air putih, ya.',
    closingRealistic:
      'Jaga kesehatan ya kalau sering lembur. Terima kasih pager lamanya kembali nyala.',
    rewardMemoryIds: ['mem_arsip_02_a', 'mem_arsip_02_b', 'mem_arsip_02_c'],
    rewardBlueprintId: 'bp_pengingat_minum',
    rewardCosmeticId: 'acc_glasses',
    rewardLetterId: 'letter_ng_02',
    accentHex: '#4EF0D0',
  },
  {
    id: 'guest_03',
    supernaturalName: 'Bang Toro (Pemotret Gerimis)',
    realisticName: 'Bang Toro (Kolektor Klise Jalanan)',
    supernaturalRole: 'Bayangan berjaket kanvas dengan tas lensa lembap',
    realisticRole: 'Penikmat fotografi analog dari gang percetakan',
    deviceId: 'kamera_film',
    mutatorId: 'KABUT',
    mutatorName: 'Kabut Tengah Malam',
    mutatorDescSupernatural:
      'Embun tipis menyapu tepi meja kerja (nonaktif otomatis di Kontras Tinggi).',
    mutatorDescRealistic:
      'Lapisan embun malam dari tas lensa menyebar tipis di sudut meja (aman di Kontras Tinggi).',
    greetingSupernatural:
      'Shutter kamera ini macet di angka dua pagi—persis waktu jalanan gang terakhir kali dipotret sebelum aspal baru.',
    greetingRealistic:
      'Maaf baru sempat mampir sepulang dari kamar gelap teman. Mekanik rana kamera film ini tertahan.',
    act1TextSupernatural:
      'Kamera film tidak pernah lupa siapa saja yang pernah lewat di bawah lampu jalan yang sama.',
    act1TextRealistic:
      'Yang paling saya suka dari klise lama bukan ketajamannya, tapi bukti bahwa sudut gang ini pernah seramai itu.',
    act2TextSupernatural:
      'Klik rana yang lembut barusan membangunkan satu roll bayangan pos ronda dulu yang masih tersisa.',
    act2TextRealistic:
      'Begitu tuasnya halus kembali, rasanya ingin segera memotret genangan lampu neon di depan bengkelmu.',
    closingSupernatural:
      'Kapan-kapan kalau lampu gantungmu menyala hangat, jangan kaget kalau klisenya tampak akrab.',
    closingRealistic:
      'Terima kasih ya. Lain kali saya titip satu foto sudut gang malam buat ditempel di papanmu.',
    rewardMemoryIds: ['mem_arsip_03_a', 'mem_arsip_03_b'],
    rewardBlueprintId: 'bp_lampu_kaleng',
    rewardCosmeticId: 'acc_loupe',
    rewardLetterId: 'letter_ng_03',
    accentHex: '#A7B8D8',
  },
  {
    id: 'guest_04',
    supernaturalName: 'Nia (Penulis Catatan Kaset)',
    realisticName: 'Nia (Penulis Lagu Independen)',
    supernaturalRole: 'Pendengar setia kaset demo yang suaranya selalu mundur',
    realisticRole: 'Penulis lagu panggung kecil yang pulang latihan larut',
    deviceId: 'walkman',
    mutatorId: 'CERMIN',
    mutatorName: 'Cermin Terbalik',
    mutatorDescSupernatural:
      'Pita kaset seakan berputar dari sisi sebaliknya; fokus pada petunjuk tombol dan label.',
    mutatorDescRealistic:
      'Penjepit pita kaset sempat terpasang terbalik; ikuti petunjuk jalur utama dengan tenang.',
    greetingSupernatural:
      'Aku suka mendengar lagu dari sisi B sebelum selesai—rasanya seperti memutar ulang kenangan bengkel ini.',
    greetingRealistic:
      'Maaf kemalaman, Mas/Mbak. Baru pulang latihan dan Walkman berisi rekaman vokal kasar ini tiba-tiba macet.',
    act1TextSupernatural:
      'Setiap gesekan pita di dalam sini menyimpan suara tawa dari ruang latihan yang kini tinggal tembok bata.',
    act1TextRealistic:
      'Rekaman demo di dalamnya belum sempat dipindah ke mana-mana, penuh catatan nada spontan.',
    act2TextSupernatural:
      'Begitu sabuknya pas, nada gitarnya terdengar hangat lagi meski ruangannya sudah lama berubah.',
    act2TextRealistic:
      'Suaranya jernih lagi! Ternyata cuma karet sabuk dan sambungan jack-nya yang minta perhatian.',
    closingSupernatural:
      'Kalau suatu malam radionya memutar melodi familiar tanpa nama penyanyi, anggap saja itu salam balik.',
    closingRealistic:
      'Terima kasih sudah menyelamatkan draf rekaman malam ini. Kapan-kapan dengar kaset jadinya ya!',
    rewardMemoryIds: ['mem_arsip_04_a', 'mem_arsip_04_b', 'mem_arsip_04_c'],
    rewardBlueprintId: 'bp_kotak_musik',
    rewardCosmeticId: 'hat_beret',
    rewardLetterId: 'letter_ng_04',
    accentHex: '#B392F0',
  },
  {
    id: 'guest_05',
    supernaturalName: 'Pak Kusno (Penjaga Palang Rel Lama)',
    realisticName: 'Pak Kusno (Mantan Kepala Regu Perlintasan)',
    supernaturalRole: 'Tamu bertopi dinas tua yang hanya datang saat lonceng tidak berbunyi',
    realisticRole: 'Warga senior penyuka barang elektronik bertenaga listrik stabil',
    deviceId: 'jam_dinding_neon',
    mutatorId: 'SENYAP',
    mutatorName: 'Sunyi Mutlak',
    mutatorDescSupernatural:
      'Hujan dan bengkel mendadak senyap; andalkan mata serta teks caption sebagai penuntun.',
    mutatorDescRealistic:
      'Ruang bengkel hening sementara; modul menampilkan petunjuk visual dan caption pengganti bunyi.',
    greetingSupernatural:
      'Saat kereta terakhir lewat puluhan tahun lalu, neon jam ini ikut redup. Bantu nyalakan lagi angkanya.',
    greetingRealistic:
      'Jam dinding neon di ruang tamu rumah saya mendadak padam di angka dua. Boleh diperiksa sebentar?',
    act1TextSupernatural:
      'Dalam sunyi pukul dua, detak detik yang mantap sering lebih menenangkan daripada seribu lampu kota.',
    act1TextRealistic:
      'Saya terbiasa bekerja di keheningan shift subuh; asal jarum jamnya akur, malam terasa bersahabat.',
    act2TextSupernatural:
      'Cahaya neonnya kembali rata—cukup terang untuk menuntun siapa pun yang lewat gang tanpa tersandung.',
    act2TextRealistic:
      'Nyala neonnya teduh sekali sekarang, tidak berdengung mengganggu tidur di ruang sebelah.',
    closingSupernatural:
      'Jaga meja kerjamu tetap rapi di jam sunyi. Sampai jumpa saat gerimis kembali tebal.',
    closingRealistic:
      'Mantap hasilnya. Terima kasih masih buka membantu tetangga selarut ini.',
    rewardMemoryIds: ['mem_arsip_05_a', 'mem_arsip_05_b', 'mem_arsip_05_c'],
    rewardBlueprintId: 'bp_jam_pasir',
    rewardCosmeticId: 'jacket_parka',
    rewardLetterId: 'letter_ng_05',
    accentHex: '#63D49E',
  },
  {
    id: 'guest_06',
    supernaturalName: 'Teh Wulan (Penyeduh Wedang Tengah Malam)',
    realisticName: 'Teh Wulan (Peracik Wedang Jahe Keliling)',
    supernaturalRole: 'Sosok hangat berbau jahe dan cengkih di tepi embun',
    realisticRole: 'Penjual wedang jahe malam yang mangkal di perempatan dekat gang',
    deviceId: 'lampu_lava_retro',
    mutatorId: 'EMBUN_TETES',
    mutatorName: 'Embun Menetes',
    mutatorDescSupernatural:
      'Butir embun sejuk meluncur pelan di bingkai kerja tanpa merusak komponen.',
    mutatorDescRealistic:
      'Kaca depan meja berembun tipis oleh uap wedang jahe dan hujan dingin di luar.',
    greetingSupernatural:
      'Lampu hias gerobak dulu ikut dingin sejak musim hujan panjang. Boleh dipanaskan lagi lampunya?',
    greetingRealistic:
      'Kebetulan dorong gerobak lewat depan masih buka! Lampu lava pajangan saya ini lilinnya tidak mau naik.',
    act1TextSupernatural:
      'Orang-orang yang berhenti minum wedang jam dua biasanya bukan sekadar haus—mereka cuma butuh tempat berteduh.',
    act1TextRealistic:
      'Lampu goyang begini bikin pembeli betah duduk nunggu jahe panas meski baju luar basah kuyup.',
    act2TextSupernatural:
      'Gelembungnya naik perlahan lagi, mirip uap panci jahe waktu malam paling dingin di akhir tahun.',
    act2TextRealistic:
      'Warna lampunya langsung hangat lagi! Pas sekali buat menemani panci wedang keliling.',
    closingSupernatural:
      'Saya sisakan segelas hangat di meja kecilmu dalam ingatan. Jangan lupa beristirahat.',
    closingRealistic:
      'Ini sekalian satu plastik jahe kupas buat stok kopi malammu. Hati-hati dengan solder panas!',
    rewardMemoryIds: ['mem_arsip_06_a', 'mem_arsip_06_b'],
    rewardBlueprintId: 'bp_lampu_ikan',
    rewardCosmeticId: 'acc_scarf',
    rewardLetterId: 'letter_ng_06',
    accentHex: '#F5A623',
  },
  {
    id: 'guest_07',
    supernaturalName: 'Kang Ujang (Ronda Lintas Zaman)',
    realisticName: 'Kang Ujang (Relawan Ronda Blok Utara)',
    supernaturalRole: 'Pemegang senter lawas yang sorotnya menembus kabut lorong',
    realisticRole: 'Relawan kelurahan yang memeriksa lampu jalan sampai dini hari',
    deviceId: 'senter_tahan_banting',
    mutatorId: 'DETAK_LAMPU',
    mutatorName: 'Detak Lampu 02:00',
    mutatorDescSupernatural:
      'Bohlam ruangan bernapas pelan setiap beberapa detik mengikuti isyarat senter ronda.',
    mutatorDescRealistic:
      'Pantulan senter pengujian berirama tenang di meja kerja (statis pada Kurangi Gerak).',
    greetingSupernatural:
      'Sorot senter ini berkedip seirama kentongan pos lama—katanya masih ada satu sudut gelap yang belum disapa.',
    greetingRealistic:
      'Habis muter memeriksa saluran air gang utara, sakelar senter berat ini mendadak longgar.',
    act1TextSupernatural:
      'Tugas ronda di jam begini cuma memastikan setiap rumah yang masih menyala punya alasan tenang untuk tidur.',
    act1TextRealistic:
      'Senter berat begini andalan pos—kalau cuma baterai kecil suka habis sebelum jam tiga subuh.',
    act2TextSupernatural:
      'Cahayanya tidak lagi gemetar; lurus dan mantap sampai ke ujung pagar papan.',
    act2TextRealistic:
      'Fokus lampunya langsung bersih dan mantap, aman buat dipakai keliling sampai pagi.',
    closingSupernatural:
      'Terang sudah jalan di depan toko. Terima kasih tetap menjaga nyala lampu meja ini.',
    closingRealistic:
      'Siap lanjut ronda lagi! Makasih banyak bantuannya jam segini.',
    rewardMemoryIds: ['mem_arsip_07_a', 'mem_arsip_07_b'],
    rewardBlueprintId: 'bp_senter_dinamo',
    rewardCosmeticId: 'hat_visor',
    rewardLetterId: 'letter_ng_07',
    accentHex: '#FFE099',
  },
  {
    id: 'guest_08',
    supernaturalName: 'Mbah Yanto (Perekam Suara Pasar)',
    realisticName: 'Mbah Yanto (Arsiparis Audio Pasar Lama)',
    supernaturalRole: 'Pemilik tape tua penuh suara pasar pagi tahun sembilan puluhan',
    realisticRole: 'Warga sepuh penyimpan koleksi rekaman suara kampung halaman',
    deviceId: 'tape_recorder_k',
    mutatorId: 'REKAMAN_USANG',
    mutatorName: 'Rekaman Pita Usang',
    mutatorDescSupernatural:
      'Nuansa bingkai pita analog lama muncul di meja kerja sepanjang pemugaran.',
    mutatorDescRealistic:
      'Lapisan filter hangat bergaya dek kaset lawas menghiasi sudut panel uji.',
    greetingSupernatural:
      'Pita di dalam sini merekam hujan, penjual bubur, dan tawa gang. Sayang motor penariknya seret.',
    greetingRealistic:
      'Coba bantu cek pemutar pita besar ini, Nak. Suaranya mendayu kayak kaset kepanasan.',
    act1TextSupernatural:
      'Kalau suara manusia mudah dilupakan, biar pita magnetik yang menyimpannya buat generasi sesudahnya.',
    act1TextRealistic:
      'Di kaset ini tersimpan rekaman suara obrolan kakek-nenek tetangga waktu selamatan jalan dulu.',
    act2TextSupernatural:
      'Motornya berputar ajek lagi. Suara gerimis dari tiga puluh tahun lalu terdengar sebangun dengan hujan malam ini.',
    act2TextRealistic:
      'Kecepatan pitanya sudah kembali stabil! Tidak lagi mendayu saat bagian vokal diputar.',
    closingSupernatural:
      'Simpan baik-baik bunyi kecil di ruang kerjamu. Semua akan selalu terdengar saat waktunya pas.',
    closingRealistic:
      'Terima kasih ya, Nak. Kaset kenangan keluarga kami jadi aman diputar lagi.',
    rewardMemoryIds: ['mem_arsip_08_a', 'mem_arsip_08_b', 'mem_arsip_08_c'],
    rewardBlueprintId: 'bp_speaker_kardus',
    rewardCosmeticId: 'jacket_flannel',
    rewardLetterId: 'letter_ng_08',
    accentHex: '#D8A47F',
  },
  {
    id: 'guest_09',
    supernaturalName: 'Tante Marni (Penjahit Panggung Sudut)',
    realisticName: 'Tante Marni (Penjahit Kostum Teater Gang)',
    supernaturalRole: 'Tamu berselendang wol yang datang bersama bunyi lonceng jam antik',
    realisticRole: 'Penjahit senior yang sedang merapikan properti jam panggung',
    deviceId: 'jam_kuku_antik',
    mutatorId: 'KABEL_SILANG',
    mutatorName: 'Kabel Silang',
    mutatorDescSupernatural:
      'Benang penghubung antik menyilang rapi di depan modul—urai satu simpul sebelum mulai.',
    mutatorDescRealistic:
      'Kabel mekanisme lonceng tersilang sedikit; rapikan 1 simpul awal sebelum menyentuh PCB.',
    greetingSupernatural:
      'Jam kuku kecil ini dulu tergantung di belakang panggung teater gang—burungnya malu keluar sejak lampu padam.',
    greetingRealistic:
      'Saya mau pakai jam kuku ini sebagai properti panggung minggu depan, tapi jarum dan kabel pemicunya tersilang.',
    act1TextSupernatural:
      'Waktu di belakang panggung selalu punya detik sendiri: tenang, wangi kayu, dan penuh janji pertunjukan berikutnya.',
    act1TextRealistic:
      'Jam antik begini bukan soal akurasi atom, tapi bunyi klik hangatnya saat mengawali babak.',
    act2TextSupernatural:
      'Loncengnya berbunyi manis satu kali — pas sekali seperti tirai malam dibuka pelan.',
    act2TextRealistic:
      'Pegas loncengnya langsung ringan! Minggu depan panggung pasti kelihatan hidup.',
    closingSupernatural:
      'Terima kasih sudah menata benang waktu malam ini. Bengkelmu terasa seperti panggung paling hangat di gang.',
    closingRealistic:
      'Makasih banyak, manis. Nanti saya kabari kalau pementasan warga sudah buka kursi depan.',
    rewardMemoryIds: ['mem_arsip_09_a', 'mem_arsip_09_b'],
    rewardBlueprintId: 'bp_bel_angin',
    rewardCosmeticId: 'jacket_apron',
    rewardLetterId: 'letter_ng_09',
    accentHex: '#F38BA8',
  },
  {
    id: 'guest_10',
    supernaturalName: 'Bung Adi (Penjaga Piringan Tengah Malam)',
    realisticName: 'Bung Adi (Kolektor Piringan Hitam Blok Sebelah)',
    supernaturalRole: 'Sosok berjas tipis yang menitip satu lagu penutup sebelum pukul tiga',
    realisticRole: 'Tetangga baru pemilik kafe vinyl yang sering mengecek jarum piringan larut malam',
    deviceId: 'pemutar_piringan',
    mutatorId: 'NOCTURNE_RINGAN',
    mutatorName: 'Nokturne Ringan',
    mutatorDescSupernatural:
      'Cahaya biru malam turun lembut mengiringi piringan terakhir berputar tanpa gangguan.',
    mutatorDescRealistic:
      'Lampu meja meredup tenang bernuansa biru malam menyesuaikan putaran piringan vinyl.',
    greetingSupernatural:
      'Piringan terakhir kafe dulu berhenti tepat di tengah intro gitarnya. Maukah bantu menyempurnakan jarumnya?',
    greetingRealistic:
      'Piringan pemutar kafe saya suaranya goyah saat diputar 33 RPM. Boleh diperiksa sebentar?',
    act1TextSupernatural:
      'Lagu yang berhenti di tengah tidak pernah benar-benar hilang—ia cuma menunggu meja kerja yang sabar menyambungnya.',
    act1TextRealistic:
      'Pemutar piringan itu sensitif sekali sama getaran lantai dan debu halus di sabuk motor.',
    act2TextSupernatural:
      'Begitu jarum menyentuh alur lagi, melodi gitar hangat menyatu rapi dengan suara hujan di atap seng.',
    act2TextRealistic:
      'Putarannya mulus sempurna! Besok malam saya putar lagu khusus buat satu blok.',
    closingSupernatural:
      'Selamat bertugas sampai subuh, teknisi malam. Kaset "Jam 2 Pagi" ini milik bengkelmu sekarang.',
    closingRealistic:
      'Luar biasa telaten! Ini kaset kompilasi pribadi "Jam 2 Pagi" buat menemani bengkelmu begadang.',
    rewardMemoryIds: ['mem_arsip_10_a', 'mem_arsip_10_b', 'mem_arsip_10_c'],
    rewardBlueprintId: 'bp_kompas_hujan',
    rewardCosmeticId: 'acc_pin_baut',
    rewardLetterId: 'letter_ng_10',
    accentHex: '#89DCEB',
  },
];

export const NIGHT_GUESTS_BY_ID: Record<string, NightGuestSpec> = Object.fromEntries(
  NIGHT_GUESTS_CATALOG.map((g) => [g.id, g])
);

export interface NightGuestCatalogValidation {
  ok: boolean;
  errors: string[];
  totalGuests: number;
  totalArsipIds: number;
}

/**
 * Validasi otomatis katalog Jam Hantu:
 * - Jumlah tokoh >= NIGHT_GUEST_BALANCE.totalGuestsCount (10)
 * - Semua deviceId valid di DEVICES
 * - Mutator tersebar dan valid
 * - Mode noSupernatural (`*Realistic`, `mutatorName`, id) BEBAS kata supranatural/hantu
 */
export function validateNightGuestsCatalog(): NightGuestCatalogValidation {
  const errors: string[] = [];
  const mutatorSet = new Set<NightGuestMutatorId>();
  const arsipIds = new Set<string>();

  if (NIGHT_GUESTS_CATALOG.length < NIGHT_GUEST_BALANCE.totalGuestsCount) {
    errors.push(
      `NIGHT_GUESTS_CATALOG minimal ${NIGHT_GUEST_BALANCE.totalGuestsCount} tokoh, ditemukan ${NIGHT_GUESTS_CATALOG.length}`
    );
  }

  for (const spec of NIGHT_GUESTS_CATALOG) {
    if (!DEVICES[spec.deviceId]) {
      errors.push(`Device tidak ditemukan untuk ${spec.id}: ${spec.deviceId}`);
    }
    mutatorSet.add(spec.mutatorId);

    for (const mId of spec.rewardMemoryIds) {
      if (arsipIds.has(mId)) {
        errors.push(`ID Arsip Seberang duplikat: ${mId}`);
      }
      arsipIds.add(mId);
    }

    const realisticTexts = [
      spec.realisticName,
      spec.realisticRole,
      spec.mutatorName,
      spec.mutatorDescRealistic,
      spec.greetingRealistic,
      spec.act1TextRealistic,
      spec.act2TextRealistic,
      spec.closingRealistic,
    ];
    for (const txt of realisticTexts) {
      if (SUPERNATURAL_FORBIDDEN_REGEX.test(txt)) {
        errors.push(
          `Teks realistis pada ${spec.id} masih mengandung istilah terlarang: "${txt}"`
        );
      }
    }
  }

  if (mutatorSet.size < 10) {
    errors.push(`Minimal 10 mutator Jam Hantu unik, terpasang ${mutatorSet.size}`);
  }
  if (arsipIds.size < NIGHT_GUEST_BALANCE.minArsipFragments) {
    errors.push(
      `Total fragmen Arsip Seberang minimal ${NIGHT_GUEST_BALANCE.minArsipFragments}, ditemukan ${arsipIds.size}`
    );
  }

  return {
    ok: errors.length === 0,
    errors,
    totalGuests: NIGHT_GUESTS_CATALOG.length,
    totalArsipIds: arsipIds.size,
  };
}
