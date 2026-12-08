import { COMMISSION_BALANCE } from './balance';
import { CommissionBriefSpec, ProductAttributeKey } from '../types/game';
import { isRegisteredStoryFlag } from './storyFlags';

/**
 * Katalog Pesanan Khusus ("buatkan", bukan "perbaiki").
 * M3 memulai dengan 4 brief representatif; akan diperluas menjadi 32 generik + 10 pelanggan utama.
 */
export const COMMISSIONS_CATALOG: CommissionBriefSpec[] = [
  {
    id: 'comm_gen_radio_pos',
    title: 'Radio Saku Pos Ronda',
    customerId: 'gen_pos_ronda',
    customerName: 'Pak Bima',
    isMainCast: false,
    requiredArcStage: 0,
    unlockDay: 5,
    briefText:
      'Saya butuh radio saku baru buat jaga pos ronda pas hujan deras. Suaranya harus bening mengalahkan rintik seng dan baterainya awet sampai subuh.',
    flavorNote: 'Sering kehujanan di saku jaket tipis.',
    tier: 3,
    deadlineDays: 3,
    basePay: 162_000,
    negotiableBonus: 18_000,
    requiredAttrs: [
      { attr: 'TAHAN', min: 52 },
      { attr: 'DAYA', min: 48 },
      { attr: 'JELAS', min: 48 },
    ],
    bonusDesires: [{ attr: 'MUDAH', min: 46 }],
    clarifications: [
      {
        question: 'Seberapa kasar pemakaiannya di pos ronda?',
        answer: 'Sering kesenggol meja dan kena tampias hujan, ketahanan minimal perlu kuat.',
        revealedAttr: 'TAHAN',
        minThreshold: 52,
      },
      {
        question: 'Lebih butuh volume keras atau suara bersih?',
        answer: 'Kejelasan suara berita pagi jauh lebih penting daripada sekadar nyaring.',
        revealedAttr: 'JELAS',
        minThreshold: 48,
      },
    ],
    deviceFlavor: 'Radio Saku Tahan Tampias',
  },
  {
    id: 'comm_gen_lampu_baca',
    title: 'Lampu Meja Malam Tenang',
    customerId: 'gen_kos_malam',
    customerName: 'Nadia',
    isMainCast: false,
    requiredArcStage: 0,
    unlockDay: 5,
    briefText:
      'Tolong rakitkan lampu meja belajar yang cahayanya lembut di mata, tombolnya gampang dicari sambil ngantuk, dan tampilannya manis di meja kayu.',
    flavorNote: 'Kos sempit, tidak suka kabel melintang kaku.',
    tier: 3,
    deadlineDays: 3,
    basePay: 158_000,
    negotiableBonus: 17_000,
    requiredAttrs: [
      { attr: 'JELAS', min: 52 },
      { attr: 'MUDAH', min: 50 },
      { attr: 'GAYA', min: 48 },
    ],
    bonusDesires: [{ attr: 'DAYA', min: 42 }],
    clarifications: [
      {
        question: 'Pentingkah tampilan bodi lampunya?',
        answer: 'Iya, biar meja belajar terasa hangat. Kayu atau akrilik cakep banget.',
        revealedAttr: 'GAYA',
        minThreshold: 48,
      },
      {
        question: 'Bagaimana posisi saklarnya?',
        answer: 'Harus tombol jumbo atau saklar empuk yang gampang ketemu di gelap.',
        revealedAttr: 'MUDAH',
        minThreshold: 50,
      },
    ],
    deviceFlavor: 'Lampu Meja Hangat',
  },
  {
    id: 'comm_gen_bel_kedai',
    title: 'Bel Pintu Dapur Belakang',
    customerId: 'gen_pedagang_bubur',
    customerName: 'Bu Tini',
    isMainCast: false,
    requiredArcStage: 0,
    unlockDay: 6,
    briefText:
      'Dapur rumah jauh dari warung depan. Buatkan bel nirkabel kabel panjang yang dayanya kuat menembus tembok dan tidak gampang rusak kena uap panci.',
    flavorNote: 'Tangan sering basah saat memasak.',
    tier: 3,
    deadlineDays: 3,
    basePay: 168_000,
    negotiableBonus: 20_000,
    requiredAttrs: [
      { attr: 'DAYA', min: 56 },
      { attr: 'TAHAN', min: 50 },
      { attr: 'MUDAH', min: 44 },
    ],
    bonusDesires: [{ attr: 'JELAS', min: 46 }],
    clarifications: [
      {
        question: 'Sejauh apa jarak ruang depan ke dapur?',
        answer: 'Sekitar dua belas meter terhalang dua sekat, daya dorong harus besar.',
        revealedAttr: 'DAYA',
        minThreshold: 56,
      },
      {
        question: 'Dekat kompor atau tempat cuci?',
        answer: 'Dekat meja uap, jadi jangan pakai bahan kardus ringkih.',
        revealedAttr: 'TAHAN',
        minThreshold: 50,
      },
    ],
    deviceFlavor: 'Bel Dapur Tahan Uap',
  },
  {
    id: 'comm_sari_speaker_warung',
    title: 'Speaker Hangat Warung Sari',
    customerId: 'char_sari',
    customerName: 'Bu Sari',
    isMainCast: true,
    requiredArcStage: 1,
    unlockDay: 7,
    briefText:
      'Anak bengkel dan tukang ojek suka mampir hujan-hujan. Buatkan speaker kecil yang suaranya bening hangat, bodinya ikonik di rak warung, dan aman kalau kesenggol cangkir.',
    flavorNote: 'Warung Sari buka hingga pukul dua pagi.',
    tier: 3,
    deadlineDays: 4,
    basePay: 180_000,
    negotiableBonus: 22_000,
    requiredAttrs: [
      { attr: 'JELAS', min: 54 },
      { attr: 'GAYA', min: 52 },
      { attr: 'TAHAN', min: 46 },
    ],
    bonusDesires: [{ attr: 'DAYA', min: 46 }],
    clarifications: [
      {
        question: 'Mau ditaruh di sebelah mana, Bu?',
        answer: 'Di rak dekat etalase gorengan. Biar pelanggan lihat bodinya yang rapi.',
        revealedAttr: 'GAYA',
        minThreshold: 52,
      },
      {
        question: 'Lebih sering putar radio berita atau kaset malam?',
        answer: 'Kaset akustik dan obrolan penyiar, jadi kejernihan vokal yang utama.',
        revealedAttr: 'JELAS',
        minThreshold: 54,
      },
    ],
    deviceFlavor: 'Kotak Suara Warung Sari',
  },
];

