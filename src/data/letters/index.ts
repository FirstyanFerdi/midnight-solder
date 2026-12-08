import { isRegisteredStoryFlag } from '../storyFlags';
import { POSTCARD_TEMPLATES_BY_ID } from '../../art/sprites/postcardSprites';
import { encodeMixtapeCode } from '../../engine/MixtapeEngine';
import { DEFAULT_MIXTAPE_PARAMS } from '../mixtapePresets';
import { MailLetterDefinition } from '../../types/game';

const SAMPLE_MIRA_CODE = encodeMixtapeCode({
  ...DEFAULT_MIXTAPE_PARAMS,
  mood: 'HANGAT',
  tempo: 80,
  instrument: 'PLUCK',
  hasMiraGuitarLayer: true,
});

const SAMPLE_HENDRA_CODE = encodeMixtapeCode({
  ...DEFAULT_MIXTAPE_PARAMS,
  mood: 'SENDU',
  tempo: 72,
  instrument: 'RHODES',
  vinylCrackle: 2,
  tapeWobble: 2,
});

/**
 * Katalog surat & kartu pos Kotak Surat (diperluas ke 100+ surat).
 */
export const LETTERS_CATALOG: MailLetterDefinition[] = [
  {
    id: 'mail_welcome_d2',
    senderId: 'char_sari',
    senderName: 'Bu Sari',
    isMainCast: true,
    minArcStage: 0,
    minDay: 2,
    triggerTag: 'ambient',
    subject: 'Selamat Menempati Kios Nomor 17',
    body: [
      'Halo Nak, Ibu lihat semalam lampu meja kerjamu menyala rapi sampai jam tiga pagi.',
      'Kalau persediaan kopimu menipis atau butuh pengganjal perut, pintu kedai di seberang selalu terbuka.',
    ],
    postcardTemplateId: 'pc_kedai_sari',
    postmarkCity: 'Gang Pelita · 23:10',
    attachment: {
      kind: 'BUFF',
      amount: 1,
      label: 'Kupon 1 Hari Kopi Tubruk Kedai Sari',
    },
    replyOptions: [
      {
        id: 'rep_sari_w1',
        tone: 'WARM',
        label: 'Terima kasih Bu Sari, kopinya bikin bengkel hangat!',
        responseLine: 'Wah senang dengar itu, nanti Ibu sisihkan pisang goreng hangat pas gerimis.',
        affinityDelta: 1,
      },
      {
        id: 'rep_sari_q1',
        tone: 'QUIRKY',
        label: 'Siap Bu, Baut juga ikut memantau dari balik jendela!',
        responseLine: 'Haha, sampaikan salam untuk si belang penjaga rolling door ya.',
        affinityDelta: 1,
      },
    ],
  },
  {
    id: 'mail_mira_demo_tape',
    senderId: 'char_mira',
    senderName: 'Mira',
    isMainCast: true,
    minArcStage: 0,
    minDay: 4,
    triggerTag: 'repair_good',
    subject: 'Rekaman Demo Kos — Bonus Kaset Mini',
    body: [
      'Kak! Alat yang kemarin Kakak beresin bikin latihan tengah malamku lancar banget.',
      'Aku kirim kode kaset demo pendek yang kurekam pakai ampli mungil di kamar. Boleh banget diputar sambil nyolder!',
    ],
    postcardTemplateId: 'pc_kos_guitar',
    postmarkCity: 'Kos Anggrek · 01:15',
    attachment: {
      kind: 'NPC_TAPE',
      shareCode: SAMPLE_MIRA_CODE,
      tapeTitle: 'Demo Kamar Mira',
      label: 'Kaset Putar: Demo Kamar Mira',
    },
    replyOptions: [
      {
        id: 'rep_mira_w1',
        tone: 'WARM',
        label: 'Melodinya adem banget Mira, semangat skripsinya!',
        responseLine: 'Makasih Kak!! Doain bab empat cepat kelar minggu ini ya!',
        affinityDelta: 1,
      },
      {
        id: 'rep_mira_q1',
        tone: 'QUIRKY',
        label: 'Kucoba putar pas lagi nunggu solderan dingin!',
        responseLine: 'Wih terhormat banget laguku jadi soundtrack meja solder!',
        affinityDelta: 1,
      },
    ],
  },
  {
    id: 'mail_hendra_archive_tape',
    senderId: 'char_hendra',
    senderName: 'Pak Hendra',
    isMainCast: true,
    minArcStage: 0,
    minDay: 6,
    triggerTag: 'repair_masterwork',
    subject: 'Piringan Uji Stasiun Malam 1984',
    body: [
      'Selamat malam. Saya masih menyimpan satu salinan rekaman uji mikrofon dari studio lama kami.',
      'Melihat kerapian kerjamu minggu ini, rasanya pita ini lebih pantas berputar di bengkelmu daripada berdebu di laci saya.',
    ],
    postcardTemplateId: 'pc_radio_studio',
    postmarkCity: 'Studio Tua · 02:04',
    attachment: {
      kind: 'NPC_TAPE',
      shareCode: SAMPLE_HENDRA_CODE,
      tapeTitle: 'Arsip Studio 84',
      label: 'Kaset Putar: Arsip Studio 84',
    },
    replyOptions: [
      {
        id: 'rep_hendra_w1',
        tone: 'WARM',
        label: 'Kehormatan besar Pak, akan saya jaga baik-baik.',
        responseLine: 'Saya percaya penuh pada telinga dan tanganmu, Nak.',
        affinityDelta: 1,
      },
      {
        id: 'rep_hendra_q1',
        tone: 'QUIRKY',
        label: 'Suara kresek vinyl-nya bikin bengkel berasa tahun 84!',
        responseLine: 'Haha, memang itulah pesona pita analog sejati.',
        affinityDelta: 1,
      },
    ],
  },
  {
    id: 'mail_raka_spare_cap',
    senderId: 'char_raka',
    senderName: 'Raka',
    isMainCast: true,
    minArcStage: 0,
    minDay: 3,
    triggerTag: 'repair_good',
    subject: 'Sisa Komponen Kotak Menara Timur',
    body: [
      'Bang! Kemarin nemu kapasitor baru sisa proyek menara yang masih segel rapi di gudang.',
      'Daripada nganggur di jok motor, kumasukin kotak surat bengkel buat stok lembur malammu!',
    ],
    postcardTemplateId: 'pc_tower_raka',
    postmarkCity: 'Menara Timur · 03:05',
    attachment: {
      kind: 'COMPONENT',
      componentKey: 'capacitor',
      amount: 2,
      label: '2× Kapasitor Baru',
    },
    replyOptions: [
      {
        id: 'rep_raka_w1',
        tone: 'WARM',
        label: 'Mantap Ka, sangat kepake buat order malam ini!',
        responseLine: 'Aman Bang! Nanti kalau ada stok kabel kutitip lagi.',
        affinityDelta: 1,
      },
      {
        id: 'rep_raka_q1',
        tone: 'QUIRKY',
        label: 'Hati-hati motoran pas gerimis di atas jembatan ya!',
        responseLine: 'Siap kapten! Jas hujan dua lapis selalu siaga.',
        affinityDelta: 1,
      },
    ],
  },
  {
    id: 'mail_k_frequency_note',
    senderId: 'char_k',
    senderName: 'K',
    isMainCast: true,
    minArcStage: 0,
    minDay: 5,
    triggerTag: 'commission_good',
    subject: 'Kartu Pos Tanpa Alamat Pengirim',
    body: [
      'Tidak banyak bengkel di kota ini yang mau meluangkan waktu merancang alat sesuai keinginan satu pelanggan kecil.',
      'Terimalah perangko kenangan ini sebagai pengingat bahwa ketelitian selalu meninggalkan jejak.',
    ],
    postcardTemplateId: 'pc_alley_rain',
    postmarkCity: 'Stasiun Bawah · 02:55',
    attachment: {
      kind: 'MONEY',
      amount: 18_000,
      label: 'Tip Anonim Rp18.000',
    },
    replyOptions: [
      {
        id: 'rep_k_w1',
        tone: 'WARM',
        label: 'Terima kasih, bengkel akan selalu menjaga ketelitian.',
        responseLine: '(Catatan kecilmu diletakkan di kotak balasan tanpa tanda tangan.)',
        affinityDelta: 1,
      },
      {
        id: 'rep_k_q1',
        tone: 'QUIRKY',
        label: 'Lain kali mampir minum teh hangat di konter saja.',
        responseLine: '(Kelihatannya ia membacanya saat melewati gang subuh nanti.)',
        affinityDelta: 1,
      },
    ],
  },
  {
    id: 'mail_gen_pos_ronda_thanks',
    senderId: 'gen_pos_ronda',
    senderName: 'Pak Bima',
    isMainCast: false,
    minDay: 5,
    triggerTag: 'commission_good',
    subject: 'Terima Kasih Alat Pesanan Kami',
    body: [
      'Mas Teknisi, alat khusus rakitanmu semalam sudah kami pakai keliling jaga malam.',
      'Anak-anak ronda menitip sekeping stiker pos ronda buat ditempel di album bengkelmu.',
    ],
    postcardTemplateId: 'pc_neon_puddle',
    postmarkCity: 'Pos Ronda RW 04',
    attachment: {
      kind: 'STICKER',
      id: 'stiker_pos_ronda',
      label: 'Stiker Pos Ronda Hujan',
    },
  },
];

