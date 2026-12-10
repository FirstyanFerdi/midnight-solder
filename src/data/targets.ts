import { ComponentKey } from '../types/game';
import { FeatureId } from './featureUnlocks';

export type LadderRankId =
  | 'MAGANG_SOLDER'
  | 'TUKANG_GANG'
  | 'TEKNISI_MALAM'
  | 'PENYELARAS'
  | 'RESTORATOR'
  | 'MAESTRO_GANG'
  | 'LEGENDA_MIDNIGHT';

export interface LadderRankDefinition {
  id: LadderRankId;
  rankIndex: number;
  title: string;
  minPoints: number;
  bonusTechniqueSlots: number;
  cosmeticRewardId?: string;
  cosmeticRewardName?: string;
  flavorText: string;
}

export const LADDER_RANKS: readonly LadderRankDefinition[] = [
  {
    id: 'MAGANG_SOLDER',
    rankIndex: 1,
    title: 'Magang Solder',
    minPoints: 0,
    bonusTechniqueSlots: 0,
    flavorText: 'Baru pegang solder, belum tahu bedanya fluks dan minyak goreng.',
  },
  {
    id: 'TUKANG_GANG',
    rankIndex: 2,
    title: 'Tukang Gang',
    minPoints: 60,
    bonusTechniqueSlots: 0,
    cosmeticRewardId: 'acc_glasses',
    cosmeticRewardName: 'Kacamata Bulat Anti-Silau',
    flavorText: 'Tetangga mulai hafal bunyi bel bengkelmu setiap jam sembilan malam.',
  },
  {
    id: 'TEKNISI_MALAM',
    rankIndex: 3,
    title: 'Teknisi Malam',
    minPoints: 160,
    bonusTechniqueSlots: 1,
    cosmeticRewardId: 'jacket_apron',
    cosmeticRewardName: 'Celemek Kanvas Solder',
    flavorText: 'Kopi hitam dan bau timah panas terasa lebih masuk akal ketimbang tidur cepat.',
  },
  {
    id: 'PENYELARAS',
    rankIndex: 4,
    title: 'Penyelaras',
    minPoints: 300,
    bonusTechniqueSlots: 1,
    cosmeticRewardId: 'hat_beanie',
    cosmeticRewardName: 'Kupluk Rajut Malam',
    flavorText: 'Bisa membedakan suara kapasitor kering cuma dari getaran meja.',
  },
  {
    id: 'RESTORATOR',
    rankIndex: 5,
    title: 'Restorator',
    minPoints: 480,
    bonusTechniqueSlots: 2,
    cosmeticRewardId: 'acc_loupe',
    cosmeticRewardName: 'Kaca Pembesar Teknisi Jam',
    flavorText: 'Barang rongsokan yang dibuang orang lain dihidupkan lagi dengan sabar.',
  },
  {
    id: 'MAESTRO_GANG',
    rankIndex: 6,
    title: 'Maestro Gang',
    minPoints: 700,
    bonusTechniqueSlots: 2,
    cosmeticRewardId: 'hat_visor',
    cosmeticRewardName: 'Topi Visor Akuntan Jadul',
    flavorText: 'Dari ujung pos ronda sampai kosan, bengkelmu dipercaya memegang kenangan.',
  },
  {
    id: 'LEGENDA_MIDNIGHT',
    rankIndex: 7,
    title: 'Legenda Midnight Solder',
    minPoints: 1000,
    bonusTechniqueSlots: 3,
    cosmeticRewardId: 'jacket_parka',
    cosmeticRewardName: 'Parka Hujan Ujung Gang',
    flavorText: 'Neon hangat menyala sepanjang hujan; setiap perbaikan meninggalkan cerita.',
  },
];

