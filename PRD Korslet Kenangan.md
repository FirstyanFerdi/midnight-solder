# KORSLET KENANGAN — PRD v2.0

*Bengkel Setrum Tengah Malam · revisi total dari "Solder & Rain" · Web Browser · Rp0 stack*

**Genre:** Cozy Micro-Management / Tactile Puzzle / Narrative Simulation **Platform:** Web Browser (desktop-first, minimum 1280×720) **Biaya Dev & Hosting:** Rp0 (100% free & open-source)

---

## 0. Catatan Revisi dari Versi Sebelumnya

| # | Masalah di v1 | Perbaikan di v2 |
| --- | --- | --- |
| 1 | Nama "Solder & Rain" generik, mirip banyak game cozy | Diganti **KORSLET KENANGAN** (plesetan: korsleting listrik + kenangan yang "nyetrum"). Tagline: *"Servis barang, benerin kenangan."* |
| 2 | Uang sewa (Rp350rb / Rp600rb) terlalu kecil dibanding pemasukan (\~Rp150–400rb/malam), jadi tidak ada tekanan ekonomi | Ekonomi diseimbangkan ulang (Bab 4): sewa jadi Rp1,2 jt dan Rp2,6 jt, modal awal Rp300rb, ada tabel asumsi |
| 3 | Rumus kualitas Q tidak mendefinisikan skala tiap variabel | Semua variabel dinormalisasi 0–100, ada aturan clamp dan kasus khusus (Bab 3) |
| 4 | Mekanik Fokus disebut tapi tidak terukur | Ditetapkan angka decay, efek, dan sumber pemulihan |
| 5 | Jadwal cerita 5 karakter tidak punya kalender hari | Ada **Kalender Arc 14 Hari** per karakter (Bab 5) |
| 6 | Syarat ending masih kualitatif | Syarat ending berupa kondisi boolean/angka + urutan prioritas evaluasi |
| 7 | Tidak ada state machine, versi save, atau strategi testing | Ditambahkan (Bab 8–10) |
| 8 | Nada game terlalu "serius cozy" | Ditambah **Tone of Voice nyeleneh**: humor receh, nama barang absurd, kucing yang berpendapat |
| 9 | Tidak ada panduan pengembangan lanjutan | Ada Backlog (Bab 11) dan sistem **Prompt Berantai** (Bab 12–13) |

---

## 1. Visi Produk & Pilar Desain

### 1.1 Elevator Pitch

*Korslet Kenangan* adalah game simulasi bengkel elektronik tengah malam saat hujan. Kamu teknisi di kios sempit yang buka pukul 21.00–03.00. Kelola stok komponen yang selalu kurang, perbaiki barang retro lewat mini-game taktil yang memuaskan, dan rangkai cerita pelanggan malam yang ternyata saling terhubung — sambil bertahan dari uang sewa, tagihan listrik, dan seekor kucing bernama Baut yang tidur di atas multimeter.

**Kenapa judulnya nyeleneh?** Karena game ini cozy tapi tidak sok manis. Ada humor kering ala warung kopi: *"Radio ini tidak rusak, Pak. Dia cuma ngambek."*

**Alternatif nama** (kalau mau ganti lagi): *Solder Dingin & Kopi Pahit*, *Colokan Rindu*, *Setrum Subuh*, *Bengkel Jam 3 Pagi*.

### 1.2 Pilar Desain

1. **Tactile Satisfaction:** setiap aksi (baut, debu, timah, sakelar) punya respons visual, micro-shake, dan SFX renyah.
2. **Low-Stress Micro-Management:** ada tekanan uang/stok/waktu, tapi ritmenya menenangkan, bukan panik ala Overcooked.
3. **Objects Tell Stories:** barang rusak adalah pintu masuk cerita pribadi; cara memperbaiki memengaruhi hari-hari berikutnya.
4. **Atmospheric Immersion:** hujan di kaca, lampu meja amber, dengung neon, lo-fi pelan.
5. **Nyeleneh Tapi Hangat (baru):** humor absurd dalam teks (nama barang, catatan tempel, komentar kucing) yang tidak pernah merusak suasana emosional adegan cerita.

### 1.3 Target Pemain & Metrik Sukses

- **Target:** pemain casual 16–35 tahun penyuka cozy game, puzzle taktil, dan cerita pendek.
- **Sesi:** 1 hari game = 5–7 menit, cocok dimainkan per sesi pendek.
- **Metrik sukses (playtest manual, tanpa analytics eksternal):** ≥70% penguji menyelesaikan Hari 1–3 tanpa bantuan; ≥50% menyelesaikan 14 hari; skor "kepuasan" mini-game rata-rata ≥4/5.

---

## 2. Core Gameplay Loop & Struktur Harian

Mode Cerita 14 hari, lalu **Endless Cozy Mode**. Satu hari ≈ 5–7 menit waktu nyata, tiga fase.

### 2.1 State Machine Utama

`TITLE → MORNING_PREP → NIGHT_SHIFT → DAILY_LEDGER → (MORNING_PREP hari+1 | ENDING)`

Di dalam `NIGHT_SHIFT` ada sub-state: `COUNTER_IDLE → CUSTOMER_ENTERING → INSPECTION → DECISION → WORKBENCH(prep/diagnosis/repair/test) → HANDOVER → COUNTER_IDLE`. Event `BLACKOUT` dan `STORY_SCENE` boleh menyela dari state mana pun dan wajib mengembalikan state sebelumnya.

### 2.2 Fase 1 — Persiapan Sore (19:00–21:00, waktu berhenti)

- Baca **Koran/Buletin Lokal & Catatan Tempel** (petunjuk cuaca, harga komponen, rumor).
- Beli stok dari **Katalog Supplier** atau barang rongsokan dari **Pasar Loak (Junk Bin)**.
- Ambil order *carry-over* (titipan semalam).
- Beli upgrade alat/dekorasi.
- Tekan sakelar neon **"BUKA"** untuk mulai shift.

### 2.3 Fase 2 — Jam Buka (21:00–03:00, real-time lambat)

- **Skala waktu:** 1 jam game = 50 detik nyata (6 jam = 5 menit). Di Workbench laju waktu menjadi 50% (1 jam = 100 detik).
- **Alur pelanggan:**
  1. Lonceng berbunyi, pelanggan masuk membawa 1 barang, ngobrol singkat.
  2. **Inspeksi Cepat:** gejala + estimasi komponen + estimasi harga.
  3. Keputusan: **Terima (kerjakan sekarang)**, **Terima (titip, ambil besok)**, **Nego/Diskon**, atau **Tolak**.
  4. Pindah ke Workbench: bongkar → bersihkan → diagnosis → perbaiki → uji nyala.
  5. Serah terima: bayaran, tip, reputasi, dialog lanjutan (kadang pilihan moral).
- **Antrean:** maksimal 3 pelanggan menunggu di depan. Pelanggan ke-4 langsung pergi (tanpa penalti reputasi).
- **Kesabaran:** tiap pelanggan punya bar kesabaran (default 90 detik nyata di counter). Habis → pergi, reputasi −1. Nonaktif di Zen Mode. Kucing Baut memberi +25%.
- **Aktivitas sampingan:** seduh kopi/teh untuk memulihkan **Fokus**.

