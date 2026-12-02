import { PERK_EFFECTS, XP_LEVEL_BALANCE } from './balance';
import { PerkBranch, PerkId } from '../types/game';

export interface PerkBlueprint {
  id: PerkId;
  branch: PerkBranch;
  name: string;
  maxRank: number;
  summary: string;
  effectPerRankText: (rank: number) => string;
}

export const PERK_BRANCH_LABELS: Record<
  PerkBranch,
  { title: string; subtitle: string; colorHex: string }
> = {
  TANGAN: {
    title: 'Cabang Tangan',
    subtitle: 'Kecepatan & ketelitian fisik di meja kerja',
    colorHex: '#F5A623',
  },
  MATA: {
    title: 'Cabang Mata',
    subtitle: 'Diagnosis cepat & kepekaan membaca papan',
    colorHex: '#4EF0D0',
  },
  HATI: {
    title: 'Cabang Hati',
    subtitle: 'Hubungan pelanggan, Fokus, & fragmen Kenangan',
    colorHex: '#E07A5F',
  },
};

export const PERKS: readonly PerkBlueprint[] = [
  // TANGAN
  {
    id: 'tangan_dingin',
    branch: 'TANGAN',
    name: 'Tangan Dingin',
    maxRank: XP_LEVEL_BALANCE.maxPerkRank,
    summary: 'Memperlebar zona emas solder +5% per rank.',
    effectPerRankText: (r) =>
      `Zona emas solder +${Math.round(r * PERK_EFFECTS.solderGoldZonePerRank * 100)}%`,
  },
  {
    id: 'obeng_sakti',
    branch: 'TANGAN',
    name: 'Obeng Sakti',
    maxRank: XP_LEVEL_BALANCE.maxPerkRank,
    summary: 'Melepas baut casing +15% lebih cepat per rank.',
    effectPerRankText: (r) =>
      `Kecepatan baut +${Math.round(r * PERK_EFFECTS.screwSpeedPerRank * 100)}%`,
  },
  {
    id: 'hemat_timah',
    branch: 'TANGAN',
    name: 'Hemat Timah',
    maxRank: XP_LEVEL_BALANCE.maxPerkRank,
    summary: 'Peluang 10% per rank titik solder tidak menghabiskan stok timah.',
    effectPerRankText: (r) =>
      `Peluang hemat timah ${Math.round(r * PERK_EFFECTS.tinSaveChancePerRank * 100)}%`,
  },
  {
    id: 'kuas_lembut',
    branch: 'TANGAN',
    name: 'Kuas Lembut',
    maxRank: XP_LEVEL_BALANCE.maxPerkRank,
    summary: 'Daya sapu & radius pembersihan debu +10% per rank.',
    effectPerRankText: (r) =>
      `Efektivitas kuas +${Math.round(r * PERK_EFFECTS.brushRadiusPerRank * 100)}%`,
  },

  // MATA
  {
    id: 'telinga_multimeter',
    branch: 'MATA',
    name: 'Telinga Multimeter',
    maxRank: XP_LEVEL_BALANCE.maxPerkRank,
    summary: 'Mengurangi salah baca multimeter akibat debu -25% per rank.',
    effectPerRankText: (r) =>
      `Reduksi false reading -${Math.round(r * PERK_EFFECTS.falseReadingReductionPerRank * 100)}%`,
  },
  {
    id: 'mata_elang',
    branch: 'MATA',
    name: 'Mata Elang',
    maxRank: XP_LEVEL_BALANCE.maxPerkRank,
    summary: 'Menandai rintangan routing PCB secara samar mulai Rank 2+.',
    effectPerRankText: (r) =>
      r >= 2 ? 'Petunjuk samar rintangan routing AKTIF' : 'Rank 2 akan mengaktifkan petunjuk routing',
  },
  {
    id: 'gelombang_jinak',
    branch: 'MATA',
    name: 'Gelombang Jinak',
    maxRank: XP_LEVEL_BALANCE.maxPerkRank,
    summary: 'Toleransi target kalibrasi osiloskop +5% per rank.',
    effectPerRankText: (r) =>
      `Toleransi osiloskop +${Math.round(r * PERK_EFFECTS.oscTolerancePerRank * 100)}%`,
  },
  {
    id: 'pembaca_gejala',
    branch: 'MATA',
    name: 'Pembaca Gejala',
    maxRank: XP_LEVEL_BALANCE.maxPerkRank,
    summary: 'Menampilkan estimasi rincian modul & stok suku cadang lebih akurat saat inspeksi.',
    effectPerRankText: (r) =>
      r >= 1
        ? `Rincian ${r >= 2 ? 'lengkap modul & tingkat kesulitan' : 'jumlah modul'} saat inspeksi`
        : 'Estimasi standar saat inspeksi',
  },

  // HATI
  {
    id: 'obrolan_hangat',
    branch: 'HATI',
    name: 'Obrolan Hangat',
    maxRank: XP_LEVEL_BALANCE.maxPerkRank,
    summary: 'Kesabaran pelanggan di antrean +8% per rank.',
    effectPerRankText: (r) =>
      `Kesabaran antrean +${Math.round(r * PERK_EFFECTS.patiencePerRank * 100)}%`,
  },
  {
    id: 'seduhan_cermat',
    branch: 'HATI',
    name: 'Seduhan Cermat',
    maxRank: XP_LEVEL_BALANCE.maxPerkRank,
    summary: 'Pemulihan Fokus dari teh/kopi +10% per rank.',
    effectPerRankText: (r) =>
      `Pulih Fokus minuman +${Math.round(r * PERK_EFFECTS.coffeeRestorePerRank * 100)}%`,
  },
  {
    id: 'tawar_menawar',
    branch: 'HATI',
    name: 'Tawar Menawar',
    maxRank: XP_LEVEL_BALANCE.maxPerkRank,
    summary: 'Mengurangi potongan tarif saat negosiasi & memberi +1% peluang apresiasi per rank.',
    effectPerRankText: (r) =>
      `Potongan nego berkurang -${r * 2}%`,
  },
  {
    id: 'kenangan_tajam',
    branch: 'HATI',
    name: 'Kenangan Tajam',
    maxRank: XP_LEVEL_BALANCE.maxPerkRank,
    summary: 'Peluang menemukan fragmen Kenangan rahasia +5% per rank.',
    effectPerRankText: (r) =>
      `Bonus peluang fragmen rahasia +${Math.round(r * PERK_EFFECTS.secretMemoryChancePerRank * 100)}%`,
  },
];

export const PERKS_BY_ID: Record<PerkId, PerkBlueprint> = PERKS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<PerkId, PerkBlueprint>
);
