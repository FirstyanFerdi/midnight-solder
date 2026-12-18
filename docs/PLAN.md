# Rencana Fase 13 — Midnight Solder (`v1.8`: Siang Hari, Tata Ruang, Ujian & Jam Hantu)

Rencana disusun dari baseline terukur pasca-Fase 12 (`dist/` `2.278.504 byte` across `47` berkas; `index` `148,38 kB` / `44,49 kB` gzip; `store-state` `290,90 kB` / `96,32 kB` gzip; `77/77` file test / `320/320` test lulus; `sim:economy 200` `Ahli/Biasa 1.27×`, `4 Gaya 1.018×`, `scenariosBalanced24 = true`). Target: membuka dimensi ruang kota (Siang Hari berbasis simpul), kepemilikan bengkel fisik (Tata Ruang Denah grid `MSROOM-`), puncak jenjang kemahiran (Ujian Sertifikasi dengan Pak Haji Teguh), dan identitas pukul `02:00` (*Jam Hantu* bertogel non-supranatural), sambil menjaga cerita utama 14 hari, rumus kualitas `Q`, syarat 3 ending, kode aksesibilitas, dan ukuran bundle `< 5 MB` (lazy-load modul & adegan besar).

---

## 1. Kontrak Fitur Fase 13 (`v1.8`)

### Kontrak A — Keliling Gang (*Fase Siang*)
- **Tujuan bagi pemain**: Memberikan fase siang opsional berbasis simpul sebelum Persiapan Sore agar gang dan warga terasa sebagai tempat nyata yang bisa dikunjungi, mengantar barang Titip, mencari rongsokan, dan membantu tetangga tanpa pernah menekan atau mengunci cerita.
- **Input**: Pemilihan salah satu dari **6–8 simpul lokasi** (Kedai Bu Sari, Pos Ronda, Warung Rokok, Kios Fotokopi, Bengkel Jarot, Rumah Pak Hendra, Kos Mira, Menara Raka, plus simpul musiman) via klik/keyboard, pemilihan salah satu dari **8 aktivitas** (`SCAVENGE`, `DELIVER_ORDER`, `HELP_NEIGHBOR`, `HANGOUT`, `LOCAL_SHOP`, `PHOTO_SPOT`, `CASE_CLUE`, `CHALLENGE_JAROT`), serta tombol **"Langsung ke Sore"** yang selalu tersedia kapan pun.
- **Output / Hadiah**: 4 slot siang harian (maks +2 dari Level/Tangga/Suasana di `balance.ts`, reset bersih tiap hari tanpa penalti sisa), stok suku cadang berbatas, pengiriman barang Titip (mengurangi antrean malam + tip/affinity berbatas), Kehangatan Gang, kemajuan Bukti Kasus/Foto, serta **30 kejadian siang** (`data/dayEvents.ts`) sesuai cuaca siang (`Cerah`, `Mendung`, `Gerimis`, `Hujan Deras`). Pendapatan siang dibatasi keras di `balance.ts` agar tidak menggantikan Pasar Loak/Supplier atau menjadi strategi uang tercepat.
- **Tempat di loop harian**: Fase opsional `DAY_PHASE` tepat sebelum `MORNING_PREP` (mulai Hari 2+, dapat dilewati 1 klik via *"Langsung ke Sore"* atau dimatikan lewat `settings.showDaytime`). Hari arc cerita tetap berjalan utuh pada malam hari.
- **Cara mengukur keberhasilan**:
  - `DayPhaseEngine` deterministik per seed, modul `SCAVENGE` lulus **200 seed × 3 difficulty** & checklist feel `19` modul, validasi otomatis `dayEvents.ts` + lokasi + aktivitas tanpa referensi rusak/dominasi mutlak, serta `simulateEconomy.ts` mengonfirmasi fase siang aman secara ekonomi.
