import { STORY_FLAGS, StoryFlag } from '../storyFlags';
import { RadioStationId, WeatherType } from '../../types/game';

export interface RadioStationMeta {
  id: RadioStationId;
  name: string;
  freqLabel: string;
  tagline: string;
  colorHex: string;
}

export const RADIO_STATIONS: Record<RadioStationId, RadioStationMeta> = {
  GANG_FM: {
    id: 'GANG_FM',
    name: 'Gang FM Komunitas',
    freqLabel: '93.4 FM',
    tagline: 'Celoteh warung, prakiraan hujan gang, dan info ronda.',
    colorHex: '#4EF0D0',
  },
  STASIUN_HENDRA: {
    id: 'STASIUN_HENDRA',
    name: 'Gelombang Hendra',
    freqLabel: 'AM 1080',
    tagline: 'Arsip siaran malam, lagu lama, dan surat pendengar.',
    colorHex: '#F5A623',
  },
  FREKUENSI_K: {
    id: 'FREKUENSI_K',
    name: 'Frekuensi Misterius K',
    freqLabel: '87.9 MHz',
    tagline: 'Hanya terdengar bening saat badai petir atau setelah dipercaya K.',
    colorHex: '#D884FF',
  },
};

export interface RadioSegment {
  id: string;
  stationId: RadioStationId;
  hostLabel: string;
  text: string;
  weatherFilter?: WeatherType[];
  requiredFlag?: StoryFlag;
  minDay?: number;
  minWarmth?: number;
}

