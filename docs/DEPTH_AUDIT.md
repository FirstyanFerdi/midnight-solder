# Audit Kedalaman Sistem — Midnight Solder (Fase 10)

Dokumen ini memetakan tingkat kedalaman seluruh sistem game sebelum (Baseline `v1.4`) dan target sesudah **Fase 10 — Deepening Pass (`v1.5`)**. Skala penilaian `1–5`:
- **Kemahiran**: ruang tumbuh skill pemain dan keputusan taktis bermakna.
- **Sinergi**: seberapa kuat keluaran sistem memengaruhi dan menerima pengaruh sistem lain.
- **Umpan Balik (*Juice*)**: kejelasan respons visual, audio, taktil, dan pesan teks.
- **Variasi / Kejutan**: keragaman situasi dan keunikan antar malam.

> Sistem dengan skor **`<= 2`** di aspek mana pun ditandai sebagai **[PRIORITAS]** pada baseline untuk diangkat di Fase 10 (*Deepening Pass*).

---

## 1. Matriks Baseline (v1.4)

| # | Sistem | Kemahiran | Sinergi | Juice | Variasi | Prioritas (`<= 2`) & Akar Masalah Baseline | Solusi Pendalaman di Fase 10 (M1–M12) |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| 1 | **17 Modul Mini-Game Meja Kerja** | 3 | 3 | 3 | 4 | Cukup variatif lewat `VarietyDirector`, tetapi belum ada modifikasi gaya main aktif, combo antar-modul dalam satu perangkat, maupun tantangan bonus berisiko nol penalti. | **Penguasaan 1–5**, **36+ Teknik** (3 per 12 modul utama), **Momentum** lintas modul (`1.0×–1.3×`), **Gas Terus** (`<=10d`, `+5%` cap 100), **Varian Rahasia**, **Sorotan Harian**, & audit via **Feel Lab (`?feel=1`)**. |
| 2 | **Aliran (*Flow Combo*) & Tantangan Opsional** | 3 | 3 | 4 | 3 | Aliran menaikkan tip dan lapisan musik, namun belum terhubung ke kondisi toko atau Papan Target. | Aliran menjadi penyumbang berbatas pada **Suasana Toko**; Tantangan terintegrasi ke **Papan Target** & **Tangga Teknisi**. |
| 3 | **Wawancara Gejala & Inspeksi** | 3 | 3 | 3 | **2** | **[PRIORITAS Variasi]** Jawaban wawancara & kalimat serah terima cepat terasa berulang bagi pemain lama; panel inspeksi cukup padat untuk veteran. | **TemplateText** (`>= 1000` kombinasi berdasar kepribadian/cuaca/tema), ringkasan Inspeksi mode veteran, serta pratinjau skor Q sebelum Uji Nyala. |
| 4 | **Pasar Komponen, Koran & Pasar Loak** | **2** | 3 | 3 | 3 | **[PRIORITAS Kemahiran]** Harga berfluktuasi setiap 2 hari, namun pemain hanya melihat perubahan hari ini tanpa konteks tren historis untuk menentukan kapan menyimpan atau memborong. | Tambah **sparkline tren harga 7 hari** dan **Tips Pasar** pedagang di Koran Morning Prep agar strategi belanja lebih terbaca. |
| 5 | **Bangku Proyek (Rakitan) & Rak Pajangan** | 3 | 3 | 3 | 3 | Rakitan berdiri cukup terpisah dari identitas gaya bengkel maupun Suasana toko. | Rakitan di **Rak Pajangan** menyumbang ke **Suasana Toko** dan bersinergi dengan **Gaya Pengrajin** (`WORKSHOP_STYLE`). |
| 6 | **Pesanan Khusus (*Commission*)** | 4 | 3 | 3 | 4 | Alur Rancang sudah dalam, tetapi belum mendapat dukungan jalur build khusus maupun komentar dunia. | Sinergi langsung dengan **Gaya Pengrajin** & **Warga Tetap**, serta pemantauan lewat **Buku Teknisi**. |
| 7 | **Mixtape Maker & `MusicEngine`** | 4 | **2** | 4 | 3 | **[PRIORITAS Sinergi]** Kaset buatan hanya memengaruhi selera hadiah karakter utama & sedikit pujian acak, belum terhubung ke tema/cuaca bengkel secara menyeluruh. | Prefiks baru **`MSTAPE-`** (+ kompatibilitas `KKTAPE-`), kecocokan **Kaset × Cuaca/Jam/Tema** menyumbang **Suasana Toko**, track spesial tingkat **Nyaman**, dan komentar pelanggan dari `reactions.ts`. |
| 8 | **Kotak Surat & Kartu Pos** | **2** | 3 | 3 | 3 | **[PRIORITAS Kemahiran]** Lebih banyak berfungsi pasif dengan variasi surat musiman/warga yang mulai terasa setelah hari ke-20. | Tambah **+60 surat baru** (termasuk surat **Warga Tetap**, reaksi Suasana/Tema, dan tindak lanjut **Momen Bersama**). |
| 9 | **Restorasi Pusaka & Etalase Konter** | 3 | **2** | 4 | 3 | **[PRIORITAS Sinergi]** Pusaka di Etalase belum memengaruhi gaya bermain mekanik mini-game ataupun mengundang komentar spesifik pelanggan. | Pusaka di Etalase menyumbang **Suasana Toko**, setiap Pusaka **ISTIMEWA** membuka **Teknik Warisan** unik, terhubung ke **Gaya Restorator**, dan memicu komentar pelanggan/radio. |
| 10 | **Malam Lain (24 Skenario) & Shift Harian** | 4 | 3 | 3 | 4 | Berjalan baik terpisah; prefiks share Shift Harian masih memakai nama lama (`KK-`). | Rebrand kode **`MS-`** (terima `KK-` lama) & integrasi progres ke **Buku Teknisi** serta **Tangga Teknisi**. |
| 11 | **Hantu Rekor & Ruang Latihan** | 4 | **2** | 3 | 3 | **[PRIORITAS Sinergi]** Rekor & Ruang Latihan belum memberi penghargaan progresif lintas sistem atau rotasi fokus harian. | Kunci & kode baru **`MSG1:`** (impor `KKG1:`/`KORSLET_GHOST_FILE` lama aman), **Varian Rahasia** otomatis masuk Ruang Latihan, serta **Modul Sorotan Harian**. |
| 12 | **Kejadian Malam (*EventDirector*)** | **2** | **2** | 3 | 3 | **[PRIORITAS Kemahiran & Sinergi]** Peluang dan isi kejadian kurang merespons kehangatan/suasana toko maupun tokoh lingkungan baru. | Peluang kejadian positif naik pada **Suasana Hangat–Legendaris**, tambah **+24 kejadian malam**, dan keterlibatan **6 Warga Tetap**. |
| 13 | **Peta Gang & Kehangatan Lingkungan** | **2** | 3 | 3 | **2** | **[PRIORITAS Kemahiran & Variasi]** 8 titik gang statis, kurang interaksi lanjutan setelah kehangatan tinggi. | Promosi **6 Warga Tetap** (sprite khas, hobi, 3 mikro-cerita, surat, titik Peta Gang) dan kontribusi ke **Suasana Toko** & epilog. |
| 14 | **Radio Gang** | **2** | **2** | 3 | 3 | **[PRIORITAS Kemahiran & Sinergi]** Segmen radio kurang menyinggung Tema Toko, Pusaka Etalase, atau tokoh baru gang. | Tambah **+40 segmen Radio Gang** yang bereaksi pada **Suasana Toko**, **Tema**, **Warga Tetap**, serta **Gaya Bengkel**. |
| 15 | **Magang Sore Dimas & Musim Gang** | 3 | 3 | 3 | 3 | Cukup seimbang sebagai pendukung sore; perlu koneksi teks dan target malam agar lebih terasa hidup. | Dimas & Musim Gang terintegrasi dalam **Papan Target**, **Buku Teknisi**, dan komentar kontekstual. |
| 16 | **Dekorasi Toko & Kosmetik Teknisi** | **2** | **2** | 3 | 3 | **[PRIORITAS Kemahiran & Sinergi]** Item dekorasi dan kosmetik hanya buff kecil/visual terpisah tanpa identitas gaya ruangan. | **6 Tema Toko** (tag tema pada seluruh dekorasi, kosmetik, dan kaset) yang membentuk skor **Suasana Toko**, reaksi pencahayaan konter, dan komentar spesifik pelanggan. |
| 17 | **Kucing Baut** | **2** | **2** | 4 | 3 | **[PRIORITAS Kemahiran & Sinergi]** Interaksi kucing terbatas pada mood umum dan 1× elus per malam. | Mood Baut menyumbang ke **Suasana Toko**, Baut berbaring di konter pada tingkat **Nyaman/Legendaris**, dan tambah **+20 komentar Baut** dinamis. |
| 18 | **Level Bengkel, Spesialisasi & Alat Meja** | 3 | 3 | 3 | **2** | **[PRIORITAS Variasi]** Setelah semua perk naik, pemain lama tidak punya pilihan build gaya bermain atau kustomisasi alat meja yang terasa taktis. | **4 Gaya Bengkel** (masing-masing 6 perk bertingkat lewat `getEffectiveStats`) + **Loadout Alat** (2 slot modifikasi + penamaan + patina visual). |
| 19 | **Kartu Malam, New Game+ & Kesulitan Adaptif** | 3 | 3 | 3 | 4 | Keseimbangan sudah baik; dapat diperkuat lewat kecepatan malam & QoL veteran. | Kontrol kecepatan `1×/1.5×/2×`, lewati animasi, hotkey veteran, dan opsi *Selesaikan Otomatis* ketat pada modul Penguasaan 5. |
| 20 | **UX Navigasi, Journal & Onboarding** | **2** | **2** | 3 | 3 | **[PRIORITAS Kemahiran & Sinergi]** Terlalu banyak modal terpisah tanpa titik temu; pemain baru langsung melihat semua tombol menu di Hari 1. | **Buku Teknisi** (`B`) terpusat dengan pencarian/filter & Rekomendasi netral, **Papan Target** (3 dari 6), **Tangga Teknisi** (7 gelar), **Pengungkapan Bertahap (`featureUnlocks.ts`)**, & **Pengaturan ber-kategori + preset**. |
| 21 | **Cerita 5 Karakter Utama & Epilog** | 3 | 3 | 4 | 3 | Arc 14 hari utuh, namun interaksi karakter setelah arc dan epilog komunal masih pendek. | **15 Momen Bersama** (affinity 8/12/16), **6 Adegan Silang** lintas tokoh, dan perluasan epilog **"Satu Musim Kemudian"** per karakter. |

