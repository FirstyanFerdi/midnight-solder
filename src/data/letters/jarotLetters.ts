import { MailLetterDefinition } from '../../types/game';

/**
 * 3 Surat dan kartu pos dari Bang Jarot (teknisi bengkel seberang gang).
 */
export const JAROT_LETTERS: readonly MailLetterDefinition[] = [
  {
    id: 'letter_jarot_01_tantangan',
    senderId: 'char_jarot',
    senderName: 'Bang Jarot',
    isMainCast: false,
    triggerTag: 'rival_match',
    subject: 'Catatan Cepat Selepas Lomba Malam Minggu',
    body: [
      'Kawan meja sebelah, tangan saya masih pegal gara-gara ngejar kecepatanmu di ronde terakhir semalam!',
      'Di bengkel saya sisa dua rol timah dan resistor presisi — ambil saja buat latihan sebelum kita adu cepat lagi.',
    ],
    postcardTemplateId: 'pc_neon_puddle',
    postmarkCity: 'Bengkel Seberang',
    attachment: {
      kind: 'COMPONENT',
      componentKey: 'resistor',
      amount: 2,
      label: '2 Resistor presisi dari laci Bang Jarot',
    },
    replyOptions: [
      {
        id: 'balas_tantang',
        tone: 'QUIRKY',
        label: 'Balas: "Lain kali pakai tangan kiri juga saya layani, Bang!"',
        responseLine: 'Jarot tertawa membaca kartumu dan memoles kacamatanya bersiap tanding ulang.',
        affinityDelta: 1,
      },
      {
        id: 'balas_hangat',
        tone: 'WARM',
        label: 'Balas: "Terima kasih resistor-nya! Nanti mampir ngopi bareng ya."',
        responseLine: 'Jarot mengirim jempol lewat jendela kedai sambil menenteng termos.',
        affinityDelta: 1,
      },
    ],
  },
  {
    id: 'letter_jarot_02_trik',
    senderId: 'char_jarot',
    senderName: 'Bang Jarot',
    isMainCast: false,
    triggerTag: 'rival_match',
    subject: 'Resep Sudut Ujung Solder (Jangan Dibaca Cepat-Cepat)',
    body: [
      'Waktu anak magang bertanya siapa teknisi paling sabar di gang ini, setengah dari mereka langsung menunjuk lampumu.',
      'Tetap jaga suhu solder tetap hangat pas — jangan kayak saya yang kemarin kelewat nafsu sampai fluksnya berbunyi mendesis!',
    ],
    postcardTemplateId: 'pc_alley_rain',
    postmarkCity: 'Gang Selatan',
    attachment: {
      kind: 'COMPONENT',
      componentKey: 'solderTin',
      amount: 2,
      label: '2 Rol timah cadangan Bang Jarot',
    },
  },
  {
    id: 'letter_jarot_03_musim',
    senderId: 'char_jarot',
    senderName: 'Bang Jarot',
    isMainCast: false,
    triggerTag: 'rival_match',
    subject: 'Salam Persahabatan Lintas Lampu Neon',
    body: [
      'Saya baru sadar: punya saingan yang jujur di seberang jalan itu jauh lebih nikmat daripada sendirian jadi tukang paling ahli.',
      'Kalau Pusaka di etalasemu makin terang dan Suasana toko hangat, neon bengkelku pun ikut merasa menang malam ini.',
    ],
    postcardTemplateId: 'pc_cassette_desk',
    postmarkCity: 'Seberang Gang',
    attachment: {
      kind: 'COMPONENT',
      componentKey: 'capacitor',
      amount: 1,
      label: '1 Kapasitor audio simpanan pribadi Jarot',
    },
  },
];
