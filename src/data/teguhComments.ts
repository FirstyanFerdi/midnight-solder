import { EXAM_BALANCE } from './balance';
import { ExamGrade } from '../types/game';
import { createSeededRng } from '../utils/rng';

export type TeguhCommentBucket = ExamGrade | 'FRIENDLY_ASSIST';

export interface TeguhExamComment {
  id: string;
  bucket: TeguhCommentBucket;
  text: string;
}

const SEMPURNA_TEXTS: readonly string[] = [
  'MasyaAllah, titik soldernya mengkilap bulat kayak embun pagi di atas daun jambu.',
  'Kaca pembesar saya tidak menemukan satu pun noda fluks nakal. Nilai penuh tanpa tawar.',
  'Kalau semua bengkel serapi ini, tukang reparasi bakal kehabisan kerjaan gara-gara barang tidak rusak lagi.',
  'Panjang kabel, jarak kaki, kebersihan PCB—semuanya seperti digambar penggaris besi.',
  'Ini bukan cuma lulus, ini layak dipajang di etalase museum komponen.',
  'Baut pun sampai ikut mengangguk sopan melihat kerapian mejamu barusan.',
  'Jarot kemarin sombong soal kecepatan, tapi ketelitianmu di sini bikin dia diam minum teh.',
  'Sempurna! Tidak terburu-buru, tidak ragu-ragu, pas di tengah target.',
  'Kalau papan sirkuit bisa tersenyum, papan barusan pasti minta tambah garansi lima tahun.',
  'Presisi tingkat tinggi. Papan uji saya nyaris tidak sempat mengeluarkan bunyi koreksi.',
  'Saya sudah menguji ratusan tangan bengkel sejak tahun sembilan puluhan; yang setenang ini jarang lewat.',
  'Gelombang osiloskop rata sempurna seperti garis horizon laut saat subuh.',
  'Setiap tarikan pinset bersih—komponen sebelah tidak ikut kena panas sedikit pun.',
  'Bahkan warna gelang resistor kecil di sudut terbaca tanpa menebak-nebak.',
  'Sempurna tanpa cacat. Peci saya naik sedikit saking kagumnya.',
  'Sambungan dingin? Tidak ada dalam kamusmu hari ini ternyata.',
  'Rapinya bikin saya curiga mejamu punya mata ketiga tersembunyi di lampu.',
  'Hasil yang bikin pelanggan tua menitipkan barang kenangan keluarga dengan tenang.',
];

const CUM_LAUDE_TEXTS: readonly string[] = [
  'Cum Laude! Sangat rapi, cuma sepersekian milimeter lagi dari sempurna mutlak.',
  'Tanganmu mantap sekali—cuma butuh satu tarikan napas lagi di modul terakhir tadi.',
  'Bagus betul. Kalau ada lomba sabar menyolder waktu hujan, kamu pasti masuk tiga besar.',
  'Sedikit sisa rosin di ujung kanan tidak mengurangi keandalan jalurnya sama sekali.',
  'Kinerja yang bikin guru elektronika dulu lupa mau marah karena papan tidak ada yang gosong.',
  'Lulus dengan pujian! Meja tetap bersih meski ujiannya penuh jebakan kecil.',
  'Akurasi sudah menyentuh papan atas; tinggal haluskan sentuhan akhir di modul analog.',
  'Jarum penguji nyaris tidak bergeming dari zona hijau. Sangat meyakinkan.',
  'Bukan cuma beruntung—kamu jelas membaca gejala sebelum memegang solder.',
  'Cum Laude mantap! Pelanggan seperti Pak Hendra bakal suka gaya kerjamu yang hati-hati.',
  'Bersih, teratur, dan hampir tidak ada gerakan sia-sia.',
  'Hanya sedikit penyimpangan kecil yang masih jauh di dalam batas toleransi aman.',
  'Kerja yang dewasa: berani pelan ketika komponennya rapuh.',
  'Cum Laude tercapai. Saya siapkan stempel cap resmi dengan tinta biru terbaik.',
  'Nilai yang membanggakan tanpa perlu terlihat pamer di depan meja.',
  'Stabilitas tegangan aman sentosa; tetangga tidak akan protes lampu berkedip lagi.',
  'Sedikit lagi sempurna—cukup alasan buat mampir coba sekali lagi kapan-kapan!',
  'Rangkaian bekerja mulus sejak detik uji nyala pertama kali.',
];