---

## 2. Daftar Prioritas Utama (`<= 2`) yang Harus Ditutup

1. **Penghubung Sistem**: *Suasana Toko* (`AmbienceEngine` + 6 Tema), *Buku Teknisi*, *Papan Target*, dan *Tangga Teknisi* agar Dekorasi, Kosmetik, Kaset, Baut, Etalase Pusaka, Peta Gang, Rakitan, dan Aliran saling menguatkan.
2. **Kedalaman Kemahiran & Build Jangka Panjang**: *Penguasaan 1–5*, *36+ Teknik*, *Momentum*, *Gas Terus*, *Varian Rahasia*, *4 Gaya Bengkel*, *Loadout Alat*, *Teknik Warisan*, dan *Tren Pasar Koran*.
3. **Variasi Hidup & Reaktivitas Dunia**: `>= 150` *Komentar Kontekstual*, `TemplateText` (`>= 1000` kombinasi), *6 Warga Tetap*, *15 Momen Bersama*, *6 Adegan Silang*, *Epilog Satu Musim Kemudian*, serta perluasan konten (`+24` event, `+60` surat, `+40` radio, `+30` kenangan, `+20` komentar Baut).
4. **Ketahanan, Performa & UX Veteran**: Backup save bergulir 3 slot + Mode Aman + `ErrorBoundary`, *Pengungkapan Bertahap*, kecepatan `1×/1.5×/2×`, hotkey penuh, *Selesaikan Otomatis* aman integritas, `Feel Lab`, dan code splitting data berat.