- **Risiko & cara mundur**: Risiko fase siang terasa wajib/lambat atau merusak ekonomi → sediakan tombol bypass instan *"Langsung ke Sore"*, reset slot tanpa hukuman, pembatasan pendapatan harian (`dayEarningsCap`), dan pemisahan lazy chunk scene siang.
- **Koneksi ke >= 2 sistem lama**: `NeighborhoodEngine` (Kehangatan & simpul gang), `FleaMarketEngine`/`MarketTrendEngine` (harga lokal & stok), `StoryEngine`/`MomenEngine` (ngopi/ngobrol), `CaseEngine`/`PhotoTagger`/`RivalEngine` (bukti siang, foto siang, tantangan Jarot), `LedgerModal`/`TechnicianBookModal`.

### Kontrak B — Tata Ruang Bengkel (*Denah Grid & Kode `MSROOM-`*)
- **Tujuan bagi pemain**: Mengubah dekorasi slot menjadi tata ruang nyata di atas grid bengkel multi-zona yang memengaruhi pencahayaan, rendering adegan Konter/Meja Kerja, kucing Baut, dan bonus sinergi adjacency yang seimbang.
- **Input**: Penataan furnitur (**40+ item** di `data/furniture.ts`, footprint `1×1`..`3×2`, rotasi `0°/90°`) pada grid Ruang Depan (`10×6`, awal), Ruang Belakang (`8×5`), Gudang (`6×4`), dan Loteng (`6×4`) menggunakan seret/klik ATAU **keyboard penuh** (`Panah` gerak sel, `Enter` pilih/taruh, `R` putar, `Delete` simpan ke gudang), **Undo/Redo**, **6 Preset Siap Pakai**, **"Susun Otomatis"** deterministik, 3 slot tersimpan, serta impor/ekspor kode **`MSROOM-`**.
- **Output / Hadiah**: Rendering terpetakan di `CounterSceneCanvas`/`WorkbenchView` via `SpriteFactory` yang ada (tanpa mesin render kedua), hingga **14 aturan Sinergi Adjacency** (`data/synergies.ts`) yang semua berbatas keras dan punya trade-off ruang, panel transparan *"Kenapa bonus ini?"*, serta kontribusi pada `AmbienceEngine`, Baut, Pameran, Etalase Pusaka, dan Mode Foto.
- **Tempat di loop harian**: Dapat diakses dari `DAY_PHASE` maupun `MORNING_PREP` (saat toko tutup), opsional sepenuhnya (dekorasi/upgrade/Etalase lama otomatis terkonversi ke denah sah saat migrasi **Save v14** tanpa kehilangan item/efek).
- **Cara mengukur keberhasilan**:
  - `LayoutEngine` menjamin konektivitas BFS pintu→konter→meja kerja, bebas tumpang tindih, `"Susun Otomatis"` selalu valid, round-trip `MSROOM-` + fuzz **1.000 input rusak** nol crash, konversi save `v1..v13 -> v14` valid, serta penelusuran acak **5.000 tata letak** membuktikan tidak ada tata letak tunggal mendominasi ekstrem.
- **Risiko & cara mundur**: Risiko pemain memutus jalan atau save lama menghasilkan denah bentrok → validator BFS menolak penempatan pemutus jalur dengan pesan jelas, konverter migrasi merapikan sel bentrok otomatis, dan preset *"Susun Otomatis"* selalu memulihkan susunan sah 1 klik.
- **Koneksi ke >= 2 sistem lama**: `DecorEngine` & `AmbienceEngine` (tema & skor Suasana), `CatEngine` (area tidur/bermain Baut), `HeirloomEngine` & `ExhibitionEngine` (Etalase & pajangan), `UpgradeEngine` (`getEffectiveStats` untuk kopi/rak).

