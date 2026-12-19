export type FeatureId =
  | 'CORE_WORKBENCH'
  | 'JOURNAL_BASIC'
  | 'PRACTICE_ROOM'
  | 'TARGET_BOARD'
  | 'MEMORIES_ALBUM'
  | 'SPECIALIZATION'
  | 'FLEA_MARKET'
  | 'DECOR_AND_THEMES'
  | 'OPTIONAL_CHALLENGES'
  | 'NIGHT_EVENTS'
  | 'AMBIENCE_PANEL'
  | 'TECHNICIAN_STYLE'
  | 'COMMISSIONS'
  | 'CRAFT_BENCH'
  | 'MAILBOX'
  | 'NEIGHBORHOOD_MAP'
  | 'HEIRLOOMS'
  | 'TAPE_DECK'
  | 'LOYAL_CUSTOMERS'
  | 'INTERN'
  | 'OTHER_NIGHTS'
  | 'ENDLESS_CARDS'
  | 'DAILY_SHIFT'
  | 'SEASONS'
  | 'MYSTERY_CASES'
  | 'RIVAL_MATCH'
  | 'PHOTO_MODE'
  | 'EXHIBITION'
  | 'DAY_PHASE'
  | 'WORKSHOP_LAYOUT'
  | 'CERTIFICATION_EXAM'
  | 'NIGHT_GUESTS'
  | 'RESEARCH_LAB'
  | 'GANG_FESTIVALS'
  | 'NIGHT_CLASS';

export interface FeatureUnlockRule {
  id: FeatureId;
  title: string;
  minDay: number;
  altMinLevel?: number;
  requiresEndless?: boolean;
  category: 'BENGKEL' | 'KOTA' | 'KOLEKSI' | 'MODE';
  introHint: string;
}

/**
 * Jadwal pengungkapan fitur bertahap (maksimum minDay = 14)
 * agar pemain baru di Hari 1 tidak kewalahan oleh menu yang menumpuk,
 * namun seluruh fitur dijamin terbuka tanpa dead-end pada akhir Hari 14.
 */
