import { STORY_FLAGS } from '../storyFlags';
import { DialogueNode } from '../../types/game';

export const K_DIALOGUES: Record<string, DialogueNode> = {
  // === HARI 4 (>01:00): ARC 1 ===
  k_arc1_intro_1: {
    id: 'k_arc1_intro_1',
    speakerId: 'char_k',
    lines: [
      'Selamat malam. Saya butuh tape recorder ini kembali berputar.',
      'Jangan tekan tombol PLAY. Perbaiki mekaniknya saja dan kita tidak perlu banyak bicara.',
    ],
    effects: [{ type: 'addAffinity', customerId: 'char_k', delta: 1 }],
  },
  k_arc1_handover: {
    id: 'k_arc1_handover',
    speakerId: 'char_k',
    lines: [
      'Cepat dan tenang. Itu yang saya cari.',
      'Saya mungkin akan datang lagi lewat tengah malam beberapa hari ke depan.',
    ],
    effects: [
      { type: 'addAffinity', customerId: 'char_k', delta: 2 },
      { type: 'advanceArc', customerId: 'char_k', toStage: 1 },
      {
        type: 'unlockEvent',
        eventId: 'k_arc1_done',
        summary: 'Pelanggan misterius "K" datang lewat jam 01:00 memperbaiki tape recorder tanpa label.',
      },
    ],
  },

  // === HARI 9 (>01:00): ARC 2 ===
  k_arc2_intro_1: {
    id: 'k_arc2_intro_1',
    speakerId: 'char_k',
    lines: [
      'Saya kembali. Dekoder sinyal analog ini kehilangan gelombang pembawanya.',
      'Lakukan seperti kemarin. Semakin sedikit yang tahu isi sinyalnya, semakin aman untuk semua.',
    ],
  },
  k_arc2_handover: {
    id: 'k_arc2_handover',
    speakerId: 'char_k',
    lines: [
      'Gelombangnya stabil. Kamu teknisi yang bisa dipercaya menjaga rahasia.',
      'Suatu malam nanti mungkin saya butuh bantuan terakhir darimu.',
    ],
    effects: [
      { type: 'addAffinity', customerId: 'char_k', delta: 2 },
      { type: 'advanceArc', customerId: 'char_k', toStage: 2 },
      {
        type: 'unlockEvent',
        eventId: 'k_arc2_done',
        summary: 'Dekoder sinyal analog milik "K" selesai dikalibrasi secara rahasia.',
      },
    ],
  },

  // === HARI 13 (>01:00): ARC 3 (KLIMAKS PILIHAN MORAL) ===
  k_arc3_intro_1: {
    id: 'k_arc3_intro_1',
    speakerId: 'char_k',
    lines: [
      'Ini hard drive tua berisi dokumen penggusuran gang ini—termasuk bengkelmu dan kedai seberang.',
      'Saya yang membocorkan peringatannya karena merasa bersalah, tapi bila jejak ini terbuka saya bisa dipenjara.',
      'Tolong pulihkan pengontrol memorinya. Jangan salin isinya.',
    ],
  },
  k_arc3_handover: {
    id: 'k_arc3_handover',
    speakerId: 'char_k',
    lines: [
      'Modul memorinya sudah pulih. Berkas penggusuran dan nama para penanggung jawabnya ada di sana.',
      'Keputusan ada di tanganmu sebelum saya membawa pergi perangkat ini selamanya.',
    ],
    choices: [
      {
        id: 'k_choice_respect',
        label: 'Patuhi permintaan K: serahkan tanpa menyalin data',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.K_RESPECTED, value: true },
          { type: 'addAffinity', customerId: 'char_k', delta: 3 },
          { type: 'advanceArc', customerId: 'char_k', toStage: 3 },
          {
            type: 'unlockEvent',
            eventId: 'k_arc3_done',
            summary: 'Mematuhi janji kepada "K" untuk tidak menyalin berkas penggusuran.',
          },
        ],
        next: 'k_arc3_after_respect',
      },
      {
        id: 'k_choice_copy',
        label: 'Salin diam-diam demi warga gang sebelum menyerahkan hard drive',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.K_COPIED_DATA, value: true },
          { type: 'addAffinity', customerId: 'char_k', delta: -2 },
          { type: 'advanceArc', customerId: 'char_k', toStage: 3 },
          {
            type: 'unlockEvent',
            eventId: 'k_arc3_done',
            summary: 'Menyalin diam-diam bukti rencana penggusuran gang dari modul memori K.',
          },
        ],
        next: 'k_arc3_after_copy',
      },
      {
        id: 'k_choice_honest',
        label: 'Bicara jujur ke K (Raka sudah cerita soal dirimu; ajak kerja sama)',
        condition: { flag: { key: STORY_FLAGS.RAKA_TRUSTED, value: true } },
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.K_TRUSTED_HIGH, value: true },
          { type: 'addAffinity', customerId: 'char_k', delta: 3 },
          { type: 'advanceArc', customerId: 'char_k', toStage: 3 },
          {
            type: 'unlockEvent',
            eventId: 'k_arc3_done',
            summary: 'Berkata jujur kepada K; ia menyerahkan salinan dokumen bersih secara sukarela.',
          },
        ],
        next: 'k_arc3_after_honest',
      },
    ],
  },
  k_arc3_after_respect: {
    id: 'k_arc3_after_respect',
    speakerId: 'char_k',
    lines: [
      'Terima kasih sudah menjaga kepercayaan orang asing di tengah hujan.',
      'Saya akan menghapus jejak saya dan mencari cara lain menebus kesalahan ini.',
    ],
  },
  k_arc3_after_copy: {
    id: 'k_arc3_after_copy',
    speakerId: 'char_k',
    lines: [
      'K melangkah pergi tanpa menyadari salinan arsip itu kini tersimpan di meja kerjamu.',
      'Sekarang: apakah bukti ini akan kamu bagikan ke Bu Sari untuk menggalang warga gang?',
    ],
    choices: [
      {
        id: 'k_share_sari_yes',
        label: 'Bagikan salinan bukti ke Bu Sari & warga gang',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.SARI_ALLIANCE, value: true },
          { type: 'addAffinity', customerId: 'char_sari', delta: 2 },
        ],
        next: 'k_arc3_sari_allied',
      },
      {
        id: 'k_share_sari_no',
        label: 'Simpan dulu salinannya sendiri demi berjaga-jaga',
        effects: [{ type: 'setFlag', flag: STORY_FLAGS.SARI_ALLIANCE, value: false }],
        next: 'k_arc3_kept_private',
      },
    ],
  },
  k_arc3_after_honest: {
    id: 'k_arc3_after_honest',
    speakerId: 'char_k',
    lines: [
      'Jadi Raka memberitahumu... Terima kasih karena tidak membohongi saya di belakang.',
      'Ini salinan bersih tanpa nama saya. Gunakan bersama Bu Sari untuk membela hak gang ini.',
    ],
    choices: [
      {
        id: 'k_honest_share_sari',
        label: 'Terima salinan & bawa ke Bu Sari untuk menyusun pembelaan warga',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.SARI_ALLIANCE, value: true },
          { type: 'addAffinity', customerId: 'char_sari', delta: 3 },
        ],
        next: 'k_arc3_sari_allied',
      },
      {
        id: 'k_honest_keep',
        label: 'Terima salinan, tapi jangan libatkan kedai Bu Sari dulu',
        effects: [{ type: 'setFlag', flag: STORY_FLAGS.SARI_ALLIANCE, value: false }],
        next: 'k_arc3_kept_private',
      },
    ],
  },
  k_arc3_sari_allied: {
    id: 'k_arc3_sari_allied',
    speakerId: 'char_sari',
    lines: [
      'Nak... berkas ini jelas membuktikan izin penggusurannya bermasalah.',
      'Besok kita kumpulkan seluruh tetangga gang. Lampu bengkelmu nggak boleh padam!',
    ],
  },
  k_arc3_kept_private: {
    id: 'k_arc3_kept_private',
    speakerId: 'narrator',
    speakerName: 'Catatan Meja Kerja',
    lines: [
      'Salinan berkas itu disimpan rapi di laci terkunci.',
      'Malam semakin larut, menyisakan satu hari terakhir menuju tenggat sewa.',
    ],
  },
};
