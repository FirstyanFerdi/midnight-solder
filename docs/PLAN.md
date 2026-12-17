# Rencana Fase 12 — Midnight Solder (`v1.7`: Misteri, Rivalitas & Pameran)

Rencana disusun dari baseline terukur pasca-Fase 11 (`dist/` `1.953.800 byte` across `42` berkas; `73/73` file test / `296/296` test lulus) agar tiga pilar motivasi baru (*deduksi*, *rivalitas ramah*, dan *pameran kreatif + foto*), ditambah paket pemanis (*Peristiwa Langit*, *Ritual Seduh `BREW`*, dan *Baut Berkembang*), memperdalam permainan tanpa mengganggu cerita utama 14 hari, rumus `Q`, syarat 3 ending, maupun aksesibilitas.

---

## 1. Kontrak Fitur Fase 12 (`v1.7`)

### Kontrak A — Kasus Misteri (*"Berkas Gang"*: Detektif Elektronik)
- **Tujuan bagi pemain**: Memberikan tantangan berpikir deduktif berbasis gejala bertentangan, bukti multi-alat, dan eliminasi hipotesis yang tenang serta opsional, berbeda dari tantangan refleks mekanik.
- **Input**: Pilihan pemain pada Papan Bukti (*keyboard-only* maupun pointer): memilih hingga 5 alat penyelidikan (`Wawancara`, `Telinga & Hidung` + pencocokan pustaka bunyi, `Tes Isolasi`, `Skema Lusuh` via mini-game Skema, dan `Riwayat`), menandai/mencoret 4–6 hipotesis, serta mengunci Dugaan Akhir.
- **Output / Hadiah**: Dugaan benar membuka jalur perbaikan efisien (komponen tepat disediakan gratis, modul tunggal terarah, bonus XP & `Q` ringan), menambah progres gelar *Detektif Gang* (1–5), `1` Kenangan unik per kasus, komponen langka, Cetak Biru, lencana, dan surat terima kasih. Dugaan salah (`<= 2` tanpa efek; sesudahnya memberi petunjuk lembut) tetap mengizinkan perbaikan lewat jalur standar tanpa penalti berat.
- **Tempat di loop harian**: Tersedia mulai Hari 4 (`<= 1` kasus tiap 3–4 malam via `VarietyDirector`/`EventDirector`, maks 2 aktif, tidak pernah menggantikan pelanggan arc utama, tidak pernah kedaluwarsa, bebas ditolak tanpa penalti).
- **Cara mengukur keberhasilan**:
  - Solver kendala murni di `CaseEngine` wajib membuktikan seluruh **24 kasus standar + 6 Kasus Dingin** memiliki tepat 1 hipotesis yang konsisten dengan seluruh bukti yang tersedia, setiap Kartu Bukti dapat diperoleh minimal 1 alat, dan nol kebocoran dini.
  - Tes UI keyboard-only Papan Bukti & simulasi playthrough memastikan cerita 14 hari + 3 ending tetap utuh bila semua kasus diabaikan.
- **Risiko & cara mundur**: Risiko pemain buntu saat deduksi atau lelah membaca → sediakan jalur perbaikan langsung (*trial-and-error* komponen normal), petunjuk lembut otomatis setelah 2 dugaan salah, dan tombol tolak halus/tutup tanpa penalti.
- **Koneksi ke >= 2 sistem lama**: (1) `InterviewEngine` + modul `PROBE_HUNT`/`FLOW_TILES`/`COLOR_CODE` varian Skema + Spesialisasi *Pembaca Gejala* & *Telinga Multimeter*, (2) `MemoryEngine` / `MailboxEngine` / `LedgerSummaryEngine` / `TechnicianBookModal` (tab *Berkas Gang*), (3) `NeighborhoodEngine` (Kehangatan memengaruhi pembawa kasus).

### Kontrak B — Rival Ramah & Lomba Servis (*Bang Jarot*)
- **Tujuan bagi pemain**: Memberikan motivasi kompetitif yang hangat, adil, dan bebas stres server/sosial melalui sosok rival karismatik ("Bang Jarot") di seberang gang.
- **Input**: Menerima tantangan Lomba Servis 3 ronde pada Malam Minggu (mulai Hari 7+, opsional penuh, atau kapan saja di mode santai/Musim) serta memilih dialog mini-arc 3 babak dan kunjungan di Peta Gang (`Bengkel Jarot`).
- **Output / Hadiah**: Perbandingan transparan Q + kecepatan + kebersihan melawan *hantu sintetis* Jarot. Menang memberi Piala Gang, stiker, Kenangan, & XP; **kalah** tetap membuka dialog hangat + Teknik uji coba `"Saran dari Jarot"` gratis selama 1 hari game! Musim Rivalitas 5 lomba memberi gelar *"Penantang"*, *"Setara"*, atau *"Tak Tertandingi"*. Nol kehilangan uang, stok, maupun reputasi.
- **Tempat di loop harian**: Lomba dijalankan terisolasi di Malam Minggu / mode santai tanpa memakan slot arc utama (`char_jarot` memakai `isMainCast: false` sehingga `EndingEngine` tidak pernah bergeser). Jarot juga muncul di Pasar Loak/komentar dunia & epilog kehangatan.
- **Cara mengukur keberhasilan**:
  - `RivalEngine` deterministik per seed; simulasi **1.000 lomba** menghasilkan peluang menang pemula `25–45%`, biasa `40–60%`, ahli `55–75%` melalui *rubber-banding* `85–105%` rata-rata 10 order terakhir pemain tanpa beruntun ekstrem.
  - Validator dialog 3 babak + surat Jarot + epilog gang lulus bersih.
