import { MailLetterDefinition } from '../../types/game';

/**
 * 5 Surat resmi kelulusan Ujian Sertifikasi dari Pak Haji Teguh.
 * Tersambung dengan EXAM_CATALOG lewat triggerTag `exam_pass_<tier>`.
 */
export const PHASE13_EXAM_LETTERS: readonly MailLetterDefinition[] = [
  {
    id: 'letter_exam_dasar',
    senderId: 'char_teguh',
    senderName: 'Pak Haji Teguh',
    isMainCast: false,
    triggerTag: 'exam_pass_dasar',
    subject: 'Piagam Pratama & Sekotak Timah Bersih',
    body: [
      'Selamat atas kelulusan Ujian Dasar dengan predikat Pratama. Saya senang melihat tanganmu tidak tergesa-gesa menempelkan timah.',
      'Piagam resmi siap digantung lewat Mode Tata. Simpan sekotak timah cadangan ini agar meja kerjamu tidak pernah kehabisan di tengah gerimis.',
    ],
    postcardTemplateId: 'pc_alley_rain',
    postmarkCity: 'Dewan Penguji Gang Selatan',
    attachment: {
      kind: 'COMPONENT',
      componentKey: 'solderTin',
      amount: 2,
      label: '2 Rol Timah Solder Bersih dari Pak Teguh',
    },
    replyOptions: [
      {
        id: 'balas_hormat',
        tone: 'WARM',
        label: 'Balas: "Terima kasih bimbingannya, Pak Haji. Siap lanjut ke tingkat Presisi."',
        responseLine: 'Pak Teguh menandai namamu dengan pena biru di buku induk teknisi gang.',
        affinityDelta: 1,
      },
      {
        id: 'balas_santai',
        tone: 'QUIRKY',
        label: 'Balas: "Sertifikatnya sudah ikut menaikkan wibawa bengkel!"',
        responseLine: 'Pak Teguh tersenyum tipis sambil mengelap kacamata bacanya.',
        affinityDelta: 1,
      },
    ],
  },
  {
    id: 'letter_exam_presisi',
    senderId: 'char_teguh',
    senderName: 'Pak Haji Teguh',
    isMainCast: false,
    triggerTag: 'exam_pass_presisi',
    subject: 'Pengesahan Tingkat Madya & Tampilan Solder Kuningan',
    body: [
      'Kalibrasi osiloskop dan kurva reflow-mu di Ujian Presisi tadi berjalan setenang aliran air.',
      'Saya lampirkan sertifikat Madya dan akses tampilan Solder Kuningan Klasik di Ruang Latihan serta rak alatmu.',
    ],
    postcardTemplateId: 'pc_cassette_desk',
    postmarkCity: 'Dewan Penguji Gang Selatan',
    attachment: {
      kind: 'COMPONENT',
      componentKey: 'resistor',
      amount: 3,
      label: '3 Resistor Presisi dari Kotak Alat Pak Teguh',
    },
  },
  {
    id: 'letter_exam_teliti',
    senderId: 'char_teguh',
    senderName: 'Pak Haji Teguh',
    isMainCast: false,
    triggerTag: 'exam_pass_teliti',
    subject: 'Gelar Utama: Mata Jeli Melihat Jalur Putus',
    body: [
      'Membongkar gejala mini-kasus dengan tenang lalu menutup muatan kapasitor tanpa percikan membuktikan ketelitianmu matang.',
      'Dengan gelar Utama, satu Slot Teknik tambahan terbuka agar kamu bebas memadukan gaya perbaikanmu sendiri.',
    ],
    postcardTemplateId: 'pc_neon_puddle',
    postmarkCity: 'Dewan Penguji Gang Selatan',
    attachment: {
      kind: 'COMPONENT',
      componentKey: 'capacitor',
      amount: 2,
      label: '2 Kapasitor Uji Kualitas Pilihan',
    },
  },
  {
    id: 'letter_exam_warisan',
    senderId: 'char_teguh',
    senderName: 'Pak Haji Teguh',
    isMainCast: false,
    triggerTag: 'exam_pass_warisan',
    subject: 'Sertifikat Ahli: Tabung Hangat & Kawat Rapat',
    body: [
      'Tidak banyak teknisi muda yang masih sanggup menggulung kumparan dan merawat tabung tanpa tergesa-gesa.',
      'Bersama surat ini saya titipkan cetak biru kreatif serta piagam Ahli yang sudah berstempel resmi.',
    ],
    postcardTemplateId: 'pc_alley_rain',
    postmarkCity: 'Dewan Penguji Gang Selatan',
    attachment: {
      kind: 'COMPONENT',
      componentKey: 'copperWire',
      amount: 2,
      label: '2 Gulung Kabel Tembaga Enamel Pilihan',
    },
  },
  {
    id: 'letter_exam_master',
    senderId: 'char_teguh',
    senderName: 'Pak Haji Teguh',
    isMainCast: false,
    triggerTag: 'exam_pass_master',
    subject: 'Piagam Master Paripurna Midnight Solder',
    body: [
      'Saya kehabisan catatan koreksi. Dari seluruh penguji dan meja tua di gang ini, tanganmu hari ini menyamai standar terbaik yang pernah saya kenal.',
      'Gelar Master dan tambahan Slot Teknik penuh resmi disematkan di Kartu Nama Bengkelmu. Teruskan menjaga lampu hangat di malam hujan.',
    ],
    postcardTemplateId: 'pc_cassette_desk',
    postmarkCity: 'Dewan Penguji Gang Selatan',
    attachment: {
      kind: 'COMPONENT',
      componentKey: 'icChip',
      amount: 2,
      label: '2 IC Chip Pilihan Penghargaan Master',
    },
    replyOptions: [
      {
        id: 'balas_master_syukur',
        tone: 'WARM',
        label: 'Balas: "Pintu bengkel selalu terbuka untuk Pak Haji kapan pun mampir."',
        responseLine: 'Pak Teguh menepuk bahu kartu posmu di meja kerjanya dengan rasa bangga.',
        affinityDelta: 2,
      },
      {
        id: 'balas_master_humor',
        tone: 'QUIRKY',
        label: 'Balas: "Akhirnya ada piagam buat menyeimbangkan tumpukan kardus rongsok!"',
        responseLine: 'Pak Teguh terkekeh pelan mendengar candaan khas meja kerjamu.',
        affinityDelta: 1,
      },
    ],
  },
];
