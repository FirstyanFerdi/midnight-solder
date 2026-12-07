import { DialogueNode } from '../../types/game';
import { STORY_FLAGS } from '../storyFlags';

export const INTERVIEW_DETAIL_DIALOGUES: Record<string, DialogueNode> = {
  interview_sari_detail: {
    id: 'interview_sari_detail',
    speakerId: 'char_sari',
    speakerName: 'Bu Sari',
    speakerRole: 'Pemilik Kedai Kopi 24 Jam',
    lines: [
      'Oh, barang kedai ini dulu dibeli patungan sama almarhum suami Ibu waktu warung masih pakai lampu minyak.',
      'Makanya kalau mulai berkedip aneh begini, Bapak-bapak ronda langsung bingung nyari tempat ngopi.',
    ],
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.SARI_EXTRA_INTERVIEW, value: true },
      { type: 'addAffinity', customerId: 'char_sari', delta: 1 },
    ],
  },
  interview_hendra_detail: {
    id: 'interview_hendra_detail',
    speakerId: 'char_hendra',
    speakerName: 'Pak Hendra',
    speakerRole: 'Mantan Penyiar Radio Malam',
    lines: [
      'Di bagian dalam bodinya masih ada stiker pudar jadwal siaran pukul satu malam.',
      'Dulu pendengar paling setia cuma tukang pos jaga malam sama dua warung kopi di ujung gang.',
    ],
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.HENDRA_EXTRA_INTERVIEW, value: true },
      { type: 'addAffinity', customerId: 'char_hendra', delta: 1 },
    ],
  },
  interview_mira_detail: {
    id: 'interview_mira_detail',
    speakerId: 'char_mira',
    speakerName: 'Mira',
    speakerRole: 'Mahasiswi Akhir & Musisi Kamar',
    lines: [
      'Jujur Kak, alat ini sempat ketindih draft bab empat skripsi yang dicetak dua kali karena salah margin.',
      'Kalau semalam lagi buntu nulis, bunyi dengungnya itu malah jadi metronom dadakan.',
    ],
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.MIRA_EXTRA_INTERVIEW, value: true },
      { type: 'addAffinity', customerId: 'char_mira', delta: 1 },
    ],
  },
  interview_raka_detail: {
    id: 'interview_raka_detail',
    speakerId: 'char_raka',
    speakerName: 'Raka',
    speakerRole: 'Kurir & Teknisi Menara Malam',
    lines: [
      'Barang ini selalu ikut di tas selempang tiap naik ke menara pemancar pas gerimis.',
      'Makanya kalau bautnya agak karatan dikit, anggap saja oleh-oleh dari angin pinggir rel.',
    ],
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.RAKA_EXTRA_INTERVIEW, value: true },
      { type: 'addAffinity', customerId: 'char_raka', delta: 1 },
    ],
  },
  interview_k_detail: {
    id: 'interview_k_detail',
    speakerId: 'char_k',
    speakerName: 'K',
    speakerRole: 'Pria Berjas Hujan Gelap',
    lines: [
      'Barang ini dipakai di luar gang sejak sebelum lampu jalan dipasang.',
      'Cukup kembalikan fungsinya tanpa perlu mencatat nomor seri di kertas pembukuanmu.',
    ],
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.K_EXTRA_INTERVIEW, value: true },
      { type: 'addAffinity', customerId: 'char_k', delta: 1 },
    ],
  },
};