### 2.4 Fase 3 — Tutup Toko & Buku Kas (03:00+, waktu berhenti)

- Neon mati otomatis saat pelanggan terakhir pergi atau jam 03:00 (pelanggan yang sedang dikerjakan boleh diselesaikan, jam dibekukan di 03:00).
- **Buku Kas Harian:** pemasukan servis, tip, biaya komponen, listrik, progres sewa mingguan.
- Ringkasan hubungan pelanggan, **auto-save** ke `localStorage`.

---

## 3. Mekanik Meja Kerja & Mini-Game Taktil

Tampak atas di atas cutting mat. Setiap perangkat melewati **4 tahap berurutan**.

### 3.1 Tahap 1 — Pembongkaran & Pembersihan

- **Buka baut:** klik-tahan atau putar mouse pada 2–6 sekrup; sekrup otomatis masuk mangkuk magnet.
- **Pembersihan:** alat Blower/Kuas, usap area berdebu hingga kebersihan ≥ 90%. Tingkat kebersihan akhir `C = 100 − dustLevel`.

### 3.2 Tahap 2 — Diagnosis

- **Multimeter:** klik dua titik uji. Sehat = beep jernih + LED hijau; rusak = statis + tanda retak/gosong.
- Debu > 40% menimbulkan 15% peluang *false reading* (indikator menyesatkan, bisa dicek ulang).
- Upgrade Kaca Pembesar LED menandai 1 komponen rusak otomatis.

### 3.3 Tahap 3 — 4 Modul Mini-Game (1–3 modul per perangkat)

| Modul | Interaksi | Sukses & Risiko | Skor Akurasi `A_i` |
| --- | --- | --- | --- |
| **1. Precision Soldering** | Arahkan ujung solder ke pin, tahan klik kiri; bar suhu naik; lepas di **Zona Emas** | Sempurna = kilau rapi. Terlalu sebentar = *cold joint* (ulang, timah terbuang). Terlalu lama = *overheat* (penalti Q, papan hangus) | 100 di tengah zona emas, turun linear ke 60 di tepi zona; di luar zona = ulang |
| **2. Component Swapping** | Cabut komponen gosong dengan Desoldering Pump, seret pengganti dari Laci Stok ke slot PCB; klik kanan memutar polaritas | Stok habis → boleh pakai tier lebih rendah/scrap (menyala tapi kualitas turun). Polaritas salah = percikan saat tes | 100 jika polaritas & slot benar percobaan pertama; −20 per salah pasang |
| **3. PCB Trace Routing** | Grid 5×5 hingga 7×7; sambungkan A ke B dengan kabel tembaga; warna berbeda tidak boleh bersilang, hindari area hangus/lubang baut | Semakin pendek jalur, semakin tinggi efisiensi | `100 × (jalurOptimal / jalurPemain)`, minimum 40 |
| **4. Signal Calibration** | Putar 2–3 knob (frekuensi, amplitudo, fase) hingga gelombang kuning menimpa gelombang hijau di layar CRT | Selaras ≥ 95% selama 1,5 detik → statis berubah jadi musik/siaran jernih, modul terkunci | `100 − (waktuTotal−10s)×2`, clamp 60–100 |

### 3.4 Tahap 4 — Uji Nyala & Skor Kualitas

Pasang casing (otomatis, animasi cepat), tekan **POWER**.

**Normalisasi variabel (semua 0–100):**

- `C` = Kebersihan (100 − dustLevel; 100 jika perangkat tanpa debu).
- `A` = rata-rata `A_i` seluruh modul.
- `K` = rata-rata kualitas komponen terpakai: original = 100, tier lebih rendah = 70, scrap/rongsokan = 75 (efek "−25%" dari v1), komponen langka = 100.
- `P` = Penalti overheat: 12 per kejadian overheat, maksimum 40.

`Q = clamp( 0.20·C + 0.50·A + 0.30·K − P , 0 , 100 )`

| Tingkat | Syarat | Hasil |
| --- | --- | --- |
| **Masterwork** | Q ≥ 90 | Bayaran penuh + tip 25–40% + Reputasi +2 + dialog senang khusus |
| **Functional** | 65 ≤ Q < 90 | Bayaran penuh + tip 5–15% + Reputasi +1 |
| **Shoddy** | 40 ≤ Q < 65 | Bayaran 80%, tanpa tip, Reputasi 0. Peluang 35% pelanggan balik 2 hari kemudian minta servis ulang gratis |
| **Botched** | Q < 40 | Tidak dibayar, ganti rugi ringan (50% nilai komponen terpakai), Reputasi −3 |

### 3.5 Fokus (Focus)

- Rentang 0–100, mulai tiap malam di 80.
- **Decay:** −1 per 4 detik nyata saat di Workbench (−30% dengan Pemutar Kaset Lo-Fi).
- **Efek:** Fokus < 40 → kursor solder bergetar (amplitudo naik linear sampai 6 px di Fokus 0) dan modul memakan waktu lebih lama; Fokus ≥ 80 → zona emas solder +10%.
- **Pemulihan:** teh +30, kopi biasa +50, Kopi Tubruk (upgrade) 100, biji kopi spesial Bu Sari = buff 3 hari (decay −50%).

---

## 4. Manajemen Mikro, Stok & Ekonomi (Diseimbangkan Ulang)

### 4.1 Daftar Komponen

Harga fluktuasi ±20% setiap 2–3 hari berdasarkan berita kota.

| Item | Fungsi | Harga Dasar | Catatan |
| --- | --- | --- | --- |
| Timah Solder (roll) | Bahan habis tiap titik solder | Rp15.000 (10 pakai) | Wajib tersedia |
| Resistor / Sekering | Komponen arus dasar | Rp8.000 | Hampir semua barang Tier 1 |
| Kapasitor Elektrolit | Audio & daya | Rp14.000 | Perlu polaritas tepat |
| Kabel Tembaga (jumper) | Trace Routing | Rp10.000 (5 petak) | Mendorong jalur efisien |
| IC Chip / Tabung Vakum | Tier 2 & 3 | Rp35.000 | Stok supplier terbatas: maks 3/hari |
| Baterai Koin / Sabuk Karet | Jam, kaset, pager | Rp12.000 | Sering dicari reguler |
| Komponen Rongsokan (scrap) | Pengganti darurat | Gratis (bongkar Junk) | K = 75 |

### 4.2 Junk Bin / Kanibalisasi

Tiap sore muncul 2–3 rongsokan (Rp15.000–40.000). Bongkar di meja saat toko sepi → 2–4 komponen bekas layak pakai, kadang komponen langka untuk *secret request*. Bongkar memakai waktu game (≈20 menit game per barang) dan hanya bisa saat tidak ada pelanggan di counter.

### 4.3 Harga Servis & Pengeluaran

