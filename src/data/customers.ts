import { CustomerTrait, GangSpotId, QualityTier } from '../types/game';
import { NIGHT_GUESTS_BY_ID } from './nightGuests';

export interface GenericCustomerProfile {
  id: string;
  name: string;
  role: string;
  coatColor: string;
  accentColor: string;
  isWargaTetap?: boolean;
  hobby?: string;
  gangSpotId?: GangSpotId;
  wargaSummary?: string;
  trait?: CustomerTrait;
  traitLabel?: string;
  traitNote?: string;
  greetings: string[];
  pickupLines: string[];
  handoverLines: Record<QualityTier, string>;
}

export const MAIN_CHARACTER_PROFILES: GenericCustomerProfile[] = [
  {
    id: 'char_sari',
    name: 'Bu Sari',
    role: 'Pemilik Kedai Kopi 24 Jam',
    coatColor: '#4B2E2B',
    accentColor: '#F5A623',
    greetings: [
      'Malam, Nak. Kedai seberang lagi ramai, tapi alat ini malah ikut ngambek.',
    ],
    pickupLines: [
      'Ibu mampir ambil barang kedai yang dititip semalam, ya.',
    ],
    handoverLines: {
      MASTERWORK: 'Wah, apik tenan! Ini kopi spesial buat begadang, jaga fokusmu ya.',
      FUNCTIONAL: 'Syukurlah nyala lagi. Kedai jadi nggak gelap kayak hati mantan.',
      SHODDY: 'Agak kedip dikit ya... ya sudahlah, yang penting bisa dipakai dulu.',
      BOTCHED: 'Lho kok malah mati total? Nggak apa-apa, Ibu bawa balik dulu.',
    },
  },
  {
    id: 'char_hendra',
    name: 'Pak Hendra',
    role: 'Mantan Penyiar Radio Malam',
    coatColor: '#252B3B',
    accentColor: '#EAE4D3',
    greetings: [
      'Selamat malam... Hujan di luar suaranya mirip siaran tengah malam tahun 84.',
    ],
    pickupLines: [
      'Saya datang menjemput teman lama saya yang kemarin menginap di sini.',
    ],
    handoverLines: {
      MASTERWORK: 'Suaranya jernih sekali... rasanya studio lama itu menyala kembali.',
      FUNCTIONAL: 'Terima kasih, Nak. Setidaknya malam ini kamar saya tidak terlalu sepi.',
      SHODDY: 'Masih ada suara kresek-kresek ya... mirip ingatan saya sekarang.',
      BOTCHED: 'Sayang sekali... rupanya memang belum waktunya dia bersuara lagi.',
    },
  },
  {
    id: 'char_mira',
    name: 'Mira',
    role: 'Mahasiswi Akhir & Musisi Kamar',
    coatColor: '#2F243A',
    accentColor: '#4EF0D0',
    greetings: [
      'Malam, Kak! Tolong banget, ini nyawa skripsiku plus satu-satunya hiburan di kos.',
    ],
    pickupLines: [
      'Halo Kak! Alat musikku yang kemarin nitip udah sembuh belum?',
    ],
    handoverLines: {
      MASTERWORK: 'Gila, suaranya hangat banget! Makasih banyak ya, Kak!',
      FUNCTIONAL: 'Yesss, nyala lagi! Akhirnya kamar kosku nggak cuma bunyi kipas angin.',
      SHODDY: 'Agak sember dikit sih... tapi lumayan lah buat rekaman demo.',
      BOTCHED: 'Yah, belum berhasil ya Kak? Padahal besok mau dipakai latihan...',
    },
  },
  {
    id: 'char_raka',
    name: 'Raka',
    role: 'Kurir & Teknisi Menara Malam',
    coatColor: '#1E3438',
    accentColor: '#F5A623',
    greetings: [
      'Misi, Bang! Hujan deres banget, cuma punya sepuluh menit sebelum lanjut rute.',
    ],
    pickupLines: [
      'Bang, mampir bentar ambil barang kemarin. Udah beres?',
    ],
    handoverLines: {
      MASTERWORK: 'Gila, rapi banget solderannya! Nanti kalau ada loakan bagus aku kabarin.',
      FUNCTIONAL: 'Sip, nyala! Gas lanjut ngebut nembus hujan lagi nih.',
      SHODDY: 'Agak longgar dikit ya... moga kuat kena getar motor.',
      BOTCHED: 'Waduh, koit beneran ya? Yaudah deh, aku cari cadangan di gudang.',
    },
  },
  {
    id: 'char_k',
    name: 'K',
    role: 'Pria Berjas Hujan Gelap',
    coatColor: '#161922',
    accentColor: '#4EF0D0',
    greetings: [
      'Selamat malam. Perbaiki saja perangkatnya. Jangan buka isinya.',
    ],
    pickupLines: [
      'Saya kembali sesuai janji. Sudah selesai?',
    ],
    handoverLines: {
      MASTERWORK: 'Kerja yang rapi dan bersih. Terima kasih sudah menjaga batas.',
      FUNCTIONAL: 'Cukup. Perangkat ini kembali berfungsi sebagaimana mestinya.',
      SHODDY: 'Sinyalnya masih goyah... tapi cukup untuk malam ini.',
      BOTCHED: 'Gagal. Saya tidak punya waktu untuk menunggu lebih lama.',
    },
  },
];