export const COMMISSIONS_BY_ID: Record<string, CommissionBriefSpec> = Object.fromEntries(
  COMMISSIONS_CATALOG.map((c) => [c.id, c])
);

export function validateCommissionsRegistry(): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  const validAttrs = new Set<ProductAttributeKey>([
    'DAYA',
    'TAHAN',
    'JELAS',
    'MUDAH',
    'GAYA',
  ]);

  for (const brief of COMMISSIONS_CATALOG) {
    if (seen.has(brief.id)) {
      errors.push(`ID brief duplikat: ${brief.id}`);
    }
    seen.add(brief.id);
    if (brief.unlockDay < COMMISSION_BALANCE.unlockDay && !brief.isMainCast) {
      errors.push(`Brief ${brief.id} memiliki unlockDay < ${COMMISSION_BALANCE.unlockDay}`);
    }
    if (brief.requiredAttrs.length < 2) {
      errors.push(`Brief ${brief.id} harus punya minimal 2 atribut wajib`);
    }
    for (const r of [...brief.requiredAttrs, ...brief.bonusDesires]) {
      if (!validAttrs.has(r.attr)) {
        errors.push(`Atribut tidak valid di ${brief.id}: ${r.attr}`);
      }
      if (r.min < 20 || r.min > 95) {
        errors.push(`Ambang min aneh di ${brief.id}.${r.attr}: ${r.min}`);
      }
    }
    if (brief.clarifications.length < 1 || brief.clarifications.length > COMMISSION_BALANCE.maxClarifications) {
      errors.push(`Clarifications invalid di ${brief.id}`);
    }
    if (brief.completionFlag && !isRegisteredStoryFlag(brief.completionFlag)) {
      errors.push(`StoryFlag tidak terdaftar di ${brief.id}: ${brief.completionFlag}`);
    }
  }
  return errors;
}