export type TargetMetricKey =
  | 'totalRepairs'
  | 'masterworkCount'
  | 'memoriesUnlockedCount'
  | 'challengesCompleted'
  | 'junkDisassembled'
  | 'craftCount'
  | 'craftSoldOrGifted'
  | 'commissionsCompleted'
  | 'tapesCreated'
  | 'lettersOpened'
  | 'heirloomStagesDone'
  | 'gangInteractionsTotal'
  | 'catPetsTotal'
  | 'interviewsStarted'
  | 'bargainsWon'
  | 'mysteryBoxesOpened'
  | 'decorOwnedCount'
  | 'audioModulesPlayed'
  | 'perfectFlawlessModules'
  | 'scenarioWins'
  | 'nightEventsResolved'
  | 'flowStreak3Plus';

export interface TargetTemplate {
  id: string;
  label: string;
  description: string;
  metricKey: TargetMetricKey;
  targetCount: number;
  estimatedNights: 1 | 2 | 3;
  requiresFeature?: FeatureId;
  rewardXp: number;
  rewardLadderPoints: number;
  rewardComponent?: ComponentKey;
}

/**
 * Minimal 40 target lunak dari berbagai gaya bermain.
 * Tidak pernah kedaluwarsa dan tidak memberi penalti apa pun.
 */
