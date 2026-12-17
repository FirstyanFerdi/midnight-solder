import { DialogueNode } from '../../types/game';
import { STORY_FLAGS } from '../storyFlags';

/**
 * Mini-arc 3 babak Bang Jarot (teknisi bengkel seberang gang).
 * Bersifat opsional murni (isMainCast = false): tidak memengaruhi syarat 3 ending cerita utama.
 */
export const JAROT_DIALOGUES: Record<string, DialogueNode> = {
  jarot_arc_1: {
    id: 'jarot_arc_1',
    speakerId: 'char_jarot',
    speakerName: 'Bang Jarot',
    speakerRole: 'Teknisi Bengkel Seberang Gang',
    lines: [
      'Hahaha! Akhirnya ketemu langsung juga dengan pemilik meja sebelah yang solderannya jarang meleset itu!',
      'Dulu saya pikir cuma bengkel saya yang masih menyala lewat jam satu, ternyata lampu ambermu jauh lebih betah begadang.',
    ],
    choices: [
      {
        id: 'salut',
        label: '"Terima kasih, Bang! Lampu neon seberang juga bikin gang tidak sepi."',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.JAROT_MET, value: true },
          { type: 'setFlag', flag: STORY_FLAGS.JAROT_ARC_1_DONE, value: true },
        ],
      },
      {
        id: 'tantang',
        label: '"Minggu depan kita ulang tiga ronde — siap-siap kehabisan timah!"',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.JAROT_MET, value: true },
          { type: 'setFlag', flag: STORY_FLAGS.JAROT_ARC_1_DONE, value: true },
        ],
      },
    ],
  },
  jarot_arc_2: {
    id: 'jarot_arc_2',
    speakerId: 'char_jarot',
    speakerName: 'Bang Jarot',
    speakerRole: 'Teknisi Seberang · Sahabat Bengkel',
    lines: [
      'Eh, jujur saja: kemarin ada pelanggan lama saya pindah ke tempatmu cuma gara-gara mau dengar kaset lo-fi dan menyapa si Baut.',
      'Awalnya agak gengsi, tapi begitu dengar musikmu sampai teras saya... ya pantas sih pelanggan betah.',
    ],
    choices: [
      {
        id: 'bagi_kopi',
        label: '"Mampir saja kapan-kapan ke sini buat tukar trik solder sama kopi!"',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.JAROT_ARC_2_DONE, value: true },
          { type: 'giveItem', item: 'capacitor', amount: 2 },
        ],
      },
      {
        id: 'puji_jarot',
        label: '"Kalau ada kabel kilat mendesak, saya tetap kirim ke mejamu, Bang."',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.JAROT_ARC_2_DONE, value: true },
          { type: 'giveItem', item: 'resistor', amount: 2 },
        ],
      },
    ],
  },
  jarot_arc_3: {
    id: 'jarot_arc_3',
    speakerId: 'char_jarot',
    speakerName: 'Bang Jarot',
    speakerRole: 'Rival Sejati Gang Selatan',
    lines: [
      'Nah ini dia! Saya siapkan pin kuningan bergambar dua solder bersilang yang dulu saya bikin sendiri.',
      'Mau lomba berakhir menang atau seri, bengkel berdua di gang ini resmi jadi duo paling tangguh se-kecamatan kalau hujan turun!',
    ],
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.JAROT_ARC_3_DONE, value: true },
      { type: 'setFlag', flag: STORY_FLAGS.JAROT_RIVAL_RESPECT, value: true },
      { type: 'giveItem', item: 'solderTin', amount: 2 },
    ],
  },
};