`Total Tagihan = Biaya Jasa Tier + (Nilai Komponen Terpakai × 1,4)`

- Tier 1 (Senter, Radio Saku, Jam Digital, **Kipas Mini Ngambek**): jasa Rp35.000
- Tier 2 (Walkman, Game Handheld, Pager, Blender, **Rice Cooker Berhantu**): jasa Rp65.000
- Tier 3 (Radio Tabung, Mini Synth, CRT Portable, Kamera Film): jasa Rp110.000
- **Listrik harian:** Rp20.000 (Rp30.000 bila pakai alat berdaya tinggi tanpa Lampu Amber Hemat Daya).

### 4.4 Uang Sewa & Keseimbangan

| Parameter | v1 | **v2** |
| --- | --- | --- |
| Modal awal | tidak ditentukan | **Rp300.000** |
| Sewa Hari 7 | Rp350.000 | **Rp1.200.000** |
| Sewa Hari 14 | Rp600.000 | **Rp2.600.000** |

**Asumsi perhitungan (untuk tuning, bukan angka final):**

- Rata-rata tagihan: Tier 1 ≈ Rp46rb, Tier 2 ≈ Rp100rb, Tier 3 ≈ Rp180rb.
- Hari 1–3: \~4 pelanggan, mayoritas Tier 1 → laba bersih ≈ Rp150rb/malam.
- Hari 4–7: campuran Tier 1–2, 5 pelanggan → laba bersih ≈ Rp300rb/malam.
- Total hingga Hari 7 pemain kompeten ≈ Rp1,65 jt + modal Rp300rb ≈ Rp1,95 jt; dikurangi belanja upgrade/stok awal ≈ Rp600–800rb → sisa ≈ Rp1,2–1,3 jt. Sewa Rp1,2 jt sengaja pas-pasan.
- Hari 8–14 laba bersih ≈ Rp450rb/malam → ±Rp3,1 jt untuk sewa Rp2,6 jt.
- **Target desain:** sewa ≈ 65–75% dari kemampuan mencari uang pemain yang cukup baik; pemain santai perlu sedikit berhemat/tidak membeli semua upgrade.
- Semua angka ditaruh di `data/balance.ts` agar mudah di-tuning tanpa menyentuh logika.

### 4.5 Gagal Lunak (Fail-Forward)

Bila uang kurang di Hari 7: (a) pinjaman dari pemilik ruko dengan bunga 20%, ditagih bersama sewa Hari 14; atau (b) pelanggan dengan `affinity ≥ 8` menawarkan bayar di muka (sekali, ada dialog). Jika tetap kurang di Hari 14 → Ending C. Tidak ada Game Over langsung.

---

## 5. Narasi & Keterkaitan Pelanggan

Pelanggan acak (*filler*) menjaga arus uang; **5 pelanggan utama** punya arc 3 babak (+ epilog opsional di Hari 14) dan saling bersinggungan.

### 5.1 Cast Utama

| Karakter | Profesi & Vibe | Barang (Arc 1→3) | Keterkaitan & Pilihan |
| --- | --- | --- | --- |
| **Pak Hendra (62)** | Mantan penyiar radio malam, kesepian, bicara lambat | Radio Saku → Radio Tabung 1978 → Pemancar Mini FM | Hari 8 frekuensi Hendra tertangkap Walkman Mira. Pilihan: frekuensi legal (aman) atau frekuensi lama (siaran nostalgia hidup lagi, risiko ditegur) |
| **Mira (21)** | Mahasiswi tingkat akhir & musisi kamar | Walkman Kaset → Pedal Efek Gitar → Pocket Synthesizer | Kaset tersangkut berisi suara ibunya. Pilihan: beri diskon saat Mira kekurangan uang (profit turun, tapi Mira membuat kaset lo-fi baru untuk toko) |
| **Raka (27)** | Kurir & teknisi menara shift malam, basah kuyup, buru-buru | Senter LED Industri → Pager/Walkie-Talkie → GPS Handheld | Walkie-talkie Masterwork → Raka membocorkan jadwal Junk Bin langka & identitas "K" |
| **Bu Sari (45)** | Pemilik kedai kopi & roti 24 jam di seberang | Jam Dinding Neon → Mesin Penggiling Kopi → Timbangan Digital | Tukar jasa dengan biji kopi spesial (buff Fokus 3 hari). Jam neon menyala → arus pelanggan +15% |
| **"K" (??)** | Berjas hujan gelap, datang hanya di atas 01.00 saat hujan deras | Tape Recorder Tanpa Label → Dekoder Sinyal Analog → Hard Drive/Modul Memori Tua | Pesan terenkripsi soal penggusuran gang (termasuk kios pemain & kedai Bu Sari). Pilihan moral: patuhi permintaan K (tidak mengintip) atau salin data demi lingkungan |

**Identitas K (usulan):** mantan staf teknis kantor pengembang properti yang membocorkan dokumen penggusuran dan merasa bersalah; dia butuh perangkatnya dipulihkan tanpa dibaca agar tidak terseret. Ini memberi dilema yang adil di kedua sisi.

### 5.2 Kalender Arc 14 Hari

| Hari | Cuaca / Event | Kejadian Cerita |
| --- | --- | --- |
| 1 | Gerimis | **Tutorial:** Bu Sari — Jam Dinding Neon (Arc 1) |
| 2 | Gerimis | Pak Hendra — Radio Saku (Arc 1) |
| 3 | Gerimis | Mira — Walkman Kaset (Arc 1) |
| 4 | **Badai** | Raka — Senter (Arc 1, basah kuyup); **K** muncul >01.00, Tape Recorder (Arc 1) |
| 5 | Gerimis | Mira kembali: kaset tersangkut, **pilihan diskon** |
| 6 | **Malam Minggu** | Raka — Pager/Walkie-Talkie (Arc 2) |
| 7 | Gerimis | Bu Sari — Mesin Giling (Arc 2); **Sewa tahap 1** |
| 8 | Gerimis | Pak Hendra — Radio Tabung (Arc 2) + **crossover Mira**; Mira — Pedal Efek (Arc 2) |
| 9 | **Badai** | **K** — Dekoder Sinyal (Arc 2) |
| 10 | Gerimis | Bu Sari — Timbangan Digital (Arc 3) |
| 11 | Gerimis | Raka — GPS Handheld (Arc 3) |
| 12 | **Malam Minggu** | Pak Hendra — Pemancar FM (Arc 3); Mira — Synthesizer (Arc 3) |
| 13 | **Badai** | **K** — Hard Drive (Arc 3), klimaks pilihan moral |
| 14 | Gerimis | Epilog semua karakter, **Sewa tahap 2**, evaluasi ending |

### 5.3 Tiga Ending (Urutan Evaluasi: C → A → B)