export const TARGET_POOL: readonly TargetTemplate[] = [
  // Servis & kualitas umum (8)
  {
    id: 'tgt_repair_2',
    label: 'Dua Servis Malam Ini',
    description: 'Tuntaskan 2 perbaikan perangkat apa saja dengan tenang.',
    metricKey: 'totalRepairs',
    targetCount: 2,
    estimatedNights: 1,
    rewardXp: 15,
    rewardLadderPoints: 20,
    rewardComponent: 'solderTin',
  },
  {
    id: 'tgt_repair_4',
    label: 'Empat Pelanggan Terbantu',
    description: 'Selesaikan total 4 perangkat dalam 1–2 malam santai.',
    metricKey: 'totalRepairs',
    targetCount: 4,
    estimatedNights: 2,
    rewardXp: 24,
    rewardLadderPoints: 32,
    rewardComponent: 'resistor',
  },
  {
    id: 'tgt_repair_6',
    label: 'Maraton Enam Perbaikan',
    description: 'Selesaikan 6 perbaikan tanpa perlu terburu-buru.',
    metricKey: 'totalRepairs',
    targetCount: 6,
    estimatedNights: 3,
    rewardXp: 35,
    rewardLadderPoints: 45,
    rewardComponent: 'capacitor',
  },
  {
    id: 'tgt_masterwork_1',
    label: 'Satu Masterwork Jeli',
    description: 'Raih kualitas Masterwork (Q >= 90) pada 1 perangkat.',
    metricKey: 'masterworkCount',
    targetCount: 1,
    estimatedNights: 1,
    rewardXp: 20,
    rewardLadderPoints: 25,
    rewardComponent: 'copperWire',
  },
  {
    id: 'tgt_masterwork_3',
    label: 'Tiga Karya Sempurna',
    description: 'Capai 3 kali kualitas Masterwork secara santai.',
    metricKey: 'masterworkCount',
    targetCount: 3,
    estimatedNights: 2,
    rewardXp: 36,
    rewardLadderPoints: 45,
    rewardComponent: 'icChip',
  },
  {
    id: 'tgt_flawless_2',
    label: 'Tangan Tanpa Cacat (2x)',
    description: 'Selesaikan 2 modul mini-game tanpa kesalahan (Flawless).',
    metricKey: 'perfectFlawlessModules',
    targetCount: 2,
    estimatedNights: 1,
    rewardXp: 18,
    rewardLadderPoints: 24,
    rewardComponent: 'resistor',
  },
  {
    id: 'tgt_flawless_5',
    label: 'Lima Modul Presisi',
    description: 'Selesaikan 5 modul mini-game secara Flawless lintas order.',
    metricKey: 'perfectFlawlessModules',
    targetCount: 5,
    estimatedNights: 3,
    rewardXp: 35,
    rewardLadderPoints: 42,
    rewardComponent: 'batteryBelt',
  },
  {
    id: 'tgt_flow_3',
    label: 'Menjaga Aliran Tetap Hangat',
    description: 'Naikkan atau capai posisi Aliran baik (minimal 2 perbaikan mulus).',
    metricKey: 'flowStreak3Plus',
    targetCount: 2,
    estimatedNights: 2,
    rewardXp: 22,
    rewardLadderPoints: 28,
  },

  // Modul Audio & Spesifik (4)
  {
    id: 'tgt_audio_1',
    label: 'Setelan Audio Bersih',
    description: 'Tuntaskan 1 modul penalaan audio (Tuner Dial / Osiloskop / Tabung).',
    metricKey: 'audioModulesPlayed',
    targetCount: 1,
    estimatedNights: 1,
    rewardXp: 16,
    rewardLadderPoints: 22,
    rewardComponent: 'capacitor',
  },
  {
    id: 'tgt_audio_3',
    label: 'Penjinak Gelombang (3x)',
    description: 'Mainkan dan selesaikan 3 modul bertema suara atau frekuensi.',
    metricKey: 'audioModulesPlayed',
    targetCount: 3,
    estimatedNights: 2,
    rewardXp: 28,
    rewardLadderPoints: 36,
    rewardComponent: 'icChip',
  },

  // Kenangan & Polaroid (4)
  {
    id: 'tgt_memory_1',
    label: 'Satu Polaroid Baru',
    description: 'Buka 1 fragmen Kenangan baru di Album.',
    metricKey: 'memoriesUnlockedCount',
    targetCount: 1,
    estimatedNights: 1,
    requiresFeature: 'MEMORIES_ALBUM',
    rewardXp: 18,
    rewardLadderPoints: 24,
  },
  {
    id: 'tgt_memory_2',
    label: 'Dua Cerita Masa Lalu',
    description: 'Kumpulkan 2 fragmen Kenangan tambahan dari perangkat.',
    metricKey: 'memoriesUnlockedCount',
    targetCount: 2,
    estimatedNights: 2,
    requiresFeature: 'MEMORIES_ALBUM',
    rewardXp: 28,
    rewardLadderPoints: 35,
    rewardComponent: 'copperWire',
  },
  {
    id: 'tgt_memory_4',
    label: 'Penjaga Memori Gang',
    description: 'Buka 4 fragmen Kenangan baru dalam beberapa malam.',
    metricKey: 'memoriesUnlockedCount',
    targetCount: 4,
    estimatedNights: 3,
    requiresFeature: 'MEMORIES_ALBUM',
    rewardXp: 42,
    rewardLadderPoints: 50,
    rewardComponent: 'icChip',
  },

  // Wawancara & Detektif (3)
  {
    id: 'tgt_interview_2',
    label: 'Ngobrol Sebentar (2x)',
    description: 'Ajukan pertanyaan Wawancara Gejala ke 2 pelanggan.',
    metricKey: 'interviewsStarted',
    targetCount: 2,
    estimatedNights: 1,
    rewardXp: 14,
    rewardLadderPoints: 18,
    rewardComponent: 'solderTin',
  },
  {
    id: 'tgt_interview_4',
    label: 'Pendengar Setia Konter',
    description: 'Lakukan 4 sesi Wawancara Gejala dengan pelanggan.',
    metricKey: 'interviewsStarted',
    targetCount: 4,
    estimatedNights: 2,
    rewardXp: 24,
    rewardLadderPoints: 30,
  },

  // Tantangan Opsional (3)
  {
    id: 'tgt_challenge_1',
    label: 'Ambil Satu Tantangan Kecil',
    description: 'Selesaikan 1 tantangan opsional pada order pelanggan.',
    metricKey: 'challengesCompleted',
    targetCount: 1,
    estimatedNights: 1,
    requiresFeature: 'OPTIONAL_CHALLENGES',
    rewardXp: 20,
    rewardLadderPoints: 26,
    rewardComponent: 'capacitor',
  },
  {
    id: 'tgt_challenge_3',
    label: 'Tiga Misi Ekstra Beres',
    description: 'Tuntaskan 3 tantangan opsional dengan tenang.',
    metricKey: 'challengesCompleted',
    targetCount: 3,
    estimatedNights: 3,
    requiresFeature: 'OPTIONAL_CHALLENGES',
    rewardXp: 38,
    rewardLadderPoints: 48,
    rewardComponent: 'batteryBelt',
  },

  // Kucing Baut & Keseimbangan Toko (4)
  {
    id: 'tgt_cat_3',
    label: 'Elus Si Baut Tiga Kali',
    description: 'Luangkan waktu menyapa dan mengelus kucing Baut 3 kali.',
    metricKey: 'catPetsTotal',
    targetCount: 3,
    estimatedNights: 1,
    rewardXp: 12,
    rewardLadderPoints: 16,
  },
  {
    id: 'tgt_cat_6',
    label: 'Jadwal Memanja Mandor Kucing',
    description: 'Elus Baut 6 kali supaya bengkel tetap hangat.',
    metricKey: 'catPetsTotal',
    targetCount: 6,
    estimatedNights: 2,
    rewardXp: 20,
    rewardLadderPoints: 24,
  },
  {
    id: 'tgt_decor_1',
    label: 'Sentuhan Baru di Sudut Toko',
    description: 'Miliki atau pasang 1 item dekorasi baru untuk Suasana Toko.',
    metricKey: 'decorOwnedCount',
    targetCount: 1,
    estimatedNights: 2,
    requiresFeature: 'DECOR_AND_THEMES',
    rewardXp: 20,
    rewardLadderPoints: 25,
  },

  // Pasar Loak & Salvage (6)
  {
    id: 'tgt_junk_2',
    label: 'Bongkar Dua Rongsokan',
    description: 'Bongkar 2 barang bekas dari Pasar Loak untuk panen komponen.',
    metricKey: 'junkDisassembled',
    targetCount: 2,
    estimatedNights: 2,
    requiresFeature: 'FLEA_MARKET',
    rewardXp: 20,
    rewardLadderPoints: 24,
    rewardComponent: 'solderTin',
  },
  {
    id: 'tgt_junk_4',
    label: 'Daur Ulang Empat Barang',
    description: 'Bongkar 4 barang rongsokan dan selamatkan sukucadangnya.',
    metricKey: 'junkDisassembled',
    targetCount: 4,
    estimatedNights: 3,
    requiresFeature: 'FLEA_MARKET',
    rewardXp: 32,
    rewardLadderPoints: 38,
    rewardComponent: 'copperWire',
  },
  {
    id: 'tgt_bargain_1',
    label: 'Tawar Manis di Pasar Loak',
    description: 'Berhasil menawar harga di salah satu lapak Pasar Loak.',
    metricKey: 'bargainsWon',
    targetCount: 1,
    estimatedNights: 1,
    requiresFeature: 'FLEA_MARKET',
    rewardXp: 16,
    rewardLadderPoints: 22,
  },
  {
    id: 'tgt_bargain_3',
    label: 'Diplomasi Pedagang Sore',
    description: 'Menangkan 3 kali tawar-menawar di Pasar Loak.',
    metricKey: 'bargainsWon',
    targetCount: 3,
    estimatedNights: 3,
    requiresFeature: 'FLEA_MARKET',
    rewardXp: 30,
    rewardLadderPoints: 36,
  },
  {
    id: 'tgt_mystery_box_1',
    label: 'Buka Kotak Misterius',
    description: 'Buka 1 kotak tertutup di lapak sore dengan kejutan isi.',
    metricKey: 'mysteryBoxesOpened',
    targetCount: 1,
    estimatedNights: 2,
    requiresFeature: 'FLEA_MARKET',
    rewardXp: 18,
    rewardLadderPoints: 22,
  },

  // Rakitan / Bangku Proyek (4)
  {
    id: 'tgt_craft_1',
    label: 'Rakit 1 Benda Sendiri',
    description: 'Selesaikan 1 proyek rakitan di Bangku Proyek.',
    metricKey: 'craftCount',
    targetCount: 1,
    estimatedNights: 2,
    requiresFeature: 'CRAFT_BENCH',
    rewardXp: 25,
    rewardLadderPoints: 30,
    rewardComponent: 'resistor',
  },
  {
    id: 'tgt_craft_2',
    label: 'Dua Kreasi Bengkel',
    description: 'Rakit 2 gadget karya sendiri dari cetak biru terbuka.',
    metricKey: 'craftCount',
    targetCount: 2,
    estimatedNights: 3,
    requiresFeature: 'CRAFT_BENCH',
    rewardXp: 40,
    rewardLadderPoints: 48,
    rewardComponent: 'batteryBelt',
  },
  {
    id: 'tgt_craft_share_1',
    label: 'Berbagi Karya Rakitan',
    description: 'Hadiahkan atau jual 1 rakitan buatanmu dari etalase konter.',
    metricKey: 'craftSoldOrGifted',
    targetCount: 1,
    estimatedNights: 2,
    requiresFeature: 'CRAFT_BENCH',
    rewardXp: 26,
    rewardLadderPoints: 32,
  },

  // Pesanan Khusus (3)
  {
    id: 'tgt_commission_1',
    label: 'Tuntaskan 1 Pesanan Khusus',
    description: 'Rancang dan serahkan 1 perangkat dari papan Pesanan Khusus.',
    metricKey: 'commissionsCompleted',
    targetCount: 1,
    estimatedNights: 2,
    requiresFeature: 'COMMISSIONS',
    rewardXp: 30,
    rewardLadderPoints: 36,
    rewardComponent: 'icChip',
  },
  {
    id: 'tgt_commission_2',
    label: 'Dua Kustomisasi Berhasil',
    description: 'Selesaikan 2 Pesanan Khusus sesuai kebutuhan pelanggan.',
    metricKey: 'commissionsCompleted',
    targetCount: 2,
    estimatedNights: 3,
    requiresFeature: 'COMMISSIONS',
    rewardXp: 45,
    rewardLadderPoints: 55,
  },

  // Mixtape Maker (3)
  {
    id: 'tgt_tape_1',
    label: 'Rekam 1 Kaset Buatanmu',
    description: 'Buat 1 kaset pita kustom di Mixtape Maker (Tape Deck).',
    metricKey: 'tapesCreated',
    targetCount: 1,
    estimatedNights: 2,
    requiresFeature: 'TAPE_DECK',
    rewardXp: 24,
    rewardLadderPoints: 30,
  },
  {
    id: 'tgt_tape_2',
    label: 'Dua Album Pita Lo-Fi',
    description: 'Racik dan simpan 2 kaset kustom baru dengan nuansa berbeda.',
    metricKey: 'tapesCreated',
    targetCount: 2,
    estimatedNights: 3,
    requiresFeature: 'TAPE_DECK',
    rewardXp: 36,
    rewardLadderPoints: 44,
  },

  // Kotak Surat & Gang (5)
  {
    id: 'tgt_letter_1',
    label: 'Baca 1 Kabar Dari Amplop',
    description: 'Buka 1 surat atau kartu pos di Kotak Surat pintu konter.',
    metricKey: 'lettersOpened',
    targetCount: 1,
    estimatedNights: 1,
    requiresFeature: 'MAILBOX',
    rewardXp: 15,
    rewardLadderPoints: 20,
  },
  {
    id: 'tgt_letter_3',
    label: 'Tiga Lembar Kartu Pos',
    description: 'Baca 3 surat pelanggan dengan santai tanpa perlu terburu-buru.',
    metricKey: 'lettersOpened',
    targetCount: 3,
    estimatedNights: 3,
    requiresFeature: 'MAILBOX',
    rewardXp: 28,
    rewardLadderPoints: 35,
  },
  {
    id: 'tgt_gang_2',
    label: 'Sapa Dua Sudut Gang',
    description: 'Mampir ke 2 tempat di Peta Gang untuk menambah Kehangatan.',
    metricKey: 'gangInteractionsTotal',
    targetCount: 2,
    estimatedNights: 1,
    requiresFeature: 'NEIGHBORHOOD_MAP',
    rewardXp: 16,
    rewardLadderPoints: 22,
  },
  {
    id: 'tgt_gang_5',
    label: 'Silaturahmi Satu Blok',
    description: 'Lakukan 5 interaksi ramah dengan tetangga di Peta Gang.',
    metricKey: 'gangInteractionsTotal',
    targetCount: 5,
    estimatedNights: 3,
    requiresFeature: 'NEIGHBORHOOD_MAP',
    rewardXp: 32,
    rewardLadderPoints: 40,
  },
  {
    id: 'tgt_event_2',
    label: 'Dua Malam Penuh Cerita',
    description: 'Selesaikan 2 Kejadian Malam ringan di sekitar konter.',
    metricKey: 'nightEventsResolved',
    targetCount: 2,
    estimatedNights: 2,
    requiresFeature: 'NIGHT_EVENTS',
    rewardXp: 22,
    rewardLadderPoints: 28,
  },

  // Pusaka & Malam Lain (3)
  {
    id: 'tgt_heirloom_1',
    label: 'Tuntaskan 1 Tahap Pusaka',
    description: 'Kerjakan 1 tahap pemugaran di Stasiun Restorasi Pusaka.',
    metricKey: 'heirloomStagesDone',
    targetCount: 1,
    estimatedNights: 2,
    requiresFeature: 'HEIRLOOMS',
    rewardXp: 28,
    rewardLadderPoints: 35,
    rewardComponent: 'copperWire',
  },
  {
    id: 'tgt_heirloom_3',
    label: 'Tiga Langkah Pemugaran',
    description: 'Majukan Pusaka sebanyak 3 tahap secara bertahap.',
    metricKey: 'heirloomStagesDone',
    targetCount: 3,
    estimatedNights: 3,
    requiresFeature: 'HEIRLOOMS',
    rewardXp: 46,
    rewardLadderPoints: 58,
  },
  {
    id: 'tgt_scenario_1',
    label: 'Uji Diri di Malam Lain',
    description: 'Selesaikan 1 skenario di mode Malam Lain (bintang apa saja).',
    metricKey: 'scenarioWins',
    targetCount: 1,
    estimatedNights: 2,
    requiresFeature: 'OTHER_NIGHTS',
    rewardXp: 28,
    rewardLadderPoints: 36,
  },
  {
    id: 'tgt_quick_solder',
    label: 'Servis Bersih Tanpa Panik',
    description: 'Selesaikan 3 perbaikan dengan hasil minimal Functional.',
    metricKey: 'totalRepairs',
    targetCount: 3,
    estimatedNights: 2,
    rewardXp: 22,
    rewardLadderPoints: 28,
    rewardComponent: 'solderTin',
  },
];

