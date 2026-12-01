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
  {
    id: 'cust_hendrik',
    name: 'Om Hendrik',
    role: 'Kolektor Kaset Lawas',
    coatColor: '#2E294E',
    accentColor: '#F5A623',
    greetings: [
      'Malam, Dik. Barang tua ini masih punya jiwa, cuma napasnya agak pendek.',
      'Saya percaya tangan dingin bengkel ini. Jangan sampai dia masuk museum dulu.',
    ],
    pickupLines: ['Selamat malam, teman lama saya yang dititip kemarin sudah sembuh?'],
    handoverLines: {
      MASTERWORK: 'Sempurna! Suaranya hangat seperti tahun delapan puluh dua.',
      FUNCTIONAL: 'Bagus, masih bertenaga. Terima kasih sudah merawatnya.',
      SHODDY: 'Agak sember sedikit ya... tapi ya namanya juga barang berumur.',
      BOTCHED: 'Sayang sekali, rupanya memang waktunya dia pensiun.',
    },
  },
  {
    id: 'cust_tania',
    name: 'Kak Tania',
    role: 'Desainer Lepas',
    coatColor: '#1E3A5F',
    accentColor: '#4EF0D0',
    greetings: [
      'Halo! Deadline subuh mepet, eh alat andalanku malah ikut mogok kerja.',
      'Hujan di luar deras banget, boleh numpang betulin barang sambil neduh?',
    ],
    pickupLines: ['Permisi! Aku ambil barang titipan kemarin ya, semoga sudah fit!'],
    handoverLines: {
      MASTERWORK: 'Keren abis! Kerjaanku malam ini terselamatkan seratus persen.',
      FUNCTIONAL: 'Yeay, nyala lagi! Makasih banyak sudah ngebutin servisnya.',
      SHODDY: 'Hmm agak goyang sedikit sih, tapi cukup buat ngejar deadline pagi.',
      BOTCHED: 'Duh, beneran mati total ya? Terpaksa pinjam punya tetangga nih.',
    },
  },
  {
    id: 'cust_yusuf',
    name: 'Pak Yusuf',
    role: 'Sopir Taksi Malam',
    coatColor: '#36393F',
    accentColor: '#F5A623',
    greetings: [
      'Malam, Mas. Kalau barang ini mati, jalanan sepi terasa makin panjang.',
      'Habis narik dari stasiun, mampir sebentar. Tolong dicek ya, Mas.',
    ],
    pickupLines: ['Malam, Mas! Kebetulan lewat gang ini, sekalian ambil titipan kemarin.'],
    handoverLines: {
      MASTERWORK: 'Joss! Tarikannya mantap, malam ini siap keliling kota lagi.',
      FUNCTIONAL: 'Mantap, sudah beres. Hati-hati begadang terus, Mas.',
      SHODDY: 'Masih ada bunyi krek-krek dikit, tapi lumayan lah buat teman jalan.',
      BOTCHED: 'Waduh, malah tambah parah ya? Ya sudahlah, belum rezeki.',
    },
  },
  {
    id: 'cust_melati',
    name: 'Teh Melati',
    role: 'Penjual Kue Subuh',
    coatColor: '#4A2C35',
    accentColor: '#EAE4D3',
    greetings: [
      'Punten, Kang. Sebentar lagi adonan naik, tapi alat di dapur malah ngambek.',
      'Malam-malam bau kue belum jadi, malah bau kabel panas di dapur.',
    ],
    pickupLines: ['Punten, Kang! Titipan kemarin sudah beres? Mau langsung dipakai subuh.'],
    handoverLines: {
      MASTERWORK: 'Alus pisan! Besok pagi saya sisihin kue pukis paling empuk buat Akang.',
      FUNCTIONAL: 'Hatur nuhun, Kang! Dapur bisa ngebul normal lagi.',
      SHODDY: 'Agak lambat nyalanya ya, Kang? Semoga nggak mati pas lagi rame.',
      BOTCHED: 'Aduh, belum jodoh benerinnya ya. Nggak apa-apa, Kang.',
    },
  },
  {
    id: 'cust_arya',
    name: 'Bang Arya',
    role: 'Petugas Parkir Stasiun',
    coatColor: '#253237',
    accentColor: '#4EF0D0',
    greetings: [
      'Malam bosku! Ini barang andalan pas jaga shift tiga, tolong dirawat.',
      'Ketetesan air hujan dikit langsung ngambek, manja bener kayak kucing komplek.',
    ],
    pickupLines: ['Bosku! Barang titipan udah beres belum? Mau langsung masuk shift nih.'],
    handoverLines: {
      MASTERWORK: 'Gokil, lebih mantap dari waktu baru beli! Makasih banyak bosku.',
      FUNCTIONAL: 'Aman jaya! Malam ini jaga stasiun nggak mati gaya lagi.',
      SHODDY: 'Yah agak batuk-batuk dikit, tapi masih ketolong lah.',
      BOTCHED: 'Waduh koit beneran bos? Yaudah deh, ikhlasin aja.',
    },
  },
  {
    id: 'cust_lestari',
    name: 'Mbak Tari',
    role: 'Apoteker Shift Malam',
    coatColor: '#1B4332',
    accentColor: '#EAE4D3',
    greetings: [
      'Selamat malam. Apotek lagi sepi, sekalian antar barang ini buat diperiksa.',
      'Tadi sempat keluar percikan kecil, saya langsung matikan sebelum makin drama.',
    ],
    pickupLines: ['Malam, Mas. Saya mampir ambil barang yang dititip kemarin.'],
    handoverLines: {
      MASTERWORK: 'Bersih dan presisi sekali solderannya. Terima kasih banyak!',
      FUNCTIONAL: 'Sudah normal lagi, dosis setrumnya pas. Terima kasih ya.',
      SHODDY: 'Kondisinya masih agak rentan ya? Saya pakai hati-hati deh.',
      BOTCHED: 'Sayang sekali belum tertolong. Terima kasih sudah mencoba, Mas.',
    },
  },
  {
    id: 'cust_bima',
    name: 'Mas Bima',
    role: 'Musisi Kafe Akustik',
    coatColor: '#3A2E39',
    accentColor: '#E05A47',
    greetings: [
      'Malam, Bro. Tadi manggung suaranya mendadak hilang pas masuk bagian reff.',
      'Katanya di sini jagonya bikin barang tua nyanyi lagi, beneran nih?',
    ],
    pickupLines: ['Bro, gimana kabar alat tempurku yang nginep kemarin?'],
    handoverLines: {
      MASTERWORK: 'Gila, jernih banget! Besok malam saya mainin satu lagu buat bengkel ini.',
      FUNCTIONAL: 'Asyik, udah bunyi lagi! Siap manggung lagi malam besok.',
      SHODDY: 'Masih ada noise tipis sih, tapi bisa diakalin pas cek sound.',
      BOTCHED: 'Yah, sinyalnya beneran putus ya? Sedih juga, bro.',
    },
  },
  {
    id: 'cust_wati',
    name: 'Tante Wati',
    role: 'Pemilik Kos Putri',
    coatColor: '#433A3F',
    accentColor: '#F5A623',
    greetings: [
      'Nak, tolong cek barang anak kos nih. Katanya cuma kepencet, tahu-tahu mati.',
      'Hujan begini listrik kos suka naik turun, barang ini jadi ikut kena imbasnya.',
    ],
    pickupLines: ['Malam, Nak. Tante mau ambil barang yang dititipkan kemarin ya.'],
    handoverLines: {
      MASTERWORK: 'Wah rapi sekali! Anak-anak kos pasti senang lihat ini nyala lagi.',
      FUNCTIONAL: 'Syukurlah sudah beres. Tante titip salam buat kucing di pojokan.',
      SHODDY: 'Agak kurang mantap dikit ya? Mudah-mudahan awet deh.',
      BOTCHED: 'Ya ampun, nggak bisa diselamatkan ya? Makasih sudah usaha ya, Nak.',
    },
  },
];

export function getCustomerProfile(customerId: string): GenericCustomerProfile {
  return (
    GENERIC_CUSTOMERS.find((c) => c.id === customerId) ?? GENERIC_CUSTOMERS[0]
  );
}
