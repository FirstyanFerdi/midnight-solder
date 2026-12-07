import { GameState } from '../types/game';

export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  category: 'BENGKEL' | 'CERITA' | 'KOLEKSI' | 'UNIK';
  rule: (s: GameState) => boolean;
}

export const ACHIEVEMENTS: readonly AchievementDefinition[] = [
  // Perbaikan & Keterampilan (12)
  {
    id: 'ach_servis_pertama',
    name: 'Solder Pertama Nyala',
    description: 'Selesaikan perbaikan perangkat pertama.',
    category: 'BENGKEL',
    rule: (s) => s.stats.totalRepairs >= 1,
  },
  {
    id: 'ach_sepuluh_perangkat',
    name: 'Tukang Servis Gang',
    description: 'Tuntaskan 10 perbaikan perangkat.',
    category: 'BENGKEL',
    rule: (s) => s.stats.totalRepairs >= 10,
  },
  {
    id: 'ach_dua_lima_perangkat',
    name: 'Dokter Elektronik',
    description: 'Tuntaskan 25 perbaikan perangkat.',
    category: 'BENGKEL',
    rule: (s) => s.stats.totalRepairs >= 25,
  },
  {
    id: 'ach_lima_puluh_perangkat',
    name: 'Tangan Tak Kenal Hujan',
    description: 'Tuntaskan 50 perbaikan perangkat.',
    category: 'BENGKEL',
    rule: (s) => s.stats.totalRepairs >= 50,
  },
  {
    id: 'ach_seratus_perangkat',
    name: 'Legenda Tengah Malam',
    description: 'Tuntaskan 100 perbaikan perangkat.',
    category: 'BENGKEL',
    rule: (s) => s.stats.totalRepairs >= 100,
  },
  {
    id: 'ach_masterwork_pertama',
    name: 'Kilau Timah Perdana',
    description: 'Raih hasil Masterwork pertama (Q >= 90).',
    category: 'BENGKEL',
    rule: (s) => s.stats.masterworkCount >= 1,
  },
  {
    id: 'ach_sepuluh_masterwork',
    name: 'Presisi Warisan',
    description: 'Kumpulkan 10 hasil Masterwork.',
    category: 'BENGKEL',
    rule: (s) => s.stats.masterworkCount >= 10,
  },
  {
    id: 'ach_dua_lima_masterwork',
    name: 'Maestro Meja Hijau',
    description: 'Kumpulkan 25 hasil Masterwork.',
    category: 'BENGKEL',
    rule: (s) => s.stats.masterworkCount >= 25,
  },
  {
    id: 'ach_sehari_tanpa_korslet',
    name: 'Sehari Tanpa Korslet',
    description: 'Cetak 3 Masterwork beruntun tanpa putus.',
    category: 'BENGKEL',
    rule: (s) => s.stats.bestMasterworkStreak >= 3,
  },
  {
    id: 'ach_aliran_3',
    name: 'Masuk Zona',
    description: 'Capai tingkat Aliran 3.',
    category: 'BENGKEL',
    rule: (s) => s.stats.maxFlowStreak >= 3,
  },
  {
    id: 'ach_aliran_penuh',
    name: 'Aliran Penuh 5/5',
    description: 'Capai puncak Aliran tingkat 5.',
    category: 'BENGKEL',
    rule: (s) => s.stats.maxFlowStreak >= 5,
  },
  {
    id: 'ach_tantangan_pertama',
    name: 'Ambil Tantangan',
    description: 'Selesaikan 1 tantangan opsional order.',
    category: 'BENGKEL',
    rule: (s) => s.stats.totalChallengesCompleted >= 1,
  },

  // Tantangan, Level & Rongsokan (10)
  {
    id: 'ach_sepuluh_tantangan',
    name: 'Pemburu Bonus',
    description: 'Selesaikan 10 tantangan opsional.',
    category: 'BENGKEL',
    rule: (s) => s.stats.totalChallengesCompleted >= 10,
  },
  {
    id: 'ach_satu_menit_pas',
    name: 'Satu Menit Pas',
    description: 'Selesaikan tantangan waktu 90 detik dengan sisa < 3 detik.',
    category: 'UNIK',
    rule: (s) => s.stats.closeTimeChallengeCount >= 1,
  },
  {
    id: 'ach_level_3',
    name: 'Naik Kelas',
    description: 'Capai Level Bengkel 3.',
    category: 'BENGKEL',
    rule: (s) => s.level >= 3,
  },
  {
    id: 'ach_level_5',
    name: 'Teknisi Berpengalaman',
    description: 'Capai Level Bengkel 5.',
    category: 'BENGKEL',
    rule: (s) => s.level >= 5,
  },
  {
    id: 'ach_level_10',
    name: 'Puncak Bengkel',
    description: 'Capai Level Bengkel maksimal (Level 10).',
    category: 'BENGKEL',
    rule: (s) => s.level >= 10,
  },
  {
    id: 'ach_pemungut_rongsokan',
    name: 'Pemungut Rongsokan',
    description: 'Bongkar 30 barang dari Kotak Barang Loak.',
    category: 'KOLEKSI',
    rule: (s) => s.stats.junkDisassembledCount >= 30,
  },
  {
    id: 'ach_eksperimen_respec',
    name: 'Ganti Gaya Kerja',
    description: 'Coba respec gratis Spesialisasi di Persiapan Pagi.',
    category: 'UNIK',
    rule: (s) => s.stats.totalRespecs >= 1,
  },
  {
    id: 'ach_upgrade_pertama',
    name: 'Alat Tempur Baru',
    description: 'Beli 1 upgrade di Katalog Supplier.',
    category: 'KOLEKSI',
    rule: (s) => s.ownedUpgrades.length >= 1,
  },
  {
    id: 'ach_semua_upgrade',
    name: 'Bengkel Lengkap',
    description: 'Miliki seluruh 8 upgrade bengkel.',
    category: 'KOLEKSI',
    rule: (s) => s.ownedUpgrades.length >= 8,
  },
  {
    id: 'ach_juragan_sewa',
    name: 'Sewa Lunas Tenang',
    description: 'Lunasi sewa Hari 7 dan Hari 14.',
    category: 'CERITA',
    rule: (s) => s.rentPaidDay7 && s.rentPaidDay14,
  },

  // Koleksi Kenangan, Dekorasi & Musik (10)
  {
    id: 'ach_memori_1',
    name: 'Jepretan Pertama',
    description: 'Buka fragmen Kenangan pertama di Album.',
    category: 'KOLEKSI',
    rule: (s) => s.memoriesUnlocked.length >= 1,
  },
  {
    id: 'ach_memori_10',
    name: 'Album Mulai Terisi',
    description: 'Kumpulkan 10 fragmen Kenangan.',
    category: 'KOLEKSI',
    rule: (s) => s.memoriesUnlocked.length >= 10,
  },
  {
    id: 'ach_memori_30',
    name: 'Penjaga Ingatan Gang',
    description: 'Kumpulkan 30 fragmen Kenangan.',
    category: 'KOLEKSI',
    rule: (s) => s.memoriesUnlocked.length >= 30,
  },
  {
    id: 'ach_memori_60',
    name: 'Arsiparis Tengah Malam',
    description: 'Kumpulkan 60 fragmen Kenangan.',
    category: 'KOLEKSI',
    rule: (s) => s.memoriesUnlocked.length >= 60,
  },
  {
    id: 'ach_dekor_pertama',
    name: 'Sentuhan Pribadi',
    description: 'Pasang 1 item dekorasi di bengkel.',
    category: 'KOLEKSI',
    rule: (s) => Object.values(s.decorSlots).filter(Boolean).length >= 1,
  },
  {
    id: 'ach_enam_slot_dekor',
    name: 'Bengkel Estetik',
    description: 'Isi seluruh 6 slot dekorasi toko sekaligus.',
    category: 'KOLEKSI',
    rule: (s) => Object.values(s.decorSlots).filter(Boolean).length >= 6,
  },
  {
    id: 'ach_dua_belas_dekor',
    name: 'Kolektor Perabot',
    description: 'Miliki 12 item dekorasi.',
    category: 'KOLEKSI',
    rule: (s) => s.ownedDecor.length >= 12,
  },
  {
    id: 'ach_semua_dekor',
    name: 'Rumah Kedua',
    description: 'Miliki seluruh 24 item dekorasi toko.',
    category: 'KOLEKSI',
    rule: (s) => s.ownedDecor.length >= 24,
  },
  {
    id: 'ach_semua_kaset',
    name: 'Kolektor Empat Kaset',
    description: 'Buka keempat kaset musik Lo-Fi.',
    category: 'KOLEKSI',
    rule: (s) => s.unlockedTracks.length >= 4,
  },
  {
    id: 'ach_jutawan_hujan',
    name: 'Kas Tahan Badai',
    description: 'Kumpulkan total pendapatan seumur hidup Rp3.000.000.',
    category: 'BENGKEL',
    rule: (s) => s.stats.totalRevenue >= 3_000_000,
  },

  // Cerita, Kucing & Momen Nyeleneh (10)
  {
    id: 'ach_kapasitor_terbalik',
    name: 'Kapasitor Terbalik',
    description: 'Salah polaritas komponen 3 kali dalam 1 malam (tanpa malu).',
    category: 'UNIK',
    rule: (s) => s.stats.polarityMistakesTonight >= 3,
  },
  {
    id: 'ach_tukang_sayang',
    name: 'Tukang Sayang',
    description: 'Elus kucing Baut sebanyak 20 kali.',
    category: 'UNIK',
    rule: (s) => s.stats.catPetsTotal >= 20,
  },
  {
    id: 'ach_kucing_teman_baik',
    name: 'Sahabat Si Baut',
    description: 'Undang Baut ke konter dan elus minimal 5 kali.',
    category: 'UNIK',
    rule: (s) => s.ownedUpgrades.includes('kucing_baut') && s.stats.catPetsTotal >= 5,
  },
  {
    id: 'ach_bu_sari_arc',
    name: 'Secangkir Dari Seberang',
    description: 'Tuntaskan kisah Bu Sari hingga babak akhir.',
    category: 'CERITA',
    rule: (s) => (s.customers.char_sari?.arcStage ?? 0) >= 3,
  },
  {
    id: 'ach_paman_radio',
    name: 'Paman Radio',
    description: 'Tuntaskan arc Pak Hendra hingga babak 3.',
    category: 'CERITA',
    rule: (s) => (s.customers.char_hendra?.arcStage ?? 0) >= 3,
  },
  {
    id: 'ach_mira_arc',
    name: 'Nada Kamar Nomor 7',
    description: 'Tuntaskan arc Mira hingga babak akhir.',
    category: 'CERITA',
    rule: (s) => (s.customers.char_mira?.arcStage ?? 0) >= 3,
  },
  {
    id: 'ach_raka_arc',
    name: 'Menara & Hujan',
    description: 'Tuntaskan arc Raka hingga babak akhir.',
    category: 'CERITA',
    rule: (s) => (s.customers.char_raka?.arcStage ?? 0) >= 3,
  },
  {
    id: 'ach_tamu_berjas',
    name: 'Menjaga Batas',
    description: 'Tuntaskan pertemuan puncak dengan K.',
    category: 'CERITA',
    rule: (s) => (s.customers.char_k?.arcStage ?? 0) >= 3,
  },
  {
    id: 'ach_langganan_akrab',
    name: 'Wajah yang Dikenal',
    description: 'Tonton 5 mikro-cerita pelanggan langganan.',
    category: 'CERITA',
    rule: (s) => s.microStoriesSeen.length >= 5,
  },
  {
    id: 'ach_tiga_ujung',
    name: 'Tiga Ujung',
    description: 'Raih seluruh 3 ending (A, B, dan C) lintas permainan.',
    category: 'CERITA',
    rule: (s) =>
      s.seenEndings.includes('A_LIGHTS_ON') &&
      s.seenEndings.includes('B_PROFESSIONAL') &&
      s.seenEndings.includes('C_MOVE_ALLEY'),
  },
  // Koleksi & Fitur Hidup Fase 7 (+22 Lencana)
  {
    id: 'ach_pewawancara_jeli',
    name: 'Pewawancara Jeli',
    description: 'Selesaikan 5 wawancara gejala pelanggan sebelum membuka barang.',
    category: 'BENGKEL',
    rule: (s) => s.guessStats.interviewsCompleted >= 5,
  },
  {
    id: 'ach_tebakan_akurat',
    name: 'Tebakan Jitu',
    description: 'Tebak tepat 5 dugaan kerusakan dari hasil wawancara gejala.',
    category: 'BENGKEL',
    rule: (s) => s.guessStats.correctGuesses >= 5,
  },
  {
    id: 'ach_detektif_bengkel',
    name: 'Detektif Bengkel Gang',
    description: 'Cetak 15 dugaan tepat dari wawancara gejala pelanggan.',
    category: 'BENGKEL',
    rule: (s) => s.guessStats.correctGuesses >= 15,
  },
  {
    id: 'ach_tawar_lima_ribu',
    name: 'Tawar Lima Ribu',
    description: 'Menangkan tawar-menawar pertamamu di Pasar Loak.',
    category: 'UNIK',
    rule: (s) => s.featureTelemetry.bargainsWon >= 1,
  },
  {
    id: 'ach_raja_tawar',
    name: 'Lidah Hangat Pasar Sore',
    description: 'Menangkan 10 kesepakatan tawar-menawar di Pasar Loak.',
    category: 'KOLEKSI',
    rule: (s) => s.featureTelemetry.bargainsWon >= 10,
  },
  {
    id: 'ach_pemburu_kotak',
    name: 'Pembuka Kotak Misterius',
    description: 'Buka 3 Kotak Misterius di lapak Oma Sinta.',
    category: 'KOLEKSI',
    rule: (s) => s.featureTelemetry.mysteryBoxesOpened >= 3,
  },
  {
    id: 'ach_sobat_pedagang',
    name: 'Akrab Sama Pedagang',
    description: 'Selesaikan 2 misi kecil tanpa tenggat dari pedagang Pasar Loak.',
    category: 'CERITA',
    rule: (s) => s.vendorMissions.filter((m) => m.status === 'COMPLETED').length >= 2,
  },
  {
    id: 'ach_kreator_gang',
    name: 'Kreator Gang',
    description: 'Rakit benda pertamamu di Bangku Proyek.',
    category: 'BENGKEL',
    rule: (s) => s.featureTelemetry.craftedCount >= 1,
  },
  {
    id: 'ach_perajin_istimewa',
    name: 'Rakitan Istimewa',
    description: 'Selesaikan sebuah rakitan dengan peringkat kualitas ISTIMEWA.',
    category: 'BENGKEL',
    rule: (s) => s.craftedItems.some((c) => c.qualityTier === 'ISTIMEWA'),
  },
  {
    id: 'ach_album_karya',
    name: 'Kolektor Cetak Biru',
    description: 'Rakit minimal 8 jenis cetak biru berbeda di Album Karya Sendiri.',
    category: 'KOLEKSI',
    rule: (s) => s.craftedAlbumIds.length >= 8,
  },
  {
    id: 'ach_penjual_etalase',
    name: 'Larisan Rak Pajangan',
    description: 'Jual 5 barang rakitan kepada pelanggan yang melirik Rak Pajangan.',
    category: 'BENGKEL',
    rule: (s) => s.featureTelemetry.craftSoldCount >= 5,
  },
  {
    id: 'ach_pemberi_hadiah',
    name: 'Kado Dari Meja Kerja',
    description: 'Berikan hadiah rakitan tangan sendiri ke 3 pelanggan.',
    category: 'CERITA',
    rule: (s) => s.featureTelemetry.giftsGivenCount >= 3,
  },
  {
    id: 'ach_malam_penuh_cerita',
    name: 'Malam Penuh Kejadian',
    description: 'Alami 10 Kejadian Malam acak di gang.',
    category: 'CERITA',
    rule: (s) => s.nightEventHistory.length >= 10,
  },
  {
    id: 'ach_semua_orang_mampir',
    name: 'Semua Orang Mampir',
    description: 'Alami minimal 24 jenis Kejadian Malam yang tercatat di Jurnal.',
    category: 'KOLEKSI',
    rule: (s) => s.nightEventHistory.length >= 24,
  },
  {
    id: 'ach_tetangga_hangat',
    name: 'Lampu Gang Menyala',
    description: 'Capai total Kehangatan Gang minimal 15 poin.',
    category: 'CERITA',
    rule: (s) =>
      Object.values(s.neighborhoodWarmth).reduce((sum, n) => sum + n, 0) >= 15,
  },
  {
    id: 'ach_jantung_gang',
    name: 'Jantung Ramah RT 04',
    description: 'Capai total Kehangatan Gang minimal 28 poin di seluruh 8 titik.',
    category: 'CERITA',
    rule: (s) =>
      Object.values(s.neighborhoodWarmth).reduce((sum, n) => sum + n, 0) >= 28,
  },
  {
    id: 'ach_pendengar_setia',
    name: 'Pendengar Setia Gang FM',
    description: 'Putar minimal 12 segmen siaran di Radio Gang.',
    category: 'UNIK',
    rule: (s) => s.featureTelemetry.radioSegmentsPlayed >= 12,
  },
  {
    id: 'ach_mentor_dimas',
    name: 'Mentor Bengkel Sore',
    description: 'Bimbing Dimas menuntaskan minimal 3 tugas sore.',
    category: 'CERITA',
    rule: (s) => s.internState.tasksCompleted >= 3,
  },
  {
    id: 'ach_magang_senior',
    name: 'Magang Rank Tertinggi',
    description: 'Latih Dimas hingga mencapai Rank 3 penuh.',
    category: 'CERITA',
    rule: (s) => s.internState.rank >= 3,
  },
  {
    id: 'ach_penjelajah_musim',
    name: 'Satu Musim Terlewati',
    description: 'Tuntaskan salah satu Cerita Samping Musim Gang tujuh malam.',
    category: 'CERITA',
    rule: (s) => s.seasonsProgress.completedSeasons.length >= 1,
  },
  {
    id: 'ach_tiga_musim_gang',
    name: 'Tiga Musim di Gang Ini',
    description: 'Tuntaskan ketiga Musim Gang (Pasar Malam, Mati Lampu, Hujan Abadi).',
    category: 'KOLEKSI',
    rule: (s) => s.seasonsProgress.completedSeasons.length >= 3,
  },
  {
    id: 'ach_gaya_bengkel',
    name: 'Gaya Teknisi Sejati',
    description: 'Buka minimal 8 item kosmetik penampilan teknisi.',
    category: 'KOLEKSI',
    rule: (s) => s.cosmeticsUnlocked.length >= 8,
  },
];

export const ACHIEVEMENTS_BY_ID: Record<string, AchievementDefinition> =
  ACHIEVEMENTS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<string, AchievementDefinition>
  );