const GANG_FM_LINES: readonly Omit<RadioSegment, 'id' | 'stationId'>[] = [
  { hostLabel: 'DJ Ujang', text: 'Selamat malam warga RT 04, hujan rintik membuat aspal depan minimarket berkilau seperti jalur PCB baru disolder.' },
  { hostLabel: 'Mbak Maya', text: 'Info lalu lintas gang: becak sayur Bang Mamat parkir agak mepet tiang lampu, mohon pelan-pelan ya Mas.' },
  { hostLabel: 'DJ Ujang', text: 'Yang lagi nyolder jam sebelas malem, jangan lupa bersihkan mata solder pakai spons lembap, bukan baju kaos!' },
  { hostLabel: 'Bu Sari (Telpon)', text: 'Pesan singkat dari kedai kopi: tempe mendoan baru keluar wajan lima menit lalu, masih ngebul!' },
  { hostLabel: 'Mas Jono', text: 'Kios fotokopi tutup setengah jam lagi, kalau ada mahasiswa butuh jilid cepat silakan ketuk kaca.' },
  { hostLabel: 'DJ Ujang', text: 'Prakiraan cuaca lokal: gerimis santai disertai bau tanah basah dan keinginan kuat menyeduh kopi hitam.' },
  { hostLabel: 'Pak RT', text: 'Imbauan pos ronda: sandal jepit warna hijau ukuran 42 ditemukan di dekat pot mangga, silakan ambil tanpa denda.' },
  { hostLabel: 'Cik Mei', text: 'Stok baterai AA ukuran tanggung di warung baru datang satu kotak, yang jam dindingnya mogok merapat.' },
  { hostLabel: 'DJ Ujang', text: 'Seseorang baru saja reques lagu gitar akustik pelan—katanya buat nemenin dia bongkar radio tua.' },
  { hostLabel: 'Anak Kos', text: 'Salam buat abang bengkel nomor 17A, kipas angin kami sudah tiga minggu anteng nggak berisik lagi!' },
  { hostLabel: 'DJ Ujang', text: 'Peringatan halus tengah malam: kalau mencium bau timah lebih wangi daripada nasi goreng, itu tandanya kamu butuh istirahat.' },
  { hostLabel: 'Bang Arif PLN', text: 'Tim piket baru selesai mengencangkan klem gardu utara; mohon maklum kalau lampu sempat berkedip sedetik.' },
  { hostLabel: 'Mbak Maya', text: 'Fakta unik malam ini: tujuh dari sepuluh kucing komplek terpantau tidur di atas keset toko yang lampunya kuning.' },
  { hostLabel: 'DJ Ujang', text: 'Bagi ojol yang masih narik di tengah gerimis, jas hujan jangan cuma dipajang di jok ya!' },
  { hostLabel: 'Penjual Putu', text: 'Lewat di tikungan selatan sepuluh menit lagi—kalau dengar peluit bambu jangan langsung kaget.' },
  { hostLabel: 'DJ Ujang', text: 'Tips hemat baterai: matikan radio kalau sudah ketiduran, meski suara saya memang merdu bikin nyenyak.' },
  { hostLabel: 'Koh Ahmad', text: 'Besok sore lapak pasar loak buka jam lima, ada gulungan tembaga murni sama kaset band kota tua.' },
  { hostLabel: 'Mpok Tini', text: 'Jangan lupa bawa obeng kecil kalau main ke lapak rongsok besok sore, siapa tahu ketemu sekring bagus.' },
  { hostLabel: 'DJ Ujang', text: 'Kabarnya malam ini langit agak mendung berat; siapkan lampu darurat sebelum bikin kopi.' },
  { hostLabel: 'Mas Rio', text: 'Buat yang suka koleksi stiker neon sama ikat kepala, mampir-mampir ke lapak komponen bekas!' },
  { hostLabel: 'DJ Ujang', text: 'Siapa yang tahu di mana ujung kabel antena tua di atas gedung fotokopi? Katanya nyambung ke tiang tahun 92.' },
  { hostLabel: 'Bu RT', text: 'Besok pagi kerja bakti bersihkan selokan digeser jadi jam sembilan karena hujan malam ini cukup awet.' },
  { hostLabel: 'Reno', text: 'Halo radio! Aku baru belajar lampu paralel di bengkel sebelah, ternyata nggak meledak!' },
  { hostLabel: 'DJ Ujang', text: 'Kalau ada suara mendesis di radio kamu, coba geser sedikit ke kiri—kadang kucing tetangga duduk di atas kabel.' },
  { hostLabel: 'DJ Ujang', text: 'Sudah masuk lewat jam dua belas. Lampu bengkel di ujung gang masih jadi satu-satunya kotak terang.' },
  { hostLabel: 'Tukang Sekoteng', text: 'Sekoteng jahe panas baru melintas dekat masjid, jahenya ekstra buat yang tangannya kedinginan.' },
  { hostLabel: 'DJ Ujang', text: 'Pendengar setia di lantai dua kos pintu hijau mengirimkan salam tanpa nama buat teknisi komputer.' },
  { hostLabel: 'Bang Joni', text: 'Hati-hati genangan di dekat selokan barat, ban motor bisa nyiprat sampai ke kaca ruko.' },
  { hostLabel: 'DJ Ujang', text: 'Segmen jeda sunyi lima detik: dengarkan bunyi hujan di luar jendelamu... oke kembali ke siaran.' },
  { hostLabel: 'Kak Nina', text: 'Dua piringan hitam tua baru kucuci pakai air suling, suaranya bening seperti hujan pertama.' },
  { hostLabel: 'Oma Sinta', text: 'Kalau hujan deras nanti sore, jangan kaget lihat payung ungu nangkring di pojok pasar.' },
  { hostLabel: 'DJ Ujang', text: 'Terima kasih untuk para pekerja shift malam—jaga toko, jaga pos ronda, maupun jaga hati sendiri.' },
  { hostLabel: 'Sari', text: 'Air mendidih! Kopi tubruk gratis buat petugas ronda lewat depan kedai malam ini.', requiredFlag: STORY_FLAGS.SARI_SHOP_THRIVING },
  { hostLabel: 'Mira', text: 'Baru rekaman demo pakai kaset hasil servisan kemarin, suaranya hangat banget tanpa dengung!', requiredFlag: STORY_FLAGS.MIRA_DISCOUNT },
  { hostLabel: 'Raka', text: 'Lampu menara selatan sudah normal 100%, semua jalur kabel darurat aman dari petir.', requiredFlag: STORY_FLAGS.RAKA_TRUSTED },
  { hostLabel: 'DJ Ujang', text: 'Petir menyambar agak jauh di barat—pastikan perangkat elektronik sensitif pakai grounding yang baik!', weatherFilter: ['THUNDERSTORM'] },
  { hostLabel: 'Mbak Maya', text: 'Hujan deras sekali malam ini! Kalau air talang meluap, jangan panik—siapkan kaleng penampung saja.', weatherFilter: ['HEAVY_RAIN', 'THUNDERSTORM'] },
  { hostLabel: 'DJ Ujang', text: 'Gerimis tenang cocok buat menyolder perlahan tanpa terburu-buru.', weatherFilter: ['DRIZZLE'] },
  { hostLabel: 'Pak RT', text: 'Rasanya seluruh gang malam ini terasa lebih akrab—banyak lampu teras tetangga yang ikut dibiarkan menyala.', minWarmth: 12 },
  { hostLabel: 'DJ Ujang', text: 'Kabarnya bengkel 17A sekarang punya rak pajangan barang rakitan lucu buatan teknisi sendiri!', minDay: 3 },
  { hostLabel: 'Anak Kos', text: 'Katanya lampu akuarium kaleng biskuit yang dirakit teknisi kemarin sekarang jadi tren di gang.', minDay: 5 },
  { hostLabel: 'Tukang Pos', text: 'Surat untuk bengkel 17A aman kering dalam plastik dobel—terima kasih teh hangatnya tempo hari!', minWarmth: 8 },
  { hostLabel: 'DJ Ujang', text: 'Pukul satu malam: waktu terbaik mengecek apakah kopi di sebelah mouse sudah dingin atau belum.' },
  { hostLabel: 'Bu Ningsih', text: 'Mixer kue sudah kembali ngebut! Besok kuantar kue lapis ke pos ronda.' },
  { hostLabel: 'Pak Darma', text: 'Radio saku yang diperbaiki kemarin masih jernih menangkap siaran dari ujung kebun.' },
  { hostLabel: 'DJ Ujang', text: 'Ada iklan layanan masyarakat tidak resmi: sayangi kucing bengkel Anda dengan mengelus telinganya.' },
  { hostLabel: 'Mbak Maya', text: 'Sebelas lampu jalan gang dilaporkan menyala kompak malam ini, tidak ada titik gelap.' },
  { hostLabel: 'Bang Ujang', text: 'Suara kunci pas di bengkel motor sebelah resmi istirahat jam sepuluh, tinggal gerimis menemani.' },
  { hostLabel: 'DJ Ujang', text: 'Musik pelan kembali diputar di 93.4 FM—silakan lanjut berkarya di balik meja kerja.' },
  { hostLabel: 'DJ Ujang', text: 'Buat yang baru saja menebak gejala kerusakan pelanggan tepat sasaran—mantap, telingamu memang peka!' },
  // +14 Gang FM tambahan (Fase 10)
  { hostLabel: 'Cik Mei', text: 'Kabar warung: keripik singkong pedas manis aman tidak melempem meski kelembapan gang naik malam ini.' },
  { hostLabel: 'Bang Arif PLN', text: 'Laporan tiang #12: burung hantu tetangga sempat bertengger di sebelah kotak trafo, aman sentosa.' },
  { hostLabel: 'DJ Ujang', text: 'Tips ngopi jam satu pagi: taruh gelas setidaknya sepuluh senti dari alas solder supaya kopi tidak rasa resin.' },
  { hostLabel: 'Mbak Maya', text: 'Anak kos nomor empat minta disalamkan ke tukang solder yang minggu lalu membenarkan mixer ibunya.' },
  { hostLabel: 'Bu Sari', text: 'Kedai kami masih hangat menyeduh teh melati kalau ada pekerja malam lewat pulang.' },
  { hostLabel: 'Pak RT', text: 'Kucing oren dan Baut terpantau rukun duduk berjarak satu meter di trotoar basah tadi.' },
  { hostLabel: 'DJ Ujang', text: 'Seseorang menitip salam: "Semoga malam ini tidak ketemu kapasitor mengembung yang isinya penuh kenangan."' },
  { hostLabel: 'Mas Jono', text: 'Besok pagi kertas HVS baru turun—kios fotokopi siap membantu skripsi anak kos.' },
  { hostLabel: 'DJ Ujang', text: 'Hujan deras begini enaknya mendengarkan dengung rendah trafo sambil menatap lampu merah kecil di sudut meja.', weatherFilter: ['HEAVY_RAIN'] },
  { hostLabel: 'Anak Kos', text: 'Playlist kaset dari bengkel 17A kemarin sempat kedengaran sampai jendela depan—tenang banget!' },
  { hostLabel: 'Bang Udin', text: 'Loyang martabak terakhir resmi ditutup; sisa minyaknya kami kirim salam hangat untuk tim jaga malam.' },
  { hostLabel: 'DJ Ujang', text: 'Berita hangat lokal: ternyata memutar potensiometer volume berulang-ulang memang bisa membantu debu berjatuhan, tapi tetap lebih awet dibersihkan.' },
  { hostLabel: 'Mbak Maya', text: 'Jalanan menuju terminal sudah sepi; hanya tersisa suara rintik hujan dan sepeda tukang ronda.' },
  { hostLabel: 'DJ Ujang', text: 'Jangan lupa regangkan jari-jari setiap selesai satu perangkat—tangan teknisi itu aset paling berharga.' },
];