export const NOSTALGIA_CUSTOMER_PROFILE: GenericCustomerProfile = {
  id: 'cust_galih',
  name: 'Mas Galih',
  role: 'Pendengar Radio Setia',
  coatColor: '#2B3340',
  accentColor: '#F5A623',
  greetings: [
    'Malam, Mas! Saya mampir karena dengar siaran FM jadul di gang ini hidup lagi!',
  ],
  pickupLines: [
    'Malam, Mas. Sekalian ambil radio saya yang kemarin dititipkan.',
  ],
  handoverLines: {
    MASTERWORK: 'Mantap! Suaranya sehangat siaran Pak Hendra semalam!',
    FUNCTIONAL: 'Sip, udah normal lagi. Salam buat bengkel paling syahdu di gang ini.',
    SHODDY: 'Agak kresek dikit sih, tapi masih keburu buat dengerin siaran malam.',
    BOTCHED: 'Yah, belum nyala ya, Mas? Ya sudah deh, belum jodoh.',
  },
};

export const JAROT_CUSTOMER_PROFILE: GenericCustomerProfile = {
  id: 'char_jarot',
  name: 'Bang Jarot',
  role: 'Teknisi Bengkel Seberang Gang',
  coatColor: '#D9822B',
  accentColor: '#4EF0D0',
  gangSpotId: 'bengkel_jarot',
  hobby: 'Mengukur kecepatan solder sambil mendengarkan dangdut lo-fi dan menantang tetangga.',
  wargaSummary:
    'Rival ramah dari seberang gang; flamboyan dan cerewet soal teknik cepat, namun paling ringan tangan mengirim suku cadang darurat.',
  greetings: [
    'Malam, Saingan Tangguh! Mejamu masih serapi biasanya atau boleh saya intip sedikit?',
    'Ayo keluar sebentar — kawat solderku baru diganti nih, sayang kalau nganggur!',
  ],
  pickupLines: [
    'Santai, saya mampir cuma mau ngecek kabarmu sekaligus nitip salam untuk Si Baut.',
  ],
  handoverLines: {
    MASTERWORK: 'Waduh, kilau timahnya bikin silau! Akui saja, minggu depan giliran saya yang unggul!',
    FUNCTIONAL: 'Bersih dan jalan mulus. Bengkel gang selatan jelas aman di tanganmu.',
    SHODDY: 'Agak nyentrik dikit ya sambungannya, tapi justru di situ seninya!',
    BOTCHED: 'Santai aja, kawan! Meja bengkelku juga pernah ngebul dua kali sebelum subuh.',
  },
};

