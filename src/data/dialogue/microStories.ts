import { DialogueNode, Effect } from '../../types/game';
import { getCustomerProfile } from '../customers';

export interface MicroStoryMeta {
  id: string;
  customerId: string;
  entryNodeId: string;
  title: string;
}

interface MicroStorySpec {
  id: string;
  customerId: string;
  title: string;
  n1: string[];
  n2: string[];
  choices: {
    id: string;
    label: string;
    reply: string[];
    effects: Effect[];
  }[];
  n4: string[];
}

const SPECS: readonly MicroStorySpec[] = [
  {
    id: 'ms_darma_pos',
    customerId: 'cust_darma',
    title: 'Kopi Termos di Pos Ronda',
    n1: [
      'Pak Darma meletakkan termos baja penyok di pinggir meja kasir.',
      '"Tadi pos ronda nyaris kehabisan topik bahas, sampai lampu jalan depan meletup."',
    ],
    n2: [
      '"Anak muda sekarang kalau ronda malah ngecek sinyal HP di bawah tiang."',
      '"Kalau bengkelmu tetap buka jam segini, bapak masih ngerasa gang ini hidup."',
    ],
    choices: [
      {
        id: 'tuang_kopi',
        label: '"Sini termosnya, Pak, sekalian isi air panas."',
        reply: [
          '"Wah, kebetulan banget! Bapak sisain segulung timah dari kotak perkakas pos."',
        ],
        effects: [{ type: 'giveItem', item: 'solderTin', amount: 3 }],
      },
      {
        id: 'salam_warga',
        label: '"Bilangin ke ronda, jangan nyolok colokan bertumpuk lagi."',
        reply: [
          '"Siap, Komandan Solder! Nih, Bapak selipin uang rokok yang nggak jadi dibeli."',
        ],
        effects: [{ type: 'addMoney', amount: 18_000 }],
      },
    ],
    n4: [
      'Ia menepuk tepi konter pelan lalu kembali menembus gerimis dengan payung hitam.',
    ],
  },
  {
    id: 'ms_darma_senter',
    customerId: 'cust_darma',
    title: 'Daftar Piket Tahun 97',
    n1: [
      '"Eh, kamu sadar nggak sih di tiang pos ada ukiran nama-nama penjaga lama?"',
      '"Separuhnya udah pindah kota, tapi jadwal piketnya masih nempel di papan triplek."',
    ],
    n2: [
      '"Dulu setiap kali ada barang elektronik ngadat, semua larinya ke ujung gang."',
      '"Senang lihat bengkel kecil ini kembali nerima pasien tengah malam."',
    ],
    choices: [
      {
        id: 'salut_pak',
        label: '"Selama baterainya kuat, pos aman terus ya, Pak."',
        reply: [
          '"Betul! Nih baterai koin cadangan dari laci pos, masih segel pabrik."',
        ],
        effects: [{ type: 'giveItem', item: 'batteryBelt', amount: 1 }],
      },
      {
        id: 'tanya_kucing',
        label: '"Kucing di pojokan sering main ke pos juga?"',
        reply: [
          '"Sering! Tapi cuma kalau ada gorengan. Ini buat jajan reputasi pos ke kamu."',
        ],
        effects: [{ type: 'addReputation', delta: 2 }],
      },
    ],
    n4: [
      'Peluit ronda terdengar dua kali dari kejauhan sebelum reda disapu hujan.',
    ],
  },
  {
    id: 'ms_rina_gorengan',
    customerId: 'cust_rina',
    title: 'Pisang Goreng Jam Satu',
    n1: [
      'Mbak Rina menaruh bungkusan kertas cokelat hangat di samping timbangan.',
      '"Jangan tanya kenapa jam satu malam masih goreng pisang — pelanggan warung lagi ngidam."',
    ],
    n2: [
      '"Aku sengaja bikin dua ekstra buat teknisi yang lampunya masih nyala paling terang di gang."',
    ],
    choices: [
      {
        id: 'terima_gorengan',
        label: '"Wah pas banget lagi butuh tenaga, makasih Mbak Rina!"',
        reply: [
          '"Makan selagi renyah! Aku tambahin kopi tubruk racikan warung juga nih."',
        ],
        effects: [{ type: 'giveItem', item: 'coffeeBuff', amount: 1 }],
      },
      {
        id: 'tukar_resistor',
        label: '"Nanti kalau kompor listrik warung ngambek, langsung bawa sini."',
        reply: [
          '"Deal! Nih kemarin ada pelanggan ketinggalan komponen bersih di warung."',
        ],
        effects: [{ type: 'giveItem', item: 'resistor', amount: 2 }],
      },
    ],
    n4: [
      'Aroma pisang goreng sebentar mengalahkan bau rosin solder di ruangan.',
    ],
  },
  {
    id: 'ms_rina_speaker',
    customerId: 'cust_rina',
    title: 'Playlist Dangdut Pelan',
    n1: [
      '"Sejak speaker warung sembuh, suasana hujan di warung nggak canggung lagi."',
      '"Tadi ada dua tukang ojek ikutan nyanyi pelan sambil nunggu orderan."',
    ],
    n2: [
      '"Katanya suara bass-nya sekarang empuk, nggak bikin gelas teh ikutan getar."',
    ],
    choices: [
      {
        id: 'setel_sedang',
        label: '"Kuncinya di kapasitor filter yang pas, Mbak."',
        reply: [
          '"Pantes! Ini ada uang kembalian pelanggan tadi yang dititipin buat bengkel."',
        ],
        effects: [{ type: 'addMoney', amount: 22_000 }],
      },
      {
        id: 'request_lagu',
        label: '"Sekali-kali puter lagu yang agak kalem pas badai."',
        reply: [
          '"Siap! Nih sekalian kukasih kapasitor cadangan yang kubeli kebanyakan di pasar."',
        ],
        effects: [{ type: 'giveItem', item: 'capacitor', amount: 1 }],
      },
    ],
    n4: [
      'Dari seberang gang sayup terdengar intro lagu pelan bercampur rintik atap seng.',
    ],
  },
  {
    id: 'ms_bagas_skripsi',
    customerId: 'cust_bagas',
    title: 'Bab Empat Jam Dua Pagi',
    n1: [
      'Mas Bagas muncul dengan mata panda tetapi wajahnya lebih cerah dari biasanya.',
      '"Bang! Akhirnya Bab Empat kelar revisi tanpa drama kipas atau lampu belajar mati!"',
    ],
    n2: [
      '"Ibu kos sempat ngira kamarku kosong gara-gara biasanya aku ngomel ke alat tua."',
    ],
    choices: [
      {
        id: 'selamat_bagas',
        label: '"Keren! Jangan lupa tidur sebelum sidang, Gas."',
        reply: [
          '"Aman, Bang! Nih kabel jumper sisa proyek kuliah dulu, masih bagus banget."',
        ],
        effects: [{ type: 'giveItem', item: 'copperWire', amount: 2 }],
      },
      {
        id: 'beri_semangat',
        label: '"Kalau lolos sidang, mampir kasih kabar ya."',
        reply: [
          '"Pasti! Ini uang jajan sisa print skripsi kubagi buat kas bengkel."',
        ],
        effects: [{ type: 'addMoney', amount: 20_000 }],
      },
    ],
    n4: [
      'Bagas berlari kecil menembus gerimis sambil memeluk map plastik bening.',
    ],
  },
  {
    id: 'ms_bagas_loakan',
    customerId: 'cust_bagas',
    title: 'Harta Karun Gudang Kos',
    n1: [
      '"Bang, anak sebelah baru pindahan dan ninggalin sekardus kabel plus komponen."',
      '"Daripada dibuang tukang rongsok kiloan, aku pilihin yang masih kinclong buat abang."',
    ],
    n2: [
      '"Ada beberapa part yang kelihatan kayak bekas radio kampus lama."',
    ],
    choices: [
      {
        id: 'terima_kardus',
        label: '"Wah, rezeki bengkel! Makasih banyak udah repot-repot, Gas."',
        reply: [
          '"Santai, Bang. Itung-itung balas jasa abang udah nyelamatin begadangkuku."',
        ],
        effects: [{ type: 'giveItem', item: 'scrapPart', amount: 3 }],
      },
      {
        id: 'traktir_teh',
        label: '"Sini aku buatin teh hangat dulu sebelum balik kos."',
        reply: [
          '"Wih asyik! Nih sekalian kutambahin resistor baru yang kubeli salah ukuran."',
        ],
        effects: [{ type: 'giveItem', item: 'resistor', amount: 2 }],
      },
    ],
    n4: [
      'Lonceng pintu berbunyi ringan saat mahasiswa itu melangkah keluar.',
    ],
  },
  {
    id: 'ms_ningsih_kain',
    customerId: 'cust_ningsih',
    title: 'Jahitan Baju Lebaran Awal',
    n1: [
      'Bu Ningsih mengeluarkan gulungan kain perca bermotif kotak-kotak hangat.',
      '"Nak, Ibu buatkan taplak kecil buat meja kontermu biar nggak dingin kena siku."',
    ],
    n2: [
      '"Sejak mesin dan lampu jahit Ibu lancar lagi, pesanan tetangga kelar lebih cepat."',
    ],
    choices: [
      {
        id: 'pasang_taplak',
        label: '"Bagus sekali motifnya, Bu. Terima kasih banyak."',
        reply: [
          '"Senang kalau suka, Nak. Ini juga ada sedikit ucapan terima kasih untuk kas bengkel."',
        ],
        effects: [{ type: 'addMoney', amount: 25_000 }],
      },
      {
        id: 'rawat_mesin',
        label: '"Kalau pedalnya terasa berat lagi, langsung kabar ya, Bu."',
        reply: [
          '"Pasti, Nak. Ibu juga doakan bengkel ini selalu laris di lingkungan sini."',
        ],
        effects: [{ type: 'addReputation', delta: 3 }],
      },
    ],
    n4: [
      'Sudut meja konter kini punya alas kain hangat yang membuat gelas teh tampak lebih betah.',
    ],
  },
  {
    id: 'ms_ningsih_teh',
    customerId: 'cust_ningsih',
    title: 'Resep Jahe Malam Hujan',
    n1: [
      '"Ibu perhatikan belakangan kamu sering lembur sampai jarum jam hampir bertemu angka tiga."',
      '"Ini ada bungkusan gula aren plus jahe geprek buat diseduh bareng tehmu."',
    ],
    n2: [
      '"Orang yang merawat barang orang lain juga perlu dirawat badannya sendiri, Nak."',
    ],
    choices: [
      {
        id: 'seduh_jahe',
        label: '"Terima kasih, Bu Ningsih. Hangatnya langsung kerasa."',
        reply: [
          '"Dijaga ya tenaganya. Jangan lupa istirahat kalau hujan sudah reda."',
        ],
        effects: [{ type: 'giveItem', item: 'coffeeBuff', amount: 2 }],
      },
      {
        id: 'terima_perhatian',
        label: '"Berkat doa pelanggan seperti Ibu juga bengkel bertahan."',
        reply: [
          '"Ibu titipkan sekotak kecil baut dan komponen dari cucu yang hobi bongkar mainan."',
        ],
        effects: [{ type: 'giveItem', item: 'capacitor', amount: 1 }],
      },
    ],
    n4: [
      'Aroma jahe dan gula aren tertinggal lembut di balik kaca jendela berembun.',
    ],
  },
  {
    id: 'ms_hendrik_vinyl',
    customerId: 'cust_hendrik',
    title: 'Koleksi Pita Tahun 82',
    n1: [
      'Om Hendrik membuka tas kulitnya dengan hati-hati bak membawa barang porselen.',
      '"Cuma mau pamer: semua kaset pita langkaku sekarang berputar tanpa tersendat lagi."',
    ],
    n2: [
      '"Rasanya seperti memutar ulang ingatan masa muda tanpa ada kata yang terpotong."',
    ],
    choices: [
      {
        id: 'puji_koleksi',
        label: '"Merawat barang lawas memang butuh telinga yang sabar, Om."',
        reply: [
          '"Tepat! Ini saya bawa komponen stok tua berkualitas dari kolektor senior."',
        ],
        effects: [{ type: 'giveItem', item: 'icChip', amount: 1 }],
      },
      {
        id: 'tanya_lagu',
        label: '"Lagu favorit Om kalau lagi hujan apa?"',
        reply: [
          '"Jazz pelan dari siaran malam! Ini apresiasi kecil untuk tanganmu yang presisi."',
        ],
        effects: [{ type: 'addMoney', amount: 30_000 }],
      },
    ],
    n4: [
      'Om Hendrik mengangguk hormat layaknya pelanggan galeri musik klasik.',
    ],
  },
  {
    id: 'ms_hendrik_skema',
    customerId: 'cust_hendrik',
    title: 'Catatan Teknisi Lama',
    n1: [
      '"Waktu beres-beres lemari, saya menemukan buku saku skema elektronik cetakan lama."',
      '"Banyak catatan pensil tentang cara mengecek trafo dengan tenang."',
    ],
    n2: [
      '"Kurasa bengkel ini lebih membutuhkannya daripada rak bukuku yang berdebu."',
    ],
    choices: [
      {
        id: 'simpan_buku',
        label: '"Terima kasih, Om! Saya baca pas lagi nggak ada antrean."',
        reply: [
          '"Ilmu yang dibagikan selalu menemukan jalan pulang. Selamat bekerja!"',
        ],
        effects: [{ type: 'addReputation', delta: 3 }],
      },
      {
        id: 'cek_part_antik',
        label: '"Wah, ada selipan komponen cadangan juga di sampulnya?"',
        reply: [
          '"Haha, jeli juga matamu. Pakailah untuk perangkat berikutnya yang butuh sentuhan khusus."',
        ],
        effects: [{ type: 'giveItem', item: 'rarePart', amount: 1 }],
      },
    ],
    n4: [
      'Buku saku bersampul lusuh itu kini duduk manis di sudut rak konter.',
    ],
  },
  {
    id: 'ms_tania_deadline',
    customerId: 'cust_tania',
    title: 'Klien Subuh Lolos Revisi',
    n1: [
      'Kak Tania masuk tanpa buru-buru kali ini — pemandangan paling langka sepanjang bulan.',
      '"Deadline kemarin lolos mulus! Kliennya bahkan nggak minta ubah warna tombol."',
    ],
    n2: [
      '"Serius deh, bengkelmu ini udah kayak pit-stop F1 khusus anak lembur."',
    ],
    choices: [
      {
        id: 'tawa_ringan',
        label: '"Pit-stop yang cuma punya obeng sama kopi tubruk, Kak."',
        reply: [
          '"Justru itu yang paling ampuh! Nih bonus tip dari proyek yang cair cepat."',
        ],
        effects: [{ type: 'addMoney', amount: 32_000 }],
      },
      {
        id: 'ingat_kesehatan',
        label: '"Baguslah! Jangan lupa matikan monitor sebelum tidur ya."',
        reply: [
          '"Siap, Boss! Aku rekomendasikan bengkelmu ke grup desainer satu komplek."',
        ],
        effects: [{ type: 'addReputation', delta: 3 }],
      },
    ],
    n4: [
      'Untuk pertama kalinya, langkah Kak Tania keluar pintu terlihat santai tanpa menengok jam.',
    ],
  },
  {
    id: 'ms_tania_lampu',
    customerId: 'cust_tania',
    title: 'Sketsa Papan Nama',
    n1: [
      '"Eh, aku iseng bikin coretan papan nama kecil buat sudut kontermu pas nunggu render."',
      '"Biar pelanggan baru dari ujung jalan langsung yakin masuk."',
    ],
    n2: [
      '"Aku gambarin lampu neon kecil dengan percikan listrik ramah — anti norak."',
    ],
    choices: [
      {
        id: 'pajang_sketsa',
        label: '"Keren banget! Aku pasang di samping kalender dinding ya."',
        reply: [
          '"Yeay! Sekalian aku kasih timah solder sisa proyek lampu meja studioku."',
        ],
        effects: [{ type: 'giveItem', item: 'solderTin', amount: 4 }],
      },
      {
        id: 'apresiasi_karya',
        label: '"Desainer memang beda ya sentuhannya, rapi."',
        reply: [
          '"Sama-sama rapi kayak jalur solderanmu! Sampai ketemu kalau alatku rewel lagi."',
        ],
        effects: [{ type: 'addReputation', delta: 2 }],
      },
    ],
    n4: [
      'Sketsa tinta hitam di atas kertas tebal itu memantulkan hangat cahaya lampu meja.',
    ],
  },
  {
    id: 'ms_yusuf_stasiun',
    customerId: 'cust_yusuf',
    title: 'Penumpang Kereta Terakhir',
    n1: [
      'Pak Yusuf menyeka titik hujan di jaket kulit tuanya sambil terkekeh.',
      '"Barusan antar penumpang kereta terakhir yang nyaris nyasar gara-gara hujan."',
    ],
    n2: [
      '"Sepanjang jalan muter radio hasil servisanmu, penumpang yang tadinya murung ikut tenang."',
    ],
    choices: [
      {
        id: 'senang_membantu',
        label: '"Musik pelan pas hujan memang obat paling murah, Pak."',
        reply: [
          '"Setuju! Nih rezeki tambahan dari penumpang yang kasih uang lebih."',
        ],
        effects: [{ type: 'addMoney', amount: 24_000 }],
      },
      {
        id: 'cek_kabel',
        label: '"Hati-hati di tikungan rel, Pak, jalanan licin."',
        reply: [
          '"Siap! Ini Bapak bawain gulungan kabel tembaga dari bengkel kenalan di terminal."',
        ],
        effects: [{ type: 'giveItem', item: 'copperWire', amount: 2 }],
      },
    ],
    n4: [
      'Lampu sein oranye berkedip sebentar di luar jendela sebelum taksi melaju pergi.',
    ],
  },
  {
    id: 'ms_yusuf_peta',
    customerId: 'cust_yusuf',
    title: 'Jalan Pintas Gang Sebelah',
    n1: [
      '"Kamu tahu nggak kenapa banyak sopir malam tahu tempat ini?"',
      '"Lampu neonmu kelihatan paling hangat dari pertigaan pasar waktu kabut turun."',
    ],
    n2: [
      '"Kami sering menyebut tempat ini \'Mercusuar Solder\' kalau lagi mangkal."',
    ],
    choices: [
      {
        id: 'terima_julukan',
        label: '"Haha, julukannya keren juga, tinggal pasang mercusuar beneran."',
        reply: [
          '"Beneran! Nih reputasi dari anak-anak pangkalan malam, semua puas sama kerjamu."',
        ],
        effects: [{ type: 'addReputation', delta: 3 }],
      },
      {
        id: 'hadiah_baterai',
        label: '"Mampir aja kalau mau numpang berteduh, Pak."',
        reply: [
          '"Terima kasih, Nak. Ini ada baterai koin cadangan dari dashcam lamaku."',
        ],
        effects: [{ type: 'giveItem', item: 'batteryBelt', amount: 2 }],
      },
    ],
    n4: [
      'Suara klakson pendek ramah terdengar pelan dari balik tirai gerimis.',
    ],
  },
  {
    id: 'ms_melati_pukis',
    customerId: 'cust_melati',
    title: 'Kotak Pukis Pertama',
    n1: [
      'Teh Melati datang membawa kotak kue bermotif bunga yang masih hangat mengepul.',
      '"Ini kloter pertama yang paling empuk! Sengaja disisihin sebelum diantar ke pasar subuh."',
    ],
    n2: [
      '"Sejak timbangan dan blender di dapur aman, kerja jam dua pagi jadi nggak bikin panik."',
    ],
    choices: [
      {
        id: 'cicip_pukis',
        label: '"Aromanya sampai ke meja kerja, Teh! Makasih banyak."',
        reply: [
          '"Makan pas hangat biar fokusnya naik lagi, Kang!"',
        ],
        effects: [{ type: 'giveItem', item: 'coffeeBuff', amount: 2 }],
      },
      {
        id: 'saran_dapur',
        label: '"Pastikan stopkontaknya selalu kering ya, Teh, biar awet."',
        reply: [
          '"Siap, Kang Teknisi! Nih sekalian ada bonus uang manis dari jualan kemarin."',
        ],
        effects: [{ type: 'addMoney', amount: 20_000 }],
      },
    ],
    n4: [
      'Manisnya kue pukis hangat berpadu sempurna dengan suara rintik hujan.',
    ],
  },
  {
    id: 'ms_melati_resep',
    customerId: 'cust_melati',
    title: 'Catatan Takaran Nenek',
    n1: [
      '"Waktu timbangan digitalku balik normal, aku baru ngeh selisih 3 gram bikin adonan beda."',
      '"Pantas aja kemaren kuenya agak bantat sebelum diperbaiki di sini."',
    ],
    n2: [
      '"Pelanggan subuh tadi sampai nanya ganti tepung apa, padahal cuma timbangannya yang sembuh!"',
    ],
    choices: [
      {
        id: 'kalibrasi_oke',
        label: '"Sensor beban yang bersih memang ngaruh besar ke akurasi, Teh."',
        reply: [
          '"Bener! Aku cerita ke pedagang pasar lain, banyak yang muji bengkel Akang."',
        ],
        effects: [{ type: 'addReputation', delta: 3 }],
      },
      {
        id: 'titip_kapasitor',
        label: '"Kapan-kapan kalau alat dapur ada bunyi aneh, langsung bawa aja."',
        reply: [
          '"Pasti! Ini adikku di toko listrik nitip kapasitor bagus buat persediaan Akang."',
        ],
        effects: [{ type: 'giveItem', item: 'capacitor', amount: 2 }],
      },
    ],
    n4: [
      'Teh Melati melambaikan tangan cepat sebelum mengejar jadwal pasar pagi.',
    ],
  },
  {
    id: 'ms_arya_stasiun',
    customerId: 'cust_arya',
    title: 'Kucing Stasiun & Peluit',
    n1: [
      'Bang Arya bersandar sebentar di ambang pintu, suaranya pelan seperti takut membangunkan siapa pun.',
      '"Bang... makasih ya kemarin senternya dibikin terang banget. Kucing stasiun nggak ketabrak motor lagi."',
    ],
    n2: [
      '"Kadang shift malam sepi banget, tapi tahu di gang ini ada yang jaga bengkel bikin hati enteng."',
    ],
    choices: [
      {
        id: 'sapa_kalem',
        label: '"Santai aja, Bang Arya. Sini kalau mau neduh bentar."',
        reply: [
          '"Makasih, Bang. Ini aku nemu bagian elektronik utuh dari box bekas di gudang pos."',
        ],
        effects: [{ type: 'giveItem', item: 'scrapPart', amount: 2 }],
      },
      {
        id: 'kasih_semangat',
        label: '"Jaga stasiun terus sampai pagi ya, Bang."',
        reply: [
          '"Siap! Ini sedikit tip dari uang lemburanku kemarin, buat beli kopi."',
        ],
        effects: [{ type: 'addMoney', amount: 18_000 }],
      },
    ],
    n4: [
      'Ia tersenyum tipis lalu kembali berjalan tenang menyusuri trotoar basah.',
    ],
  },
  {
    id: 'ms_arya_karcis',
    customerId: 'cust_arya',
    title: 'Mesin Karcis Tua',
    n1: [
      '"Kemarin tombol palang parkir macet lagi pas bus malam masuk."',
      '"Aku ingat cara Abang bersihin debu di konektor — kubersihin pelan pakai kuas kecil, langsung lancar!"',
    ],
    n2: [
      '"Supervisor sampai heran kok aku bisa beresin dalam lima menit."',
    ],
    choices: [
      {
        id: 'murid_baru',
        label: '"Wah, udah cocok jadi asisten teknisi nih, Bang!"',
        reply: [
          '"Haha, masih jauh! Nih bonus timah solder dari tukang AC stasiun buat Abang."',
        ],
        effects: [{ type: 'giveItem', item: 'solderTin', amount: 3 }],
      },
      {
        id: 'bangga_tipis',
        label: '"Banyak masalah elektronik memang cuma butuh sabar dan kuas bersih."',
        reply: [
          '"Betul banget. Nama bengkel Abang sering disebut di shift tiga stasiun sekarang."',
        ],
        effects: [{ type: 'addReputation', delta: 2 }],
      },
    ],
    n4: [
      'Bang Arya mengacungkan jempol pendek sebelum masuk lagi ke dalam mantel hujannya.',
    ],
  },
  {
    id: 'ms_tari_apotek',
    customerId: 'cust_tari',
    title: 'Shift Apotek Tengah Hujan',
    n1: [
      'Mbak Tari meletakkan dua botol kecil alkohol pembersih teknis di sudut konter.',
      '"Di apotek stoknya lebih. Ini aman banget buat bersihin kerak oksidasi di PCB tua."',
    ],
    n2: [
      '"Kalau jam dua malam pasien apotek lagi sepi, aku suka dengar bunyi hujan sambil nunggu timer lab."',
    ],
    choices: [
      {
        id: 'terima_pembersih',
        label: '"Wah ini berguna sekali buat papan yang karatan, makasih Mbak Tari!"',
        reply: [
          '"Sama-sama! Kebersihan nomor satu, baik di apotek maupun di meja solder."',
        ],
        effects: [{ type: 'giveItem', item: 'resistor', amount: 3 }],
      },
      {
        id: 'tukar_cerita',
        label: '"Apotek 24 jam dan bengkel tengah malam ternyata sefrekuensi ya."',
        reply: [
          '"Iya, sama-sama merawat yang sedang kurang sehat! Ini apresiasi kecil dari kami."',
        ],
        effects: [{ type: 'addMoney', amount: 25_000 }],
      },
    ],
    n4: [
      'Label putih rapi pada botol alkohol itu berjejer manis di samping kuas pembersih.',
    ],
  },
  {
    id: 'ms_tari_resep',
    customerId: 'cust_tari',
    title: 'Kopi Tanpa Gula Berlebih',
    n1: [
      '"Sebagai apoteker, aku harus ingetin: jangan minum kopi tubruk terlalu kental tiap jam ya."',
      '"Tapi kalau malam lagi badai petir, segelas teh hangat jelas lebih ramah ke lambung."',
    ],
    n2: [
      '"Nih kubawain sekotak teh herbal ringan plus baterai cadangan termometer apotek."',
    ],
    choices: [
      {
        id: 'patuh_nasihat',
        label: '"Siap, Bu Apoteker! Malam ini selang-seling sama teh hangat."',
        reply: [
          '"Nah gitu dong! Nih baterainya sekalian masukin ke laci komponen."',
        ],
        effects: [{ type: 'giveItem', item: 'batteryBelt', amount: 1 }],
      },
      {
        id: 'puji_presisi',
        label: '"Di meja kerja juga takaran solder harus pas kayak resep obat, Mbak."',
        reply: [
          '"Setuju! Kualitas kerjamu juga selalu bikin pelanggan tenang merekomendasikan tempat ini."',
        ],
        effects: [{ type: 'addReputation', delta: 3 }],
      },
    ],
    n4: [
      'Saran medis terselip hangat di antara aroma timah panas dan rintik hujan.',
    ],
  },
  // +6 Mikro-Cerita ke-3 untuk 6 Warga Tetap (masing-masing kini 3 mikro-cerita)
  {
    id: 'ms_darma_kartu_giliran',
    customerId: 'cust_darma',
    title: 'Jadwal Ronda Baru RW 04',
    n1: [
      'Pak Darma menunjukkan papan jadwal ronda berkilau plastik laminating baru dari Mas Jono.',
      '"Sekarang semua regu bawa senter yang dulu sempat sekarat terus kau hidupkan kembali!"',
    ],
    n2: [
      '"Kalau jam dua lewat masih dengar langkah sepatu di depan ruko, itu regu dua menyapa lampu bengkelmu."',
    ],
    choices: [
      {
        id: 'salut_ronda',
        label: '"Terima kasih sudah menjaga blok ini tetap aman, Pak Darma."',
        reply: ['"Kita tim malam, Mas! Nih Bapak bawakan gulungan kabel cadangan buat laci."'],
        effects: [{ type: 'giveItem', item: 'copperWire', amount: 2 }],
      },
      {
        id: 'titip_kopi',
        label: '"Kalau butuh air mendidih buat kopi ronda, ketuk saja pintunya."',
        reply: ['"Siap! Warga satu RW makin bangga sama bengkel 17A!"'],
        effects: [{ type: 'addReputation', delta: 3 }],
      },
    ],
    n4: [
      'Peluit bambu Pak Darma berbunyi ringan di kejauhan saat beliau melanjutkan patroli.',
    ],
  },
  {
    id: 'ms_rina_speaker_warung',
    customerId: 'cust_rina',
    title: 'Daftar Lagu Warung Mbak Rina',
    n1: [
      'Mbak Rina mampir sebentar membawa kantong plastik kecil berisi kaset dan resistor sisa.',
      '"Sejak speaker kedai nggak kresek lagi, langganan subuh malah ikut nyanyi pelan bareng radio!"',
    ],
    n2: [
      '"Ada anak SMA sampai nanya bagaimana sih tombol volume tua itu bisa terasa enteng lagi diputar."',
    ],
    choices: [
      {
        id: 'rahasia_semprot',
        label: '"Bersihkan debunya dan jangan dipaksa memutar mentok, Mbak."',
        reply: ['"Noted, Kak Teknisi! Nih kopi sachetan manis buat malam hujan ini."'],
        effects: [{ type: 'giveItem', item: 'coffeeBuff', amount: 2 }],
      },
      {
        id: 'minta_gorengan',
        label: '"Suatu malam saya mampir tukar lagu dengan gorengan hangat ya."',
        reply: ['"Boleh banget! Pisang goreng wijen gratis satu piring menunggu!"'],
        effects: [{ type: 'addMoney', amount: 15_000 }],
      },
    ],
    n4: [
      'Mbak Rina kembali menyeberang jalan sambil bersenandung mengikuti lagu radio gang.',
    ],
  },
  {
    id: 'ms_bagas_skripsi_tuntas',
    customerId: 'cust_bagas',
    title: 'Presentasi Beres, Handheld Nyala',
    n1: [
      'Mas Bagas muncul dengan wajah jauh lebih cerah daripada dua minggu lalu.',
      '"Bang! Sidang seminar beres mulus—dan konsol handheld jadulku ikutan jadi pahlawan penghilang stres!"',
    ],
    n2: [
      '"Anak kos sebelah sampai ikut antre main tebak skor tiap malam minggu."',
    ],
    choices: [
      {
        id: 'selamat_bagas',
        label: '"Mantap, Bagas! Jangan lupa istirahat cukup juga."',
        reply: ['"Siap Bang! Ini kutitipkan baterai sabuk ekstra dari teman kosan."'],
        effects: [{ type: 'giveItem', item: 'batteryBelt', amount: 2 }],
      },
      {
        id: 'tantang_skor',
        label: '"Kapan-kapan coba rekor modul di bengkel juga nggak kalah seru lho."',
        reply: ['"Hahaha siap! Nih kutambahi bonus uang jajan syukuran!"'],
        effects: [{ type: 'addMoney', amount: 20_000 }],
      },
    ],
    n4: [
      'Langkah cepat Mas Bagas di trotoar terdengar penuh semangat menuju kosannya.',
    ],
  },
  {
    id: 'ms_ningsih_sarung_debu',
    customerId: 'cust_ningsih',
    title: 'Sarung Kain Penutup Solder',
    n1: [
      'Bu Ningsih membentangkan sehelai kain katun bermotif kotak cokelat hangat di depan meja.',
      '"Ibu jahitkan penutup debu ukuran meja solder biar malam hari pas tutup nggak gampang berkarat."',
    ],
    n2: [
      '"Mesin jahit yang kemarin kau benarkan jahitannya rapat dan halus sekali sekarang."',
    ],
    choices: [
      {
        id: 'terima_kain',
        label: '"Ya ampun, rapi sekali jahitannya! Terima kasih banyak, Bu Ningsih."',
        reply: ['"Sama-sama, Nak. Ibu juga sisipkan dua kapasitor simpanan adik di belakang."'],
        effects: [{ type: 'giveItem', item: 'capacitor', amount: 2 }],
      },
      {
        id: 'rawat_terus',
        label: '"Kalau dinamo mesin jahit terasa agak berat lagi, langsung kabari saya."',
        reply: ['"Pasti! Doa Ibu selalu buat kelancaran bengkel tengah malam ini."'],
        effects: [{ type: 'addReputation', delta: 4 }],
      },
    ],
    n4: [
      'Kain penutup buatan Bu Ningsih membuat meja kerja terlihat jauh lebih terawat.',
    ],
  },
  {
    id: 'ms_hendrik_kaset_langka',
    customerId: 'cust_hendrik',
    title: 'Pita Chrome 1986 di Rak Belakang',
    n1: [
      'Om Hendrik memegang dua kotak kaset bening berpita cokelat tua.',
      '"Saya baru beres menyortir rak loteng. Tape deck yang kau servis kemarin memutar kaset ini tanpa satu kerutan!"',
    ],
    n2: [
      '"Di dalamnya ternyata rekaman pengamen kroncong gang ini dua puluh lima tahun lalu."',
    ],
    choices: [
      {
        id: 'puji_arsip_hendrik',
        label: '"Benda seperti ini pantas didengarkan bersama Pak Hendra juga, Om."',
        reply: ['"Ide bagus! Lain sore kutunjukkan ke beliau. Ini bonus uang kopi buatmu."'],
        effects: [{ type: 'addMoney', amount: 22_000 }],
      },
      {
        id: 'rawat_head',
        label: '"Pastikan head kaset sering dibersihkan kapas tipis supaya pita tua tetap awet."',
        reply: ['"Siap! Nih sekalian ada IC suara bagus dari koleksi bekas studio paman."'],
        effects: [{ type: 'giveItem', item: 'icChip', amount: 1 }],
      },
    ],
    n4: [
      'Om Hendrik memasukkan kaset antik ke saku jaket wolnya dengan senyum puas.',
    ],
  },
  {
    id: 'ms_tania_poster_baru',
    customerId: 'cust_tania',
    title: 'Palet Warna Neon & Amber',
    n1: [
      'Kak Tania menyandarkan tabung poster bergambar logo bengkel dengan tipografi piksel rapi.',
      '"Iseng bikin konsep poster kecil waktu istirahat dari deadline klien. Cocok nggak sama tema bengkelmu?"',
    ],
    n2: [
      '"Aku memperhatikan pantulan lampu meja dan papan namamu—ternyata komposisi warnanya sangat menenangkan."',
    ],
    choices: [
      {
        id: 'pasang_poster',
        label: '"Wah, keren banget garis desainnya! Pasti langsung kupajang!"',
        reply: ['"Hehe senang dengernya! Ambil juga gulungan timah tipis sisa maket ini."'],
        effects: [{ type: 'giveItem', item: 'solderTin', amount: 3 }],
      },
      {
        id: 'puji_detail_tania',
        label: '"Mata desainer memang paling peka lihat kerapian tata lampu konter."',
        reply: ['"Dan teknisi di sini nggak kalah perfeksionis! Nih tip apresiasi spesial."'],
        effects: [{ type: 'addReputation', delta: 4 }],
      },
    ],
    n4: [
      'Kak Tania melambaikan tangan ringan sambil kembali menenteng tas sketsanya menembus gerimis.',
    ],
  },
];