- **Ending C — *Pindah Gang* (Bittersweet):** sewa Hari 14 tidak lunas. Kios tutup, pelanggan mengadakan malam perpisahan, pemain buka bengkel kecil di tempat baru.
- **Ending A — *Lampu Tetap Menyala* (Best):** sewa lunas **dan** `reputation ≥ 70` **dan** minimal 3 arc selesai dengan `affinity ≥ 8` **dan** (`flags.K_copiedData = true` **atau** `flags.K_trustedHigh = true`) **dan** `flags.SariAlliance = true`. Kasus penggusuran terungkap; kios jadi ruang singgah legendaris.
- **Ending B — *Teknisi Profesional* (Neutral):** sewa lunas tetapi syarat A tidak terpenuhi (umumnya karena banyak order ditolak demi efisiensi). Pemain pindah ke gerai besar di pusat kota.

Setiap flag pilihan wajib terdaftar di `data/storyFlags.ts` supaya dialog bercabang tidak menghasilkan flag liar.

### 5.4 Tone of Voice Dialog

Singkat (maks 3 baris per kotak), hangat, humor kering. Pilihan moral selalu 2–3 opsi tanpa jawaban "benar" tunggal. Catatan tempel dan komentar Baut boleh absurd, tetapi tidak muncul di tengah adegan emosional puncak.

---

## 6. Progresi, Upgrade & Lingkungan

### 6.1 Katalog 8 Upgrade

| Kategori | Nama | Harga | Efek |
| --- | --- | --- | --- |
| Alat | Solder Digital Presisi | Rp120.000 | Zona emas +30% |
| Alat | Obeng Elektrik Mini | Rp95.000 | Baut 2× lebih cepat |
| Alat | Kaca Pembesar LED | Rp150.000 | Tandai 1 komponen rusak otomatis |
| Alat | Blower Kompresor Halus | Rp110.000 | Radius bersih +50% |
| Cozy | Kucing Kampung "Baut" | Rp60.000 | Kesabaran pelanggan +25% |
| Cozy | Pemutar Kaset Lo-Fi | Rp80.000 | Ganti playlist, decay Fokus −30% |
| Cozy | Lampu Meja Amber Hemat Daya | Rp100.000 | Listrik −Rp7.000/hari, pencahayaan lebih cantik |
| Cozy | Mesin Seduh Kopi Tubruk | Rp130.000 | 1 kopi gratis/malam (Fokus 100%) |

Total seluruh upgrade ≈ Rp845.000. Upgrade bersifat permanen, tanpa sistem jual-kembali.

### 6.2 Event Cuaca & Malam Spesial

- **Gerimis (default):** 4–6 pelanggan/malam.
- **Badai (Hari 4, 9, 13):** petir menerangi jendela; pelanggan lebih sedikit (3–5) tapi barang Tier 2–3 banyak korsleting, bayaran +20%. Peluang **Listrik Padam 20 Detik** (pemain menyalakan sakelar aki cadangan di pojok ruangan; selama padam waktu berhenti dan layar gelap kecuali LED PCB dan senter).
- **Malam Minggu (Hari 6 & 12):** 6–8 pelanggan, lebih banyak permintaan *same-night*.

---

## 7. UI/UX, Visual & Audio

### 7.1 Arah Visual

- **Gaya:** Hi-Bit Pixel Art atau Crisp Vector-Retro dengan *2D lighting bloom* (lampu meja, LED PCB, neon luar jendela). Demi biaya Rp0, aset MVP digambar prosedural (Canvas/SVG).
- **Dua ruang pandang** (pindah dengan `TAB` atau klik area meja):
  1. **Counter View:** jendela berembun dengan hujan (Canvas), neon jalanan, siluet pelanggan, kucing di sudut, kotak dialog bergaya RPG retro, jam dinding analog.
  2. **Workbench View:** matras grid milimeter, perangkat di tengah, **Tray Alat** kiri (Obeng, Kuas, Multimeter, Solder, Sedot Timah, Kabel), **Laci Komponen** kanan, **Sticky Note** di atas (daftar kerusakan & jam).

### 7.2 Palet Warna

| Elemen | Nama | Hex |
| --- | --- | --- |
| Latar malam/jendela | Midnight Rain Indigo | `#0F1423` |
| Lampu meja | Warm Amber Glow | `#F5A623` |
| Matras kerja | Cutting Mat Teal | `#1A3B3A` |
| PCB | Classic Emerald PCB | `#1E5631` |
| Osiloskop / neon | CRT Phosphor Cyan | `#4EF0D0` |
| Peringatan | Burnt Coral Red | `#E05A47` |
| Teks UI | Soft Paper Cream | `#EAE4D3` |

### 7.3 Audio (Web Audio API, tanpa file eksternal wajib)

- **Ambience:** hujan = filtered pink noise (lebih kencang saat badai); neon = hum 60 Hz sangat pelan.
- **SFX:** klik baut = high-pass impulse; desis solder = bandpass white noise; multimeter = sine 2400 Hz; lonceng pintu = FM bell 2 nada (E5→C5); tuning osiloskop = static yang gain-nya turun mendekati target.
- **Kontrol:** slider terpisah Musik / Hujan-Ambience / SFX. Audio baru mulai setelah interaksi pertama pemain (kebijakan autoplay browser).

### 7.4 Game Feel Checklist

Setiap aksi utama wajib punya: (1) animasi/transisi < 150 ms, (2) micro-shake atau partikel, (3) SFX, (4) umpan balik angka/ikon bila relevan.

---

## 8. Arsitektur Teknis & Skema Data

### 8.1 Tech Stack (Gratis)

React 18 + TypeScript + Vite · Tailwind CSS + Lucide Icons · HTML5 Canvas (hujan, asap solder, percikan, jalur PCB, osiloskop) · Zustand + persist middleware · Web Audio API (`SoundEngine`) · `localStorage` + Export/Import `.json` · Vitest untuk unit test · Deploy ke GitHub Pages / Vercel / Itch.io.

### 8.2 Struktur Folder

```text
korslet-kenangan/
├── public/audio/                # opsional, track lo-fi CC0
├── src/
│   ├── components/
│   │   ├── counter/             # CounterView, RainCanvas, CustomerSprite, DialogueBox
│   │   ├── workbench/           # WorkbenchView, ToolRack, ComponentDrawer, InspectionOverlay
│   │   ├── minigames/           # SolderingGame, CircuitGridGame, ComponentSwapGame, OscilloscopeGame
│   │   ├── shop/                # MorningPrepModal, SupplierCatalog, JunkBinModal, LedgerModal
│   │   └── hud/                 # TopBarHUD, ClockWidget, FocusCoffeeWidget, AudioControls
│   ├── data/                    # devices, customers, components, upgrades, balance, storyFlags
│   ├── engine/                  # SoundEngine, EconomyEngine, DayScheduler, StoryEngine, SaveManager
│   ├── store/useGameStore.ts
│   ├── types/game.ts
│   ├── utils/                   # rng seeded, clamp, format rupiah
│   └── App.tsx
├── tests/                       # EconomyEngine, StoryEngine (ending), SaveManager
├── package.json
└── vite.config.ts
```

### 8.3 Prinsip Arsitektur (baru)