export const FEATURE_UNLOCK_RULES: readonly FeatureUnlockRule[] = [
  {
    id: 'CORE_WORKBENCH',
    title: 'Meja Kerja & Servis Dasar',
    minDay: 1,
    category: 'BENGKEL',
    introHint: 'Periksa barang, bersihkan debu, lalu perbaiki modul inti di Meja Kerja.',
  },
  {
    id: 'JOURNAL_BASIC',
    title: 'Buku Teknisi (Tokoh & Catatan)',
    minDay: 1,
    category: 'KOLEKSI',
    introHint: 'Tekan tombol B kapan saja untuk membuka Buku Teknisi dan catatan pelanggan.',
  },
  {
    id: 'PRACTICE_ROOM',
    title: 'Ruang Latihan & Rekor',
    minDay: 1,
    category: 'BENGKEL',
    introHint: 'Asah keterampilan modul tanpa batas waktu di Ruang Latihan gratis.',
  },
  {
    id: 'TARGET_BOARD',
    title: 'Papan Target & Tangga Teknisi',
    minDay: 2,
    category: 'KOLEKSI',
    introHint: 'Pilih hingga 3 target santai tanpa kedaluwarsa untuk mengumpulkan Poin Tangga.',
  },
  {
    id: 'MEMORIES_ALBUM',
    title: 'Album Kenangan Polaroid',
    minDay: 2,
    category: 'KOLEKSI',
    introHint: 'Setiap perbaikan rapi membuka fragmen Kenangan pemilik lama perangkat.',
  },
  {
    id: 'SPECIALIZATION',
    title: 'Spesialisasi & Poin Keahlian',
    minDay: 2,
    altMinLevel: 2,
    category: 'BENGKEL',
    introHint: 'Bagikan Poin Keahlian ke cabang Tangan, Mata, atau Hati — gratis ubah kapan saja.',
  },
  {
    id: 'FLEA_MARKET',
    title: 'Pasar Loak Sore',
    minDay: 2,
    category: 'KOTA',
    introHint: 'Jelajahi lapak sore, tawar harga rongsokan, dan kenal pedagang lokal.',
  },
  {
    id: 'DECOR_AND_THEMES',
    title: 'Dekorasi & 6 Tema Bengkel',
    minDay: 3,
    category: 'BENGKEL',
    introHint: 'Pilih tema favoritmu dan tata dekorasi konter untuk menghidupkan toko.',
  },
  {
    id: 'OPTIONAL_CHALLENGES',
    title: 'Tantangan Opsional Order',
    minDay: 3,
    category: 'BENGKEL',
    introHint: 'Sebagian order punya misi kecil sukarela — gagal tidak memberi penalti.',
  },
  {
    id: 'AMBIENCE_PANEL',
    title: 'Suasana Toko & Reaktivitas',
    minDay: 4,
    category: 'BENGKEL',
    introHint: 'Kombinasikan dekorasi, tema, musik, dan Baut untuk menyehatkan Suasana.',
  },
  {
    id: 'NIGHT_EVENTS',
    title: 'Buku Gang (Kejadian Malam)',
    minDay: 4,
    category: 'KOTA',
    introHint: 'Malam hari kadang membawa kejadian kecil tak terduga di depan pintu.',
  },
  {
    id: 'MYSTERY_CASES',
    title: 'Berkas Gang (Kasus Misteri)',
    minDay: 4,
    category: 'BENGKEL',
    introHint: 'Beberapa perangkat datang dengan gejala bertentangan — selidiki buktinya di Papan Bukti (opsional).',
  },
  {
    id: 'TECHNICIAN_STYLE',
    title: 'Gaya Bengkel & Loadout',
    minDay: 4,
    altMinLevel: 3,
    category: 'BENGKEL',
    introHint: 'Pilih gaya bermain bengkel atau modifikasi alat saat persiapan sore.',
  },
  {
    id: 'COMMISSIONS',
    title: 'Pesanan Khusus (Commission)',
    minDay: 5,
    category: 'BENGKEL',
    introHint: 'Pelanggan kadang minta dibuatkan perangkat baru sesuai kebutuhan uniknya.',
  },
  {
    id: 'CRAFT_BENCH',
    title: 'Bangku Proyek (Rakitan)',
    minDay: 5,
    category: 'BENGKEL',
    introHint: 'Rakit gadget karya sendiri dari komponen bekas untuk dipajang atau dihadiahkan.',
  },
  {
    id: 'MAILBOX',
    title: 'Kotak Surat & Kartu Pos',
    minDay: 5,
    category: 'KOTA',
    introHint: 'Pelanggan yang senang mengirim kabar dan buah tangan kecil di pintu konter.',
  },
  {
    id: 'NEIGHBORHOOD_MAP',
    title: 'Peta Gang & Kehangatan Tetangga',
    minDay: 6,
    category: 'KOTA',
    introHint: 'Sapa sudut gang dan bagikan kehangatan dari kedai kopi sampai pos ronda.',
  },
  {
    id: 'HEIRLOOMS',
    title: 'Restorasi Pusaka Multi-Malam',
    minDay: 6,
    category: 'KOLEKSI',
    introHint: 'Terima proyek pemugaran bersejarah satu tahap per malam tanpa batas waktu.',
  },
  {
    id: 'TAPE_DECK',
    title: 'Mixtape Maker (Studio Kaset)',
    minDay: 7,
    category: 'KOLEKSI',
    introHint: 'Racik kaset lo-fi versimu sendiri dan putar di toko atau hadiahkan ke pelanggan.',
  },
  {
    id: 'LOYAL_CUSTOMERS',
    title: 'Pelanggan Langganan & Mikro-Cerita',
    minDay: 7,
    category: 'KOTA',
    introHint: 'Warga gang yang akrab akan membuka kisah kecil dan hadiah kenalan.',
  },
  {
    id: 'RIVAL_MATCH',
    title: 'Lomba Servis (Bang Jarot)',
    minDay: 7,
    category: 'KOTA',
    introHint: 'Tantang Bang Jarot di Lomba Servis 3 ronde tiap Malam Minggu atau kapan pun di Mode Santai — kalah tetap mendapat trik gratis!',
  },
  {
    id: 'PHOTO_MODE',
    title: 'Mode Foto Bengkel & 20 Permintaan',
    minDay: 3,
    category: 'KOLEKSI',
    introHint: 'Abadikan sudut Konter, Meja Kerja, atau Etalase dengan filter, bingkai, stiker, dan ekspor PNG.',
  },
  {
    id: 'EXHIBITION',
    title: 'Pameran Gang',
    minDay: 7,
    category: 'KOTA',
    introHint: 'Pajang hingga 6 karya (Rakitan, Pusaka, Kaset, Foto, Pesanan) dan sambut tamu tetangga.',
  },
  {
    id: 'INTERN',
    title: 'Magang Sore (Dimas)',
    minDay: 8,
    altMinLevel: 4,
    category: 'KOTA',
    introHint: 'Asisten pelajar membantu merapikan laci, rongsokan, atau debu ringan.',
  },
  {
    id: 'OTHER_NIGHTS',
    title: 'Malam Lain (Skenario Pendek)',
    minDay: 8,
    category: 'MODE',
    introHint: 'Mainkan 24 skenario tantangan pendek buatan tangan secara terpisah.',
  },
  {
    id: 'ENDLESS_CARDS',
    title: 'Kartu Malam & Bintang Bengkel',
    minDay: 10,
    category: 'MODE',
    introHint: 'Tambahkan pengubah suasana seimbang tiap sore agar tiap malam berbeda.',
  },
  {
    id: 'DAILY_SHIFT',
    title: 'Shift Harian Offline',
    minDay: 10,
    category: 'MODE',
    introHint: 'Uji kecekatan 3 malam dengan seed tanggal lokal yang deterministik.',
  },
  {
    id: 'SEASONS',
    title: 'Cerita Samping Musim Gang',
    minDay: 14,
    category: 'MODE',
    introHint: 'Tiga musim bertema dengan tokoh khusus terbuka di penghujung dua minggu.',
  },
  {
    id: 'DAY_PHASE',
    title: 'Keliling Gang (Siang Hari)',
    minDay: 2,
    category: 'KOTA',
    introHint: 'Kunjungi sudut gang di siang hari sebelum buka toko untuk ngobrol, cari rongsok, atau antar barang Titip.',
  },
  {
    id: 'WORKSHOP_LAYOUT',
    title: 'Tata Ruang Denah Bengkel',
    minDay: 3,
    category: 'BENGKEL',
    introHint: 'Atur posisi meja, sofa, rak, dan dekorasi di denah grid untuk membuka bonus sinergi hangat.',
  },
  {
    id: 'CERTIFICATION_EXAM',
    title: 'Ujian Sertifikasi Teknisi',
    minDay: 4,
    altMinLevel: 3,
    category: 'BENGKEL',
    introHint: 'Uji kecekatan berurutan di hadapan Pak Haji Teguh untuk meraih gelar dan sertifikat pajangan.',
  },
  {
    id: 'NIGHT_GUESTS',
    title: 'Jam Hantu (Pukul 02:00)',
    minDay: 9,
    category: 'KOTA',
    introHint: 'Pelanggan bernostalgia dari pukul 02:00 sesekali mampir di malam hujan (bisa diatur tanpa unsur supranatural).',
  },
  {
    id: 'RESEARCH_LAB',
    title: 'Laboratorium Riset & Skema',
    minDay: 4,
    altMinLevel: 3,
    category: 'BENGKEL',
    introHint: 'Ubah Catatan Riset menjadi cabang teknik unik di Papan Riset; reset cabang gratis setiap hari.',
  },
  {
    id: 'NIGHT_CLASS',
    title: 'Kelas Malam & Warga Terampil',
    minDay: 6,
    altMinLevel: 4,
    category: 'KOTA',
    introHint: 'Bimbing Dimas dan warga sekitar lewat demonstrasi, obrolan santai, atau proyek kecil tanpa batas gagal.',
  },
  {
    id: 'GANG_FESTIVALS',
    title: 'Festival Gang & Gotong Royong',
    minDay: 7,
    category: 'KOTA',
    introHint: 'Acara komunal gang berkala dengan Tugu Lampu Gang yang menyala makin terang tanpa paksaan.',
  },
];

export const FEATURE_UNLOCK_BY_ID: Record<FeatureId, FeatureUnlockRule> = Object.fromEntries(
  FEATURE_UNLOCK_RULES.map((r) => [r.id, r])
) as Record<FeatureId, FeatureUnlockRule>;

export function validateFeatureUnlocks(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const r of FEATURE_UNLOCK_RULES) {
    if (seen.has(r.id)) errors.push(`ID fitur duplikat: ${r.id}`);
    seen.add(r.id);
    if (r.minDay < 1 || r.minDay > 14) {
      errors.push(`Fitur ${r.id} punya minDay=${r.minDay} di luar rentang 1..14.`);
    }
    if (!r.introHint.trim()) {
      errors.push(`Fitur ${r.id} tidak punya introHint.`);
    }
  }
  return { valid: errors.length === 0, errors };
}