export const MICRO_STORIES: readonly MicroStoryMeta[] = SPECS.map((s) => ({
  id: s.id,
  customerId: s.customerId,
  entryNodeId: `${s.id}_1`,
  title: s.title,
}));

export const MICRO_STORY_DIALOGUES: Record<string, DialogueNode> = {};

for (const spec of SPECS) {
  const profile = getCustomerProfile(spec.customerId);
  const n1Id = `${spec.id}_1`;
  const n2Id = `${spec.id}_2`;
  const endId = `${spec.id}_end`;

  MICRO_STORY_DIALOGUES[n1Id] = {
    id: n1Id,
    speakerId: spec.customerId,
    speakerName: profile.name,
    speakerRole: profile.role,
    lines: spec.n1,
    next: n2Id,
  };

  MICRO_STORY_DIALOGUES[n2Id] = {
    id: n2Id,
    speakerId: spec.customerId,
    speakerName: profile.name,
    speakerRole: profile.role,
    lines: spec.n2,
    choices: spec.choices.map((ch) => {
      const replyId = `${spec.id}_r_${ch.id}`;
      MICRO_STORY_DIALOGUES[replyId] = {
        id: replyId,
        speakerId: spec.customerId,
        speakerName: profile.name,
        speakerRole: profile.role,
        lines: ch.reply,
        effects: [
          ...ch.effects,
          { type: 'unlockEvent', eventId: `micro_${spec.id}` },
        ],
        next: endId,
      };
      return {
        id: ch.id,
        label: ch.label,
        effects: [],
        next: replyId,
      };
    }),
  };

  MICRO_STORY_DIALOGUES[endId] = {
    id: endId,
    speakerId: spec.customerId,
    speakerName: profile.name,
    speakerRole: profile.role,
    lines: spec.n4,
  };
}