### Kontrak C — Ujian Sertifikasi (*Pak Haji Teguh*)
- **Tujuan bagi pemain**: Memberikan puncak pencapaian kemahiran teknis berbasis uji terstruktur dengan seed tetap dan penguji berkarakter ("Pak Haji Teguh") tanpa stres, biaya, ataupun game-over.
- **Input**: Mengikuti 5 jenjang ujian opsional (`DASAR` Lv 3, `PRESISI` Lv 5, `TELITI` Lv 7, `WARISAN` Lv 9, `MASTER` Lv 10 / Mastery 3 semua modul utama) lewat `ExamModal`, berlatih dulu lewat tombol **"Latihan Ujian"** (seed tetap + hantu ujian), dan opsi **"Ujian Ramah"** bila ingin menyalakan Assist dengan bobot penghargaan disesuaikan.
- **Output / Hadiah**: Predikat *Lulus / Cum Laude / Sempurna*, gelar *Pratama / Madya / Utama / Ahli / Master*, komentar humoris penguji dari pool **80+ baris**, sprite & potret 3 ekspresi + mini-arc 2 babak Pak Haji Teguh (`StoryEngine`), surat penguji, sertifikat pajangan (furnitur denah), skin alat eksklusif, slot Teknik tambahan, Cetak Biru, Lencana, dan Kartu Nama Teknisi di Buku Teknisi (tanpa hadiah uang besar).
- **Tempat di loop harian**: Diakses kapan saja saat toko persiapan/siang tanpa biaya masuk, tanpa batas percobaan, dan tanpa pengaruh mutator acak; skor terbaik tersimpan permanen.
- **Cara mengukur keberhasilan**:
  - Ke-5 soal ujian ber-seed tetap diverifikasi solvable di `ExamEngine.test.ts`; simulasi bot menunjukkan *Ahli* lulus `>= 95%`, *Biasa* `>= 60%`, dan *Pemula* `15–35%` pada Ujian Dasar; validasi 80+ komentar & mini-arc 2 babak bebas referensi rusak.
- **Risiko & cara mundur**: Risiko pemain frustrasi karena Assist mati default → tombol *"Latihan Ujian"* gratis + hantu pembanding selalu siap, ulang tak terbatas tanpa penalti, dan opsi *"Ujian Ramah"* membuka kelonggaran Assist kapan saja.
- **Koneksi ke >= 2 sistem lama**: `MiniGameShell`/`MasteryEngine` (modul & Teknik), `GhostEngine` (hantu ujian), `StoryEngine`/`MailboxEngine` (Pak Haji Teguh), `LayoutEngine` (sertifikat pajangan), `TargetEngine`/`TechnicianBookModal`.

### Kontrak D — Jam Hantu (*Pelanggan 02:00* & Togel Non-Supranatural)
- **Tujuan bagi pemain**: Memberikan identitas atmosferik khas pukul `02:00` berupa kunjungan langka penuh nostalgia hangat tentang penghuni lama gang (`data/nightGuests.ts`), dengan kendali penuh pemain untuk mematikannya atau mengganti ke mode non-supranatural.
- **Input**: Melayani 1 kunjungan langka (`1` per `10–14` malam setelah Hari 8 saat hujan & Suasana `>= Hangat`, bukan Malam Minggu/arc penuh) setelah isyarat lembut (caption + alternatif non-kilat), menghadapi twist lembut khusus per tokoh (dapat dinonaktifkan Assist), serta berinteraksi dalam dialog 2 babak (*mode Standar* vs togel *"Tanpa unsur supranatural"* ber-alias teks manusiawi biasa).
- **Output / Hadiah**: **10 tokoh** unik (`data/nightGuests.ts`), **25+ fragmen Kenangan** *"Arsip Seberang"*, komponen langka, kosmetik, trek Kaset *"Jam 2 Pagi"*, Cetak Biru, surat pendek di Kotak Surat, dan tab *Buku Tamu Seberang* di Buku Teknisi.
- **Tempat di loop harian**: Muncul opsional setelah pukul `02:00` (`clockMinutes >= 300`); boleh diabaikan tanpa penalti, tidak pernah memotong slot arc cerita utama maupun syarat ending.
- **Cara mengukur keberhasilan**:
  - `NightGuestEngine.test.ts` memastikan semua 10 tokoh muncul dalam `60` malam endless tanpa tokoh beruntun sama, setiap twist mutator menyisakan solusi valid pada generator mini-game, dan validator teks memastikan mode `noSupernatural: true` **0 referensi hantu/supranatural**.