const LULUS_TEXTS: readonly string[] = [
  'Lulus dengan sah! Ada goyangan tipis di tengah ujian, tapi hasil akhirnya tetap solid.',
  'Sudah aman dibawa pulang pelanggan. Kalau mau mengincar Cum Laude nanti masih boleh ulang gratis.',
  'Sah lulus! Solderannya kuat meski bentuk timahnya sedikit mirip bakpia mini.',
  'Tidak apa-apa sedikit grogi di awal; yang penting bagian akhirnya berhasil kamu kunci rapi.',
  'Komponen terpasang benar polaritasnya—jauh lebih baik daripada cepat tapi berasap.',
  'Lulus bersih! Ingat selalu: alat yang sabar lebih awet dari tangan yang buru-buru.',
  'Cukup meyakinkan untuk ukuran bengkel tengah malam hujan begini.',
  'Saya catat lulus di buku besar. Lain kali coba bersihkan sudut debu sedikit lebih awal.',
  'Meski melewati satu tikungan agak mepet, kabelnya tetap bebas korslet.',
  'Berfungsi baik, aman disentuh, dan memenuhi syarat standar teknisi gang.',
  'Bagus—jangan lupa periksa ulang kalibrasi jika nanti menangani radio tabung.',
  'Hasilnya sah dan fungsional! Sertifikat langsung siap digantung di ruang depan.',
  'Tekanan ujian tidak membuatmu panik; itu modal paling mahal di bengkel.',
  'Sudah melewati ambang 70 dengan nyaman. Seduh teh hangat dulu sebelum menerima sertifikat.',
  'Beberapa goresan kecil masih wajar; semua teknisi senior juga pernah melewatinya.',
  'Lulus! Tetap jaga kerendahan hati meski sudah memegang piagam di dinding.',
  'Rapi cukup, fungsional jelas, aman sentosa untuk diuji ulang kapan saja.',
  'Layak menyandang gelar tingkat ini secara terhormat.',
];

const BELUM_LULUS_TEXTS: readonly string[] = [
  'Belum lulus kali ini—tenang saja, papan ujian saya masih banyak dan mengulang tidak bayar sepeser pun.',
  'Masih ada sambungan dingin yang malu-malu menempel; coba rasakan iramanya di Latihan Ujian dulu.',
  'Tanganmu sepertinya butuh segelas teh hangat sebelum melawan modul presisi tadi.',
  'Gagal ujian di sini cuma artinya kamu baru menemukan bagian mana yang perlu disentuh ulang.',
  'Awas, jarumnya sempat lewat garis batas—coba nyalakan Hantu Pembanding Biasa di mode latihan.',
  'Jangan berkecil hati; Bang Jarot dulu juga butuh empat kali coba sebelum lulus tingkat Presisi.',
  'Sabar dulu, pelan-pelan saja. Komponen tidak akan kabur meski kamu mengambil napas tiga detik.',
  'Nilainya masih tipis di bawah 70; satu modul saja dirapikan pasti langsung lewat.',
  'Terlalu buru-buru sering membuat sudut jalur melenceng dua petak.',
  'Bila mata sedang lelah, Mode Ujian Ramah boleh dicentang kapan saja tanpa rasa bersalah.',
  'Coba baca ulang tips catatan teknisi sebelum menekan tombol mulai ujian lagi.',
  'Belum lolos hari ini bukan aib—bahkan solder terbaik pun butuh waktu pemanasan.',
  'Kebersihan sedikit menurun di akhir tahap; bersihkan pelan sebelum menutup papan.',
  'Uji ulang gratis sepuasnya—pintu ruang ujian selalu terbuka untuk yang tekun.',
  'Kadang mengulang satu kali membuat ingatan otot jauh lebih lengket ketimbang langsung lulus pas-pasan.',
  'Arah putaran tadi terbalik seperempat langkah; latihan lima menit pasti langsung ketemu sela-nya.',
  'Masih perlu sedikit ketenangan tambahan. Baut saja tidak menertawakanmu kok.',
  'Ayo coba lagi kalau sudah sempat—saya menunggu di meja depan dengan pulpen siap.',
];