- **Logika murni terpisah dari UI:** `EconomyEngine`, `StoryEngine`, dan `DayScheduler` berupa fungsi/class murni tanpa import React sehingga mudah di-test.
- **RNG seeded:** semua kejadian acak (spawn pelanggan, harga, false reading) memakai seed per hari agar bug bisa direproduksi.
- **Game loop Canvas:** `requestAnimationFrame` dengan delta time; hentikan loop saat tab tidak aktif.
- **Save versioning:** `SaveFile { version: number; savedAt: string; state: GameState }` dengan fungsi migrasi bertingkat; Import menolak file rusak dengan pesan jelas.

### 8.4 Skema Data Inti (`src/types/game.ts`)

```typescript
export type GamePhase = 'TITLE' | 'MORNING_PREP' | 'NIGHT_SHIFT' | 'DAILY_LEDGER' | 'ENDING';
export type ViewMode = 'COUNTER' | 'WORKBENCH';
export type WeatherType = 'DRIZZLE' | 'HEAVY_RAIN' | 'THUNDERSTORM';
export type MiniGameType = 'SOLDERING' | 'COMPONENT_SWAP' | 'CIRCUIT_ROUTE' | 'OSCILLOSCOPE';
export type EndingId = 'A_LIGHTS_ON' | 'B_PROFESSIONAL' | 'C_MOVE_ALLEY';
export type Tier = 1 | 2 | 3;

export interface ComponentStock {
  solderTin: number; resistor: number; capacitor: number;
  copperWire: number; icChip: number; batteryBelt: number; scrapPart: number;
}

export interface RepairModule {
  id: string;
  type: MiniGameType;
  position: { x: number; y: number };   // % pada PCB
  requiredPart?: keyof ComponentStock;
  difficulty: 1 | 2 | 3;
  isDiagnosed: boolean;
  isCompleted: boolean;
  accuracyScore: number;                // 0-100
  partQuality?: number;                 // 0-100 (original/tier rendah/scrap)
}

export interface RepairOrder {
  orderId: string;
  customerId: string;
  deviceId: string;
  deviceName: string;
  tier: Tier;
  basePay: number;
  dueDay: number;
  screwsTotal: number;
  screwsRemoved: number;
  dustLevel: number;                    // 100 = sangat kotor
  overheatCount: number;                // penalti = min(40, 12 * count)
  modules: RepairModule[];
  status: 'PENDING' | 'IN_PROGRESS' | 'READY' | 'DELIVERED' | 'REFUSED';
  finalQuality?: number;
  resultTier?: 'MASTERWORK' | 'FUNCTIONAL' | 'SHODDY' | 'BOTCHED';
}

export interface CustomerState {
  id: string; name: string; isMainCast: boolean;
  arcStage: number;                     // 0..3
  affinity: number;                     // -10..20
  flags: Record<string, boolean>;
}

export interface GameSettings {
  zenMode: boolean;
  volumeMusic: number; volumeAmbience: number; volumeSfx: number;
  reduceMotion: boolean;
  highContrast: boolean;
}

export interface GameState {
  day: number;                          // 1..14+
  phase: GamePhase;
  viewMode: ViewMode;
  clockMinutes: number;                 // 0 (21:00) .. 360 (03:00)
  weather: WeatherType;
  money: number;
  debt: number;
  reputation: number;                   // 0..100
  focus: number;                        // 0..100
  inventory: ComponentStock;
  marketPriceMultiplier: Record<string, number>;
  ownedUpgrades: string[];
  activeOrders: RepairOrder[];
  selectedOrderId: string | null;
  customers: Record<string, CustomerState>;
  ending?: EndingId;
  settings: GameSettings;
  seed: number;
  dailyStats: { revenue: number; tips: number; expenses: number; repairsCompleted: number };
}
```

---

## 9. Aksesibilitas & Persyaratan Non-Fungsional

- **Zen Mode:** kesabaran pelanggan tidak habis; jam berhenti penuh di Workbench.
- **Kontrol:** semua mini-game bisa dimainkan hanya dengan mouse/trackpad. Shortcut: `TAB` ganti view, `1–6` pilih alat, `Space` jeda, `Esc` menu.
- **Colorblind-friendly:** komponen dan jalur dibedakan warna **dan** bentuk/pola (lingkaran, segitiga, kotak, garis putus-putus).
- **Reduce Motion:** menonaktifkan screen shake dan mengurangi kilat petir. **High Contrast:** opsi teks UI kontras tinggi.
- **Ukuran teks:** minimal 14 px pada HUD; dialog skala 100–150%.
- **Performa:** bundle produksi < 5 MB, 60 FPS di Chrome/Firefox/Edge/Safari modern, tanpa loading screen panjang.
- **Resiliensi save:** auto-save tiap 1 perbaikan selesai dan tiap pergantian fase; tombol Export Save JSON; Import dengan validasi dan migrasi versi.
- **Bahasa:** UI dan dialog Bahasa Indonesia; semua string lewat satu file `i18n/id.ts` agar mudah ditambah bahasa lain.

---

## 10. Roadmap & Acceptance Criteria

### Fase 1 — Playable Core MVP (v0.1)

- Setup Vite + React + TS + Zustand + Tailwind + Vitest.
- `RainCanvas` di Counter View, transisi ke Workbench.
- Siklus 3 hari penuh (Prep → Night → Ledger).
- 2 modul (Soldering & Component Swap), pembongkaran baut, pembersihan debu, multimeter dasar.
- 3 perangkat Tier 1, 4 pelanggan generik, auto-save.
- **Acceptance:** pemain bisa beli stok, terima barang, bongkar, perbaiki, uji nyala, terima uang, lanjut ke hari berikutnya dengan progres tersimpan; refresh browser tidak menghilangkan progres; unit test EconomyEngine lulus.

### Fase 2 — Depth & Micro-Management (v0.5)

- Modul Trace Routing & Oscilloscope; Junk Bin; Fokus/Kopi; 8 upgrade.
- `SoundEngine` penuh (hujan dinamis + semua SFX).
- Tier 2 & 3; fluktuasi harga harian.
- **Acceptance:** semua 4 modul bisa dimainkan dan memengaruhi Q; Q sesuai rumus (test otomatis); harga berubah antar hari.

### Fase 3 — Narasi, Atmosfer & Polish (v1.0)

- 14 hari lengkap, 5 karakter utama, dialog bercabang, 3 ending sesuai syarat di 5.3.
- Event cuaca, blackout mini, Zen Mode, tutorial interaktif Hari 1.
- Polish visual: asap solder, kilau timah, kucing Baut bernapas/tidur.
- **Acceptance:** ending A, B, dan C masing-masing dapat dicapai (dibuktikan lewat skrip test `StoryEngine`); simulasi ekonomi otomatis menunjukkan pemain "cukup baik" lolos sewa tanpa grinding.

### Definition of Done (berlaku tiap fase)

Tidak ada error TypeScript; `npm run build` sukses; test lulus; tidak ada console error saat playthrough; fitur baru punya SFX + feedback visual; angka balance hanya di `data/balance.ts`.

---

## 11. Backlog Pengembangan Lanjutan

