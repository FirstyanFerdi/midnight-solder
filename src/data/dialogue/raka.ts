import { STORY_FLAGS } from '../storyFlags';
import { DialogueNode } from '../../types/game';

export const RAKA_DIALOGUES: Record<string, DialogueNode> = {
  // === HARI 4: ARC 1 ===
  raka_arc1_intro_1: {
    id: 'raka_arc1_intro_1',
    speakerId: 'char_raka',
    lines: [
      'Misi, Bang! Habis manjat menara BTS pas gerimis, senter industrinya langsung korslet.',
      'Jangan lama-lama ya, masih ada tiga paket di jok motor.',
    ],
    effects: [{ type: 'addAffinity', customerId: 'char_raka', delta: 1 }],
  },
  raka_arc1_handover: {
    id: 'raka_arc1_handover',
    speakerId: 'char_raka',
    lines: [
      'Gila, sorotnya langsung tembus kabut! Tangan Abang cekatan juga.',
      'Lain kali kalau radio menaraku rewel, aku pasti mampir ke sini lagi.',
    ],
    effects: [
      { type: 'addAffinity', customerId: 'char_raka', delta: 2 },
      { type: 'advanceArc', customerId: 'char_raka', toStage: 1 },
      {
        type: 'unlockEvent',
        eventId: 'raka_arc1_done',
        summary: 'Senter LED industri Raka kembali terang untuk rute shift malamnya.',
      },
    ],
  },

  // === HARI 6: ARC 2 (Masterwork -> Raka_Trusted) ===
  raka_arc2_intro_1: {
    id: 'raka_arc2_intro_1',
    speakerId: 'char_raka',
    lines: [
      'Bang, pager sekaligus walkie kerjaku bunyi beep terus tanpa pesan.',
      'Kalau sampai putus sinyal di menara malam ini, aku bisa disemprot pengawas shift.',
    ],
    effects: [{ type: 'addAffinity', customerId: 'char_raka', delta: 1 }],
  },
  raka_arc2_handover: {
    id: 'raka_arc2_handover',
    speakerId: 'char_raka',
    condition: { lastResultTierEq: 'MASTERWORK' },
    lines: [
      'Wah, bersih banget sampai nggak ada noise sama sekali! Abang memang teknisi beneran.',
      'Sebagai bonus info: besok di Pasar Loak ada peti barang langka, sikat sebelum jam buka!',
    ],
    next: 'raka_arc2_handover_trusted_2',
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.RAKA_TRUSTED, value: true },
      { type: 'addAffinity', customerId: 'char_raka', delta: 3 },
      { type: 'advanceArc', customerId: 'char_raka', toStage: 2 },
      {
        type: 'unlockEvent',
        eventId: 'raka_arc2_done',
        summary: 'Walkie-talkie Raka selesai Masterwork; ia membocorkan jadwal loakan langka dan soal "K".',
      },
    ],
  },
  raka_arc2_handover_trusted_2: {
    id: 'raka_arc2_handover_trusted_2',
    speakerId: 'char_raka',
    condition: { lastResultTierEq: 'MASTERWORK' },
    lines: [
      'Oh ya, pelanggan berjas hujan gelap yang suka datang lewat jam satu itu namanya bukan sembarang kurir.',
      'Dia mantan staf teknis kantor pengembang properti yang ngebocorin berkas proyek penggusuran gang ini.',
    ],
    next: 'raka_arc2_handover_standard',
  },
  raka_arc2_handover_standard: {
    id: 'raka_arc2_handover_standard',
    speakerId: 'char_raka',
    condition: { not: { lastResultTierEq: 'MASTERWORK' } },
    lines: [
      'Mantap, sudah bunyi lagi! Cukup buat laporan ke pos induk malam ini.',
      'Aku cabut dulu ya, Bang. Hati-hati begadang terus!',
    ],
    effects: [
      { type: 'addAffinity', customerId: 'char_raka', delta: 1 },
      { type: 'advanceArc', customerId: 'char_raka', toStage: 2 },
      {
        type: 'unlockEvent',
        eventId: 'raka_arc2_done',
        summary: 'Walkie-talkie Raka berfungsi kembali dan ia langsung melanjutkan rute malam.',
      },
    ],
  },

  // === HARI 11: ARC 3 ===
  raka_arc3_intro_1: {
    id: 'raka_arc3_intro_1',
    speakerId: 'char_raka',
    lines: [
      'Bang, GPS handheld-ku ngaco, panahnya muter-muter nunjuk ke laut selatan.',
      'Padahal minggu ini tim survei lahan mulai pasang patok di ujung gang.',
    ],
    effects: [{ type: 'addAffinity', customerId: 'char_raka', delta: 1 }],
  },
  raka_arc3_handover: {
    id: 'raka_arc3_handover',
    speakerId: 'char_raka',
    lines: [
      'Koordinatnya langsung ngunci lagi! Terima kasih banyak, Bang.',
      'Kalau ada apa-apa soal patok lahan di gang ini, kabari aja. Aku siap bantu semampuku.',
    ],
    effects: [
      { type: 'addAffinity', customerId: 'char_raka', delta: 2 },
      { type: 'advanceArc', customerId: 'char_raka', toStage: 3 },
      {
        type: 'unlockEvent',
        eventId: 'raka_arc3_done',
        summary: 'GPS Handheld Raka kembali akurat; ia siap membantu warga gang.',
      },
    ],
  },
};