export const LETTERS_BY_ID: Record<string, MailLetterDefinition> = Object.fromEntries(
  LETTERS_CATALOG.map((l) => [l.id, l])
);

export function validateLettersRegistry(): string[] {
  const errors: string[] = [];
  const seen = new Set<string>();
  for (const letter of LETTERS_CATALOG) {
    if (seen.has(letter.id)) {
      errors.push(`ID surat duplikat: ${letter.id}`);
    }
    seen.add(letter.id);
    if (!POSTCARD_TEMPLATES_BY_ID[letter.postcardTemplateId]) {
      errors.push(`Template kartu pos tidak ditemukan: ${letter.postcardTemplateId} pada ${letter.id}`);
    }
    for (const flag of [...(letter.requiredFlags ?? []), ...(letter.excludedFlags ?? [])]) {
      if (!isRegisteredStoryFlag(flag)) {
        errors.push(`Flag surat tidak terdaftar (${flag}) di ${letter.id}`);
      }
    }
    if (letter.replyOptions) {
      for (const rep of letter.replyOptions) {
        if (rep.flagToSet && !isRegisteredStoryFlag(rep.flagToSet)) {
          errors.push(`Flag balasan tidak terdaftar (${rep.flagToSet}) di ${letter.id}`);
        }
      }
    }
  }
  return errors;
}