const HENDRA_LINES: readonly Omit<RadioSegment, 'id' | 'stationId'>[] = [
  { hostLabel: 'Pak Hendra (Arsip 1988)', text: 'Selamat malam pendengar di mana pun berada. Malam ini kota diguyur gerimis tenang dari utara.' },
  { hostLabel: 'Pak Hendra', text: 'Di era tabung vakum, kamu harus menunggu sepuluh detik sebelum suara penyiar muncul—mengajarkan sabar.' },
  { hostLabel: 'Pak Hendra', text: 'Surat dari pendengar di pinggir rel: "Radio ini satu-satunya suara yang tidak menghakimi waktu saya lembur."' },
  { hostLabel: 'Pak Hendra', text: 'Menyolder yang baik tidak butuh tergesa. Cukup dua detik di suhu yang tepat, lalu biarkan timah mengeras tenang.' },
  { hostLabel: 'Pak Hendra', text: 'Lagu instrumen saksofon berdebu tahun delapan puluhan... maaf kalau ada bunyi *kresek* halus dari jarum piringan.' },
  { hostLabel: 'Pak Hendra', text: 'Tahukah kamu? Suara statis FM antara dua stasiun sebenarnya berisi gema lemah dari badai petir ribuan kilometer jauhnya.' },
  { hostLabel: 'Pak Hendra', text: 'Saya masih ingat suara pintu bengkel kecil yang berbunyi tiap ada orang membawa kaset putus di tengah hujan.' },
  { hostLabel: 'Pak Hendra', text: 'Untuk kamu yang bekerja malam ini: hasil rapi yang bertahan lima tahun jauh lebih berharga daripada yang cepat lima menit.' },
  { hostLabel: 'Pak Hendra (Live Uji)', text: 'Tes... tes... gelombang AM resmi mengantongi izin siaran komunitas warga! Terima kasih untuk bantuanmu menjaga pemancar!', requiredFlag: STORY_FLAGS.HENDRA_LEGAL },
  { hostLabel: 'Pak Hendra (Jalur Lama)', text: 'Hanya sebentar sebelum subuh... mengudara lewat frekuensi kenangan yang belum pernah benar-benar saya matikan.', requiredFlag: STORY_FLAGS.HENDRA_OLD_FREQ },
  { hostLabel: 'Pak Hendra', text: 'Kartu pos lama bertahun 1991: "Terima kasih Pak Hendra, ibu saya tertawa mendengar kuis tebak lagu kemarin."' },
  { hostLabel: 'Pak Hendra', text: 'Malam ketika listrik padam seluruh kota, radio baterai kecil menjadi jendela terakhir ke dunia luar.' },
  { hostLabel: 'Pak Hendra', text: 'Mari kita dengarkan dering piano elektrik pelan, sepelan rintik air di atap seng tua.' },
  { hostLabel: 'Pak Hendra', text: 'Jangan remehkan sebuah resistor kecil; tanpanya, arus berlebih akan membakar seluruh impian di papan sirkuit.' },
  { hostLabel: 'Pak Hendra', text: 'Pendengar dari warung seberang mengirim salam hangat agar penyiar tidak lupa minum air putih.' },
  { hostLabel: 'Pak Hendra', text: 'Pita kaset yang tergulung kusut selalu bisa diputar kembali dengan pensil HB dan kesabaran lima menit.' },
  { hostLabel: 'Pak Hendra', text: 'Setiap kota punya suara dengung dasarnya sendiri: dengung trafo 50Hz yang mengiringi tidur jutaan orang.' },
  { hostLabel: 'Pak Hendra', text: 'Badai petir malam ini agak tebal; kapasitor penyaring di pemancar saya bekerja lembur agar suara tetap bulat.', weatherFilter: ['THUNDERSTORM'] },
  { hostLabel: 'Pak Hendra', text: 'Saat hujan deras begini, gelombang AM memang merambat agak nakal memantul di awan rendah.', weatherFilter: ['HEAVY_RAIN', 'THUNDERSTORM'] },
  { hostLabel: 'Pak Hendra', text: 'Ketika malam gerimis tipis seperti ini, kamu hampir bisa mendengar embun turun di tiang antena.', weatherFilter: ['DRIZZLE'] },
  { hostLabel: 'Pak Hendra', text: 'Banyak warga gang kembali menyalakan radio meja mereka minggu ini—rasa kesepian kota terasa sedikit berkurang.', minWarmth: 10 },
  { hostLabel: 'Pak Hendra', text: 'Kalau meja kerjamu sudah penuh benda rakitan lucu, berarti ruangan itu benar-benar milikmu.' },
  { hostLabel: 'Pak Hendra', text: 'Ada kalanya kita memperbaiki barang orang bukan karena harganya, melainkan karena tidak tega melihat kenangan dibuang.' },
  { hostLabel: 'Pak Hendra', text: 'Jarum VU meter menyentuh zona kuning hangat. Selamat bekerja, teknisi.' },
  { hostLabel: 'Pak Hendra', text: 'Rekaman wawancara pengrajin tape deck tahun 1986: "Baut yang hilang selalu lebih penting dari baut yang lengkap."' },
  { hostLabel: 'Pak Hendra', text: 'Kadang keheningan dua detik di antara lagu terasa lebih jujur daripada seribu kata pembuka.' },
  { hostLabel: 'Pak Hendra', text: 'Dari ujung selatan kota sampai gang tempatmu duduk sekarang—gelombang ini menyapa dengan suara lembut.' },
  { hostLabel: 'Pak Hendra', text: 'Bila matamu mulai lelah menatap jalur tembaga hijau, tutup matamu lima detik dan dengarkan hujan.' },
  { hostLabel: 'Pak Hendra', text: 'Satu lagi piringan vinyl berputar pelan menuju pukul dua pagi.' },
  { hostLabel: 'Pak Hendra', text: 'Barang elektronik terbaik adalah yang dirancang agar mudah dibuka kembali dengan satu obeng biasa.' },
  { hostLabel: 'Pak Hendra', text: 'Saya mendengar radio kristal rakitan tangan kini populer lagi di bengkel sebelah—sungguh indah.', minDay: 2 },
  { hostLabel: 'Pak Hendra', text: 'Di laci meja studio lama saya masih tersimpan obeng gagang kuning dari hari pertama siaran.' },
  { hostLabel: 'Pak Hendra', text: 'Jangan takut memutar dial perlahan; di antara suara bising pasti ada sinyal hangat.' },
  { hostLabel: 'Pak Hendra', text: 'Salam hormat untuk anak muda yang memilih memperbaiki ketimbang langsung mengganti baru.' },
  { hostLabel: 'Pak Hendra', text: 'Pukul dua lebih tiga puluh: malam mulai turun ke warna biru pucat sebelum fajar.' },
  { hostLabel: 'Pak Hendra', text: 'Terima kasih sudah mendengarkan AM 1080 hingga titik ini. Sampai jumpa di gelombang besok.' },
  { hostLabel: 'Pak Hendra', text: 'Biar kata orang radio AM sudah ketinggalan zaman, suara gerimis tetap paling cocok lewat gelombang ini.' },
  { hostLabel: 'Pak Hendra', text: 'Selamat ulang tahun ke sekian untuk pemancar tabung yang tidak pernah menyerah.' },
  { hostLabel: 'Pak Hendra', text: 'Satu cangkir kopi lagi untuk menemani baris solder terakhir malam ini.' },
  { hostLabel: 'Pak Hendra', text: 'Sinyal ditutup sebentar oleh suara dengung lembut... dan kembali bening.' },
  { hostLabel: 'Pak Hendra', text: 'Tetap jaga suhu ruang, jaga suhu hati. Selamat malam.' },
  { hostLabel: 'Pak Hendra', text: 'Kaset berputar lambat... membawa memori masa ketika lampu merkuri gang masih berwarna oranye.' },
  { hostLabel: 'Pak Hendra', text: 'Satu-satunya peraturan di studio malam ini: jangan biarkan secangkir kopi mendingin sia-sia.' },
  { hostLabel: 'Pak Hendra', text: 'Terima kasih telah menjadi pendengar setia di balik kaca etalase yang berkabut.' },
  { hostLabel: 'Pak Hendra', text: 'Suara jangkrik yang entah bagaimana lolos masuk ke mikrofon jendela studio... kita biarkan saja.' },
  // +14 Pak Hendra tambahan (Fase 10)
  { hostLabel: 'Pak Hendra', text: 'Banyak radio tua di gudang rumah orang hanya butuh sabuk karet baru untuk bersuara gagah kembali.' },
  { hostLabel: 'Pak Hendra', text: 'Saya sering membayangkan setiap titik solder kecil sebagai jabat tangan hangat antara masa lalu dan masa kini.' },
  { hostLabel: 'Pak Hendra', text: 'Jika suatu malam kamu memutar kaset hasil racikanmu sendiri, kirim kabarnya lewat angin hujan—siapa tahu terbaca di sini.' },
  { hostLabel: 'Pak Hendra', text: 'Lagu instrumen tahun 1982 berikutnya didedikasikan untuk siapa pun yang sedang menimbang antara beli baru atau memperbaiki yang lama.' },
  { hostLabel: 'Pak Hendra', text: 'Pada jam dua dini hari, sinyal AM menempuh jarak paling jauh melintasi lembah-lembah sunyi kota.' },
  { hostLabel: 'Pak Hendra', text: 'Jangan khawatir jika papan tulis targetmu hanya berisi dua tugas kecil; ketenangan jauh lebih awet dari tergesa.' },
  { hostLabel: 'Pak Hendra', text: 'Suara jarum piringan di studio tua ini masih sehalus sepuluh tahun lalu sejak pertama kali dikalibrasi.' },
  { hostLabel: 'Pak Hendra', text: 'Kepada pendengar di bengkel nomor tujuh belas: lampu meja amber itu terlihat jelas seperti bintang di tengah gang basah.', minWarmth: 8 },
  { hostLabel: 'Pak Hendra', text: 'Sebuah tape deck yang dirawat lembut akan mengingat lagu kesukaan pemiliknya lebih lama daripada memori flash.' },
  { hostLabel: 'Pak Hendra', text: 'Ketika guntur datang agak dekat, kita turunkan volume sejenak lalu membiarkan hujan mengambil alih panggung.', weatherFilter: ['THUNDERSTORM'] },
  { hostLabel: 'Pak Hendra', text: 'Pesan dari seorang pemilik jam lonceng kuno: waktu yang berdetak jujur selalu menenangkan hati.' },
  { hostLabel: 'Pak Hendra', text: 'Sekering terbaik adalah kesabaran teknisi sebelum menekan sakelar uji nyala.' },
  { hostLabel: 'Pak Hendra', text: 'Di balik kaca studio, embun mulai membentuk garis-garis kecil menuju fajar.' },
  { hostLabel: 'Pak Hendra', text: 'Selamat melanjutkan pengerjaan terakhir malam ini. Jangan lupa mengunci jendela sebelum tidur.' },
];

