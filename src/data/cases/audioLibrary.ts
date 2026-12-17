import { CaseAudioHintId } from '../../types/game';

export interface CaseAudioClueSpec {
  id: CaseAudioHintId;
  name: string;
  caption: string;
  smellProfile: string;
  waveformDesc: string;
  baseFreqHz: number;
  secondaryFreqHz: number;
  pattern: 'HUM' | 'WHINE' | 'SNAP' | 'CRACKLE' | 'SILENT' | 'CLICK';
  diagnosticGuide: string;
}

export const CASE_AUDIO_LIBRARY: readonly CaseAudioClueSpec[] = [
  {
    id: 'HUM_60HZ',
    name: 'Dengung Trafo 60 Hz',
    caption: '[dengung trafo rendah 60 Hz menetap]',
    smellProfile: 'Bau pernis hangat dan lilitan kumparan lembap.',
    waveformDesc: 'Getaran rendah konstan seperti kulkas tua di dapur tengah malam.',
    baseFreqHz: 60,
    secondaryFreqHz: 120,
    pattern: 'HUM',
    diagnosticGuide:
      'Sering menyertai gulungan daya panas, pengatur tegangan bocor, atau ground yang tidak rapat.',
  },
  {
    id: 'CAP_WHINE',
    name: 'Ciutan Kapasitor Kering',
    caption: '[ciutan nada tinggi 3,8 kHz melemah lalu putus]',
    smellProfile: 'Aroma agak manis-tajam khas cairan elektrolit yang menguap.',
    waveformDesc: 'Nada tinggi melengking tipis selama dua detik sebelum meredup.',
    baseFreqHz: 3800,
    secondaryFreqHz: 1900,
    pattern: 'WHINE',
    diagnosticGuide:
      'Khas kapasitor filter yang mengering atau salah nilai sehingga riak daya tidak tertahan.',
  },
  {
    id: 'ARC_SNAP',
    name: 'Letupan Kontak Oksidasi',
    caption: '[letupan statis pendek diikuti bau ozon tipis]',
    smellProfile: 'Bau lembap garam tembaga hijau dan bekas embun hujan.',
    waveformDesc: 'Bunyi cetek tajam acak saat bagian logam mendapat tegangan awal.',
    baseFreqHz: 940,
    secondaryFreqHz: 2400,
    pattern: 'SNAP',
    diagnosticGuide:
      'Menunjukkan korosi jalur tembaga atau celah pin yang melompatkan percikan arus.',
  },
  {
    id: 'DRY_CRACKLE',
    name: 'Kresek Sambungan Dingin',
    caption: '[kresek putus-nyambung saat papan diketuk pelan]',
    smellProfile: 'Bau fluks tua dingin tanpa bekas gosong plastik.',
    waveformDesc: 'Suara retak singkat yang hanya muncul bila casing ditekan atau digeser.',
    baseFreqHz: 420,
    secondaryFreqHz: 840,
    pattern: 'CRACKLE',
    diagnosticGuide:
      'Menandakan sambungan solder retak halus atau pin mekanik yang hanya menempel sebagian.',
  },
  {
    id: 'CLEAN_SILENCE',
    name: 'Hening Jalur Terbuka',
    caption: '[klik ukur singkat lalu senyap total tanpa dengung]',
    smellProfile: 'Netral bersih tanpa bau terbakar; isolasi terasa lemas di satu tekukan.',
    waveformDesc: 'Sama sekali hening — daya bahkan tidak sampai ke blok regulator.',
    baseFreqHz: 180,
    secondaryFreqHz: 0,
    pattern: 'SILENT',
    diagnosticGuide:
      'Biasanya putus di dalam kabel daya, sekering senyap, atau switch masuk yang terbuka.',
  },
  {
    id: 'RELAY_CLICK',
    name: 'Detak Ganda Tidak Sinkron',
    caption: '[klik ganda cepat lalu proteksi memutus arus]',
    smellProfile: 'Bau hangat resin baterai atau komponen terpasang terbalik.',
    waveformDesc: 'Dua ketukan mekanik pendek setiap kali tombol daya ditekan.',
    baseFreqHz: 680,
    secondaryFreqHz: 340,
    pattern: 'CLICK',
    diagnosticGuide:
      'Umum terjadi ketika komponen berpolaritas terbalik, beban macet, atau proteksi arus trip cepat.',
  },
];

export const CASE_AUDIO_BY_ID: Record<CaseAudioHintId, CaseAudioClueSpec> = Object.fromEntries(
  CASE_AUDIO_LIBRARY.map((a) => [a.id, a])
) as Record<CaseAudioHintId, CaseAudioClueSpec>;
