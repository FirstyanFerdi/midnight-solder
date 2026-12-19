export interface EasterEggDefinition {
  id: string;
  title: string;
  subject: 'BAUT' | 'TOKOH' | 'TOKO' | 'RADIO';
  clueText: string;
  discoveryText: string;
  ladderBonus: number;
}

export const EASTER_EGGS_CATALOG: readonly EasterEggDefinition[] = [
  {
    id: 'egg_neon_ketuk',
    title: 'Tukang Ketuk Papan Neon',
    subject: 'TOKO',
    clueText: 'Papan neon MIDNIGHT SOLDER di layar judul ternyata suka diketuk pelan berkali-kali.',
    discoveryText: 'Jangan diketuk lima kali dong, nanti huruf O-nya minta uang lembur.',
    ladderBonus: 5,
  },
  {
    id: 'egg_baut_tengah_malam',
    title: 'Penjaga Tengah Malam',
    subject: 'BAUT',
    clueText: 'Usap Kucing Baut saat badai petir sudah larut lewat jam 02:00.',
    discoveryText: 'Baut menatap kilat di kaca lalu mendengkur persis di atas kabel ground.',
    ladderBonus: 5,
  },
  {
    id: 'egg_k_frekuensi',
    title: 'Siaran di Balik Statis',
    subject: 'RADIO',
    clueText: 'Setel Frekuensi K lewat Radio Gang ketika hujan badai atau jam sudah mendekati 03:00.',
    discoveryText: 'Suara statis berbisik: "Teknisi yang masih melek jam segini punya tempat khusus di frekuensi ini."',
    ladderBonus: 5,
  },
  {
    id: 'egg_hendra_tabung',
    title: 'Gema Radio Pak Hendra',
    subject: 'TOKOH',
    clueText: 'Hidupkan stasiun radio Pak Hendra sambil memajang atau menggarap Pusaka Radio Tabung.',
    discoveryText: 'Pak Hendra di siaran memberi hormat khusus untuk suara tabung hangat dari bengkelmu.',
    ladderBonus: 5,
  },
  {
    id: 'egg_mira_gitar',
    title: 'Harmoni Gitar Hujan',
    subject: 'TOKOH',
    clueText: 'Hadiahkan kaset Mixtape buatanmu ke Mira dengan kecocokan tinggi.',
    discoveryText: 'Mira menyelipkan petikan senar akustik pelan di antara dengung hujan di luar.',
    ladderBonus: 5,
  },
  {
    id: 'egg_raka_sinyal',
    title: 'Sinyal Menara 00:00',
    subject: 'TOKOH',
    clueText: 'Jalin kedekatan dengan Raka dan capai Aliran tinggi (4+) pada malam kerja aktif.',
    discoveryText: 'Lampu menara berkedip tiga kali—tanda Raka mengirim sinyal santai ke jendela bengkel.',
    ladderBonus: 5,
  },
  {
    id: 'egg_sari_kopi',
    title: 'Cangkir Hangat Bu Sari',
    subject: 'TOKOH',
    clueText: 'Capai keakraban tinggi dengan Bu Sari lalu teguk kopi bengkel di malam badai.',
    discoveryText: 'Di dasar cangkir kopi ternyata ada catatan kecil Bu Sari: "Jangan begadang sendirian."',
    ladderBonus: 5,
  },
  {
    id: 'egg_alat_korslet',
    title: 'Jangan Sebut Kata Itu',
    subject: 'TOKO',
    clueText: 'Ubah nama kustom salah satu alat di Rak Alat menjadi mengandung kata keramat bengkel lama.',
    discoveryText: 'Alat barumu kini menyandang nama terlarang. Semoga tidak benar-benar korslet!',
    ladderBonus: 5,
  },
  {
    id: 'egg_skor_unik_69',
    title: 'Angka Tanggung Bengkel',
    subject: 'TOKO',
    clueText: 'Kapan pun sebuah barang keluar meja kerja dengan nilai kualitas Q tepat 69.',
    discoveryText: 'Kualitas tepat 69: berfungsi lancar, tapi angka di nota bikin pelanggan melirik dua kali.',
    ladderBonus: 5,
  },
  {
    id: 'egg_aliran_legendaris',
    title: 'Puncak Suasana & Aliran',
    subject: 'TOKO',
    clueText: 'Raih Aliran tingkat 5 dan Suasana Toko Legendaris (90+) secara bersamaan.',
    discoveryText: 'Lampu meja kerja memantulkan kilau amber paling tenang di seluruh gang tengah malam.',
    ladderBonus: 5,
  },
  {
    id: 'egg_rakitan_detektor_kucing',
    title: 'Kucing Mengawasi Detektor',
    subject: 'BAUT',
    clueText: 'Pasang rakitan Detektor Kucing Lewat di bengkel ketika Baut sudah tinggal bersama.',
    discoveryText: 'Detektor berbunyi setiap lima detik karena Baut duduk tepat di depan sensornya.',
    ladderBonus: 5,
  },
  {
    id: 'egg_musik_tiga_pagi',
    title: 'Lagu Jam 3 Pagi',
    subject: 'RADIO',
    clueText: 'Putar kaset Jam Tiga Pagi ketika jam toko sudah melewati 02:30.',
    discoveryText: 'Dentingan Rhodes pelan di jam tiga pagi membuat hujan terasa seperti lagu penutup.',
    ladderBonus: 5,
  },
  {
    id: 'egg_tawar_santai',
    title: 'Negosiator Gang Loak',
    subject: 'TOKO',
    clueText: 'Menangkan tawar-menawar di Pasar Loak sambil mempertahankan Suasana Hangat+.',
    discoveryText: 'Pedagang pasar loak mulai berbisik bahwa kamu punya mata elang dan dompet tenang.',
    ladderBonus: 5,
  },
  {
    id: 'egg_kolektor_kartu_pos',
    title: 'Kotak Pos Penuh Cerita',
    subject: 'TOKOH',
    clueText: 'Simpan minimal 6 kartu pos di Album Kotak Surat tanpa pernah merasa dikejar waktu.',
    discoveryText: 'Kartu pos kertas selalu kalah cepat dibanding pesan singkat, tapi jauh lebih lama dikenang.',
    ladderBonus: 5,
  },
  {
    id: 'egg_teguh_rapi',
    title: 'Meja Rapi Dewan Penguji',
    subject: 'TOKO',
    clueText: 'Tamatkan dialog babak pertama Pak Haji Teguh sambil mengantongi minimal 2 piagam ujian.',
    discoveryText: 'Pak Haji Teguh diam-diam mencatat sudut meja kerjamu yang bersih sebagai contoh untuk peserta baru.',
    ladderBonus: 5,
  },
  {
    id: 'egg_baut_denah_hangat',
    title: 'Sudut Favorit Kucing Baut',
    subject: 'BAUT',
    clueText: 'Tata minimal 8 furnitur di Mode Tata saat Baut sudah menetap di bengkel.',
    discoveryText: 'Begitu rak dan kursi tertata rapi, Baut memilih sendiri titik paling empuk dekat sumber hangat.',
    ladderBonus: 5,
  },
  {
    id: 'egg_jam_dua_kaset',
    title: 'Nada Tepat Pukul Dua',
    subject: 'RADIO',
    clueText: 'Putar kaset khusus "Jam 2 Pagi" ketika jam dinding toko melewati 02:00.',
    discoveryText: 'Lagu G Dorian lembut berpadu dengan langkah tamu larut malam terasa seperti penutup shift yang pas.',
    ladderBonus: 5,
  },
  {
    id: 'egg_laras_arsip_eureka',
    title: 'Margin Buku Bu Laras',
    subject: 'TOKOH',
    clueText: 'Diskusi lebih jauh bersama Bu Laras sambil mencatat minimal 25 temuan Eureka di Papan Riset.',
    discoveryText: 'Di pinggir kertas skema lama ada tulisan tangan Bu Laras: "Jangan percaya multimeter yang lebih lapar dari pemiliknya."',
    ladderBonus: 5,
  },
  {
    id: 'egg_dimas_kopi_kelas',
    title: 'Rekap Kelas Bareng Baut',
    subject: 'BAUT',
    clueText: 'Bimbing Dimas hingga peringkat asisten 2 serta luluskan minimal 2 Warga Terampil sementara Baut ada di bengkel.',
    discoveryText: 'Dimas membuatkan absensi kecil untuk Baut di papan tulis; Baut menanggapinya dengan tidur tepat di kolom tanda tangan.',
    ladderBonus: 5,
  },
  {
    id: 'egg_tugu_malam_puncak',
    title: 'Sorot Tugu Lampu Gang',
    subject: 'TOKO',
    clueText: 'Sempurnakan Tugu Lampu Gang hingga Tahap 6 saat Suasana Toko mencapai minimal 80 (Nyaman).',
    discoveryText: 'Cahaya kuning Tugu Lampu di sudut gang memantul ke kaca depan bengkel seolah seluruh blok ikut berjaga sampai pagi.',
    ladderBonus: 5,
  },
];

export const EASTER_EGGS_BY_ID: Record<string, EasterEggDefinition> =
  EASTER_EGGS_CATALOG.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<string, EasterEggDefinition>
  );

export function validateEasterEggsCatalog(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (EASTER_EGGS_CATALOG.length < 12) {
    errors.push(`Minimal 12 Easter Egg diperlukan, saat ini ${EASTER_EGGS_CATALOG.length}.`);
  }
  const seen = new Set<string>();
  for (const egg of EASTER_EGGS_CATALOG) {
    if (seen.has(egg.id)) errors.push(`ID Easter Egg duplikat: ${egg.id}`);
    seen.add(egg.id);
    if (!egg.title.trim() || !egg.clueText.trim() || !egg.discoveryText.trim()) {
      errors.push(`Easter Egg ${egg.id} memiliki teks kosong.`);
    }
    if (egg.ladderBonus < 1 || egg.ladderBonus > 10) {
      errors.push(`Easter Egg ${egg.id} ladderBonus di luar rentang wajar (1..10).`);
    }
  }
  return { valid: errors.length === 0, errors };
}