- **Konten:** 6–8 perangkat baru per tier, 20+ pelanggan filler dengan mini-cerita 1 malam, buletin koran yang berubah tiap hari.
- **Mode:** Endless Cozy Mode dengan sewa bertambah, *Daily Challenge* seed harian, **New Game+** (K kembali dengan arc baru).
- **Sistem:** achievement lokal, buku catatan karakter (journal), foto polaroid kenangan sebagai koleksi, mode dekorasi toko bebas.
- **Teknis:** PWA offline, gamepad support, tema musik adaptif, lokalisasi Inggris, mode mobile landscape.
- **Nyeleneh:** barang dari "dimensi lain", pelanggan hantu yang hanya muncul pukul 02.00, minigame kopi sebagai ritual.

---

## 12. PROMPT #1 — Membangun Program dari Nol (Fase 1 MVP)

Cara pakai: salin PRD ini (minimal Bab 1–10) ke awal percakapan dengan AI coding (Claude Code, Cursor, dll.), lalu tempel prompt di bawah.

```text
Kamu adalah senior game developer web (React + TypeScript + Canvas). Tugasmu: membangun Fase 1 (MVP v0.1) game "Korslet Kenangan" dari nol berdasarkan PRD v2.0 yang saya lampirkan. Ikuti PRD sebagai sumber kebenaran; jika ada yang ambigu, pilih keputusan paling sederhana, catat di file DECISIONS.md, dan lanjutkan tanpa bertanya kecuali benar-benar buntu.

## Tujuan
Game cozy bengkel elektronik tengah malam yang bisa dimainkan di browser, 100% gratis, tanpa backend. MVP harus playable penuh selama 3 hari game.

## Tech wajib
Vite, React 18, TypeScript (strict), Tailwind CSS, Zustand (persist ke localStorage), Lucide Icons, HTML5 Canvas, Web Audio API, Vitest. Tanpa library game berat dan tanpa aset gambar/audio eksternal; semua grafis digambar prosedural (Canvas/SVG/CSS) dan semua suara disintesis.

## Lingkup Fase 1 (kerjakan semuanya, jangan tambah fitur Fase 2/3)
1. Setup proyek sesuai struktur folder di PRD Bab 8.2 (buat folder/berkas hanya untuk yang dipakai di Fase 1).
2. types/game.ts sesuai Bab 8.4; data/balance.ts berisi semua angka ekonomi (modal awal, sewa, harga komponen, tarif jasa, listrik, tip, threshold Q).
3. Store Zustand: fase (MORNING_PREP, NIGHT_SHIFT, DAILY_LEDGER), hari, uang, stok, order aktif, jam, pengaturan. Persist dengan versi save + SaveManager (export/import JSON dengan validasi).
4. Counter View: RainCanvas (rintik hujan + embun di kaca, 60 FPS), neon luar jendela, siluet pelanggan, kotak dialog retro, jam analog, tombol TAB ke Workbench.
5. Morning Prep: koran/catatan tempel singkat, Katalog Supplier (beli komponen), tombol sakelar BUKA.
6. DayScheduler: spawn 3-4 pelanggan generik per malam (RNG seeded), jam game 21:00-03:00 (1 jam = 50 detik, 50% di Workbench), antrean maks 3, bar kesabaran, bunyi lonceng.
7. Alur pelanggan: Inspeksi Cepat -> keputusan (Terima sekarang / Titip / Nego / Tolak) -> Workbench -> serah terima.
8. Workbench View: matras, tray alat kiri, laci komponen kanan, sticky note atas. Tahap: buka baut (klik-tahan, sekrup ke mangkuk magnet), pembersihan debu dengan Kuas/Blower, diagnosis Multimeter, lalu mini-game Precision Soldering dan Component Swapping, kemudian Uji Nyala.
9. EconomyEngine (fungsi murni + unit test): hitung Q sesuai Bab 3.4, tingkat hasil (Masterwork/Functional/Shoddy/Botched), total tagihan, tip, reputasi, listrik harian.
10. 3 perangkat Tier 1 (Senter, Radio Saku, Jam Digital) dengan blueprint di data/devices.ts, 4 pelanggan generik dengan dialog di data/customers.ts (nada hangat, humor kering, maks 3 baris per kotak).
11. Daily Ledger: pemasukan, tip, pengeluaran, laba, progres uang; auto-save tiap perbaikan selesai dan tiap pergantian fase; tombol Lanjut ke hari berikutnya.
12. SoundEngine minimal: hujan (filtered pink noise), klik baut, desis solder, beep multimeter, lonceng pintu. Slider volume terpisah. Audio dimulai setelah interaksi pertama.
13. Game feel: setiap aksi utama punya animasi singkat, micro-shake/partikel, dan SFX. Hormati opsi Reduce Motion.
14. Zen Mode (toggle) sederhana: jam berhenti di Workbench dan kesabaran tidak habis.

## Aturan kode
- Logika game (EconomyEngine, DayScheduler, SaveManager) harus murni, tanpa import React, dan punya unit test Vitest.
- Mini-game dikerjakan sebagai komponen Canvas terpisah dengan game loop requestAnimationFrame + delta time, dan wajib membersihkan listener/loop saat unmount.
- Semua teks UI lewat satu file i18n/id.ts (Bahasa Indonesia).
- Palet warna mengikuti PRD Bab 7.2; font sistem/monospace, tanpa download font eksternal.
- Dilarang hardcode angka balance di komponen; ambil dari data/balance.ts.
- Minimal layar 1280x720, tanpa scroll horizontal. Shortcut: TAB, angka 1-6 untuk alat, Space jeda.
- Kode rapi, komentar singkat hanya di logika yang tidak jelas.

## Cara kerja
1. Mulai dengan rencana singkat (daftar file yang akan dibuat dan urutannya).
2. Kerjakan bertahap per milestone; setelah tiap milestone jalankan `npm run build` dan `npm test`, perbaiki error sebelum lanjut:
   M1 setup + store + save -> M2 Counter View + RainCanvas + alur pelanggan -> M3 Workbench + baut + debu + multimeter -> M4 mini-game Soldering dan Component Swap -> M5 EconomyEngine + Ledger + Morning Prep -> M6 SoundEngine + polish game feel + Zen Mode.
3. Di akhir, buat README.md (cara menjalankan, kontrol, struktur) dan DECISIONS.md (keputusan yang kamu ambil).

## Acceptance criteria (semua harus terpenuhi)
- `npm run dev` jalan tanpa error; `npm run build` dan `npm test` lulus.
- Pemain bisa: beli stok -> buka toko -> terima pelanggan -> bongkar -> bersihkan -> diagnosis -> perbaiki -> uji nyala -> terima uang -> lihat Ledger -> lanjut ke hari berikutnya, minimal 3 hari.
- Refresh browser tidak menghilangkan progres; export/import save berfungsi.
- Rumus Q dan tingkat hasil lolos unit test untuk kasus batas (Q=40, 65, 90) dan penalti overheat maksimum.
- Berjalan sekitar 60 FPS dan tanpa console error saat playthrough 3 hari.

## Format output
Tampilkan: (1) rencana singkat, (2) kode lengkap per file (bukan potongan) dengan path jelas, (3) perintah instalasi dan menjalankan, (4) daftar hal yang sengaja ditunda ke Fase 2. Jangan menjelaskan hal yang sudah jelas dari kode.
```

