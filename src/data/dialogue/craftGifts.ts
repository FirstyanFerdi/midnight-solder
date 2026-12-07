import { DialogueNode } from '../../types/game';

export const CRAFT_GIFT_DIALOGUES: Record<string, DialogueNode> = {
  gift_sari_loved: {
    id: 'gift_sari_loved',
    speakerId: 'char_sari',
    speakerName: 'Bu Sari',
    speakerRole: 'Pemilik Kedai Kopi 24 Jam',
    lines: [
      'Astaga, ini kamu rangkai sendiri? Pas banget buat sudut meja kedai sebelah teko kopi!',
      'Kalau lewat jam dua nanti ada asap gorengan hangat, itu tanda kedai Ibu selalu buka buatmu.',
    ],
  },
  gift_hendra_loved: {
    id: 'gift_hendra_loved',
    speakerId: 'char_hendra',
    speakerName: 'Pak Hendra',
    speakerRole: 'Mantan Penyiar Radio Malam',
    lines: [
      'Solderannya rapi betul... suara maupun bentuknya mengingatkan saya pada studio malam tahun delapan puluhan.',
      'Terima kasih ya. Benda rakitan tangan seperti ini punya detak jantung yang tidak dijual di toko mal.',
    ],
  },
  gift_mira_loved: {
    id: 'gift_mira_loved',
    speakerId: 'char_mira',
    speakerName: 'Mira',
    speakerRole: 'Mahasiswi Akhir & Musisi Kamar',
    lines: [
      'Eh serius ini buat aku?! Warnanya pas banget buat nemenin meja rekaman di kos!',
      'Nanti kalau EP kamarku beres, namamu kutulis di bagian credit ucapan terima kasih ya, Kak.',
    ],
  },
  gift_raka_loved: {
    id: 'gift_raka_loved',
    speakerId: 'char_raka',
    speakerName: 'Raka',
    speakerRole: 'Kurir & Teknisi Menara Malam',
    lines: [
      'Wih, gokil! Beneran kepake banget ini kalau lagi lembur jaga menara pas gerimis!',
      'Bautnya kencang, casing-nya solid. Kapan-kapan ngopi bareng di pos ronda ya, Bang!',
    ],
  },
  gift_k_loved: {
    id: 'gift_k_loved',
    speakerId: 'char_k',
    speakerName: 'K',
    speakerRole: 'Pria Berjas Hujan Gelap',
    lines: [
      '...Kau tidak sembarangan menebak apa yang berguna di lapangan. Kalibrasi rangkaiannya cukup presisi.',
      'Anggap saja kita berdua tahu bagaimana menjaga gang ini tetap bernapas dalam diam.',
    ],
  },
};
