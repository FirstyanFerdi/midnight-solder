import { DialogueNode } from '../../types/game';
import { STORY_FLAGS } from '../storyFlags';

export const INTERN_DIMAS_DIALOGUES: Record<string, DialogueNode> = {
  dimas_arc_1: {
    id: 'dimas_arc_1',
    speakerId: 'cust_fajar',
    speakerName: 'Dimas',
    speakerRole: 'Anak Magang Sore (SMK Elektronika)',
    lines: [
      'Bang, jujur tadi aku sempat takut pas pegang obeng pertama kali—takut bautnya dol atau hilang masuk selokan!',
      'Ternyata mangkuk magnet di pojok meja itu penyelamat banget ya. Besok sore aku dateng lima menit lebih awal buat bantu beres-beres lagi!',
    ],
    effects: [{ type: 'setFlag', flag: STORY_FLAGS.DIMAS_ARC_1_SEEN, value: true }],
  },
  dimas_arc_2: {
    id: 'dimas_arc_2',
    speakerId: 'cust_fajar',
    speakerName: 'Dimas',
    speakerRole: 'Magang Sore · Rank 2',
    lines: [
      'Sekarang aku udah mulai hafal bedanya resistor gosong sama yang masih sehat cuma dari baunya lho, Bang!',
      'Guru praktikku di sekolah nanya kenapa nilaiku mendadak naik. Kubilang aja guruku ada di bengkel ujung gang kalau hujan turun.',
    ],
    choices: [
      {
        id: 'puji',
        label: '"Bagus, jangan lupa tetap cek pakai multimeter sebelum menebak."',
        effects: [{ type: 'setFlag', flag: STORY_FLAGS.DIMAS_ARC_2_SEEN, value: true }],
      },
      {
        id: 'tawa',
        label: '"Wah, jangan lupa ajari temanmu cara menyapu debu tanpa bersin!"',
        effects: [{ type: 'setFlag', flag: STORY_FLAGS.DIMAS_ARC_2_SEEN, value: true }],
      },
    ],
  },
  dimas_arc_3: {
    id: 'dimas_arc_3',
    speakerId: 'cust_fajar',
    speakerName: 'Dimas',
    speakerRole: 'Magang Sore Senior · Rank 3',
    lines: [
      'Bang, kemarin aku berhasil bantu benerin kipas ruang guru pakai teknik solder dingin yang Abang ajarin!',
      'Nanti pas aku lulus ujian praktik akhir, aku tetap mau mampir sore-sore ke sini kalau diizinkan ya.',
    ],
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.DIMAS_ARC_3_SEEN, value: true },
      { type: 'giveItem', item: 'capacitor', amount: 2 },
    ],
  },
};