- **Risiko & cara mundur**: Risiko pemain merasa tertekan kalah atau terganggu saat mengejar sewa → lomba 100% opsional, gratis, tanpa taruhan uang, dan kekalahan selalu memberi kompensasi positif (*fail-forward*).
- **Koneksi ke >= 2 sistem lama**: (1) `GhostEngine` (visual kursor hantu sintetis Jarot) & `PracticeRoomModal` (lomba ulang hantu rival), (2) `StoryEngine` (`STORY_FLAGS` baru), `NeighborhoodMapModal` (titik ke-9 *Bengkel Jarot*), `FleaMarketEngine`, & `MailboxEngine`, (3) `MasteryEngine` (Teknik uji coba) & `LedgerModal`.

### Kontrak C — Pameran Gang & Mode Foto
- **Tujuan bagi pemain**: Memberikan panggung ekspresif untuk memamerkan karya Rakitan bermutu, Pusaka Istimewa, kaset Mixtape, Pesanan Khusus `>= 4★`, dan Foto bengkel yang dikomentari tamu secara spesifik.
- **Input**: Memotret di Mode Foto (pilih sudut `Counter`/`Workbench`/`Etalase`, 6 filter prosedural, 8 bingkai, 12+ stiker piksel, caption `<= 40` karakter), menata hingga 6 karya pada slot Pameran, serta memilih atau menerima 1 dari 8+ Tema Pameran.
- **Output / Hadiah**: Tamu berkepribadian (`8–10` arketipe + pelanggan utama relevan) menilai setiap karya (bintang 1–5 + komentar dinamis `>= 400` kombinasi), memberi Pita Pameran, dekorasi eksklusif, tema/Kenangan, Bintang Bengkel, + dorongan singkat Suasana & Kehangatan Gang (tanpa hadiah uang besar agar tidak menjadi eksploit ekonomi). Foto tersimpan di Album Foto (maks 60, unduh PNG lokal via `canvas.toBlob`).
- **Tempat di loop harian**: Mode Foto selalu tersedia di HUD/Konter/Workbench/Etalase kapan pun (20 Foto Pesanan lunak opsional); Pameran dapat dimulai di akhir Musim, tiap 14 hari Endless, pasca-Hari 14, atau kapan pun dari menu Buku Teknisi.
- **Cara mengukur keberhasilan**:
  - `ExhibitionEngine` & `PhotoTagger` deterministik per seed; validasi otomatis menjamin nol tema/karya mustahil mendapat nilai baik, `>= 400` kombinasi komentar tamu tanpa duplikat dalam 50 sampel, dan penyimpanan gambar foto terpisah (`PhotoStorage`) tahan kuota penuh dengan LRU yang menjaga foto pameran.
- **Risiko & cara mundur**: Risiko `localStorage` cepat penuh oleh blob PNG → simpan metadata ringan di save utama dan data gambar di `IndexedDB` / `localStorage` terpisah dengan kompresi data URL terukur & proteksi `QuotaExceededError`.
- **Koneksi ke >= 2 sistem lama**: (1) `CraftingEngine`, `HeirloomEngine`, `MixtapeEngine`, `CommissionEngine` (sumber karya), (2) `AmbienceEngine` & `NeighborhoodEngine` (tag & bonus hangat), (3) `TechnicianBookModal` & `AchievementEngine`.