export const GENERIC_CUSTOMERS: GenericCustomerProfile[] = [
  {
    id: 'cust_darma',
    name: 'Pak Darma',
    role: 'Ketua Ronda Malam',
    coatColor: '#2B3A4A',
    accentColor: '#F5A623',
    isWargaTetap: true,
    hobby: 'Merawat senter kuningan & catat jadwal giliran ronda gang.',
    gangSpotId: 'pos_ronda',
    wargaSummary: 'Tokoh ramah di Pos Ronda RW 04 yang selalu mengantar termos air panas tengah malam.',
    trait: 'TELITI',
    traitLabel: 'Teliti',
    traitNote: 'Memperhatikan kebersihan papan (+10% tip jika debu <= 5%).',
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
    isWargaTetap: true,
    hobby: 'Mengumpulkan radio kecil berwarna cerah & resep gorengan.',
    gangSpotId: 'warung_rokok',
    wargaSummary: 'Penjaga warung sudut yang selalu hafal siapa saja yang pulang kerja paling larut.',
    trait: 'DERMAWAN',
    traitLabel: 'Dermawan',
    traitNote: 'Sering menyisipkan tip ekstra (+10% tip) saat hasil Functional ke atas.',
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
    isWargaTetap: true,
    hobby: 'Memainkan konsol handheld retro sambil menunggu cetak skripsi di fotokopi.',
    gangSpotId: 'kios_fotokopi',
    wargaSummary: 'Penghuni kosan utara yang barang elektroniknya hampir selalu berumur lebih tua darinya.',
    trait: 'TERBURU',
    traitLabel: 'Terburu-buru',
    traitNote: 'Kesabaran antrean -15%, namun mudah akrab.',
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
    isWargaTetap: true,
    hobby: 'Menjahit sarung penutup debu untuk radio & mesin tua tetangga.',
    gangSpotId: 'kedai_sari',
    wargaSummary: 'Penjahit sabar di gang tengah yang menjahit seragam sekolah hingga serbet kedai Bu Sari.',
    trait: 'SANTAI',
    traitLabel: 'Sabar & Santai',
    traitNote: 'Menunggu dengan tenang (+18% kesabaran di antrean).',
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
    isWargaTetap: true,
    hobby: 'Memburu kaset demo band lokal dan menulis sampul pita dengan spidol putih.',
    gangSpotId: 'rumah_hendra',
    wargaSummary: 'Kenalan lama Pak Hendra yang senang bertukar cerita soal era kaset Chrome.',
    trait: 'NOSTALGIA',
    traitLabel: 'Pecinta Nostalgia',
    traitNote: 'Memberi apresiasi +12% tip untuk hasil Masterwork.',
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
    isWargaTetap: true,
    hobby: 'Merancang poster malam untuk kedai, kios, dan acara akustik kecil.',
    gangSpotId: 'kos_mira',
    wargaSummary: 'Tetangga satu lantai kos Mira yang sangat menghargai kerapian tata lampu konter.',
    trait: 'REWEL',
    traitLabel: 'Rewel Perfeksionis',
    traitNote: 'Kesabaran -20%, tapi tip +22% bila hasil Masterwork!',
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
    trait: 'TUKANG_CERITA',
    traitLabel: 'Tukang Cerita',
    traitNote: 'Sabar menunggu (+10%) dan senang berbagi kisah jalanan.',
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
    trait: 'LOYAL',
    traitLabel: 'Langganan Setia',
    traitNote: 'Kedekatan naik +1 lebih cepat saat servis memuaskan.',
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
    trait: 'PEMALU',
    traitLabel: 'Kalem & Pemalu',
    traitNote: 'Kesabaran +5%, jarang berkomentar panjang.',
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
    trait: 'HEMAT',
    traitLabel: 'Cermat & Hemat',
    traitNote: 'Selalu menaruh komponen dengan rapi; tip ekstra +5% bila 0 overheat.',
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

export const WARGA_TETAP_PROFILES: GenericCustomerProfile[] = GENERIC_CUSTOMERS.filter(
  (c) => c.isWargaTetap
);

export function getCustomerProfile(customerId: string): GenericCustomerProfile {
  const nightGuest = NIGHT_GUESTS_BY_ID[customerId];
  if (nightGuest) {
    return {
      id: nightGuest.id,
      name: nightGuest.realisticName,
      role: nightGuest.realisticRole,
      coatColor: '#1E2538',
      accentColor: nightGuest.accentHex,
      greetings: [nightGuest.greetingRealistic],
      pickupLines: [nightGuest.act2TextRealistic],
      handoverLines: {
        MASTERWORK: nightGuest.closingRealistic,
        FUNCTIONAL: nightGuest.act2TextRealistic,
        SHODDY: 'Pelan-pelan saja, yang penting masih sempat menyala malam ini.',
        BOTCHED: 'Tidak masalah—terima kasih sudah mau memeriksanya jam segini.',
      },
    };
  }
  return (
    MAIN_CHARACTER_PROFILES.find((c) => c.id === customerId) ??
    (customerId === JAROT_CUSTOMER_PROFILE.id ? JAROT_CUSTOMER_PROFILE : undefined) ??
    (customerId === NOSTALGIA_CUSTOMER_PROFILE.id ? NOSTALGIA_CUSTOMER_PROFILE : undefined) ??
    GENERIC_CUSTOMERS.find((c) => c.id === customerId) ??
    GENERIC_CUSTOMERS[0]
  );
}
