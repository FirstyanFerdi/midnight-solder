import { STORY_FLAGS } from '../storyFlags';
import { DialogueNode } from '../../types/game';

export const HENDRA_DIALOGUES: Record<string, DialogueNode> = {
  // === HARI 2: ARC 1 ===
  hendra_arc1_intro_1: {
    id: 'hendra_arc1_intro_1',
    speakerId: 'char_hendra',
    lines: [
      'Selamat malam... Hujan begini, radio saku saya malah hanya berdesis.',
      'Dulu saya penyiar acara tengah malam. Sekarang cuma dengar suara hujan sendiri.',
    ],
    effects: [{ type: 'addAffinity', customerId: 'char_hendra', delta: 1 }],
  },
  hendra_arc1_handover: {
    id: 'hendra_arc1_handover',
    speakerId: 'char_hendra',
    lines: [
      'Suaranya jernih sekali... Terima kasih sudah mengembalikan teman begadang saya.',
      'Kamar saya jadi tidak sesepi biasanya.',
    ],
    effects: [
      { type: 'addAffinity', customerId: 'char_hendra', delta: 2 },
      { type: 'advanceArc', customerId: 'char_hendra', toStage: 1 },
      {
        type: 'unlockEvent',
        eventId: 'hendra_arc1_done',
        summary: 'Radio saku Pak Hendra kembali berbunyi, menghangatkan malam pensiunnya.',
      },
    ],
  },

  // === HARI 8: ARC 2 + CROSSOVER MIRA ===
  hendra_arc2_intro_1: {
    id: 'hendra_arc2_intro_1',
    speakerId: 'char_hendra',
    lines: [
      'Malam, Nak. Ini radio tabung tahun tujuh delapan dari studio lama saya.',
      'Tiga menit menyala lalu mendadak bisu, seperti penyiar yang kehabisan salam penutup.',
    ],
    effects: [{ type: 'addAffinity', customerId: 'char_hendra', delta: 1 }],
  },
  hendra_arc2_handover: {
    id: 'hendra_arc2_handover',
    speakerId: 'char_hendra',
    lines: [
      'Tabungnya hangat lagi... Tadi sempat saya tes sebentar di frekuensi uji coba.',
      'Lucu ya, siapa tahu ada anak muda di gang ini yang tidak sengaja menangkap suaranya.',
    ],
    effects: [
      { type: 'addAffinity', customerId: 'char_hendra', delta: 2 },
      { type: 'advanceArc', customerId: 'char_hendra', toStage: 2 },
      {
        type: 'unlockEvent',
        eventId: 'hendra_arc2_done',
        summary: 'Radio Tabung 1978 Pak Hendra pulih; tes sinyalnya memancar ke sekitar gang.',
      },
    ],
    next: 'hendra_arc2_sultan_offer',
  },
  hendra_arc2_sultan_offer: {
    id: 'hendra_arc2_sultan_offer',
    speakerId: 'char_hendra',
    lines: [
      'Oh iya... Di loteng masih ada Radio Tabung "Sultan" 1962 peninggalan almarhum adik saya.',
      'Jika nanti bengkelmu sedang senggang, bolehkah saya titipkan di gudangmu untuk dipugar pelan-pelan?',
    ],
    choices: [
      {
        id: 'hendra_sultan_accept',
        label: 'Tentu, Pak. Taruh saja di gudang—nanti kita kerjakan bertahap.',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.HENDRA_SULTAN_GIFTED, value: true },
          { type: 'addAffinity', customerId: 'char_hendra', delta: 1 },
        ],
      },
      {
        id: 'hendra_sultan_later',
        label: 'Meja masih penuh malam ini, Pak—nanti saya kabari kalau sudah longgar.',
        effects: [],
        next: 'hendra_arc2_sultan_reply_later',
      },
    ],
  },
  hendra_arc2_sultan_reply_later: {
    id: 'hendra_arc2_sultan_reply_later',
    speakerId: 'char_hendra',
    lines: [
      'Baik, Nak. Tidak usah terburu-buru—radio itu sudah menunggu puluhan tahun, seminggu lagi pun tidak akan ke mana-mana.',
    ],
  },

  // === HARI 12: ARC 3 (Pilihan Frekuensi Legal vs Lama) ===
  hendra_arc3_intro_1: {
    id: 'hendra_arc3_intro_1',
    speakerId: 'char_hendra',
    lines: [
      'Malam, Nak. Saya membawa pemancar mini FM rakitan zaman muda dulu.',
      'Sebelum gang ini berubah atau saya pindah ke rumah anak, saya ingin siaran satu kali lagi.',
    ],
    effects: [{ type: 'addAffinity', customerId: 'char_hendra', delta: 1 }],
  },
  hendra_arc3_handover: {
    id: 'hendra_arc3_handover',
    speakerId: 'char_hendra',
    lines: [
      'Pemancarnya siap mengudara, tinggal memutar pengunci frekuensi terakhirnya.',
      'Menurutmu... sebaiknya saya pakai kanal amatir yang aman atau frekuensi lama saya?',
    ],
    choices: [
      {
        id: 'hendra_choice_legal',
        label: 'Setel di frekuensi legal amatir (aman tanpa teguran)',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.HENDRA_LEGAL, value: true },
          { type: 'addAffinity', customerId: 'char_hendra', delta: 1 },
          { type: 'addReputation', delta: 1 },
          { type: 'advanceArc', customerId: 'char_hendra', toStage: 3 },
          {
            type: 'unlockEvent',
            eventId: 'hendra_arc3_done',
            summary: 'Pak Hendra menyiarkan salam perpisahan di kanal legal dengan tenang.',
          },
        ],
        next: 'hendra_arc3_after_legal',
      },
      {
        id: 'hendra_choice_old',
        label: 'Hidupkan frekuensi lama (siaran nostalgia hidup lagi, risiko ditegur)',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.HENDRA_OLD_FREQ, value: true },
          { type: 'addAffinity', customerId: 'char_hendra', delta: 3 },
          { type: 'addReputation', delta: -1 },
          { type: 'advanceArc', customerId: 'char_hendra', toStage: 3 },
          {
            type: 'unlockEvent',
            eventId: 'hendra_arc3_done',
            summary: 'Frekuensi lama Pak Hendra hidup lagi; pendengar lama ikut mencari bengkel.',
          },
        ],
        next: 'hendra_arc3_after_old',
      },
    ],
  },
  hendra_arc3_after_legal: {
    id: 'hendra_arc3_after_legal',
    speakerId: 'char_hendra',
    lines: [
      'Pilihan yang bijak. Biar jangkauannya pendek, yang penting tidak merepotkan bengkelmu.',
      'Terima kasih sudah menjaga suara saya tetap sopan di udara.',
    ],
  },
  hendra_arc3_after_old: {
    id: 'hendra_arc3_after_old',
    speakerId: 'char_hendra',
    lines: [
      'Haha! Rasanya seperti berumur dua puluh lima tahun lagi. Biarlah besok ditegur pengurus RT.',
      'Dengar-dengar ada pendengar lama yang langsung mencari asal siaran ini!',
    ],
  },
};