---

## 13. Sistem Prompt Berantai (Untuk Pengembangan Lanjutan)

Setiap kali kamu bilang *"kembangkan lagi"*, saya akan membuatkan prompt berikutnya dengan pola yang sama (peran, tujuan, lingkup, aturan, milestone, acceptance criteria, format output). Rencana urutan prompt:

| Prompt | Isi | Prasyarat |
| --- | --- | --- |
| **#2** | Fase 2: Trace Routing, Oscilloscope, Junk Bin, Fokus/Kopi, 8 upgrade, SoundEngine penuh, Tier 2–3, harga dinamis | #1 selesai |
| **#3** | Mesin narasi: StoryEngine, dialog bercabang, flags, kalender arc 14 hari, 5 karakter | #2 selesai |
| **#4** | Cuaca & event: badai, blackout, Malam Minggu, 3 ending + layar ending | #3 selesai |
| **#5** | Polish visual/audio: asap solder, kucing Baut, tutorial interaktif, aksesibilitas penuh | #4 selesai |
| **#6** | Balancing & QA: simulasi ekonomi otomatis, test ending, optimasi bundle, deploy | #5 selesai |
| **#7+** | Backlog Bab 11 (Endless Mode, New Game+, PWA, lokalisasi, dll.) | v1.0 selesai |

### Template Prompt Pengembangan Cepat

Jika ingin menulis sendiri tanpa menunggu saya, isi bagian bertanda `[...]`:

```text
Kamu melanjutkan proyek "Korslet Kenangan" (PRD v2.0 terlampir) yang saat ini berada di versi [versi]. Kode yang ada sudah mencakup [ringkasan fitur selesai]. Tugasmu sekarang: [satu tujuan utama].

Lingkup: [daftar fitur, maks 8 poin]. Jangan ubah: [bagian yang harus tetap].
Aturan: pertahankan arsitektur logika murni terpisah dari UI, semua angka di data/balance.ts, semua teks di i18n/id.ts, jangan merusak format save (naikkan versi dan tulis migrasi bila skema berubah).
Milestone: [M1..Mn], jalankan build dan test setelah tiap milestone.
Acceptance criteria: [kondisi yang bisa diuji].
Output: rencana singkat, kode lengkap per file yang berubah, catatan migrasi, dan daftar yang ditunda.
```

**Tips:** sebelum memberi prompt lanjutan, tempel `README.md` dan `DECISIONS.md` terbaru dari proyekmu agar AI tidak melupakan keputusan yang sudah diambil.

---

## 14. PROMPT #2 — Fase 2: Depth & Micro-Management (v0.5)

**Prasyarat:** Prompt #1 sudah selesai, `npm run build` dan `npm test` lulus. **Cara pakai:** buka percakapan/sesi AI coding di folder proyek yang sama, tempel PRD (minimal Bab 1–10), lalu tempel isi `README.md` dan `DECISIONS.md` terbaru dari proyekmu, dan terakhir tempel prompt di bawah.