export const TARGET_BY_ID: Record<string, TargetTemplate> = Object.fromEntries(
  TARGET_POOL.map((t) => [t.id, t])
);

export function validateTargetsRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (TARGET_POOL.length < 40) {
    errors.push(`TARGET_POOL harus minimal 40 item, saat ini ${TARGET_POOL.length}.`);
  }
  const seen = new Set<string>();
  for (const t of TARGET_POOL) {
    if (seen.has(t.id)) errors.push(`ID target duplikat: ${t.id}`);
    seen.add(t.id);
    if (t.targetCount < 1) errors.push(`Target ${t.id} punya targetCount < 1.`);
    if (t.estimatedNights < 1 || t.estimatedNights > 3) {
      errors.push(`Target ${t.id} harus memiliki estimatedNights 1..3.`);
    }
    if (t.rewardLadderPoints <= 0) {
      errors.push(`Target ${t.id} harus memberi rewardLadderPoints > 0.`);
    }
  }
  if (LADDER_RANKS.length !== 7) {
    errors.push(`LADDER_RANKS harus tepat 7 gelar, saat ini ${LADDER_RANKS.length}.`);
  }
  for (let i = 1; i < LADDER_RANKS.length; i++) {
    if (LADDER_RANKS[i].minPoints <= LADDER_RANKS[i - 1].minPoints) {
      errors.push(`Ambang minPoints gelar ${LADDER_RANKS[i].id} tidak menaik.`);
    }
  }
  return { valid: errors.length === 0, errors };
}