const FREKUENSI_K_LINES: readonly Omit<RadioSegment, 'id' | 'stationId'>[] = [
  { hostLabel: '87.9 MHz · Statis', text: '...satu-empat-nol... jalur selatan bebas gangguan... hujan di atas menara cukup lebat.' },
  { hostLabel: 'Suara K (Pelan)', text: 'Kalau kamu memutar ke frekuensi ini di tengah badai, berarti osilator di meja kerjamu tersusun cukup rapi.' },
  { hostLabel: '87.9 MHz · Beacon', text: '*bip... bip-bip...* Kompas petir menunjukkan muatan statis bergerak pelan ke arah timur.' },
  { hostLabel: 'Suara K', text: 'Kebanyakan orang hanya melihat barang elektronik yang rusak sebagai sampah. Aku suka melihatnya sebagai saksi bisu.' },
  { hostLabel: '87.9 MHz · Statis', text: '...kapasitor decoupling terpasang... noise 60Hz ditekan tujuh desibel...' },
  { hostLabel: 'Suara K', text: 'Jangan terlalu keras menyolder jam segini. Suara kipas dan hujan sudah cukup menjaga tempat ini tetap hidup.', requiredFlag: STORY_FLAGS.K_TRUSTED_HIGH },
  { hostLabel: '87.9 MHz · Arsip', text: 'Catatan log #19: bengkel kecil di gang nomor tujuh belas masih menyala paling lambat dibanding satu blok kiri-kanan.' },
  { hostLabel: 'Suara K', text: 'Kadang aku berdiri lima menit di ujung rel hanya untuk melihat cahaya kuning jendelamu memantul di genangan air.' },
  { hostLabel: '87.9 MHz · Statis', text: '...badai malam ini menyulitkan transmisi jarak jauh, tapi gelombang pendek antar-gang justru sejernih kaca.', weatherFilter: ['THUNDERSTORM'] },
  { hostLabel: 'Suara K', text: 'Petir menyambar menara timur? Bukan masalah. Grounding yang kupasang minggu lalu cukup kokoh.', weatherFilter: ['THUNDERSTORM'] },
  { hostLabel: '87.9 MHz · Kode', text: '...02-01-44... paket komponen darurat dititipkan di keranjang belakang kios tua...' },
  { hostLabel: 'Suara K', text: 'Ada perangkat yang memang sebaiknya tidak dihubungkan ke internet—cukup kabel tembaga, suara pelan, dan sepasang tangan terampil.' },
  { hostLabel: '87.9 MHz · Statis', text: '...sinyal menghilang tiga detik ditelan guntur... ...kembali terbaca kuat...' },
  { hostLabel: 'Suara K', text: 'Kau membiarkan hampir semua warga gang tahu lampumu menyala sampai dini hari. Strategi yang anehnya sangat efektif.', minWarmth: 15 },
  { hostLabel: '87.9 MHz · Beacon', text: '*ting... ting...* Frekuensi ini bukan untuk siaran berita—hanya tanda bahwa seseorang lain juga belum tidur.' },
  { hostLabel: 'Suara K', text: 'Pesan singkat: jika kotak detektor di bawah etalasemu berkedip, itu cuma kucing belang lewat dekat pagar.' },
  { hostLabel: '87.9 MHz · Statis', text: '...frekuensi bergeser 0.02 MHz... suhu udara 22 derajat Celsius... gerimis tetap...' },
  { hostLabel: 'Suara K', text: 'Kau berbakat membaca kerusakan dari cara pemiliknya bercerita, bukan cuma dari jarum avometer.' },
  { hostLabel: '87.9 MHz · Log', text: 'Catatan akhir shift: jangan lupa cabut besi solder sebelum mengunci rolling door.' },
  { hostLabel: 'Suara K', text: 'Terima kasih telah menyisakan sedikit ketelitian di kota yang maunya serba cepat.' },
  { hostLabel: '87.9 MHz · Beacon', text: '*bip...* Sinyal menara Raka terdeteksi aman di timur laut.', requiredFlag: STORY_FLAGS.K_TRUSTED_HIGH },
  { hostLabel: 'Suara K', text: 'Kalau suatu hari kamu menemukan skema kompas petir tua, rawat baik-baik kumparan intinya.' },
  { hostLabel: '87.9 MHz · Statis', text: '...gelombang diam membawa sisa dering trafo dari gedung seberang kali...' },
  { hostLabel: 'Suara K', text: 'Malam hampir habis. Selamat beristirahat nanti.' },
  { hostLabel: '87.9 MHz · Statis', text: '...*klik*... jalur 87.9 MHz siaga kembali saat awan gelap berikutnya turun.' },
  // +12 Frekuensi K tambahan (Fase 10)
  { hostLabel: '87.9 MHz · Beacon', text: '*bip-bip...* Tekanan atmosfer turun tipis, potensi gerimis lanjut dua jam lagi.' },
  { hostLabel: 'Suara K', text: 'Kau menata barang di etalase dengan urutan yang anehnya menenangkan.' },
  { hostLabel: '87.9 MHz · Statis', text: '...kalibrasi osilator lokal... penyimpangan nol koma nol dua persen...' },
  { hostLabel: 'Suara K', text: 'Kebanyakan pesan paling jujur ditulis di balik tutup baterai pakai spidol tipis.' },
  { hostLabel: '87.9 MHz · Log', text: 'Pemancar menara melaporkan langit bersih dari sinyal gangguan komersial setelah pukul satu.' },
  { hostLabel: 'Suara K', text: 'Jika sebuah proyek restorasi terasa panjang, satu langkah bersih malam ini sudah lebih dari cukup.' },
  { hostLabel: '87.9 MHz · Statis', text: '...muatan statis di atap seng berkurang... angin bergeser ke selatan...' },
  { hostLabel: 'Suara K', text: 'Kaset yang kau pasang di konter malam ini cukup cocok menyamarkan suara trafo tua.' },
  { hostLabel: '87.9 MHz · Kode', text: '...04-12-09... catatan jalur aman di seluruh gang telah diperbarui.' },
  { hostLabel: 'Suara K', text: 'Jarang ada bengkel yang menganggap benda rusak masih punya harga diri.' },
  { hostLabel: '87.9 MHz · Beacon', text: '*ting...* Tegangan saluran utama tetap terjaga hingga shift berikutnya.' },
  { hostLabel: 'Suara K', text: 'Sampai bertemu di hujan berikutnya. Tutup pintu pelan-pelan agar kucingmu tidak kaget.' },
];