```text
Kamu melanjutkan proyek "Korslet Kenangan" (PRD v2.0 terlampir) yang saat ini berada di v0.1 (Fase 1 selesai: Counter View, Workbench, mini-game Soldering dan Component Swap, EconomyEngine, DayScheduler, Ledger, SaveManager, SoundEngine minimal, Zen Mode). Tugasmu sekarang: membangun Fase 2 (v0.5) "Depth & Micro-Management". Pelajari dulu kode yang ada (struktur folder, store, balance.ts, tipe di types/game.ts) dan ikuti gaya serta konvensi yang sudah dipakai. Jika ada yang ambigu, pilih keputusan paling sederhana, catat di DECISIONS.md, dan lanjutkan tanpa bertanya kecuali benar-benar buntu.

## Lingkup Fase 2 (kerjakan semuanya, jangan tambah fitur Fase 3)

### A. Mini-game baru
1. PCB Trace Routing (components/minigames/CircuitGridGame):
   - Grid 5x5 sampai 7x7 sesuai difficulty (1 = 5x5 dengan 1 pasangan, 2 = 6x6 dengan 2 pasangan, 3 = 7x7 dengan 3 pasangan).
   - Hubungkan titik A ke B per warna dengan menyeret kursor melewati sel; jalur berbeda warna tidak boleh bersilang; sel hangus dan lubang baut tidak bisa dilewati.
   - Generator level seeded yang MENJAMIN solvable (bangun solusi dulu, baru taruh rintangan). Hitung jalur optimal dengan BFS; skor akurasi = 100 x (panjangOptimal / panjangPemain), minimum 40, sesuai PRD Bab 3.3.
   - Colorblind-friendly: tiap pasangan punya warna DAN simbol (lingkaran, segitiga, kotak, garis putus-putus).
   - Kabel tembaga terpakai sebanyak sel jalur dan memotong stok copperWire (5 petak per unit).
2. Signal Calibration / Oscilloscope (components/minigames/OscilloscopeGame):
   - Layar CRT di Canvas (warna CRT Phosphor Cyan #4EF0D0), gelombang target hijau dan gelombang pemain kuning.
   - 2 knob (difficulty 1-2) atau 3 knob (difficulty 3): frekuensi, amplitudo, fase. Kontrol dengan drag memutar atau scroll wheel.
   - Hitung kesejajaran sebagai persentase (misal 1 - RMS selisih ternormalisasi), kunci sukses jika >= 95% selama 1,5 detik berturut-turut. Skor akurasi = 100 - (waktuTotal - 10s) x 2, clamp 60-100.
   - Audio statis yang gain-nya turun seiring kedekatan; saat terkunci berubah jadi nada/siaran jernih singkat.
   - Fungsi perhitungan kesejajaran harus murni dan punya unit test.
3. Integrasikan keduanya ke alur Workbench: perangkat boleh punya 1-3 modul campuran (SOLDERING, COMPONENT_SWAP, CIRCUIT_ROUTE, OSCILLOSCOPE). Akurasi tiap modul masuk ke rata-rata A di rumus Q.

### B. Perangkat & pelanggan baru
4. Tambah ke data/devices.ts: minimal 4 perangkat Tier 2 (Walkman, Game Handheld, Pager, Blender) dan 4 perangkat Tier 3 (Radio Tabung Antik, Mini Synth, CRT Portable, Kamera Film), plus 2 perangkat Tier 1 nyeleneh (Kipas Mini Ngambek, Senter Tahan Banting). Tiap blueprint menentukan: jumlah baut, tingkat debu awal, daftar modul dan difficulty, komponen yang dibutuhkan, deskripsi gejala yang lucu tapi informatif.
5. Tambah minimal 8 pelanggan generik baru (total 12) dengan dialog singkat bernada hangat dan humor kering. Pemilihan perangkat per hari mengikuti progresi tier: Hari 1-3 mayoritas Tier 1, Hari 4-7 campuran Tier 1-2, Hari 8+ muncul Tier 3. Logika ini di DayScheduler (murni, seeded, dengan unit test).

### C. Manajemen mikro
6. Junk Bin / Kanibalisasi (components/shop/JunkBinModal + logika di engine):
   - Tiap sore muncul 2-3 rongsokan (harga Rp15.000-40.000, seeded).
   - Beli, lalu bongkar di Workbench hanya saat tidak ada pelanggan di counter; memakan 20 menit waktu game.
   - Hasil bongkar: 2-4 komponen bekas yang masuk ke inventory sebagai scrapPart atau komponen biasa (kualitas K = 75 untuk scrap), dengan peluang kecil menemukan komponen langka (K = 100) yang disimpan sebagai flag/stok khusus.
7. Sistem Fokus + Kopi (hud/FocusCoffeeWidget): rentang 0-100, mulai 80 tiap malam, decay -1 per 4 detik nyata di Workbench; Fokus < 40 membuat kursor solder bergetar (amplitudo linear sampai 6 px di Fokus 0); Fokus >= 80 memperlebar zona emas +10%. Pemulihan: teh +30, kopi +50. Nonaktif total di Zen Mode.
8. Katalog 8 Upgrade (data/upgrades.ts, shop/SupplierCatalog tab Upgrade) sesuai PRD Bab 6.1. Semua efek diterapkan lewat SATU selector/fungsi murni getEffectiveStats(ownedUpgrades) supaya tidak tersebar di komponen. Upgrade permanen, tanpa jual-kembali, tidak bisa dibeli dua kali.
9. Fluktuasi harga komponen: setiap 2-3 hari (seeded dari seed + hari) harga bergeser +-20%. Tampilkan di Koran/Buletin Lokal sore hari beserta rumor singkat yang menjelaskan alasan (misal "harga kapasitor naik gara-gara pasar loak banjir"). Harga yang tampil di katalog memakai marketPriceMultiplier di state.
10. Listrik harian: Rp20.000, atau Rp30.000 jika memakai alat berdaya tinggi tanpa Lampu Amber Hemat Daya (definisikan alat "berdaya tinggi" di balance.ts dan catat di DECISIONS.md).

### D. Audio penuh
11. Lengkapi SoundEngine (Web Audio API murni, tanpa file eksternal): hujan dinamis dengan parameter intensitas (gerimis -> hujan deras -> badai, filtered pink noise), dengung neon 60 Hz sangat pelan, desis solder (bandpass white noise), beep multimeter sine 2400 Hz, lonceng pintu FM 2 nada E5 -> C5, klik sakelar/baut, static osiloskop, percikan polaritas salah, dan sukses "ting" kecil. Tiga slider terpisah (Musik, Hujan/Ambience, SFX) tersimpan di settings. Semua node dibersihkan saat tidak dipakai, tidak ada kebocoran AudioContext.

### E. Persistensi
12. Naikkan versi save ke 2. Tulis fungsi migrasi v1 -> v2 di SaveManager yang menambahkan field baru (focus, marketPriceMultiplier, ownedUpgrades, stok langka, dst.) dengan nilai default aman. Import save v1 harus tetap berhasil dan dimigrasi. Tambah unit test migrasi.

## Aturan kode (tetap berlaku dari Fase 1)
- Logika murni (EconomyEngine, DayScheduler, generator level routing, kalkulasi osiloskop, getEffectiveStats, SaveManager) tanpa import React dan punya unit test Vitest.
- Mini-game berupa komponen Canvas dengan requestAnimationFrame + delta time dan wajib membersihkan loop/listener saat unmount.
- Semua teks di i18n/id.ts; semua angka di data/balance.ts; RNG selalu seeded lewat utils.
- Jangan memecah kompatibilitas Fase 1: perubahan tipe harus kompatibel atau dimigrasi.
- Setiap aksi baru punya feedback visual (animasi < 150 ms, micro-shake/partikel) + SFX; hormati Reduce Motion.
- Pertahankan 60 FPS dan ukuran bundle produksi < 5 MB.

## Cara kerja
1. Mulai dengan rencana singkat: daftar file baru/ubah dan urutannya, serta daftar risiko.
2. Kerjakan per milestone; setelah tiap milestone jalankan `npm run build` dan `npm test`, perbaiki error sebelum lanjut:
   M1 tipe + balance + migrasi save v2 -> M2 perangkat & pelanggan baru + DayScheduler progresi tier -> M3 Trace Routing (generator, BFS, UI) -> M4 Oscilloscope (kalkulasi, UI, audio statis) -> M5 Fokus/Kopi + 8 upgrade + getEffectiveStats -> M6 Junk Bin + fluktuasi harga + Koran -> M7 SoundEngine penuh + polish game feel.
3. Di akhir perbarui README.md (fitur baru dan kontrol) dan DECISIONS.md (keputusan Fase 2), tulis CHANGELOG.md untuk v0.5.

## Acceptance criteria (semua harus terpenuhi)
- Build dan seluruh test lulus; tidak ada console error saat playthrough 5 hari.
- Keempat modul bisa dimainkan dan memengaruhi Q; ada test yang membuktikan Q sesuai rumus untuk campuran modul.
- Generator routing selalu menghasilkan level solvable (test 200 seed per difficulty); skor routing sesuai rumus.
- Kesejajaran osiloskop tervalidasi unit test (gelombang identik = 100%, fase terbalik < 50%).
- Junk Bin: beli -> bongkar -> komponen masuk inventory -> dipakai di perbaikan, berfungsi end-to-end.
- Harga berubah antar hari secara deterministik untuk seed yang sama; Koran menampilkan alasan.
- Semua 8 upgrade membeli, tersimpan, dan efeknya terukur (dites lewat getEffectiveStats).
- Fokus memengaruhi solder (getar kursor) dan lenyap di Zen Mode.
- Save v1 dapat diimpor dan dimigrasi ke v2 tanpa kehilangan progres.
- Audio: tiga slider bekerja, intensitas hujan berubah mengikuti cuaca, tanpa kebocoran AudioContext.

## Format output
Tampilkan: (1) rencana singkat + risiko, (2) kode lengkap per file yang baru atau berubah (bukan potongan) dengan path jelas, (3) catatan migrasi save dan perubahan tipe, (4) perintah menjalankan test, (5) daftar hal yang sengaja ditunda ke Fase 3 (narasi, event cuaca, ending, tutorial). Jangan menjelaskan hal yang sudah jelas dari kode.
```

**Setelah Prompt #2 selesai:** cek manual cepat (mainkan 5 hari, coba semua 4 modul dan Junk Bin), tempel `README.md` + `CHANGELOG.md` + `DECISIONS.md` terbaru, lalu minta saya membuatkan **Prompt #3** (mesin narasi: StoryEngine, dialog bercabang, 5 karakter utama, kalender arc 14 hari).