const FRIENDLY_ASSIST_TEXTS: readonly string[] = [
  'Kamu memakai Mode Ujian Ramah (×0,88); langkah bijak agar tangan tidak tegang dan hasil tetap sah!',
  'Ujian Ramah aktif: pengali tipis tidak menghalangi kelulusan selama ketelitianmu tetap terjaga.',
  'Membuka bantuan alat saat ujian bukan kecurangan—di bengkel nyata pun kaca pembesar selalu di meja.',
  'Dengan Ujian Ramah kamu membuktikan fokus pada ketepatan jauh lebih penting dari gengsi.',
  'Skor terpotong pengali ramah sedikit, tetapi keamanannya tetap lulus teruji!',
  'Memanfaatkan Assist di saat perlu menunjukkan kamu tahu batas ergonomi tangan sendiri.',
  'Meski memakai Mode Ujian Ramah, kerapianmu tetap membawa pulang sertifikat resmi.',
  'Tidak usah ragu memakai Mode Ramah—tujuan bengkel kita tetap merawat barang tanpa stres.',
  'Mode Ujian Ramah bekerja persis seperti kacamata baca kedua bagi teknisi malam.',
  'Pilihan yang sehat: kecepatan diperlambat, akurasi tetap dipegang kendali.',
  'Lulus dengan Ujian Ramah tetap sah tercatat di Buku Teknisi dan Peta Gang.',
  'Pak Teguh mengangguk setuju melihat kamu menyesuaikan alat bantu sesuai kebutuhan mata.',
];

export const TEGUH_EXAM_COMMENTS: readonly TeguhExamComment[] = [
  ...SEMPURNA_TEXTS.map((text, i) => ({
    id: `teguh_c_sempurna_${i + 1}`,
    bucket: 'SEMPURNA' as const,
    text,
  })),
  ...CUM_LAUDE_TEXTS.map((text, i) => ({
    id: `teguh_c_cumlaude_${i + 1}`,
    bucket: 'CUM_LAUDE' as const,
    text,
  })),
  ...LULUS_TEXTS.map((text, i) => ({
    id: `teguh_c_lulus_${i + 1}`,
    bucket: 'LULUS' as const,
    text,
  })),
  ...BELUM_LULUS_TEXTS.map((text, i) => ({
    id: `teguh_c_belum_${i + 1}`,
    bucket: 'BELUM_LULUS' as const,
    text,
  })),
  ...FRIENDLY_ASSIST_TEXTS.map((text, i) => ({
    id: `teguh_c_assist_${i + 1}`,
    bucket: 'FRIENDLY_ASSIST' as const,
    text,
  })),
];

export function pickTeguhExamComment(params: {
  grade: ExamGrade;
  usedFriendlyAssist: boolean;
  seed: number;
  seenIds?: readonly string[];
}): TeguhExamComment {
  const bucket: TeguhCommentBucket =
    params.usedFriendlyAssist && params.grade !== 'BELUM_LULUS'
      ? 'FRIENDLY_ASSIST'
      : params.grade;
  const candidates = TEGUH_EXAM_COMMENTS.filter((c) => c.bucket === bucket);
  const seen = new Set(params.seenIds ?? []);
  const fresh = candidates.filter((c) => !seen.has(c.id));
  const pool = fresh.length > 0 ? fresh : candidates;
  const rng = createSeededRng(params.seed + bucket.length * 41);
  return pool[Math.floor(rng() * pool.length)] ?? candidates[0];
}

export function validateTeguhCommentsCatalog(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (TEGUH_EXAM_COMMENTS.length < EXAM_BALANCE.minTeguhCommentsCount) {
    errors.push(
      `Minimal ${EXAM_BALANCE.minTeguhCommentsCount} komentar Pak Teguh diperlukan, saat ini ${TEGUH_EXAM_COMMENTS.length}.`
    );
  }
  const seenId = new Set<string>();
  const seenText = new Set<string>();
  for (const c of TEGUH_EXAM_COMMENTS) {
    if (seenId.has(c.id)) errors.push(`ID komentar Teguh duplikat: ${c.id}`);
    seenId.add(c.id);
    if (seenText.has(c.text)) errors.push(`Teks komentar Teguh duplikat: ${c.id}`);
    seenText.add(c.text);
    if (c.text.trim().length < 15) errors.push(`Komentar ${c.id} terlalu pendek.`);
  }
  return { valid: errors.length === 0, errors };
}
