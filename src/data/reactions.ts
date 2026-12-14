import { AmbienceTierId, CustomerTrait, ShopThemeId, WeatherType } from '../types/game';

export type ReactionTag =
  | `THEME:${ShopThemeId}`
  | `AMBIENCE:${AmbienceTierId}`
  | `WEATHER:${WeatherType}`
  | 'DECOR'
  | 'CAT_BAUT'
  | 'TAPE_PLAYING'
  | 'ETALASE_HEIRLOOM'
  | 'CRAFT_SHELF'
  | 'HIGH_FLOW'
  | 'SEASON_ACTIVE'
  | 'RESULT_GOOD'
  | 'RESULT_RECOVER';

export interface ContextualReaction {
  id: string;
  tags: readonly ReactionTag[];
  preferredTraits?: readonly CustomerTrait[];
  text: string;
}

/**
 * 156 komentar kontekstual pelanggan terhadap kondisi nyata toko
 * (tema, suasana, dekorasi, kaset, Baut, Etalase Pusaka, cuaca, & hasil perbaikan).
 */
export const CONTEXTUAL_REACTIONS: readonly ContextualReaction[] = [
  // THEME: AMBER_KLASIK (6)
  { id: 'rx_th_amber_1', tags: ['THEME:AMBER_KLASIK'], text: 'Lampu kuning bengkelmu ini bikin mata langsung pengin ngantuk, dalam artian nyaman ya.' },
  { id: 'rx_th_amber_2', tags: ['THEME:AMBER_KLASIK'], text: 'Warna amber begini persis bengkel pamanku dulu sebelum disulap jadi toko boba.' },
  { id: 'rx_th_amber_3', tags: ['THEME:AMBER_KLASIK'], text: 'Pencahayaan kuning hangat begini bikin komponen tua kelihatan lebih terhormat.' },
  { id: 'rx_th_amber_4', tags: ['THEME:AMBER_KLASIK'], text: 'Dari depan gang, etalase amber ini kelihatan seperti mercusuar buat barang elektronik tersesat.' },
  { id: 'rx_th_amber_5', tags: ['THEME:AMBER_KLASIK'], preferredTraits: ['NOSTALGIA'], text: 'Cahaya kuning begini mengingatkanku pada ruang kerja bapak jam sebelas malam.' },
  { id: 'rx_th_amber_6', tags: ['THEME:AMBER_KLASIK'], text: 'Adem banget lihat pendar lampu hangatmu di tengah aspal hitam basah.' },

  // THEME: NEON_BASAH (6)
  { id: 'rx_th_neon_1', tags: ['THEME:NEON_BASAH'], text: 'Kilau cyan di kaca depan bikin ruko kecil ini berasa kayak markas film tengah malam.' },
  { id: 'rx_th_neon_2', tags: ['THEME:NEON_BASAH'], text: 'Pantulan neon di genangan air depan pintu keren juga kalau difoto buat kartu pos.' },
  { id: 'rx_th_neon_3', tags: ['THEME:NEON_BASAH'], text: 'Warnanya dingin-segar tapi ruangannya tetap bikin betah berdiri di konter.' },
  { id: 'rx_th_neon_4', tags: ['THEME:NEON_BASAH'], preferredTraits: ['REWEL'], text: 'Lampu neonnya lumayan terang buat ngecek hasil solderan tanpa harus memicingkan mata.' },
  { id: 'rx_th_neon_5', tags: ['THEME:NEON_BASAH'], text: 'Dari kejauhan sudah kelihatan pendar toskanya—nggak mungkin nyasar lagi.' },
  { id: 'rx_th_neon_6', tags: ['THEME:NEON_BASAH'], text: 'Serasa mampir ke ruang kontrol radio di tengah hujan kota.' },

  // THEME: KAYU_HANGAT (6)
  { id: 'rx_th_kayu_1', tags: ['THEME:KAYU_HANGAT'], text: 'Aroma kayu dan solder ternyata nyambung juga ya, kayak bengkel campur kedai teh.' },
  { id: 'rx_th_kayu_2', tags: ['THEME:KAYU_HANGAT'], text: 'Meja dan rak kayu bikin komponen logam kecil kelihatan seperti barang kerajinan tangan.' },
  { id: 'rx_th_kayu_3', tags: ['THEME:KAYU_HANGAT'], preferredTraits: ['SANTAI'], text: 'Nuansanya kalem sekali, rasanya nggak buru-buru pulang walau hujan reda.' },
  { id: 'rx_th_kayu_4', tags: ['THEME:KAYU_HANGAT'], text: 'Konter bernuansa kayu tua begini kelihatan penuh cerita sebelum kita mulai ngobrol.' },
  { id: 'rx_th_kayu_5', tags: ['THEME:KAYU_HANGAT'], text: 'Rapi sekali tata kayunya; sekrup kecil pun kayak punya rumah masing-masing.' },
  { id: 'rx_th_kayu_6', tags: ['THEME:KAYU_HANGAT'], text: 'Hangat di mata, nggak bikin silau sama sekali waktu datang dari jalanan gelap.' },

  // THEME: LAB_RETRO (6)
  { id: 'rx_th_lab_1', tags: ['THEME:LAB_RETRO'], text: 'Masuk sini langsung berasa kayak masuk ruang praktikum elektro tahun sembilan puluhan.' },
  { id: 'rx_th_lab_2', tags: ['THEME:LAB_RETRO'], preferredTraits: ['TELITI'], text: 'Aura laboratoriumnya bikin yakin barangku diukur dengan presisi beneran.' },
  { id: 'rx_th_lab_3', tags: ['THEME:LAB_RETRO'], text: 'Tinggal tambah papan tulis penuh rumus kapasitor, lengkap sudah laboratorium rahasia gang.' },
  { id: 'rx_th_lab_4', tags: ['THEME:LAB_RETRO'], text: 'Pendar instrumen retro di belakang konter bikin menunggu terasa seperti tur museum.' },
  { id: 'rx_th_lab_5', tags: ['THEME:LAB_RETRO'], text: 'Kesan teknisnya kuat, tapi tetap terasa ramah begitu disambut dari balik kaca.' },
  { id: 'rx_th_lab_6', tags: ['THEME:LAB_RETRO'], text: 'Lampu indikator hijau-kuningnya punya wibawa tersendiri bagi barang rusak.' },

  // THEME: KEBUN_KECIL (6)
  { id: 'rx_th_kebun_1', tags: ['THEME:KEBUN_KECIL'], text: 'Lucu lihat tanaman hijau tumbuh berdampingan sama timah solder dan multitester.' },
  { id: 'rx_th_kebun_2', tags: ['THEME:KEBUN_KECIL'], preferredTraits: ['PEMALU'], text: 'Ada daun hijau di pojok konter begini bikin suasana mengobrol terasa jauh lebih santai.' },
  { id: 'rx_th_kebun_3', tags: ['THEME:KEBUN_KECIL'], text: 'Sejuk sekali udaranya di dalam—daunnya membantu mengimbangi hawa panas alat.' },
  { id: 'rx_th_kebun_4', tags: ['THEME:KEBUN_KECIL'], text: 'Rumah kecil buat tanaman dan elektronik tua, perpaduan yang jarang kepikiran.' },
  { id: 'rx_th_kebun_5', tags: ['THEME:KEBUN_KECIL'], text: 'Pot-pot hijau di sudut jendela bikin bengkel terasa bernapas.' },
  { id: 'rx_th_kebun_6', tags: ['THEME:KEBUN_KECIL'], text: 'Kalau barangku ikut subur menyala lagi setelah menginap di sini, aku nggak heran.' },

  // THEME: PANGGUNG_LOFI (6)
  { id: 'rx_th_lofi_1', tags: ['THEME:PANGGUNG_LOFI'], text: 'Suasananya mirip studio rekaman rumahan yang isinya kaset langka semua!' },
  { id: 'rx_th_lofi_2', tags: ['THEME:PANGGUNG_LOFI'], preferredTraits: ['DERMAWAN'], text: 'Atmosfernya artistik sekali; saya rela menunggu sambil menikmati suasana audio bengkel ini.' },
  { id: 'rx_th_lofi_3', tags: ['THEME:PANGGUNG_LOFI'], text: 'Lampu ungu-oranye panggung lo-fi di konter ini bikin jam dua pagi terasa sinematik.' },
  { id: 'rx_th_lofi_4', tags: ['THEME:PANGGUNG_LOFI'], text: 'Kalau bengkel ini buka acara akustik sebulan sekali di teras, pasti gang ramai.' },
  { id: 'rx_th_lofi_5', tags: ['THEME:PANGGUNG_LOFI'], text: 'Pendar lampunya lembut banget di mata sehabis menatap layar seharian.' },
  { id: 'rx_th_lofi_6', tags: ['THEME:PANGGUNG_LOFI'], text: 'Estetik sekali tata lampunya—radio bututku saja mendadak kelihatan klasik.' },

  // AMBIENCE TIERS (30: 6 per tier)
  { id: 'rx_amb_cold_1', tags: ['AMBIENCE:DINGIN'], text: 'Agak lengang dan dingin suasananya malam ini ya; syukur lampu kerjamu masih menyala.' },
  { id: 'rx_amb_cold_2', tags: ['AMBIENCE:DINGIN'], text: 'Masih sepi sekali konternya—nanti kalau dipasang radio atau dekorasi kecil pasti makin hidup.' },
  { id: 'rx_amb_cold_3', tags: ['AMBIENCE:DINGIN'], text: 'Hawa hujan masuk lewat sela pintu; pelan-pelan diramaikan sudut tokonya ya.' },
  { id: 'rx_amb_cold_4', tags: ['AMBIENCE:DINGIN'], text: 'Masih polos banget tokonya, khas bengkel yang fokus utamanya murni kerja.' },
  { id: 'rx_amb_cold_5', tags: ['AMBIENCE:DINGIN'], text: 'Lumayan sejuk di dalam—semoga teh panas di meja bisa menemaninya.' },
  { id: 'rx_amb_cold_6', tags: ['AMBIENCE:DINGIN'], text: 'Cahayanya cukup fungsional; barang tetap aman dikerjakan walau belum ramai hiasan.' },

  { id: 'rx_amb_cool_1', tags: ['AMBIENCE:SEJUK'], text: 'Bengkelnya mulai punya karakter hangat sendiri, enak buat mampir sepuluh menit.' },
  { id: 'rx_amb_cool_2', tags: ['AMBIENCE:SEJUK'], text: 'Lumayan teduh suasana malam ini, pas buat duduk menunggu pemeriksaan awal.' },
  { id: 'rx_amb_cool_3', tags: ['AMBIENCE:SEJUK'], text: 'Kelihatannya mulai tertata sedikit demi sedikit dibanding awal buka dulu.' },
  { id: 'rx_amb_cool_4', tags: ['AMBIENCE:SEJUK'], text: 'Udara sejuknya pas, nggak terlalu pengap meski solder menyala dari tadi.' },
  { id: 'rx_amb_cool_5', tags: ['AMBIENCE:SEJUK'], text: 'Konternya tenang sekali; suara ketikan alat dan rintik hujan terdengar pas.' },
  { id: 'rx_amb_cool_6', tags: ['AMBIENCE:SEJUK'], text: 'Tempat yang sederhana tapi terasa terawat dan aman buat menitipkan barang kesayangan.' },

  { id: 'rx_amb_warm_1', tags: ['AMBIENCE:HANGAT'], text: 'Begitu buka pintu langsung kerasa hangatnya ruko ini—beda sama angin gang di luar.' },
  { id: 'rx_amb_warm_2', tags: ['AMBIENCE:HANGAT'], text: 'Suasananya enak banget; betah rasanya melihat proses bongkar pasang barang lama.' },
  { id: 'rx_amb_warm_3', tags: ['AMBIENCE:HANGAT'], text: 'Cahaya konternya pas hangatnya, membuat barang tua serasa pulang ke tempat yang tepat.' },
  { id: 'rx_amb_warm_4', tags: ['AMBIENCE:HANGAT'], text: 'Entah kenapa datang ke sini jam sebelas malam terasa lebih ramah daripada siang bolong.' },
  { id: 'rx_amb_warm_5', tags: ['AMBIENCE:HANGAT'], text: 'Bau kopi, timah, dan suasana hujan di luar bikin bengkel ini terasa hidup sekali.' },
  { id: 'rx_amb_warm_6', tags: ['AMBIENCE:HANGAT'], preferredTraits: ['TUKANG_CERITA'], text: 'Kalau suasananya sehangat ini, bawaannya pengin cerita soal barang ini sampai tuntas.' },

  { id: 'rx_amb_cozy_1', tags: ['AMBIENCE:NYAMAN'], text: 'Wah, nyaman sekali suasana bengkelmu malam ini! Serasa ruang tamu kedua bagi tetangga.' },
  { id: 'rx_amb_cozy_2', tags: ['AMBIENCE:NYAMAN'], text: 'Semua elemen toko ini—lampu, musik, rak pajangan—menyatu tenang tanpa terasa berisik.' },
  { id: 'rx_amb_cozy_3', tags: ['AMBIENCE:NYAMAN'], text: 'Jujur, kadang aku mencari alasan barang rusak biar punya kesempatan mampir sebentar ke sini.' },
  { id: 'rx_amb_cozy_4', tags: ['AMBIENCE:NYAMAN'], text: 'Orang di kedai seberang sampai bilang lampu kontermu itu bagian paling menenangkan di gang.' },
  { id: 'rx_amb_cozy_5', tags: ['AMBIENCE:NYAMAN'], text: 'Hujan di luar deras tapi di dalam sini rasanya waktu berjalan lebih ramah.' },
  { id: 'rx_amb_cozy_6', tags: ['AMBIENCE:NYAMAN'], text: 'Tenang, bersih, dan hangat—kombinasi langka untuk bengkel yang buka sampai pukul tiga.' },

  { id: 'rx_amb_leg_1', tags: ['AMBIENCE:LEGENDARIS'], text: 'Suasana bengkelmu malam ini luar biasa—pantas satu gang menyebut tempat ini bengkel berjiwa!' },
  { id: 'rx_amb_leg_2', tags: ['AMBIENCE:LEGENDARIS'], text: 'Masuk ke sini rasanya seperti masuk halaman terakhir buku cerita yang paling hangat.' },
  { id: 'rx_amb_leg_3', tags: ['AMBIENCE:LEGENDARIS'], text: 'Cahaya etalase, alunan nada, dan sudut raknya membuat waktu seolah berhenti sejenak.' },
  { id: 'rx_amb_leg_4', tags: ['AMBIENCE:LEGENDARIS'], text: 'Kalau ada penghargaan bengkel paling bikin betah se-kota, konter kecilmu ini pemenangnya.' },
  { id: 'rx_amb_leg_5', tags: ['AMBIENCE:LEGENDARIS'], text: 'Setiap detail di ruangan ini terasa punya tempat dan kenangan—luar biasa nyaman.' },
  { id: 'rx_amb_leg_6', tags: ['AMBIENCE:LEGENDARIS'], text: 'Serius, rasanya barang rusakku saja ikut tenang begitu diletakkan di konter ini.' },

  // WEATHER (24: 8 per weather)
  { id: 'rx_wt_driz_1', tags: ['WEATHER:DRIZZLE'], text: 'Gerimis tipis di luar bikin bunyi bel pintumu terdengar makin jernih.' },
  { id: 'rx_wt_driz_2', tags: ['WEATHER:DRIZZLE'], text: 'Untung cuma gerimis; bawa perangkat elektronik jalan kaki masih aman terbungkus plastik.' },
  { id: 'rx_wt_driz_3', tags: ['WEATHER:DRIZZLE'], text: 'Bau tanah basah malam ini enak sekali menemani langkah menuju bengkel.' },
  { id: 'rx_wt_driz_4', tags: ['WEATHER:DRIZZLE'], text: 'Gerimis tanggung begini memang paling pas diisi servis ringan sambil ngobrol.' },
  { id: 'rx_wt_driz_5', tags: ['WEATHER:DRIZZLE'], text: 'Jalan gang licin-licin sedikit, tapi cahaya etalase kelihatan jelas memantul.' },
  { id: 'rx_wt_driz_6', tags: ['WEATHER:DRIZZLE'], text: 'Malam gerimis tenang seperti ini rasanya semua warga lebih santai.' },
  { id: 'rx_wt_driz_7', tags: ['WEATHER:DRIZZLE'], text: 'Rintiknya hampir tidak terdengar di dalam, kecuali di talang seng samping pintu.' },
  { id: 'rx_wt_driz_8', tags: ['WEATHER:DRIZZLE'], text: 'Cuma kena titik gerimis dua-tiga tetes di jalan—perangkat tetap kering.' },

  { id: 'rx_wt_rain_1', tags: ['WEATHER:HEAVY_RAIN'], text: 'Hujan deras di luar mengetuk seng keras sekali! Lega rasanya sampai di bengkel kering.' },
  { id: 'rx_wt_rain_2', tags: ['WEATHER:HEAVY_RAIN'], text: 'Maaf ya lantai terasnya agak basah karena payungku baru dilipat di depan pintu.' },
  { id: 'rx_wt_rain_3', tags: ['WEATHER:HEAVY_RAIN'], text: 'Air got depan gang hampir penuh, tapi lampu bengkelmu kelihatan terang dari jauh.' },
  { id: 'rx_wt_rain_4', tags: ['WEATHER:HEAVY_RAIN'], text: 'Bungkus kantong berlapis tiga demi melindungi barang ini menembus hujan lebat.' },
  { id: 'rx_wt_rain_5', tags: ['WEATHER:HEAVY_RAIN'], text: 'Suara hujan lebat begini membuat ruang kerja kecilmu terasa seperti benteng aman.' },
  { id: 'rx_wt_rain_6', tags: ['WEATHER:HEAVY_RAIN'], text: 'Hujan deras tengah malam memang sahabat terbaik lampu neon bengkel.' },
  { id: 'rx_wt_rain_7', tags: ['WEATHER:HEAVY_RAIN'], text: 'Syukur bengkel tetap buka malam-malam begini di tengah hujan besar.' },
  { id: 'rx_wt_rain_8', tags: ['WEATHER:HEAVY_RAIN'], text: 'Jaket boleh basah sedikit asal mesin tua ini selamat sampai mejamu.' },

  { id: 'rx_wt_storm_1', tags: ['WEATHER:THUNDERSTORM'], text: 'Barusan petir menyambar agak dekat! Jantungku sempat ikut loncat bersama sekering rumah.' },
  { id: 'rx_wt_storm_2', tags: ['WEATHER:THUNDERSTORM'], text: 'Badai petir begini pasti banyak tegangan listrik naik-turun—hati-hati dengan travo ya!' },
  { id: 'rx_wt_storm_3', tags: ['WEATHER:THUNDERSTORM'], text: 'Lampu jalan sempat redup dua detik waktu aku belok gang karena kilat barusan.' },
  { id: 'rx_wt_storm_4', tags: ['WEATHER:THUNDERSTORM'], text: 'Angin badainya kencang sekali; syukur papan nama Midnight Solder masih anteng menyala.' },
  { id: 'rx_wt_storm_5', tags: ['WEATHER:THUNDERSTORM'], text: 'Kalau listrik gang berkedip lagi malam ini, siap-siap sakelar cadangan di meja ya.' },
  { id: 'rx_wt_storm_6', tags: ['WEATHER:THUNDERSTORM'], text: 'Nekat menerobos guntur karena barang ini butuh pertolongan segera!' },
  { id: 'rx_wt_storm_7', tags: ['WEATHER:THUNDERSTORM'], text: 'Bunyi gemuruh di luar bikin suara kaset dan solder di dalam terasa makin hangat.' },
  { id: 'rx_wt_storm_8', tags: ['WEATHER:THUNDERSTORM'], text: 'Kilatnya terang sekali di balik kaca jendela—semoga meteran toko baik-baik saja.' },

  // DECOR (15)
  { id: 'rx_dec_1', tags: ['DECOR'], text: 'Hiasan di sudut dindingmu itu lucu deh—nambah nyawa di antara kotak obeng dan kabel.' },
  { id: 'rx_dec_2', tags: ['DECOR'], text: 'Baru sadar ada pajangan baru di rak samping! Bikin konter kelihatan makin niat.' },
  { id: 'rx_dec_3', tags: ['DECOR'], text: 'Bengkel lain biasanya cuma penuh debu, di sini penuh detail manis yang nggak terduga.' },
  { id: 'rx_dec_4', tags: ['DECOR'], text: 'Tata pajanganmu rapi banget; nggak kelihatan sempit walau banyak benda kolektibel.' },
  { id: 'rx_dec_5', tags: ['DECOR'], text: 'Lampu kecil dan hiasan etalase itu membuat ruangan kecil ini punya cerita.' },
  { id: 'rx_dec_6', tags: ['DECOR'], text: 'Suka sekali sama sentuhan pribadimu di sudut-sudut konter.' },
  { id: 'rx_dec_7', tags: ['DECOR'], text: 'Anak-anak gang pasti suka melongok dari kaca melihat dekorasi di dalam sini.' },
  { id: 'rx_dec_8', tags: ['DECOR'], text: 'Detail dekorasinya kecil tapi efek nyamannya langsung terasa saat mengantre.' },
  { id: 'rx_dec_9', tags: ['DECOR'], text: 'Kelihatannya makin hari bengkel ini makin mirip rumah kedua yang dirawat dengan sabar.' },
  { id: 'rx_dec_10', tags: ['DECOR'], text: 'Benda pajangan di meja samping itu unik—dapet dari lapak sore mana tuh?' },
  { id: 'rx_dec_11', tags: ['DECOR'], text: 'Kombinasi dekorasinya serasi dengan cahaya lampu meja kerjamu.' },
  { id: 'rx_dec_12', tags: ['DECOR'], text: 'Aku hampir lupa mau mengeluhkan barang rusak karena keburu kagum lihat rak hiasanmu.' },
  { id: 'rx_dec_13', tags: ['DECOR'], text: 'Ada barang hiasan yang kelihatan seperti rakitan tangan sendiri—keren!' },
  { id: 'rx_dec_14', tags: ['DECOR'], text: 'Hiasannya membuat suasana menunggu serasa bukan di tempat servis sama sekali.' },
  { id: 'rx_dec_15', tags: ['DECOR'], text: 'Sudut jendela yang tertata rapi selalu jadi pertanda teknisi yang telaten.' },

  // CAT_BAUT (15)
  { id: 'rx_cat_1', tags: ['CAT_BAUT'], text: 'Eh, Si Baut kelihatan sibuk mengawasi konter lagi malam ini!' },
  { id: 'rx_cat_2', tags: ['CAT_BAUT'], text: 'Mandor kucingnya anteng sekali—kayaknya dia tahu barang pelanggan aman di sini.' },
  { id: 'rx_cat_3', tags: ['CAT_BAUT'], text: 'Baut menatap tas bawaanku dengan penuh rasa ingin tahu. Aman, isinya bukan ikan.' },
  { id: 'rx_cat_4', tags: ['CAT_BAUT'], text: 'Suara dengkuran Baut di konter itu efek penenang paling ampuh buat pelanggan cemas.' },
  { id: 'rx_cat_5', tags: ['CAT_BAUT'], text: 'Bulunya makin bersih aja, kayaknya dimanja terus sama yang punya bengkel ya.' },
  { id: 'rx_cat_6', tags: ['CAT_BAUT'], text: 'Kalau Baut tidur melingkar dekat lampu hangat, berarti bengkel sedang damai sentosa.' },
  { id: 'rx_cat_7', tags: ['CAT_BAUT'], text: 'Tadi dari balik kaca lihat Baut memantau hujan sambil menggoyang ekor pelan.' },
  { id: 'rx_cat_8', tags: ['CAT_BAUT'], text: 'Kucing bengkel yang tidak takut suara solder itu langka lho—Baut memang berkelas.' },
  { id: 'rx_cat_9', tags: ['CAT_BAUT'], text: 'Boleh sapa Baut sebentar sebelum membongkar barangku? Tanganku nggak bawa kotoran kok.' },
  { id: 'rx_cat_10', tags: ['CAT_BAUT'], text: 'Tebakanku, Baut sebentar lagi menilai hasil solderan lebih teliti dari multimeter.' },
  { id: 'rx_cat_11', tags: ['CAT_BAUT'], text: 'Kelihatannya Baut nyaman banget sama suhu ruangan malam ini.' },
  { id: 'rx_cat_12', tags: ['CAT_BAUT'], text: 'Dia pernah coba mengunyah kabel jumper nggak sih? Ekspresinya mencurigakan tapi imut.' },
  { id: 'rx_cat_13', tags: ['CAT_BAUT'], text: 'Kehadiran Si Baut membuat antrean malam terasa dua kali lebih santai.' },
  { id: 'rx_cat_14', tags: ['CAT_BAUT'], text: 'Lihat dia meluruskan kaki sambil menguap—standar kenyamanan di sini tinggi!' },
  { id: 'rx_cat_15', tags: ['CAT_BAUT'], text: 'Salam untuk kepala pengawas bengkel berkumis yang sedang bertugas di konter.' },

  // TAPE_PLAYING (12)
  { id: 'rx_tape_1', tags: ['TAPE_PLAYING'], text: 'Eh, kaset apa nih yang lagi diputar? Alunannya enak banget nemenin hujan.' },
  { id: 'rx_tape_2', tags: ['TAPE_PLAYING'], text: 'Nada pita kasetmu lembut sekali; pas banget dengan tempo kota setelah jam sepuluh.' },
  { id: 'rx_tape_3', tags: ['TAPE_PLAYING'], text: 'Lagu lo-fi dari deck kecilmu itu bikin penat pulang kerja langsung luntur.' },
  { id: 'rx_tape_4', tags: ['TAPE_PLAYING'], text: 'Suara sedikit desis pita kaset analog begini justru terasa hangat dan tulus.' },
  { id: 'rx_tape_5', tags: ['TAPE_PLAYING'], text: 'Pilihan musiknya pas malam ini—nggak terlalu berisik tapi mengisi keheningan.' },
  { id: 'rx_tape_6', tags: ['TAPE_PLAYING'], text: 'Kalau kasetnya diputar berulang sampai subuh juga aku nggak keberatan mendengarnya.' },
  { id: 'rx_tape_7', tags: ['TAPE_PLAYING'], text: 'Asyik banget iramanya; apakah ini kaset racikan sendiri di studio pita?' },
  { id: 'rx_tape_8', tags: ['TAPE_PLAYING'], text: 'Ketukan drum pelannya sinkron sama jatuhnya air dari talang depan.' },
  { id: 'rx_tape_9', tags: ['TAPE_PLAYING'], text: 'Bengkel yang punya selera musik sebagus ini biasanya tangannya juga halus menyolder.' },
  { id: 'rx_tape_10', tags: ['TAPE_PLAYING'], text: 'Bolehkah kapan-kapan dengar lebih dekat kode kaset lo-fi yang sedang jalan ini?' },
  { id: 'rx_tape_11', tags: ['TAPE_PLAYING'], text: 'Irama akordnya bikin suasana serah terima terasa seperti adegan film tenang.' },
  { id: 'rx_tape_12', tags: ['TAPE_PLAYING'], text: 'Mendengarkan kasetmu di sini membuat lupa sejenak betapa macetnya jalan sore tadi.' },

  // ETALASE_HEIRLOOM (12)
  { id: 'rx_hrl_1', tags: ['ETALASE_HEIRLOOM'], text: 'Etalase Pusaka di samping itu bikin melongo—barang bersejarah masih ada yang memugar ya!' },
  { id: 'rx_hrl_2', tags: ['ETALASE_HEIRLOOM'], text: 'Lampu sorot ke benda Pusaka di rak etalase membuat toko ini terasa seperti galeri gang.' },
  { id: 'rx_hrl_3', tags: ['ETALASE_HEIRLOOM'], text: 'Kelihatan sekali telatennya proses pemugaran benda di lemari kaca itu.' },
  { id: 'rx_hrl_4', tags: ['ETALASE_HEIRLOOM'], text: 'Barang klasik di etalase itu dulu punya suara atau cerita yang mahal banget pasti.' },
  { id: 'rx_hrl_5', tags: ['ETALASE_HEIRLOOM'], text: 'Setiap lewat depan ruko, mataku selalu tertuju ke pajangan Pusaka yang makin bersinar.' },
  { id: 'rx_hrl_6', tags: ['ETALASE_HEIRLOOM'], text: 'Mengagumkan lihat besi tua bisa pelan-pelan berkilau lagi di etalase itu.' },
  { id: 'rx_hrl_7', tags: ['ETALASE_HEIRLOOM'], text: 'Merawat Pusaka tahap demi tahap butuh kesabaran yang jarang dimiliki bengkel modern.' },
  { id: 'rx_hrl_8', tags: ['ETALASE_HEIRLOOM'], text: 'Barang antiknya tampil gagah sekali di balik kaca etalase!' },
  { id: 'rx_hrl_9', tags: ['ETALASE_HEIRLOOM'], text: 'Kalau proyek pemugaran di etalase itu selesai penuh, warga sekitar pasti senang melihatnya.' },
  { id: 'rx_hrl_10', tags: ['ETALASE_HEIRLOOM'], text: 'Pajangan Pusaka itu seperti bukti hidup bahwa yang tua masih pantas dirawat.' },
  { id: 'rx_hrl_11', tags: ['ETALASE_HEIRLOOM'], text: 'Suka sekali lihat perubahan benda klasik itu dari minggu ke minggu.' },
  { id: 'rx_hrl_12', tags: ['ETALASE_HEIRLOOM'], text: 'Nggak heran barangku pun kupercayakan ke sini kalau melihat etalasemu sebagus itu.' },

  // PREV RESULT (15)
  { id: 'rx_res_good_1', tags: ['RESULT_GOOD'], text: 'Dengar-dengar perbaikanmu barusan hasilnya kinclong banget ya? Keren!' },
  { id: 'rx_res_good_2', tags: ['RESULT_GOOD'], text: 'Tadi papasan sama pelanggan sebelumnya—katanya alatnya langsung nyala halus!' },
  { id: 'rx_res_good_3', tags: ['RESULT_GOOD'], text: 'Reputasimu malam ini lagi mantap; antrean di luar semua percaya tanganmu.' },
  { id: 'rx_res_good_4', tags: ['RESULT_GOOD'], text: 'Kelihatannya kamu lagi masuk irama terbaik malam ini; teruskan pelan-pelan!' },
  { id: 'rx_res_good_5', tags: ['RESULT_GOOD'], text: 'Dari senyum orang yang keluar pintu barusan, aku optimis barangku juga bernasib bagus.' },
  { id: 'rx_res_good_6', tags: ['RESULT_GOOD'], text: 'Meja kerjamu kelihatan bersih dan sigap malam ini—tanda perbaikan sebelumnya mulus.' },
  { id: 'rx_res_good_7', tags: ['RESULT_GOOD'], text: 'Pantas bel pintumu nggak berhenti; pelanggan sebelumnya memuji rapi sambunganmu.' },
  { id: 'rx_res_good_8', tags: ['RESULT_GOOD'], text: 'Energi malam ini tenang tapi tajam; cocok buat menaklukkan mesin rewel.' },
  { id: 'rx_res_rec_1', tags: ['RESULT_RECOVER'], text: 'Pelan-pelan saja ya, habis mesin bandel tadi—jangan dipaksa kalau Fokus menipis.' },
  { id: 'rx_res_rec_2', tags: ['RESULT_RECOVER'], text: 'Namanya barang tua memang kadang bikin kejutan di meja. Nggak apa-apa, tarik napas dulu.' },
  { id: 'rx_res_rec_3', tags: ['RESULT_RECOVER'], text: 'Kalau butuh minum teh atau kopi dulu sebelum lanjut ke barangku, santai saja!' },
  { id: 'rx_res_rec_4', tags: ['RESULT_RECOVER'], text: 'Tadi sempat dengar percikan kecil ya? Tenang, barang elektronik tua memang suka drama.' },
  { id: 'rx_res_rec_5', tags: ['RESULT_RECOVER'], text: 'Nggak usah terburu-buru dengan barangku; yang penting teliti dan santai.' },
  { id: 'rx_res_rec_6', tags: ['RESULT_RECOVER'], text: 'Sesekali meleset itu wajar; bengkel ini tetap jauh lebih bisa diandalkan daripada buang beli baru.' },
  { id: 'rx_res_rec_7', tags: ['RESULT_RECOVER'], text: 'Ambil jeda dua detik, seduh air hangat—mesin pun tahu kapan teknisi sedang sabar.' },

  // CRAFT SHELF / RAK PAJANGAN (6)
  { id: 'rx_craft_1', tags: ['CRAFT_SHELF'], text: 'Benda rakitan kecil di rak depan itu bikinanku sendiri? Detail kabelnya lucu banget!' },
  { id: 'rx_craft_2', tags: ['CRAFT_SHELF'], text: 'Rak pajanganmu mulai kelihatan seperti pameran penemuan kecil di pojok kota.' },
  { id: 'rx_craft_3', tags: ['CRAFT_SHELF'], preferredTraits: ['SANTAI'], text: 'Gadget mungil dari komponen bekas di konter itu membuktikan nggak semua sisa harus dibuang.' },
  { id: 'rx_craft_4', tags: ['CRAFT_SHELF'], text: 'Kalau ada yang cocok di kantong sebelum pulang, boleh juga nanti kuangkut satu dari rak pajangan.' },
  { id: 'rx_craft_5', tags: ['CRAFT_SHELF'], text: 'Lampu indikator karya rakitanmu di sebelah kasir kerlap-kerlipnya adem di mata.' },
  { id: 'rx_craft_6', tags: ['CRAFT_SHELF'], text: 'Kreatif juga memanfaatkan barang kanibalan jadi pernak-pernik hidup di atas meja konter.' },

  // HIGH FLOW (6)
  { id: 'rx_flow_1', tags: ['HIGH_FLOW'], text: 'Wah, tanganmu lagi nyetel banget malam ini ya? Dari luar saja kelihatan ritmenya rapi.' },
  { id: 'rx_flow_2', tags: ['HIGH_FLOW'], text: 'Lampu mejamu rasanya ikut hangat pas kamu lagi fokus beruntun begini.' },
  { id: 'rx_flow_3', tags: ['HIGH_FLOW'], preferredTraits: ['REWEL'], text: 'Tipe kerja yang tenang begini yang bikin pelanggan cerewet sekalipun jadi diam mempercayakan barangnya.' },
  { id: 'rx_flow_4', tags: ['HIGH_FLOW'], text: 'Lihat cara pegang soldermu malam ini, kayak musisi yang hafal semua kunci gitarnya.' },
  { id: 'rx_flow_5', tags: ['HIGH_FLOW'], text: 'Aliran kerjamu mulus sekali—semoga barangku ikut ketularan hoki solder sempurna.' },
  { id: 'rx_flow_6', tags: ['HIGH_FLOW'], text: 'Servis beruntun tanpa panik di tengah hujan begini memang keahlian bengkel jam malam.' },

  // SEASON ACTIVE (6)
  { id: 'rx_season_1', tags: ['SEASON_ACTIVE'], text: 'Minggu ini suasana gang memang lagi terasa beda ya; banyak orang keluar rumah walau gerimis.' },
  { id: 'rx_season_2', tags: ['SEASON_ACTIVE'], preferredTraits: ['NOSTALGIA'], text: 'Musim-musim begini barang lama di gudang sering dikeluarin lagi—dan ujungnya mampir ke mejamu.' },
  { id: 'rx_season_3', tags: ['SEASON_ACTIVE'], text: 'Dari ujung gang sudah terasa ramainya acara pekan ini, untung bengkelmu tetap buka buat darurat.' },
  { id: 'rx_season_4', tags: ['SEASON_ACTIVE'], text: 'Kalau bukan karena musim gang minggu ini, mungkin radio jadulku nggak bakal turun dari lemari.' },
  { id: 'rx_season_5', tags: ['SEASON_ACTIVE'], text: 'Warga pada sibuk berbenah sepanjang pekan; suara dengung solder di sini jadi penanda malam aman.' },
  { id: 'rx_season_6', tags: ['SEASON_ACTIVE'], text: 'Cuaca dan musim boleh berubah-ubah tiap pekan, tapi bau kopi hangat di bengkelmu selalu sama.' },
];

export function validateReactionsRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (CONTEXTUAL_REACTIONS.length < 150) {
    errors.push(
      `Minimal 150 komentar kontekstual diperlukan, saat ini ${CONTEXTUAL_REACTIONS.length}.`
    );
  }
  const seen = new Set<string>();
  for (const r of CONTEXTUAL_REACTIONS) {
    if (seen.has(r.id)) errors.push(`ID reaksi duplikat: ${r.id}`);
    seen.add(r.id);
    if (!r.text.trim()) errors.push(`Reaksi ${r.id} memiliki teks kosong.`);
    if (r.tags.length === 0) errors.push(`Reaksi ${r.id} tidak memiliki tag.`);
  }
  return { valid: errors.length === 0, errors };
}
