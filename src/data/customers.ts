import { QualityTier } from '../types/game';

export interface GenericCustomerProfile {
  id: string;
  name: string;
  role: string;
  coatColor: string;
  accentColor: string;
  greetings: string[];
  pickupLines: string[];
  handoverLines: Record<QualityTier, string>;
}

export const GENERIC_CUSTOMERS: GenericCustomerProfile[] = [
  {
    id: 'cust_darma',
    name: 'Pak Darma',
    role: 'Ketua Ronda Malam',
    coatColor: '#2B3A4A',
    accentColor: '#F5A623',
    greetings: [
      'Malam, Mas. Pos ronda gelap gulita gara-gara barang ini ngambek.',
      'Hujan begini enaknya ngopi, tapi barang ini malah ikutan mogok.',
    ],
    pickupLines: [
      'Saya mampir ambil titipan kemarin ya, Mas. Semalam ketiduran di pos.',
    ],
    handoverLines: {
      MASTERWORK: 'Wah, nyalanya terang benderang! Warga sekampung bisa ikut silau.',
      FUNCTIONAL: 'Sip, sudah nyala lagi. Malam ini ronda aman sentosa!',
      SHODDY: 'Hmm, agak kedip dikit sih... tapi ya sudahlah, yang penting nyala.',
      BOTCHED: 'Lho kok malah bau gosong, Mas? Waduh, terpaksa pakai lilin dulu.',
    },
  },
  {
    id: 'cust_rina',
    name: 'Mbak Rina',
    role: 'Penjaga Warung Kopi',
    coatColor: '#3D2B3D',
    accentColor: '#4EF0D0',
    greetings: [
      'Permisi! Ini bukan rusak parah kok, cuma agak keras kepala aja.',
      'Malam, Kang Servis. Tolong cek dong, tadi bunyinya kayak perut lapar.',
    ],
    pickupLines: [
      'Halo! Titipan saya udah beres? Warung sepi kalau nggak ada bunyinya.',
    ],
    handoverLines: {
      MASTERWORK: 'Rapi banget! Nanti saya kirim gorengan anget buat temen begadang.',
      FUNCTIONAL: 'Oke mantap, udah normal lagi. Makasih banyak ya!',
      SHODDY: 'Agak seret tombolnya ya... semoga awet sampai gajian.',
      BOTCHED: 'Yah, kok nggak nyala sama sekali? Maaf ya, saya bawa pulang aja.',
    },
  },
  {
    id: 'cust_bagas',
    name: 'Mas Bagas',
    role: 'Mahasiswa Begadang',
    coatColor: '#243B36',
    accentColor: '#E05A47',
    greetings: [
      'Misi bang, ini barang warisan kosan. Tiba-tiba wafat pas lagi hujan.',
      'Bang, tolong selamatin ini dong. Kalau mati, jadwal begadangku kacau.',
    ],
    pickupLines: [
      'Bang, aku balik buat ambil barang titipan kemarin. Udah sembuh?',
    ],
    handoverLines: {
      MASTERWORK: 'Gila, mulus banget kayak baru keluar pabrik! Auto kasih bintang lima.',
      FUNCTIONAL: 'Mantap bang, nyala! Akhirnya kosan ada hiburannya lagi.',
      SHODDY: 'Waduh agak pincang dikit ya, tapi lumayan lah buat nemenin skripsi.',
      BOTCHED: 'Yaah... almarhum beneran ini mah. Nggak apa-apa deh, bang.',
    },
  },
  {
    id: 'cust_ningsih',
    name: 'Bu Ningsih',
    role: 'Penjahit Lembur',
    coatColor: '#3B322C',
    accentColor: '#EAE4D3',
    greetings: [
      'Selamat malam, Nak. Ibu lagi lembur jahit tapi alat ini malah ngadat.',
      'Maaf malam-malam merepotkan. Barangkali masih bisa ditolong?',
    ],
    pickupLines: [
      'Malam, Nak. Ibu mau ambil barang yang dititip kemarin.',
    ],
    handoverLines: {
      MASTERWORK: 'Alhamdulillah, halus sekali kerjanya. Terima kasih ya, Nak.',
      FUNCTIONAL: 'Sudah berfungsi baik lagi. Ibu sangat terbantu, terima kasih.',
      SHODDY: 'Masih agak kurang kencang sedikit, tapi bisa dipakai dulu.',
      BOTCHED: 'Aduh, belum berhasil ya, Nak? Tidak apa-apa, mungkin sudah umurnya.',
    },
  },
];

export function getCustomerProfile(customerId: string): GenericCustomerProfile {
  return (
    GENERIC_CUSTOMERS.find((c) => c.id === customerId) ?? GENERIC_CUSTOMERS[0]
  );
}
