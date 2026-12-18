import { DialogueNode, ExamRuntimeState } from '../../types/game';
import { STORY_FLAGS } from '../storyFlags';

/**
 * Mini-arc 2 babak Pak Haji Teguh (Penguji Sertifikasi Teknisi Gang Selatan).
 * Bersifat opsional murni: tidak memengaruhi cerita utama 14 hari maupun syarat 3 ending.
 */
export const TEGUH_DIALOGUES: Record<string, DialogueNode> = {
  teguh_arc_1: {
    id: 'teguh_arc_1',
    speakerId: 'char_teguh',
    speakerName: 'Pak Haji Teguh',
    speakerRole: 'Penguji Sertifikasi Teknisi Senior',
    lines: [
      'Assalamualaikum, anak muda. Saya lihat lampumu masih hangat lewat tengah malam sementara tukang lain sudah pulang.',
      'Di sertifikasi ini tidak ada yang dikejar jam weker. Saya cuma mau lihat seberapa jujur solderanmu kalau kapasitor tua batuk-batuk.',
    ],
    choices: [
      {
        id: 'siap_uji',
        label: '"Siap, Pak Haji! Saya kerjakan pelan-pelan yang penting rapi."',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.TEGUH_MET, value: true },
          { type: 'setFlag', flag: STORY_FLAGS.TEGUH_ARC_1_DONE, value: true },
          { type: 'giveItem', item: 'solderTin', amount: 1 },
        ],
      },
      {
        id: 'minta_tips',
        label: '"Nilai terbaik biasanya dilihat dari apanya dulu, Pak?"',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.TEGUH_MET, value: true },
          { type: 'setFlag', flag: STORY_FLAGS.TEGUH_ARC_1_DONE, value: true },
          { type: 'giveItem', item: 'resistor', amount: 2 },
        ],
      },
    ],
  },
  teguh_arc_2: {
    id: 'teguh_arc_2',
    speakerId: 'char_teguh',
    speakerName: 'Pak Haji Teguh',
    speakerRole: 'Ketua Dewan Penguji Bengkel',
    lines: [
      'Wah, papan sertifikat yang kamu gantung sudah mulai mengundang perhatian warga ya. Bukan cuma soal gelar di kertas, tapi ketenangan tangan.',
      'Simpan kartu nama bengkel ini baik-baik—suatu saat, teknisi baru di ujung kota mungkin mengetuk pintumu bukan untuk belajar cepat, melainkan belajar sabar.',
    ],
    choices: [
      {
        id: 'terima_pesan',
        label: '"Terima kasih, Pak Teguh. Bengkel ini tetap buka kalau hujan."',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.TEGUH_ARC_2_DONE, value: true },
          { type: 'giveItem', item: 'capacitor', amount: 2 },
        ],
      },
      {
        id: 'ajak_seduh',
        label: '"Kapan-kapan mampir lagi ya, Pak—nanti saya seduhkan kopi tubruk."',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.TEGUH_ARC_2_DONE, value: true },
          { type: 'giveItem', item: 'icChip', amount: 1 },
        ],
      },
    ],
  },
};

export function pickNextTeguhArcNode(
  examState: ExamRuntimeState,
  storyFlags: Record<string, boolean>
): 'teguh_arc_1' | 'teguh_arc_2' | null {
  if (examState.unlockedCertificates.length >= 1 && !storyFlags[STORY_FLAGS.TEGUH_ARC_1_DONE]) {
    return 'teguh_arc_1';
  }
  if (examState.unlockedCertificates.length >= 3 && !storyFlags[STORY_FLAGS.TEGUH_ARC_2_DONE]) {
    return 'teguh_arc_2';
  }
  return null;
}
