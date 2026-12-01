import { STORY_FLAGS } from '../storyFlags';
import { DialogueNode } from '../../types/game';

export const MIRA_DIALOGUES: Record<string, DialogueNode> = {
  // === HARI 3: ARC 1 ===
  mira_arc1_intro_1: {
    id: 'mira_arc1_intro_1',
    speakerId: 'char_mira',
    lines: [
      'Permisi, Kak! Walkman kesayanganku suaranya mendadak melambat kayak kaset horor.',
      'Di dalamnya ada kaset rekaman suara Ibu waktu masih sehat. Tolong banget ya, Kak.',
    ],
    effects: [{ type: 'addAffinity', customerId: 'char_mira', delta: 1 }],
  },
  mira_arc1_handover: {
    id: 'mira_arc1_handover',
    speakerId: 'char_mira',
    lines: [
      'Wah, suara Ibu terdengar normal lagi! Akhirnya skripsiku punya teman begadang.',
      'Makasih banyak ya, Kak. Kapan-kapan aku mampir bawa alat musikku!',
    ],
    effects: [
      { type: 'addAffinity', customerId: 'char_mira', delta: 2 },
      { type: 'advanceArc', customerId: 'char_mira', toStage: 1 },
      {
        type: 'unlockEvent',
        eventId: 'mira_arc1_done',
        summary: 'Walkman berisi kaset suara ibu Mira berhasil diperbaiki.',
      },
    ],
  },

  // === HARI 5: KASET TERSANGKUT + PILIHAN DISKON ===
  mira_d5_intro_1: {
    id: 'mira_d5_intro_1',
    speakerId: 'char_mira',
    lines: [
      'Kak, maaf banget malam-malam balik lagi... Pita kasetnya agak tersangkut lagi.',
      'Jujur uang kosanku baru kepotong tugas cetak, jadi dompetku lagi sekarat.',
    ],
    choices: [
      {
        id: 'mira_discount_yes',
        label: 'Beri diskon khusus 30% (profit turun, Mira lebih akrab)',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.MIRA_DISCOUNT, value: true },
          { type: 'addAffinity', customerId: 'char_mira', delta: 2 },
        ],
        next: 'mira_d5_intro_discount',
      },
      {
        id: 'mira_discount_no',
        label: 'Tetap tarif standar bengkel (biaya komponen sedang naik)',
        effects: [{ type: 'setFlag', flag: STORY_FLAGS.MIRA_DISCOUNT, value: false }],
        next: 'mira_d5_intro_normal',
      },
    ],
  },
  mira_d5_intro_discount: {
    id: 'mira_d5_intro_discount',
    speakerId: 'char_mira',
    lines: [
      'Serius dikasih diskon?! Ya ampun, makasih banget Kak! Nanti aku balas pakai karya!',
    ],
  },
  mira_d5_intro_normal: {
    id: 'mira_d5_intro_normal',
    speakerId: 'char_mira',
    lines: [
      'Oke Kak, aku ngerti kok, biaya komponen memang mahal. Aku korek tabungan dulu ya.',
    ],
  },
  mira_d5_handover: {
    id: 'mira_d5_handover',
    speakerId: 'char_mira',
    condition: { flag: { key: STORY_FLAGS.MIRA_DISCOUNT, value: true } },
    lines: [
      'Walkman-nya mulus banget! Sebagai gantinya, ini kaset lo-fi rekaman kamarku buat bengkel.',
      'Putar saja pas hujan biar bengkel ini punya soundtrack sendiri.',
    ],
    next: 'mira_d5_handover_nodisc',
    effects: [
      { type: 'giveItem', item: 'lofiCassette', amount: 1 },
      { type: 'addAffinity', customerId: 'char_mira', delta: 1 },
      {
        type: 'unlockEvent',
        eventId: 'mira_d5_done',
        summary: 'Memberi diskon untuk Mira; ia menghadiahkan kaset lo-fi buatan sendiri.',
      },
    ],
  },
  mira_d5_handover_nodisc: {
    id: 'mira_d5_handover_nodisc',
    speakerId: 'char_mira',
    condition: { flag: { key: STORY_FLAGS.MIRA_DISCOUNT, value: false } },
    lines: [
      'Makasih banyak ya, Kak. Yang penting suara Ibu masih aman di dalam kaset.',
    ],
    effects: [
      {
        type: 'unlockEvent',
        eventId: 'mira_d5_done',
        summary: 'Kaset Walkman Mira berhasil diselamatkan dengan tarif normal.',
      },
    ],
  },

  // === HARI 8: ARC 2 + CROSSOVER PAK HENDRA ===
  mira_arc2_intro_1: {
    id: 'mira_arc2_intro_1',
    speakerId: 'char_mira',
    lines: [
      'Kak! Aneh banget tadi: pas nunggu di depan, Walkman-ku nangkap suara siaran penyiar tua!',
      'Katanya "selamat malam untuk yang masih terjaga". Suaranya hangat banget, bikin merinding.',
    ],
    next: 'mira_arc2_intro_2',
    effects: [{ type: 'setFlag', flag: STORY_FLAGS.MIRA_CROSSOVER_HEARD, value: true }],
  },
  mira_arc2_intro_2: {
    id: 'mira_arc2_intro_2',
    speakerId: 'char_mira',
    lines: [
      'Sekalian nih, pedal efek gitarku juga ikut nangkap suara radio pas dipencet.',
      'Tolong benerin ya, Kak. Jangan sampai pas manggung malah keluar berita cuaca.',
    ],
  },
  mira_arc2_handover: {
    id: 'mira_arc2_handover',
    speakerId: 'char_mira',
    lines: [
      'Wih, suaranya bersih tapi tetap garang! Aku pengin kenalan sama penyiar tua tadi kapan-kapan.',
      'Kayaknya suara beliau cocok banget disampel jadi intro laguku!',
    ],
    effects: [
      { type: 'addAffinity', customerId: 'char_mira', delta: 2 },
      { type: 'advanceArc', customerId: 'char_mira', toStage: 2 },
      {
        type: 'unlockEvent',
        eventId: 'mira_arc2_done',
        summary: 'Pedal efek gitar Mira beres setelah crossover siaran radio Pak Hendra.',
      },
    ],
  },

  // === HARI 12: ARC 3 ===
  mira_arc3_intro_1: {
    id: 'mira_arc3_intro_1',
    speakerId: 'char_mira',
    lines: [
      'Kak! Pocket synthesizer-ku mendadak fals di nada Re pas lagi finalisasi demo tugas akhir.',
      'Kalau nadanya kayak klakson kapal terus, dosen pengujiku bisa pingsan.',
    ],
    effects: [{ type: 'addAffinity', customerId: 'char_mira', delta: 1 }],
  },
  mira_arc3_handover: {
    id: 'mira_arc3_handover',
    speakerId: 'char_mira',
    lines: [
      'Nadanya tepat semua! Aku lolos sidang demo besok pagi berkat bengkel ini.',
      'Apa pun yang terjadi sama gang ini nanti, aku pasti ikut dukung bengkel Kakak!',
    ],
    effects: [
      { type: 'addAffinity', customerId: 'char_mira', delta: 2 },
      { type: 'advanceArc', customerId: 'char_mira', toStage: 3 },
      {
        type: 'unlockEvent',
        eventId: 'mira_arc3_done',
        summary: 'Pocket Synthesizer Mira selesai dikalibrasi untuk proyek akhirnya.',
      },
    ],
  },
};
