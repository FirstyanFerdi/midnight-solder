import { DialogueNode } from '../../types/game';

export const TAPE_GIFT_DIALOGUES: Record<string, DialogueNode> = {
  tape_gift_sari: {
    id: 'tape_gift_sari',
    speakerId: 'char_sari',
    speakerName: 'Bu Sari',
    speakerRole: 'Pemilik Kedai Kopi 24 Jam',
    lines: [
      'Eh, kamu rekam kaset sendiri buat diputar di kedai? Hangat banget suasana temponya!',
      'Malam ini langsung Ibu pasang di tape meja kasir kedai, pasti anak-anak gang betah!',
    ],
  },
  tape_gift_hendra: {
    id: 'tape_gift_hendra',
    speakerId: 'char_hendra',
    speakerName: 'Pak Hendra',
    speakerRole: 'Mantan Penyiar Radio Malam',
    lines: [
      'Rekaman pita buatan tangan bengkel... coba saya putar di ruang kerja malam ini.',
      'Jika bagus sinyalnya, izinkan saya memutarnya di segmen Kiriman Pendengar Stasiun Hendra ya.',
    ],
  },
  tape_gift_mira: {
    id: 'tape_gift_mira',
    speakerId: 'char_mira',
    speakerName: 'Mira',
    speakerRole: 'Mahasiswi & Musisi Kamar',
    lines: [
      'Wah serius ini mixtape buatanmu, Kak?! Dengar progresinya enak banget buat diisi petikan gitar akustik!',
      'Tunggu ya, kutambahin lapisan gitar tipis di kaset ini—sekarang kasetmu punya layer gitar dariku!',
    ],
  },
  tape_gift_raka: {
    id: 'tape_gift_raka',
    speakerId: 'char_raka',
    speakerName: 'Raka',
    speakerRole: 'Kurir & Teknisi Menara Malam',
    lines: [
      'Asik nih, ada kaset baru buat temenin jaga malam di menara timur!',
      'Kalau ketukannya pas begini, hujan gerimis di atas menara nggak kerasa bikin ngantuk, Bang.',
    ],
  },
  tape_gift_k: {
    id: 'tape_gift_k',
    speakerId: 'char_k',
    speakerName: 'K',
    speakerRole: 'Pria Berjas Hujan Gelap',
    lines: [
      'Pita magnetik tanpa metadata digital... cara yang paling sunyi untuk mengirim pesan malam ini.',
      'Simpan nada-nada seperti ini hanya untuk telinga yang mau mendengarkan.',
    ],
  },
};