### Kontrak D — Paket Pemanis (*Peristiwa Langit*, *Ritual Seduh `BREW`*, & *Baut Berkembang*)
- **Tujuan bagi pemain**: Memperkaya nuansa malam hujan dengan peristiwa atmosferik langka, ritual menyeduh interaktif yang bermakna, serta ikatan hangat dengan Kucing Baut tanpa sistem perawatan/hukuman.
- **Input**: Mengamati 8 Peristiwa Langit seeded (1 per 12–20 malam), memainkan modul `BREW` (*Kopi Tubruk*, *Teh Tubruk*, *Wedang Jahe* sesuai `MiniGameDefinition` & `InputAdapter`), dan berinteraksi dengan Baut (usap, pilih 16 kostum & 10 trik).
- **Output / Hadiah**: Buff Fokus/kesabaran/Suasana lembut berbatas dari kualitas seduhan (`Biasa`/`Mantap`/`Juara`), kepribadian Baut (`Pemalas`, `Penasaran`, `Penjaga`, `Manja`) + kunjungan anak kucing kosmetik saat Suasana & Kehangatan tinggi, tag foto peristiwa langit, serta entri Buku Teknisi.
- **Tempat di loop harian**: Seluruhnya ringan dan dapat dilewati/diabaikan (`Seduh Cepat` lama tetap ada; Reduce Motion mengganti kilat meteor/petir dengan gradasi lembut; Baut 100% bebas lapar/sakit/mati).
- **Koneksi ke >= 2 sistem lama**: `MiniGameShell`/`MasteryEngine`, `FocusEngine`/`UpgradeEngine` (`getEffectiveStats`), `CatEngine`/`CounterSceneCanvas`, `AmbienceEngine`, dan `PhotoTagger`.

---

## 2. Urutan Milestone & Manajemen Risiko (`M1–M12`)

- **M1**: Tipe (`src/types/game.ts`), angka keseimbangan (`src/data/balance.ts`), flag cerita (`src/data/storyFlags.ts`), titik Peta Gang ke-9 `bengkel_jarot` (`neighborhood.ts`), migrasi **Save v13** (`SaveManager.ts`), dan Kontrak Fitur (`docs/PLAN.md`).
- **M2**: `CaseEngine.ts` + solver kendala validasi kasus + struktur data kasus + unit test.
- **M3**: UI Papan Bukti (*keyboard-first*), 5 alat penyelidikan, integrasi Wawancara & modul varian Skema.
- **M4**: 24 kasus standar + 6 Kasus Dingin + surat/hadiah + `DayScheduler` / `LedgerModal`.
- **M5**: `RivalEngine.ts` + simulasi 1.000 lomba + pembanding hantu rival + alur Lomba Servis 3 ronde.
- **M6**: Karakter **Bang Jarot** (sprite piksel, potret 3 ekspresi, mini-arc 3 babak di `StoryEngine`, surat, integrasi `Bengkel Jarot`) + Musim Rivalitas 5 lomba.
- **M7**: `ExhibitionEngine.ts`, `PhotoTagger.ts`, `data/exhibitionTaste.ts` (8+ tema, 8–10 arketipe tamu, perakit komentar `>= 400` kombinasi), & validasi otomatis.
- **M8**: UI Pameran Gang, **Mode Foto** (6 filter, 8 bingkai, stiker, teks, ekspor PNG `canvas.toBlob`, low-flash Reduce Motion), **PhotoStorage** terpisah ber-LRU, & 20 Foto Pesanan.
- **M9**: **8 Peristiwa Langit** (visual aman fotosensitif, musik reaktif, reaksi Baut/foto, Buku Pengamat Langit).
- **M10**: Modul **`BREW` (*Ritual Seduh*)** di `MiniGameRegistry` (200 seed × 3 difficulty) + **Baut Berkembang** (4 kepribadian, 16 kostum, 10 trik, anak kucing kosmetik).
- **M11**: Integrasi `LedgerModal`, **Buku Teknisi** (5 tab baru + filter/titik baru), **+36 Lencana** (`172+`), Spesialisasi & **+12 Teknik baru**, dan telemetri lokal `v1.7.0`.
- **M12**: Ekstensi `scripts/simulateEconomy.ts`, playthrough 14 hari + Endless + 3 ending, audit aksesibilitas & performa (bundle `< 5 MB`, `~60 FPS`), serta pembaruan seluruh dokumentasi akhir (`README.md`, `CHANGELOG.md`, `DECISIONS.md`, `docs/*`).

---

## 4. Ringkasan Penyelesaian Fase 12 (`v1.7`) — SELESAI (`M1–M12`)
Seluruh 12 milestone Fase 12 selesai berurutan di cabang `main`, diverifikasi oleh `vite build` (`6,58s`, **`2.278.504 byte` / `47` berkas** `< 5 MB`, `0` error TS), `sim:economy 200` (`Ahli/Biasa 1.27×`, `4 Gaya 1.018×`, `scenariosBalanced24 = true`), simulasi 1.000 pertandingan rivalitas, serta validasi `check-secrets --all` (`370` berkas).

## 3. Arsip Ringkas Fase 11 (`v1.6`) — SELESAI
Seluruh **Gelombang 1 (M1–M5)** dan **Gelombang 2 (M6–M12)** Fase 11 (*Audit Menyeluruh & Penyempurnaan*) selesai pada commit `442f511` dengan `build` `1.953.800 byte` (`42` berkas), `73/73` file / `296/296` test lulus, dan `sim:economy 200` seimbang. Detail log historis tersimpan di [CHANGELOG.md](../CHANGELOG.md) dan [AUDIT.md](AUDIT.md).
