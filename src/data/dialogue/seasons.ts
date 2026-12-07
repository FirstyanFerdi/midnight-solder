import { DialogueNode } from '../../types/game';
import { STORY_FLAGS } from '../storyFlags';

export const SEASON_DIALOGUES: Record<string, DialogueNode> = {
  season_pasar_open: {
    id: 'season_pasar_open',
    speakerId: 'cust_ningsih',
    speakerName: 'Mpok Ningsih & Panitia Gang',
    speakerRole: 'Musim Gang: Pasar Malam (Hari 1/7)',
    lines: [
      'Selamat tujuh malam Pasar Malam Gang! Tenda lampion kertas sudah terpasang sepanjang jalan.',
      'Banyak mainan elektronik, speaker kecil, dan lampu hias warga bakal minta tolong dirawat di mejamu.',
    ],
  },
  season_pasar_act2: {
    id: 'season_pasar_act2',
    speakerId: 'cust_darma',
    speakerName: 'Pak Darma & Anak-Anak',
    speakerRole: 'Musim Gang: Pasar Malam (Hari 4/7)',
    lines: [
      'Separuh minggu pasar malam jalan meriah! Lampu stan gulali dan piringan putar musik kemarin awet berkat solderanmu.',
      'Malam ini warga membawa camilan rebus hangat sambil menunggu giliran di depan kaca etalase.',
    ],
  },
  season_pasar_end: {
    id: 'season_pasar_end',
    speakerId: 'char_sari',
    speakerName: 'Bu Sari',
    speakerRole: 'Penutupan Pasar Malam (Hari 7/7)',
    lines: [
      'Pasar Malam tujuh hari tuntas tanpa satu korslet besar pun! Semua panitia menitip ucapan terima kasih buatmu.',
      'Sebuah kaset panggung dan lampion teras kini menjadi kenangan tetap di bengkel kecil ini.',
    ],
    effects: [{ type: 'setFlag', flag: STORY_FLAGS.SEASON_PASAR_MALAM_DONE, value: true }],
  },

  season_lampu_open: {
    id: 'season_lampu_open',
    speakerId: 'char_raka',
    speakerName: 'Raka',
    speakerRole: 'Musim Gang: Mati Lampu Bergilir (Hari 1/7)',
    lines: [
      'PLN mengumumkan perbaikan gardu kota selama tujuh malam—bakal sering ada pemadaman bergilir dan baterai darurat.',
      'Tenang, aku sudah cek aki cadangan bengkel kita. Jangan lupa sakelar pojok kiri bawah kalau mendadak gelap.',
    ],
  },
  season_lampu_act2: {
    id: 'season_lampu_act2',
    speakerId: 'char_k',
    speakerName: 'K',
    speakerRole: 'Musim Gang: Mati Lampu Bergilir (Hari 4/7)',
    lines: [
      'Di tengah minggu gelap ini, jendelamu menjadi mercusuar paling jujur bagi warga yang butuh senter dan radio darurat.',
      'Setiap baterai yang kau hidupkan berarti satu rumah lagi tidur dengan tenang malam ini.',
    ],
  },
  season_lampu_end: {
    id: 'season_lampu_end',
    speakerId: 'char_raka',
    speakerName: 'Raka',
    speakerRole: 'Penutupan Mati Lampu (Hari 7/7)',
    lines: [
      'Trafo utama sudah pulih stabil! Tujuh malam gelap dilalui warga gang tanpa panik karena bengkel ini selalu siap.',
      'Ini baterai cadangan khusus dan lencana kehormatan buat meja kerjamu.',
    ],
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.SEASON_MATI_LAMPU_DONE, value: true },
      { type: 'giveItem', item: 'rarePart', amount: 1 },
    ],
  },

  season_hujan_open: {
    id: 'season_hujan_open',
    speakerId: 'char_mira',
    speakerName: 'Mira',
    speakerRole: 'Musim Gang: Hujan Abadi (Hari 1/7)',
    lines: [
      'Prakiraan cuaca bilang hujan tujuh hari berturut-turut bakal menyelimuti kota tanpa jeda terang.',
      'Pas banget buat menyetel radio pelan, menyeduh minuman hangat, dan mendengarkan cerita dari balik kaca berembun.',
    ],
  },
  season_hujan_act2: {
    id: 'season_hujan_act2',
    speakerId: 'char_hendra',
    speakerName: 'Pak Hendra',
    speakerRole: 'Musim Gang: Hujan Abadi (Hari 4/7)',
    lines: [
      'Gelombang radio mengabarkan seluruh gang memilih tinggal hangat di dalam rumah atau mampir ke kedai kopi.',
      'Terima kasih sudah menjaga suhu ruangan ini tetap nyaman buat setiap perangkat basah kuyup yang mampir.',
    ],
  },
  season_hujan_end: {
    id: 'season_hujan_end',
    speakerId: 'char_mira',
    speakerName: 'Mira',
    speakerRole: 'Penutupan Hujan Abadi (Hari 7/7)',
    lines: [
      'Pagi besok kabarnya langit mulai cerah lagi! Aku sempat merekam suara hujan tujuh malam di atap seng bengkel ini ke pita kaset.',
      'Kapan pun kamu rindu suasana tenang ini, kamu boleh memutarnya ulang tanpa terburu waktu.',
    ],
    effects: [
      { type: 'setFlag', flag: STORY_FLAGS.SEASON_HUJAN_ABADI_DONE, value: true },
      { type: 'giveItem', item: 'lofiCassette', amount: 1 },
    ],
  },
};
