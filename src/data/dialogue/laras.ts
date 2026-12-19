import { DialogueNode, ResearchRuntimeState } from '../../types/game';
import { STORY_FLAGS } from '../storyFlags';

/**
 * Mini-arc 3 babak Bu Dokter Laras (Mantan Dosen Metrologi & Penasihat Papan Riset).
 * Bersifat opsional murni (`isMainCast: false`), tidak mengubah alur cerita utama 14 hari atau 3 ending.
 */
export const LARAS_DIALOGUES: Record<string, DialogueNode> = {
  laras_arc_1: {
    id: 'laras_arc_1',
    speakerId: 'char_laras',
    speakerName: 'Bu Dokter Laras',
    speakerRole: 'Mantan Dosen Teknik & Penasihat Riset',
    lines: [
      'Selamat malam, Nak. Jangan panggil "Dokter" terlalu formal — saya cuma pensiunan dosen yang kangen bau rosin dan papan tulis berkapur.',
      'Kulihat kamu mulai menuliskan catatan temuan kecil di sudut meja. Kumpulkan saja di Papan Riset: setiap malam selalu ada cara lebih pintar tanpa harus lembur.',
    ],
    choices: [
      {
        id: 'tanya_cabang',
        label: '"Katanya di riset ada jalur yang saling mengunci ya, Bu?"',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.LARAS_MET, value: true },
          { type: 'setFlag', flag: STORY_FLAGS.LARAS_ARC_1_DONE, value: true },
          { type: 'giveItem', item: 'resistor', amount: 2 },
        ],
      },
      {
        id: 'tanya_teh',
        label: '"Terima kasih, Bu Laras! Itu termos teh daun jeruk buat nemenin kerja?"',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.LARAS_MET, value: true },
          { type: 'setFlag', flag: STORY_FLAGS.LARAS_ARC_1_DONE, value: true },
          { type: 'giveItem', item: 'capacitor', amount: 2 },
        ],
      },
    ],
  },
  laras_arc_2: {
    id: 'laras_arc_2',
    speakerId: 'char_laras',
    speakerName: 'Bu Dokter Laras',
    speakerRole: 'Peneliti Instrumen Gang Selatan',
    lines: [
      'Wah, Skema di albummu rapi sekali—bahkan asisten lab terbaikku dulu sering menulis di tisu gorengan.',
      'Ingat ya: jika suatu hari ingin menjajal jalur berlawanan pada Papan Riset, pakai saja tombol Riset Ulang gratis sekali sehari. Ilmu bengkel bukan sumpah seumur hidup.',
    ],
    choices: [
      {
        id: 'catat_saran',
        label: '"Siap, Bu. Jadi saya bebas bereksperimen tanpa takut salah pilih."',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.LARAS_MET, value: true },
          { type: 'setFlag', flag: STORY_FLAGS.LARAS_ARC_2_DONE, value: true },
          { type: 'giveItem', item: 'solderTin', amount: 2 },
        ],
      },
      {
        id: 'tanya_eksperimen',
        label: '"Eksperimen Kecilnya seru juga kalau dicoba waktu sore senggang."',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.LARAS_MET, value: true },
          { type: 'setFlag', flag: STORY_FLAGS.LARAS_ARC_2_DONE, value: true },
          { type: 'giveItem', item: 'resistor', amount: 2 },
        ],
      },
    ],
  },
  laras_arc_3: {
    id: 'laras_arc_3',
    speakerId: 'char_laras',
    speakerName: 'Bu Dokter Laras',
    speakerRole: 'Sahabat Laboratorium Midnight',
    lines: [
      'Empat belas simpul lebih dan sekian banyak catatan Eureka... bengkel kecil ini pelan-pelan berubah jadi arsip hidup teknik rakyat.',
      'Jangan biarkan rumus kalibrasi mengalahkan kehangatan kopi dan sapaan tetangga ya. Mesin hanya alat; yang membuat gang ini menyala tetap orang-orang yang merawatnya.',
    ],
    choices: [
      {
        id: 'terima_warisan',
        label: '"Pesan Ibu akan saya tempel di pojok Papan Riset. Terima kasih bimbingannya!"',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.LARAS_MET, value: true },
          { type: 'setFlag', flag: STORY_FLAGS.LARAS_ARC_3_DONE, value: true },
          { type: 'giveItem', item: 'icChip', amount: 1 },
        ],
      },
      {
        id: 'ajak_riset_bareng',
        label: '"Kapan pun Ibu punya teka-teki baru, bawa saja ke sini lewat tengah malam."',
        effects: [
          { type: 'setFlag', flag: STORY_FLAGS.LARAS_MET, value: true },
          { type: 'setFlag', flag: STORY_FLAGS.LARAS_ARC_3_DONE, value: true },
          { type: 'giveItem', item: 'batteryBelt', amount: 1 },
        ],
      },
    ],
  },
};

export function pickNextLarasArcNode(
  researchState: ResearchRuntimeState,
  storyFlags: Record<string, boolean>
): 'laras_arc_1' | 'laras_arc_2' | 'laras_arc_3' | null {
  if (!storyFlags[STORY_FLAGS.LARAS_ARC_1_DONE] && researchState.unlockedNodeIds.length >= 1) {
    return 'laras_arc_1';
  }
  if (!storyFlags[STORY_FLAGS.LARAS_ARC_2_DONE] && researchState.unlockedNodeIds.length >= 6) {
    return 'laras_arc_2';
  }
  if (
    !storyFlags[STORY_FLAGS.LARAS_ARC_3_DONE] &&
    (researchState.unlockedNodeIds.length >= 14 || researchState.experimentsCompleted.length >= 3)
  ) {
    return 'laras_arc_3';
  }
  return null;
}