export const RADIO_SEGMENTS: readonly RadioSegment[] = [
  ...GANG_FM_LINES.map((s, idx) => ({
    ...s,
    id: `rad_gang_${idx + 1}`,
    stationId: 'GANG_FM' as const,
  })),
  ...HENDRA_LINES.map((s, idx) => ({
    ...s,
    id: `rad_hendra_${idx + 1}`,
    stationId: 'STASIUN_HENDRA' as const,
  })),
  ...FREKUENSI_K_LINES.map((s, idx) => ({
    ...s,
    id: `rad_k_${idx + 1}`,
    stationId: 'FREKUENSI_K' as const,
  })),
];

export function validateRadioRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (RADIO_SEGMENTS.length < 120) {
    errors.push(`Minimal 120 segmen radio diperlukan, saat ini ${RADIO_SEGMENTS.length}.`);
  }
  const seen = new Set<string>();
  const byStation: Record<RadioStationId, number> = {
    GANG_FM: 0,
    STASIUN_HENDRA: 0,
    FREKUENSI_K: 0,
  };
  for (const seg of RADIO_SEGMENTS) {
    if (seen.has(seg.id)) errors.push(`ID segmen radio duplikat: ${seg.id}`);
    seen.add(seg.id);
    if (!seg.text.trim() || !seg.hostLabel.trim()) {
      errors.push(`Segmen ${seg.id} memiliki teks/host kosong.`);
    }
    byStation[seg.stationId] += 1;
  }
  for (const [stId, count] of Object.entries(byStation)) {
    if (count < 20) {
      errors.push(`Stasiun ${stId} minimal punya 20 segmen, saat ini ${count}.`);
    }
  }
  return { valid: errors.length === 0, errors };
}
