import { STORY_FLAGS } from '../storyFlags';
import { DialogueNode } from '../../types/game';

export const EPILOGUE_DIALOGUES: Record<string, DialogueNode> = {
  // === HARI 14: EPILOG BU SARI ===
  epilogue_d14_sari: {
    id: 'epilogue_d14_sari',
    speakerId: 'char_sari',
    condition: { flag: { key: STORY_FLAGS.SARI_ALLIANCE, value: true } },
    lines: [
      'Berkat bukti kemarin, warga gang sepakat mengajukan banding bersama ke balai kota!',
      'Kedai Ibu dan bengkelmu resmi masuk daftar pelestarian kawasan malam. Kopi gratis seumur hidup!',
    ],
    next: 'epilogue_d14_sari_alt',
  },
  epilogue_d14_sari_alt: {
    id: 'epilogue_d14_sari_alt',
    speakerId: 'char_sari',
    condition: { not: { flag: { key: STORY_FLAGS.SARI_ALLIANCE, value: true } } },
    lines: [
      'Malam terakhir minggu kedua ya, Nak. Kedai seberang tetap ramai berkat jam neon yang kamu betulkan.',
      'Apa pun keputusan pemilik ruko nanti, jangan lupa mampir minum kopi tubruk buatan Ibu.',
    ],
    next: 'epilogue_d14_hendra',
  },

  // === HARI 14: EPILOG PAK HENDRA ===
  epilogue_d14_hendra: {
    id: 'epilogue_d14_hendra',
    speakerId: 'char_hendra',
    condition: { flag: { key: STORY_FLAGS.HENDRA_OLD_FREQ, value: true } },
    lines: [
      'Walau sempat ditegur soal frekuensi lama, ada belasan pendengar tua yang kirim surat terima kasih.',
      'Suara malam saya ternyata masih punya rumah di gang kecil ini.',
    ],
    next: 'epilogue_d14_hendra_alt',
  },
  epilogue_d14_hendra_alt: {
    id: 'epilogue_d14_hendra_alt',
    speakerId: 'char_hendra',
    condition: { not: { flag: { key: STORY_FLAGS.HENDRA_OLD_FREQ, value: true } } },
    lines: [
      'Siaran di kanal legal kemarin berjalan tenang dan hangat. Cucu saya bahkan ikut mendengarkan.',
      'Terima kasih sudah menghidupkan lagi radio-radio tua saya, Nak.',
    ],
    next: 'epilogue_d14_mira',
  },

  // === HARI 14: EPILOG MIRA ===
  epilogue_d14_mira: {
    id: 'epilogue_d14_mira',
    speakerId: 'char_mira',
    condition: { flag: { key: STORY_FLAGS.MIRA_DISCOUNT, value: true } },
    lines: [
      'Sidang musikku lulus dengan pujian, Kak! Lagu pembukanya pakai rekaman hujan dari depan bengkel ini.',
      'Kaset lo-fi itu sekarang jadi tanda persahabatan tetap antara anak kos dan tukang solder.',
    ],
    next: 'epilogue_d14_mira_alt',
  },
  epilogue_d14_mira_alt: {
    id: 'epilogue_d14_mira_alt',
    speakerId: 'char_mira',
    condition: { not: { flag: { key: STORY_FLAGS.MIRA_DISCOUNT, value: true } } },
    lines: [
      'Demo musikku selesai tepat waktu berkat synth dan pedal efek yang berhasil diselamatkan!',
      'Kalau sudah jadi musisi beneran, aku tetap balik servis kabel ke sini kok, Kak.',
    ],
    next: 'epilogue_d14_raka',
  },

  // === HARI 14: EPILOG RAKA ===
  epilogue_d14_raka: {
    id: 'epilogue_d14_raka',
    speakerId: 'char_raka',
    condition: { flag: { key: STORY_FLAGS.RAKA_TRUSTED, value: true } },
    lines: [
      'Bang, nggak salah aku percaya penuh sama Abang! Banyak kurir malam sekarang cari bengkel ini.',
      'Kalau butuh barang loakan bagus lagi, kabarin aja—rute motorku selalu lewat sini.',
    ],
    next: 'epilogue_d14_raka_alt',
  },
  epilogue_d14_raka_alt: {
    id: 'epilogue_d14_raka_alt',
    speakerId: 'char_raka',
    condition: { not: { flag: { key: STORY_FLAGS.RAKA_TRUSTED, value: true } } },
    lines: [
      'Senter, walkie, sama GPS-ku masih kuat nembus hujan sampai sekarang, Bang.',
      'Salam buat pelanggan malam lainnya di gang ini!',
    ],
    next: 'epilogue_d14_k',
  },

  // === HARI 14: EPILOG "K" ===
  epilogue_d14_k: {
    id: 'epilogue_d14_k',
    speakerId: 'char_k',
    condition: {
      any: [
        { flag: { key: STORY_FLAGS.K_TRUSTED_HIGH, value: true } },
        { flag: { key: STORY_FLAGS.K_COPIED_DATA, value: true } },
      ],
    },
    lines: [
      'Surat kabar pagi mulai menyoroti izin penggusuran gang ini. Saya resmi mengundurkan diri dari kantor lama.',
      'Terima kasih karena malam-malam kemarin tidak sia-sia.',
    ],
    next: 'epilogue_d14_k_alt',
  },
  epilogue_d14_k_alt: {
    id: 'epilogue_d14_k_alt',
    speakerId: 'char_k',
    condition: {
      not: {
        any: [
          { flag: { key: STORY_FLAGS.K_TRUSTED_HIGH, value: true } },
          { flag: { key: STORY_FLAGS.K_COPIED_DATA, value: true } },
        ],
      },
    },
    lines: [
      'Kamu menepati janjimu untuk tidak membuka arsip itu. Saya menghormatinya.',
      'Semoga lampu neon bengkelmu tetap bertahan menghadapi perubahan kota ini.',
    ],
  },
};