- **Risiko & cara mundur**: Risiko pemain tidak menyukai unsur hantu atau kesulitan twist modul → togel Pengaturan `"Tanpa unsur supranatural"` mengganti seluruh teks ke alias realistis pendatang larut, dan Assist mematikan twist modul seketika.
- **Koneksi ke >= 2 sistem lama**: `StoryEngine`, `AmbienceEngine`, `MemoryEngine`, `MailboxEngine`, `MusicEngine` (trek Jam 2 Pagi), `MutatorEngine`/`MiniGameShell`, dan `TechnicianBookModal`.

---

## 2. Peta Perubahan & Manajemen Risiko (`M1–M12`)

- **Arsitektur File Baru Utama**:
  - Data: `src/data/furniture.ts`, `src/data/synergies.ts`, `src/data/dayLocations.ts`, `src/data/dayEvents.ts`, `src/data/exams.ts`, `src/data/teguhComments.ts`, `src/data/dialogue/teguh.ts`, `src/data/nightGuests.ts`, `src/data/letters/phase13Letters.ts`.
  - Engine: `src/engine/LayoutEngine.ts`, `src/engine/DayPhaseEngine.ts`, `src/engine/games/ScavengeEngine.ts`, `src/engine/ExamEngine.ts`, `src/engine/NightGuestEngine.ts`.
  - Sprite & UI (lazy-split via `vite.config.ts`): `src/art/sprites/teguhAndNightSprites.ts`, `src/components/day/DayPhaseView.tsx`, `src/components/day/LocationSceneCanvas.tsx`, `src/components/shop/LayoutEditorModal.tsx`, `src/components/shop/ExamModal.tsx`, `src/components/minigames/ScavengeGame.tsx`, tab & pengayaan baru di `TechnicianBookModal.tsx`, `LedgerModal.tsx`, `AudioControls.tsx`, `CounterSceneCanvas.tsx`.
