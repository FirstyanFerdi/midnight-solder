import { STORY_FLAGS } from '../storyFlags';
import { DialogueNode } from '../../types/game';

export const SARI_DIALOGUES: Record<string, DialogueNode> = {
  // === HARI 1: ARC 1 (Tutorial ringan) ===
  sari_arc1_intro_1: {
    id: 'sari_arc1_intro_1',
    speakerId: 'char_sari',
    lines: [
      'Selamat malam pembukaan bengkel baru, Nak! Jam neon kedai Ibu malah ikut kedip-kedip.',
      'Pelan-pelan saja: buka baut pakai Obeng (1), sapu debunya (2), lalu cek pakai Multimeter (3).',
      'Kalau sudah disolder dan diuji nyala, antar balik ke Ibu ya.',
    ],
    effects: [{ type: 'addAffinity', customerId: 'char_sari', delta: 1 }],
  },
  sari_arc1_handover: {
    id: 'sari_arc1_handover',
    speakerId: 'char_sari',
    condition: { any: [{ lastResultTierEq: 'MASTERWORK' }, { lastResultTierEq: 'FUNCTIONAL' }] },
    lines: [
      'Wah, lampunya langsung terang benderang lagi! Gang ini kelihatan lebih hidup.',
      'Ini sebungkus biji kopi sangrai spesial. Lumayan buat jaga fokusmu tiga malam ke depan.',
    ],
    next: 'sari_arc1_handover_done',
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.SARI_SHOP_THRIVING, value: true },
      { type: 'giveItem', item: 'coffeeBuff', amount: 3 },
      { type: 'addAffinity', customerId: 'char_sari', delta: 2 },
      { type: 'advanceArc', customerId: 'char_sari', toStage: 1 },
      {
        type: 'unlockEvent',
        eventId: 'sari_arc1_done',
        summary: 'Jam Dinding Neon kedai Bu Sari kembali menyala; beliau memberi biji kopi spesial.',
      },
    ],
  },
  sari_arc1_handover_done: {
    id: 'sari_arc1_handover_done',
    speakerId: 'char_sari',
    condition: { any: [{ lastResultTierEq: 'SHODDY' }, { lastResultTierEq: 'BOTCHED' }] },
    lines: [
      'Hm, masih agak meredup sedikit ya, Nak? Tidak apa-apa, yang penting usaha pertamanya.',
      'Besok-besok kalau kedai ramai lagi, Ibu mampir bawa barang lain.',
    ],
    effects: [
      { type: 'advanceArc', customerId: 'char_sari', toStage: 1 },
      {
        type: 'unlockEvent',
        eventId: 'sari_arc1_done',
        summary: 'Jam Dinding Neon Bu Sari diperbaiki ala kadarnya di malam pembukaan.',
      },
    ],
  },

  // === HARI 7: ARC 2 ===
  sari_arc2_intro_1: {
    id: 'sari_arc2_intro_1',
    speakerId: 'char_sari',
    lines: [
      'Gawat, Nak! Mesin giling kopi Ibu ngambek pas sopir-sopir malam lagi antre.',
      'Bunyinya cuma mendengung berat, kayak orang bangun tidur dipaksa lari.',
    ],
  },
  sari_arc2_handover: {
    id: 'sari_arc2_handover',
    speakerId: 'char_sari',
    condition: { any: [{ lastResultTierEq: 'MASTERWORK' }, { lastResultTierEq: 'FUNCTIONAL' }] },
    lines: [
      'Mantap! Suara gilingannya langsung halus. Pelanggan kedai pasti ikut mampir ke bengkelmu.',
      'Oh ya, ini stok kopi spesial baru. Jangan lupa bayar sewa minggu pertama malam ini ya!',
    ],
    next: 'sari_arc2_handover_low',
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.SARI_SHOP_THRIVING, value: true },
      { type: 'giveItem', item: 'coffeeBuff', amount: 3 },
      { type: 'addAffinity', customerId: 'char_sari', delta: 2 },
      { type: 'advanceArc', customerId: 'char_sari', toStage: 2 },
      {
        type: 'unlockEvent',
        eventId: 'sari_arc2_done',
        summary: 'Mesin penggiling kopi Bu Sari pulih; arus pelanggan malam semakin ramai.',
      },
    ],
  },
  sari_arc2_handover_low: {
    id: 'sari_arc2_handover_low',
    speakerId: 'char_sari',
    condition: { any: [{ lastResultTierEq: 'SHODDY' }, { lastResultTierEq: 'BOTCHED' }] },
    lines: [
      'Aduh, masih agak seret ya putarannya? Pelan-pelan saja, nanti Ibu giling manual dulu.',
      'Semangat buat urusan sewa malam ini ya, Nak.',
    ],
    effects: [
      { type: 'advanceArc', customerId: 'char_sari', toStage: 2 },
      {
        type: 'unlockEvent',
        eventId: 'sari_arc2_done',
        summary: 'Mesin penggiling kopi Bu Sari selesai diservis meski masih kurang bertenaga.',
      },
    ],
  },

  // === HARI 10: ARC 3 ===
  sari_arc3_intro_1: {
    id: 'sari_arc3_intro_1',
    speakerId: 'char_sari',
    lines: [
      'Malam, Nak. Timbangan digital dapur Ibu ngaco: seratus gram gula terbaca delapan kilo.',
      'Ngomong-ngomong, dengar gosip pemilik ruko mau jual seluruh deretan gang ini ke pengembang?',
    ],
  },
  sari_arc3_handover: {
    id: 'sari_arc3_handover',
    speakerId: 'char_sari',
    lines: [
      'Terima kasih ya, Nak. Sekarang Ibu bisa menakar adonan dengan tenang lagi.',
      'Kalau rumor penggusuran itu benar dan ada bukti jelasnya, kabari Ibu secepatnya.',
    ],
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.SARI_AWARE, value: true },
      { type: 'addAffinity', customerId: 'char_sari', delta: 2 },
      { type: 'advanceArc', customerId: 'char_sari', toStage: 3 },
      {
        type: 'unlockEvent',
        eventId: 'sari_arc3_done',
        summary: 'Timbangan digital kedai beres; Bu Sari mulai waspada soal rumor penggusuran gang.',
      },
    ],
  },
};