*(Bagian nilai akhir **v1.5** telah diaudit penuh dan diisi di bawah ini.)*

---

## 3. Matriks Evaluasi Sesudah Fase 10 (v1.5)

| # | Sistem | Kemahiran (v1.5) | Sinergi (v1.5) | Juice (v1.5) | Variasi (v1.5) | Verifikasi Peningkatan Terukur |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | **17 Modul Mini-Game Meja Kerja** | **5** *(+2)* | **4** *(+1)* | **5** *(+2)* | **5** *(+1)* | Peringkat Penguasaan 1–5, **36 Teknik** (12×3) + **6 Teknik Warisan**, **Momentum (`1.0×–1.3×`)**, **Gas Terus (`<=10d`, `+5%` cap 100)**, **12 Varian Rahasia**, **Sorotan Harian**, & audit **Feel Lab (`?feel=1` + `feelPresets.ts`)**. |
| 2 | **Aliran & Tantangan Opsional** | 4 | **4** *(+1)* | 4 | 4 | Aliran memberi sumbangan ke **Suasana Toko**; Tantangan tersinkron ke **Papan Target** & **Tangga Teknisi**. |
| 3 | **Wawancara & Inspeksi** | 4 | 4 | 4 | **4** *(+2)* | **`TemplateText`** (`>= 1000` kombinasi kalimat tanpa placeholder/duplikasi 50 seed), mode **Inspeksi Padat** veteran, hotkey `[A]`/`[S]`, & **Pratinjau Rentang Q** sebelum Uji Nyala. |
| 4 | **Pasar, Koran & Pasar Loak** | **4** *(+2)* | 4 | 3 | 4 | Koran **Morning Prep** kini menyajikan **sparkline SVG tren harga 7 hari** (`MarketTrendEngine`) & tips beli/tahan; sinergi penuh ke stok dan Loadout. |
| 5 | **Bangku Proyek & Rak Pajangan** | 4 | **5** *(+2)* | 4 | 4 | Rakitan di Rak Pajangan menyumbang ke **Suasana Toko** dan ditingkatkan oleh **Gaya Pengrajin** (`craftSellBonusMultiplier`). |
| 6 | **Pesanan Khusus (*Commission*)** | 4 | **4** *(+1)* | 4 | 4 | Sinergi dengan **Gaya Pengrajin** (`commissionPayBonusMultiplier`) dan terpantau dari **Buku Teknisi**. |
| 7 | **Mixtape Maker & `MusicEngine`** | 4 | **5** *(+3)* | 4 | 4 | Prefiks **`MSTAPE-`** (+ kompatibilitas `KKTAPE-`), kecocokan **Kaset × Cuaca/Jam** menyumbang ke **Suasana Toko**, & lencana musik/selera. |
| 8 | **Kotak Surat & Kartu Pos** | **4** *(+2)* | 4 | 4 | **5** *(+2)* | **+60 surat baru** (total 169+ surat) mencakup **6 Warga Tetap**, reaksi tema/suasana, & lanjutan **Momen Bersama**. |
| 9 | **Restorasi Pusaka & Etalase** | 4 | **5** *(+3)* | 5 | 4 | Pusaka di Etalase menyumbang **Suasana Toko**, **6 Teknik Warisan** unik (1 per Pusaka Istimewa), & sinergi **Gaya Restorator** (`heirloomStageBonus`). |
| 10 | **Malam Lain & Shift Harian** | 4 | **4** *(+1)* | 4 | 4 | Kode **`MS-`** (impor `KK-` tetap sah) & seluruh skenario terakses rapi lewat tab di **Buku Teknisi**. |
| 11 | **Hantu Rekor & Ruang Latihan** | 4 | **4** *(+2)* | 4 | 4 | Kunci & berkas **`MSG1:`** (impor `KKG1:` aman), **12 Varian Rahasia** di Ruang Latihan, & **Modul Sorotan Harian**. |
| 12 | **Kejadian Malam (`EventDirector`)** | **4** *(+2)* | **4** *(+2)* | 4 | **4** *(+1)* | **+24 kejadian malam** (total 60 event) + bias positif dari **Suasana Toko** & interaksi **Warga Tetap**. |
| 13 | **Peta Gang & Warga Tetap** | **4** *(+2)* | **4** *(+1)* | 4 | **5** *(+3)* | **6 Warga Tetap** (`WARGA_TETAP_PROFILES`) punya mikro-cerita ke-3, surat khusus, & poin Peta Gang terhubung ke Epilog *"Satu Musim Kemudian"*. |
| 14 | **Radio Gang** | **4** *(+2)* | **4** *(+2)* | 4 | **4** *(+1)* | **+40 segmen radio** reaktif tema/suasana/Warga Tetap tanpa tumpang tindih dengan musik (`ducking` 0,28×). |
| 15 | **Dekorasi Toko & Kosmetik** | **4** *(+2)* | **5** *(+3)* | 4 | 4 | **6 Tema Toko** (`themes.ts`) memberi keselarasan dekorasi/kosmetik/kaset ke **Suasana Toko** & suasana lampu konter. |
| 16 | **Kucing Baut** | **3** *(+1)* | **4** *(+2)* | 4 | **4** *(+1)* | Mood Baut menyumbang **Suasana Toko** & **+20 dialog Baut** tambahan di `catLines.ts`. |
| 17 | **Gaya Bengkel & Loadout Alat** | **5** *(+2)* | **5** *(+2)* | **4** *(+1)* | **5** *(+3)* | **4 Gaya Bengkel** (24 perk bertingkat; selisih simulasi pendapatan **2,0% / `1.02×`** <= 15%), **13 Mod Alat** (2 slot), **Julukan Alat**, & **4 tingkat Patina**. |
| 18 | **UX Navigasi, Target & QoL Veteran** | **5** *(+3)* | **5** *(+3)* | 4 | 4 | **Buku Teknisi (`B`)**, **42 Target Malam + 7 Gelar Tangga**, **Pengungkapan Bertahap**, **1-Klik Preset Aksesibilitas**, kecepatan **`1×/1.5×/2×`** konter, hotkey veteran, **Selesai Otomatis Tier 1 ★5**, & **Save v11** (checksum + 3-slot backup + Mode Aman). |
| 19 | **Cerita Tokoh Utama & Epilog** | 4 | **5** *(+2)* | 5 | **5** *(+2)* | **15 Momen Bersama**, **6 Adegan Silang**, & Epilog **"Satu Musim Kemudian"** yang mencerminkan Suasana, Kehangatan Gang, dan pilihan cabang cerita. |

Seluruh sistem yang awalnya berskor `<= 2` kini naik ke kisaran **`3–5`** dengan nol sistem terbengkalai (*zero island systems*) dan tetap patuh pada prinsip etika tanpa *dark pattern*.