- **Risiko Bundle & Performa**: Penambahan 40+ furnitur, 30 kejadian siang, 10 tokoh 02:00, dan scene kanvas siang dimitigasi dengan menambahkan jalur lazy chunk khusus di `vite.config.ts` agar chunk awal tetap ringan (`< 500 kB`/chunk, total `< 5 MB`).
- **Jadwal Milestone (`M1–M12`)**:
  - **M1**: Tipe (`src/types/game.ts`), angka keseimbangan (`src/data/balance.ts`), flag (`storyFlags.ts`), fitur (`featureUnlocks.ts`), migrasi **Save v14** (`SaveManager.ts` termasuk konversi dekorasi/Etalase/Tape Deck/kucing ke tata letak denah sah), & Kontrak Fitur (`docs/PLAN.md`).
  - **M2**: `LayoutEngine.ts` (validasi grid, konektivitas BFS, 14 sinergi berbatas, Susun Otomatis, kode `MSROOM-` + fuzz 1000) + `data/furniture.ts` (40+) + `data/synergies.ts` (14) + `tests/LayoutEngine.test.ts` (termasuk simulasi penelusuran acak 5.000 tata letak).
  - **M3**: `LayoutEditorModal.tsx` (Mode Tata: drag & keyboard penuh, Undo/Redo, 6 Preset, Susun Otomatis, 3 slot, panel *"Kenapa bonus ini?"*, `MSROOM-`) + pemeta render ke `CounterSceneCanvas.tsx` & `WorkbenchView.tsx`.
  - **M4**: `DayPhaseEngine.ts` + `data/dayLocations.ts` + peta/adegan siang `DayPhaseView.tsx` & `LocationSceneCanvas.tsx` (6–8 simpul, 4 slot + bonus berbatas, *"Langsung ke Sore"*, cuaca siang).
  - **M5**: Modul pluggable ke-19 **`SCAVENGE` (*Cari di Tumpukan*)** (`ScavengeEngine.ts` 200 seed × 3 difficulty, `ScavengeGame.tsx`, `feelPresets.ts`) + implementasi penuh 8 aktivitas siang (`DELIVER_ORDER`, `HELP_NEIGHBOR`, `HANGOUT`, `LOCAL_SHOP`, `PHOTO_SPOT`, `CASE_CLUE`, `CHALLENGE_JAROT`, `SCAVENGE`).
  - **M6**: **30 kejadian siang** (`data/dayEvents.ts`), dialog warga siang, efek cuaca hujan deras, serta integrasi cerita/Kasus/Rival/Titip.
  - **M7**: `ExamEngine.ts` + **5 ujian ber-seed tetap** (`data/exams.ts`) + UI `ExamModal.tsx` + *Hantu Ujian* & *Latihan Ujian* + simulasi kelulusan bot Ujian Dasar (`ExamEngine.test.ts`).
  - **M8**: **Pak Haji Teguh** (`teguhAndNightSprites.ts` sprite & 3 ekspresi potret, mini-arc 2 babak `dialogue/teguh.ts`, **80+ komentar penguji** `teguhComments.ts`, surat `phase13Letters.ts`) + hadiah sertifikat pajangan, gelar, skin eksklusif, & Kartu Nama Teknisi.
  - **M9**: `NightGuestEngine.ts` + **10 tokoh Jam Hantu** (`data/nightGuests.ts`) + 10 twist lembut mutator `MiniGameShell` + opsi Pengaturan *"Tanpa unsur supranatural"* + validator teks & generator solusi.
  - **M10**: **25+ fragmen Kenangan *Arsip Seberang***, trek Kaset *"Jam 2 Pagi"*, surat tokoh 02:00, serta isyarat halus beralternatif non-kilat + caption di `CounterView`/`CounterSceneCanvas`.
  - **M11**: Integrasi `LedgerModal` (rekap siang + denah + ujian + tamu 02:00), **Buku Teknisi** (4 tab baru: *Siang*, *Denah*, *Sertifikasi*, *Seberang*), **+30+ Lencana**, easter egg Teguh/Baut/Jarot, perluasan `getEffectiveStats` & Teknik, dan Telemetri lokal `v1.8.0`.
  - **M12**: Ekstensi `scripts/simulateEconomy.ts`, *Playthrough 14 Hari + Endless + keutuhan 3 Ending + skip Siang aman*, audit performa (`< 5 MB`) & aksesibilitas, serta pembaruan seluruh dokumen final (`README.md`, `CHANGELOG.md`, `DECISIONS.md`, `docs/*`).

---

## 3. Arsip Ringkas Fase 12 (`v1.7`) — SELESAI (`M1–M12`)
Seluruh 12 milestone Fase 12 selesai berurutan, terverifikasi oleh `vite build` (`6,57s`, **`2.278.504 byte` / `47` berkas** `< 5 MB`, `0` error TS), **`77/77` file test / `320/320` test lulus**, `sim:economy 200` (`Ahli/Biasa 1.27×`, `4 Gaya 1.018×`, `scenariosBalanced24 = true`), simulasi 1.000 pertandingan rivalitas, serta `check-secrets --all` (`370` berkas).

## 4. Arsip Ringkas Fase 11 (`v1.6`) — SELESAI
Seluruh **Gelombang 1 (M1–M5)** dan **Gelombang 2 (M6–M12)** Fase 11 (*Audit Menyeluruh & Penyempurnaan*) selesai pada commit `442f511` (`build` `1.953.800 byte` / `42` berkas, `73/73` file / `296/296` test lulus, `sim:economy 200` seimbang). Detail log historis tersimpan di [CHANGELOG.md](../CHANGELOG.md) dan [AUDIT.md](AUDIT.md).
