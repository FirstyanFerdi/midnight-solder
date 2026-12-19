# Changelog

## [1.9.0] — Fase 14: Perombakan Tata Letak UI & Pengembangan Fitur *(Dalam Pengerjaan)*

### Fondasi & Audit
- **Audit UI Menyeluruh & Kontrak Fitur ([UI_AUDIT.md](docs/UI_AUDIT.md), [PLAN.md](docs/PLAN.md))**: inventaris lengkap `85` komponen antarmuka, pemetaan `3.061` hex hardcode, `39` wild `z-index`, `507` mikro-teks `<12px`, temuan fokus trap di `MiniGameShell.tsx` & `ClosingRitualOverlay.tsx`, prosedur verifikasi resolusi `1280×720–2560×1080` / skala `100–150%`, serta Kontrak Fitur & roadmap `M1–M12`.
- **Save `v15` & Preferensi UI (`SaveManager.ts`, `types/game.ts`, `balance.ts`, `featureUnlocks.ts`, `storyFlags.ts`)**: menaikkan `SAVE_VERSION` ke `15`, menambahkan pengaturan tata letak (`uiDensity`, `uiScale`, `hudPins`, `recentDestinations`, `quickJumpHistory`), fondasi state `researchState`, `festivalState`, `classState`, aturan buka bertahap (`RESEARCH_LAB`, `NIGHT_CLASS`, `GANG_FESTIVALS`), serta uji migrasi `v14 -> v15` di `SaveManager.test.ts`.
- **Token Desain & Kerangka Tunggal `AppShell` (`src/ui/tokens.ts`, `AppShell.tsx`, `index.css`, `DesignTokensAndUiContract.test.ts`)**: menyusun skala jarak 4/8 px, 6 tingkat tipografi (`>= 12/14 px`), `Z_LAYERS` bernama, `UI_SEMANTIC_TOKENS` bebas ketergantungan warna (`>= 4.5:1` WCAG AA), 3 kepadatan (`Nyaman`/`Standar`/`Ringkas`), bingkai panggung `16:9` aman ultrawide di `App.tsx`, serta pelarang otomatis hex/px/z mentah di `src/ui/**`.
- **Pustaka Komponen `src/ui/kit/` & Galeri UI `?ui=1` (`UiGalleryPage.tsx`, `docs/UI_GUIDE.md`)**: menyediakan **17 komponen baku** (*Panel, Button, Toggle, Slider, Tab, Modal <= 2 lapis + trap fokus, Toast <= 3 + pause on hover/focus, Tooltip, ProgressBar, Badge, Empty/Loading/ErrorState, ListItem, Card, DialogBox, KeyHint*), halaman pratinjau `?ui=1`, panduan desain, dan uji SSR Vitest penuh.
- **Perombakan HUD 3-Zona, Konter/Meja Kerja & `MiniGameShell` (`TopBarHUD.tsx`, `hudPins.ts`, `ClockWidget.tsx`, `FocusCoffeeWidget.tsx`, `CounterView.tsx`, `WorkbenchView.tsx`, `ToolRack.tsx`, `ComponentDrawer.tsx`, `MiniGameShell.tsx`)**: merapikan HUD menjadi 3 zona (Info `>= 14px`, **HUD Pin** maks `6` dapat diatur, **Tray Status**), memasang `useModalFocusTrap` pada `MiniGameShell`, menghapus mikro-teks `< 12px`, menstandarkan target sentuh `>= 32px`, dan menambahkan bilah `KeyHint` 1 baris di Konter, Meja Kerja, dan Mini-Game.
- **Buku Teknisi 2-Tingkat + `Ctrl+K`, Meja Pagi, Pengaturan & Papan Pintasan `?` (`QuickJumpPalette.tsx`, `ShortcutHelpModal.tsx`, `ToastQueueView.tsx`, `TechnicianBookModal.tsx`, `MorningPrepModal.tsx`, `AudioControls.tsx`, `LedgerModal.tsx`)**: mengelompokkan navigasi Buku Teknisi menjadi 2 tingkat dengan **Lompat Cepat `Ctrl+K`**, merombak *Meja Pagi* menjadi 3 tab + tujuan terakhir + 1 tombol primer buka toko, menambahkan kartu pratinjau kepadatan/skala + tombol *Kembalikan Default* per kategori di Pengaturan, **Papan Pintasan `?`** kontekstual, antrean `ToastQueueView` (`<= 3`), & perapian teks `LedgerModal`.
- **Standarisasi Modal/Overlay Sekunder, Penutupan Celah Focus-Trap & Pseudolokalisasi `+40%` (`ClosingRitualOverlay.tsx`, `SafeModeModal.tsx`, `ViewErrorBoundary.tsx`, `NightEventModal.tsx`, `StorySceneOverlay.tsx`, `TutorialOverlay.tsx`, `src/ui/pseudoloc.ts`, `docs/UI_AUDIT.md`)**: memigrasikan overlay & modal sekunder ke `Z_LAYERS` + kelas `--ms-*`, menutup celah terakhir `useModalFocusTrap` (`MISSING_TRAP = 0` di seluruh `98` berkas UI, `0` pelanggaran token di `src/ui/**`), serta menambahkan `pseudolocalizeText` (`+40%`) pada uji kontrak UI.

### Laboratorium Riset, Festival Gang & Kelas Malam
- **Logika Laboratorium Riset & Skema (`src/data/research.ts`, `src/engine/ResearchEngine.ts`, `UpgradeEngine.ts`, `ResearchEngine.test.ts`)**: menambahkan **45 simpul riset** dalam **5 cabang** dengan pilihan berpasangan eksklusif, **Riset Ulang gratis `1×/hari`**, **15 Skema tercetak**, **10 Eksperimen Kecil**, **125 catatan penemuan *"Eureka!"*** unik, perolehan organik *Catatan & Jam Riset* dari servis/wawancara/kasus/ujian, serta pembatasan keras efek `<= +20%` (`RESEARCH_BALANCE.maxStatContributionCap`) tervalidasi asiklik DAG + jangkauan `<= 30` hari.

---

## [1.8.0] — Fase 13: Siang Hari, Tata Ruang, Ujian & Jam Hantu

### Ditambahkan
- **Keliling Gang *Fase Siang* (`DayPhaseEngine.ts`, `DayPhaseView.tsx`, `LocationSceneCanvas.tsx`, `data/dayLocations.ts`, `data/dayEvents.ts`)**: fase opsional sebelum Persiapan Sore berisi **9 simpul lokasi** (adegan piksel siang 480×270 ramah *Reduce Motion*), `4..6` slot harian bebas penalti (reset bersih tiap pagi), **8 aktivitas penuh** termasuk antar order *Titip* (memangkas antrean malam lewat `DayScheduler`), **32 kejadian siang** terseleksi seeded, tombol instan **"Langsung ke Sore"**, serta pembatasan kas ketat `DAY_PHASE_BALANCE.dailyEarningsCap`.
- **Modul Pluggable Ke-19 `SCAVENGE` (*Cari di Tumpukan*: `ScavengeEngine.ts`, `ScavengeGame.tsx`, `techniques.ts`)**: 3 variasi (`TUMPUKAN_KARDUS`, `GOT_KERING`, `LACI_KIOS`), isyarat panas-dingin audio/teks/bilah, 100% keyboard + pointer (`InputAdapter`), **200 seed × 3 tingkat** teruji selalu dapat diselesaikan, **3 Teknik seimbang** (`tech_scavenge_*`) + varian rahasia `JEJAK_TERTIMBUN`, serta perluasan `scavengePrecisionBonus` di `UpgradeEngine`.
- **Tata Ruang Bengkel *Mode Tata* (`LayoutEngine.ts`, `LayoutEditorModal.tsx`, `data/furniture.ts`, `data/synergies.ts`)**: grid 4 zona (`RUANG_DEPAN..LOTENG`), **44 furnitur**, **14 sinergi berbatas keras**, konektivitas BFS pintu→konter→meja kerja, `Undo`/`Redo`, *Susun Otomatis*, 6 preset, 3 slot tersimpan, kode berbagi **`MSROOM-1-`** (fuzz-tested `1.000` input + simulasi `5.000` tata letak), pemetaan visual ke `CounterSceneCanvas`/`WorkbenchView`, dan migrasi dekorasi/upgrade lama pada **Save `v14`**.
- **Ujian Sertifikasi Teknisi & *Pak Haji Teguh* (`ExamEngine.ts`, `ExamModal.tsx`, `data/exams.ts`, `data/teguhComments.ts`, `data/dialogue/teguh.ts`, `teguhAndNightSprites.ts`)**: 5 ujian ber-seed tetap (`DASAR..MASTER`), bobot `65/20/15`, *Latihan Ujian* & hantu kalibrasi bot (`Pemula 15–35%` / `Biasa >= 60%` / `Ahli >= 95%`), opsi *Ujian Ramah* (`×0,88`), sprite & potret 3 ekspresi + mini-arc 2 babak `Pak Haji Teguh` (`isMainCast: false`), **84 komentar unik**, 5 surat resmi (`phase13Letters.ts`), piagam denah, skin Solder Kuningan, slot teknik ekstra, serta Kartu Nama Teknisi.
- **Jam Hantu Pukul `02:00` (`NightGuestEngine.ts`, `data/nightGuests.ts`, `memories.ts`, `musicTracks.ts`, `CounterView.tsx`, `MiniGameShell.tsx`)**: kunjungan langka 1 per 10–14 malam setelah Hari 8 saat hujan & Suasana `>= 50` (melewati Malam Minggu & arc penuh) dari **10 tokoh × 2 babak**, 10 mutator aman aksesibilitas/fotosensitif (nonaktif otomatis bila Assist/Zen aktif), togel Pengaturan **"Tanpa unsur supranatural"** dengan validator teks `0` istilah mistis, **26 Kenangan *Arsip Seberang***, **10 surat tokoh 02:00**, sprite & potret 48×64/64×64 prosedural, **Kaset 5 *"Jam 2 Pagi"***, serta isyarat pukul `02:00` bebas kilat di Konter.
- **Hub Buku Teknisi, Rekap Malam, +36 Lencana (`208`), +3 Rahasia Gang (`17`) & Telemetri `v1.8.0`**: 4 tab baru Buku Teknisi (*Siang*, *Denah*, *Sertifikasi*, *Seberang*), perluasan `LedgerModal` & teaser besok, togel Pengaturan `showDaytime` & `examFriendlyMode`, serta `fase13Summary` lokal anonim di `TelemetryEngine` (`v1.8.0`), menjaga **dist/ `2.547.925 byte` (`50` berkas `< 5 MB`)** dan seluruh 3 ending cerita 14 hari utuh.

---

## [1.7.0] — Fase 12: Misteri, Rivalitas & Pameran

### Ditambahkan
- **Kasus Misteri *"Berkas Gang"* (`CaseEngine.ts`, `EvidenceBoardModal.tsx`, `data/cases/*`)**: **24 kasus standar + 6 Kasus Dingin**, 5 alat penyelidikan (*Wawancara*, *Telinga & Hidung* ber-6 profil audio/bau sintetis, *Tes Isolasi*, *Skema Lusuh* pada `PROBE_HUNT`/`COLOR_CODE`/`FLOW_TILES`, *Riwayat*), solver kendala matematis deterministik (`CaseEngine.test.ts`), Papan Bukti *keyboard-first* bebas ketergantungan warna, petunjuk lembut otomatis bila salah >= 2 kali + jalur *Trial & Error* lunak, 5 Peringkat Detektif Gang, **30 Kenangan khusus**, serta **10 surat terima kasih** tanpa menggantikan slot pelanggan utama.
- **Rival Ramah *Bang Jarot* & Musim Rivalitas (`RivalEngine.ts`, `RivalMatchModal.tsx`, `jarotSprites.ts`, `dialogue/jarot.ts`, `letters/jarotLetters.ts`)**: tokoh rival flamboyan ber-`isMainCast: false`, sprite piksel + 3 ekspresi potret, mini-arc 3 babak + surat + pedagang rotasi + titik ke-9 Peta Gang `bengkel_jarot` + epilog *Satu Musim Kemudian*, Lomba Servis 3 ronde dengan *rubber-banding* adaptif (`85–105%`) & hantu sintetis, Musim Rivalitas 5 lomba (3 gelar), serta Teknik uji coba fail-forward `"Saran dari Jarot"` saat kalah terhormat.
- **Pameran Gang & Mode Foto Polaroid (`ExhibitionEngine.ts`, `ExhibitionModal.tsx`, `PhotoTagger.ts`, `PhotoStorage.ts`, `PhotoModeModal.tsx`, `exhibitionTaste.ts`)**: Mode Foto 3 sudut (`Counter`/`Workbench`/`Etalase`), 6 filter, 8 bingkai, 14 stiker, **20 Permintaan Foto**, penyimpanan terpisah `PHOTO_STORAGE_KEY` + IndexedDB ber-LRU pelindung foto Pameran + unduh PNG `canvas.toBlob`, serta Pameran Gang 6 slot (9 tema, 14 arketipe tamu + tokoh utama, **>1.080 variasi komentar prosedural**, dan 4 Pita Gang).
- **Paket Pemanis (`SkyEventEngine.ts`, `skyEvents.ts`, `BrewEngine.ts`, `BrewGame.tsx`, `bautEvolution.ts`, `CatEngine.ts`, `CatBautWidget.tsx`)**: **8 Peristiwa Langit** aman fotosensitif (setiap 12–20 malam, lewat Hari 14, +8 Kenangan langit), modul pluggable ke-18 **`BREW` (*Ritual Seduh*: Kopi Tubruk, Teh Tubruk, Wedang Jahe — 200 seed × 3 tingkat)**, serta **Baut Berkembang** (4 kepribadian, 16 kostum, 10 trik 1×/malam, dan kunjungan anak kucing *Kecil* kosmetik tanpa lapar/sakit/kematian).
- **Hub Terpadu, Peningkatan Lencana & Teknik, Telemetri `v1.7.0` (`TechnicianBookModal.tsx`, `LedgerModal.tsx`, `achievements.ts`, `techniques.ts`, `TelemetryEngine.ts`, `SaveManager.ts`)**: 5 tab baru Buku Teknisi (*Berkas Gang*, *Rivalitas*, *Pameran*, *Album Foto*, *Pengamat Langit*), teaser & statistik malam di `LedgerModal`, **+36 Lencana (`172` total)**, **+12 Teknik seimbang (`48` total di seluruh 18 modul)**, penguatan `seduhan_cermat`, Save `v13`, serta `sim:economy 200` + simulasi 1.000 lomba (`RivalEngine.test.ts`).

---

## [1.6.0] — Fase 11: Audit Menyeluruh & Penyempurnaan

### Audit, Ketahanan & Performa
- **Audit Menyeluruh & Rencana Prioritas ([AUDIT.md](docs/AUDIT.md), [PLAN.md](docs/PLAN.md))**: inventaris lengkap 25 sistem nyata beserta skor & bukti kode, baseline terukur, daftar temuan teknis, serta 2 Kontrak Fitur (*Shift Mingguan `MSW-`* & *14 Easter Egg Rahasia Gang*).
- **Stabilitas Kode & Hapus Kode Mati (`MiniGameRegistry.ts`, `MiniGameShell.tsx`, `PracticeRoomModal.tsx`)**: menghapus wrapper mati `JournalModal.tsx`, mengganti seluruh `7× @typescript-eslint/no-explicit-any` dengan `AnyMiniGameDefinition` dan `MiniGameShell<TInstance, TRawInput>` ketat, serta membersihkan 4 timer unmount di `CatBautWidget`, `FeelLabPage`, `TapeDeckModal`, dan `WorkbenchView` (`StabilityAndCodeQuality.test.ts`).
- **Ketahanan Save `v12` & `ViewErrorBoundary` Modal Global (`SaveManager.ts`, `useGameStore.ts`, `App.tsx`)**: menutup celah Safe Mode overwrite lewat guard & karantina `CORRUPT_SAVE_QUARANTINE_KEY`, mencatat backup `Pre-Migrasi` saat upgrade di `STORAGE_KEY`, serta membungkus `?feel=1`, `?gallery=1`, 9 modal global, dan `SafeModeModal` dalam `ViewErrorBoundary`.
- **Optimasi Canvas Hujan (`RainCanvas.tsx`, `docs/PERFORMANCE.md`)**: cache offscreen 3 `createRadialGradient`, siluet bangunan, dan 52 embun (`buildRainStaticLayers`) + `Drop.strokeStyle` pra-hitung (`dist/` `1.953.800 byte` across 42 berkas).

### Ditambahkan & Disempurnakan
- **Sinergi Dunia & Fix Perk Rank-6 (`workshopStyles.ts`, `reactions.ts`, `ReactionsEngine.ts`)**: menurunkan ambang unreachable perk Rank-6 (`mc_6`, `py_6`, `rs_6`, `pg_6`) dari `minLevel: 11` ke `10` dan memvalidasi batas level; menghubungkan Rak Pajangan (`CRAFT_SHELF`), Aliran Tinggi (`HIGH_FLOW`), & Musim (`SEASON_ACTIVE`) ke reaksi pelanggan (`174` total komentar kontekstual).
- **Shift Mingguan (`MSW-`) & 14 Easter Egg *Rahasia Gang* (`DailyShiftEngine.ts`, `easterEggs.ts`, `EasterEggEngine.ts`, `achievements.ts`)**: tantangan mingguan 3 malam terisolasi per `YYYYWww` lokal (`<= 20` riwayat, kode `MSW-`), 14 rahasia organik terkait Baut/Papan Neon/5 Tokoh/Radio/Rak Alat/Mixtape/Kotak Surat di tab *Rekor & Hantu* Buku Teknisi, serta +6 lencana (**136 lencana total**).
- **Kenyamanan UI/UX, Audio, i18n & Telemetri `v1.6.0` (`index.css`, `AudioControls.tsx`, `ProbeHuntGame.tsx`, `id.ts`, `TelemetryEngine.ts`)**: menerapkan `settings.skipAnimations` secara global, `:focus-visible` `#4EF0D0`, animasi pop-in modal seragam, pengaman hotkey vs dialog/`<select>`, sinkron `monoAudio` saat impor/restore, ducking `ProbeHuntGame`, sentralisasi `i18n/id.ts`, audit duplikat 7 katalog narasi (`ContentRepetitionAndI18nAudit.test.ts`), serta ekspor `moduleTelemetrySummary` di telemetri `v1.6.0`.

---

## [1.5.0] — Fase 10: Rebrand "Midnight Solder" & Deepening Pass

### Diubah & Identitas Baru
- **Rebrand Penuh ke *Midnight Solder* & Migrasi Kunci Aman**: papan neon "MIDNIGHT SOLDER" interaktif di layar judul (`MidnightSolderLogo.tsx`) dengan jingle 2 detik FM (`E5 -> C5` + desis solder), favicon SVG prosedural, kode berbagi baru **`MSTAPE-`**, **`MS-`**, dan **`MSG1:`** beserta dukungan kompatibilitas penuh format lama (`KKTAPE-`, `KK-`, `KKG1:`, `KORSLET_GHOST_FILE`), serta migrasi kunci `localStorage` ke `midnight_solder_*` (menyimpan salinan kompatibilitas lama).
- **Save `v11` Ber-Checksum, Backup 3-Slot & Mode Aman (`SaveManager.ts`, `SafeModeModal.tsx`, `ViewErrorBoundary.tsx`)**: verifikasi checksum JSON anti-korup, rotasi cadangan otomatis hingga 3 slot, dan jendela Mode Aman saat impor atau baca data bermasalah.

### Ditambahkan
- **Suasana Toko & 6 Tema Bengkel (`themes.ts`, `AmbienceEngine.ts`, `AmbiencePanelModal.tsx`, `CounterSceneCanvas.tsx`)**: skor Suasana `0–100` dari 9 penyumbang berbatas keras, 5 tingkatan (*Dingin* hingga *Legendaris*), keselarasan 6 tema dekorasi/kosmetik/kaset, pencahayaan hangat dinamis di Konter, dialog transparan *"Kenapa Suasana segini?"*, dan reaksi Baut berbaring nyaman.
- **Buku Teknisi, Papan Target & 7 Gelar Tangga Teknisi (`TechnicianBookModal.tsx`, `targets.ts`, `TargetEngine.ts`, `featureUnlocks.ts`, `FeatureUnlockEngine.ts`)**: hub terpadu (`B`) dengan pencarian/filter/rekomendasi netral opsional, **42 Target Malam** lunak, **7 Gelar Tangga Teknisi**, pengungkapan fitur bertahap (`data/featureUnlocks.ts`), serta Pengaturan berkategori + pencarian + **4 Preset Aksesibilitas 1-Klik** (`AudioControls.tsx`).
- **Penguasaan 1–5, 36 Teknik + 6 Teknik Warisan, Momentum, Gas Terus & Feel Lab (`techniques.ts`, `MasteryEngine.ts`, `MiniGameShell.tsx`, `feelPresets.ts`, `FeelLabPage.tsx`)**: 36 Teknik ber-trade-off + 6 Teknik Warisan dari Pusaka *Istimewa*, Momentum `1.0× -> 1.3×`, ronde bonus sukarela *Gas Terus* (`<= 10d`, `+5%` cap 100), 12 Varian Rahasia, Sorotan Harian, dan halaman dev **`?feel=1` Feel Lab**.
- **Dunia Dinamis, Warga Tetap & Teks Anti-Repetisi (`reactions.ts`, `ReactionsEngine.ts`, `TemplateText.ts`, `momentsAndCrossovers.ts`, `MomenEngine.ts`, `EndingEngine.ts`)**: **156 komentar kontekstual** ber-tag dengan anti-ulang 10 langkah, pembangkit kalimat `TemplateText` (`>= 1000` kombinasi), **6 Warga Tetap**, **15 Momen Bersama**, **6 Adegan Silang**, perluasan **Epilog "Satu Musim Kemudian"**, serta **+24 kejadian malam**, **+60 surat**, **+40 segmen Radio**, **+30 fragmen Kenangan**, dan **+20 dialog Baut**.
- **4 Gaya Bengkel, Loadout Alat, Tren Pasar 7 Hari & QoL Veteran (`workshopStyles.ts`, `WorkshopStyleEngine.ts`, `MarketTrendEngine.ts`, `AutoCompleteEngine.ts`, `TechnicianStyleModal.tsx`, `ToolRack.tsx`)**: 4 jalur Gaya Bengkel × 6 perk (selisih simulasi pendapatan **2,0%** <= 15%), Loadout Alat (2 slot modifikasi + penamaan kustom + 4 tingkat Patina), sparkline harga 7 hari di Koran Morning Prep, kecepatan konter **`1×/1.5×/2×`**, hotkey veteran (`B`/`M`/`F`/`A`/`S`/`R`/`D`), **Inspeksi Padat**, **Pratinjau Rentang Q**, serta opsi **Selesaikan Otomatis Tier 1 ★5**.
- **Integrasi Rekap, +30 Lencana (Total 130), Telemetri v1.5 & Optimasi Performa (`LedgerModal.tsx`, `achievements.ts`, `TelemetryEngine.ts`, `vite.config.ts`, `SpriteFactory.ts`, `docs/PERFORMANCE.md`, `docs/DEPTH_AUDIT.md`)**: ringkasan Suasana/Target/Tangga/Gaya di Rekap Malam, total **130 Lencana**, ekspor telemetri lokal v1.5.0, cache LRU 256 entri di `SpriteFactory`, serta pemisahan bundle DAG (`dist/` **~1,83 MB** tanpa chunk `> 500 kB`).

---

## [1.4.0] — Fase 9: Restorasi Pusaka, Malam Lain, Hantu Rekor & Penutup Malam

### Diubah (Rebrand)
- **Identitas Baru: Midnight Solder (*Bengkel Jam Malam*)**: seluruh nama game di Layar Judul (`index.html`, `src/i18n/id.ts`, `src/App.tsx`), dialog konter & peta gang (`CounterView.tsx`, `NeighborhoodMapModal.tsx`), papan neon & adegan akhir (`EndingScene.tsx`, `EndingEngine.ts`, `endings.ts`), telemetri (`TelemetryEngine.ts`), nama berkas ekspor (`midnight-solder-*.json`), skrip peluncur (`dev.bat`, `package.json`), serta dokumentasi diperbarui ke **Midnight Solder**, sementara kunci `localStorage` historis (`korslet_kenangan_save_v1`, `korslet_kenangan_ghosts_v1`), kode berbagi (`KKTAPE-`, `KKG1:`, `KK-`), dan pembacaan impor format hantu `KORSLET_GHOST_FILE` tetap dipertahankan demi kompatibilitas penuh save lama.

### Ditambahkan
- **2 Modul Mini-Game Pluggable Baru (`RustScrubEngine.ts`, `RustScrubGame.tsx`, `CoilWindingEngine.ts`, `CoilWindingGame.tsx`, `MiniGameRegistry.ts`)**:
  - **`RUST_SCRUB` ("Gosok Karat Logam")**: bersihkan karat logam mengikuti arah serat (`0°`, `45°`, `90°`) lewat pointer drag atau keyboard (`WASD`/`Panah` + `Spasi`/`Q`/`E`) sambil menjaga bar Tekanan tetap aman. Teruji solvable di 200+ seed per tingkat kesulitan.
  - **`COIL_WINDING` ("Gulung Kumparan")**: gulung lapisan kawat tembaga berirama dengan bar Zona Rapi, kontrol klik-tahan / `Spasi` / `Q`-`E` / Scroll, serta audio naik per lapisan selesai. Teruji deterministik di 200+ seed per tingkat kesulitan.
  - Total kini **17 modul pluggable** terdaftar di `MiniGameRegistry`.
- **Restorasi Pusaka Multi-Malam & Etalase Konter (`heirlooms.ts`, `HeirloomEngine.ts`, `heirloomSprites.ts`, `HeirloomStationModal.tsx`, `CounterSceneCanvas.tsx`, `JournalModal.tsx`)**:
  - **6 Pusaka Bersejarah**: *Radio Tabung "Sultan" 1962*, *Mesin Jahit Antik "Merpati 58"*, *Proyektor Film 8mm*, *Gramofon Piringan Kayu*, *Kamera Lipat Klasik 1954*, dan *Jam Meja Listrik Berlonceng* — masing-masing memiliki 5–7 tahap bervariasi, sprite bertahap (karat -> bersih sebagian -> tirai/kilap penuh), dan 4–6 fragmen kisah asal-usul anti-spoiler.
  - **Stasiun Restorasi & Etalase Konter**: kerjakan di Fase Sore (`-10` Fokus awal malam, gratis di Zen) atau jam malam sepi (`+30` menit), ulangi tahap **1× gratis per malam** untuk menaikkan Kemilau (`BIASA` / `BAGUS` / `ISTIMEWA`), buka tirai Etalase di Konter dengan lampu sorot progresif, dapatkan surat terima kasih pemilik lama di Kotak Surat, serta bonus pasif Fokus maksimal **`+10`** total.
  - **5 Jalur Perolehan Bebas FOMO**: titipan cerita Pak Hendra (dialihkan via dialog arc 2 tanpa mengubah cerita utama), Lapak Misterius Pasar Loak, Kejadian Malam, Kotak Surat, dan Musim Gang (termasuk fallback Pasar Loak agar tidak pernah terlewat permanen).
- **Mode Skenario "Malam Lain" (`ScenarioEngine.ts`, `data/scenarios/chapter1..4.ts`, `OtherNightsModal.tsx`)**:
  - **24 skenario buatan tangan dalam 4 bab** (*Pemanasan Gang*, *Musim Hajatan*, *Gang Berguncang*, *Teknisi Sejati*) berjalan di sandbox terisolasi penuh (`saveStateToLocalStorage` ditahan saat `activeScenarioRunId` aktif sehingga tidak menyentuh save cerita utama), lengkap dengan 12 jenis `ScenarioRule`, petunjuk strategi gratis, ulangi instan seed identik, target 1–3 bintang, pembukaan bab berambang 6★, dan tab **Piala Gang**.
- **Hantu Rekor Lokal & Papan Rekor (`GhostEngine.ts`, `GhostStorage.ts`, `MiniGameShell.tsx`, `PracticeRoomModal.tsx`, `AudioControls.tsx`)**:
  - Perekaman 20 Hz terkuantisasi + codec delta-RLE + checksum (`<= 4 KB/run`) di penyimpanan browser terpisah (`<= 200` rekaman / `<= 600 KB` dengan LRU aman), ekspor/impor `.json` tervalidasi, serta kursor hantu semi-transparan + Pembanding Waktu langsung (`-2,3d` / `+0,8d`) pada **Ruang Latihan Seed Tetap A/B/C**, **Malam Lain**, dan **Shift Harian**.
  - Tab baru **Rekor** di `JournalModal.tsx` menampilkan rekor pribadi, grafik sparkline tren akurasi, dan tombol **"Lawan Hantu"** langsung.
- **Penutup Malam Interaktif (`closingLines.ts`, `ClosingRitualEngine.ts`, `ClosingRitualOverlay.tsx`)**:
  - Urutan tutup toko interaktif berbatas maksimal `7,5 detik` (matikan sakelar neon, meja, etalase, kunci pintu, Baut tidur) dengan **62 kalimat "Selamat Malam"** kontekstual anti-ulang dalam jendela 5 malam, bisa dilewati instan (`Spasi` / `Esc`) atau dimatikan di Pengaturan.
- **Integrasi, +20 Lencana, Spesialisasi & Save `v10`**:
  - **20 lencana baru** (**100 total** di `achievements.ts`), perluasan `kuas_lembut` (`RUST_SCRUB`) dan `tangan_dingin` (`COIL_WINDING`) via `UpgradeEngine.getEffectiveStats`, ringkasan Pusaka/Malam Lain/Rekor di `LedgerModal.tsx`, telemetri `v1.4.0`, lencana versi **`v1.4`** di layar judul, serta migrasi Save berantai `v1..v9 -> v10`.

---

## [1.3.0] — Fase 8: Pesanan Khusus, Mixtape Maker & Kotak Surat

### Ditambahkan
- **Pesanan Khusus ("Buatkan", bukan "Perbaiki") (`commissionParts.ts`, `commissions.ts`, `CommissionEngine.ts`, `CommissionDesignModal.tsx`, `InspectionOverlay.tsx`, `DayScheduler.ts`, `dialogue/commissions.ts`)**:
  - Mulai Hari 5 ke atas (maksimal 1 tawaran baru/malam, maksimal 2 pesanan aktif), pelanggan dapat meminta perakitan alat khusus dari nol tanpa menggeser antrean cerita utama dan bebas ditolak tanpa penalti reputasi.
  - **Meja Rancang** interaktif: memilih *1 dari 7 casing*, *komponen inti dari stok (`ORIGINAL` / `SCRAP` / `RARE`)*, *2–3 dari 5 modul perakitan nyata (`MiniGameShell`)*, serta *0–2 dari 7 pelengkap opsional*, dilengkapi 5 bilah atribut live (`DAYA`, `TAHAN`, `JELAS`, `MUDAH`, `GAYA`) dan 2 pertanyaan klarifikasi pembuka target.
  - **42 Brief Terverifikasi Solver** (`32` brief warga generik + `10` brief pelanggan utama), matriks komponen non-dominan ketat, bayaran net setara `1.3–1.6×` servis Tier 3, keterlambatan hanya memangkas bonus tip, dan **1× revisi gratis** pada hasil `<= 2★`.
- **Mixtape Maker & Kode Berbagi `KKTAPE-` (`mixtapePresets.ts`, `MixtapeEngine.ts`, `TapeDeckModal.tsx`, `MusicEngine.ts`, `tapeTaste.ts`, `dialogue/tapeGifts.ts`)**:
  - **Studio Kaset Pita (`TapeDeckModal`)**: atur Tempo `68–92 BPM`, Swing `0–40%`, 4 Mood (*Hangat, Sendu, Ceria, Misterius*), 12 nada dasar, 10 progresi akord & 8 pola drum (sebagian terbuka bertahap via progres bengkel), 3 instrumen (`RHODES`, `PLUCK`, `PAD`), 4 pola bas, kepadatan melodi/akord, 4 tekstur (`Hujan`, `Desis Vinyl`, `Goyang Pita`, `Gema`), panjang `4/8 bar`, sampul piksel prosedural `<canvas>`, label warna & 7 stiker, pratinjau langsung Web Audio, serta simpan hingga **12 kaset**.
  - **Codec `KKTAPE-` Offline**: encode/decode Crockford Base32 + CRC-8 anti salah ketik, teruji terhadap 1.200+ mutasi string acak tanpa melempar error.
  - **Hadiah Kaset & Radio Gang**: kaset buatan dapat dihadiahkan di konter berdasarkan profil selera pelanggan (`0–100%`, `+1..+4` afinitas), memicu lapisan gitar akustik dari Mira, segmen *Kiriman Pendengar* pada Radio Gang milik Pak Hendra, kehangatan kedai Bu Sari / menara Raka, dan pujian berbonus kecil di Mode Santai / Musim Gang.
- **Kotak Surat, Kartu Pos Prosedural & 109 Surat (`postcardSprites.ts`, `letters/*.ts`, `MailboxEngine.ts`, `MailboxModal.tsx`)**:
  - **14 template kartu pos piksel** prosedural lengkap dengan cap pos dan perangko, diantar tertunda `1–4 hari` oleh perbaikan baik/Masterwork, Pesanan Khusus, hadiah kaset, hadiah rakitan, maupun kejadian malam — tersimpan selamanya tanpa kedaluwarsa, dengan titik kecil tenang + tombol *"Baca semua nanti"*.
  - **109 Surat Anti-Spoiler** (`10+` surat per tokoh utama lintas `arcStage 0–3` & flag cabang + `59` surat warga generik & Musim Gang), dilengkapi klaim lampiran (komponen, kupon kopi, kas kecil, stiker, serta **kaset NPC `KKTAPE-` yang langsung bisa diputar**) dan balasan opsional 2 nada (*Hangat* / *Jenaka*).
- **Integrasi Rekap, Journal, +16 Lencana, Telemetri & Save `v9`**:
  - Tab baru **Pesanan**, **Kaset**, dan **Surat** (termasuk galeri kartu pos) di `JournalModal.tsx`, ringkasan Pesanan/Kaset/Surat di `LedgerModal.tsx`, **16 lencana baru** (**80 total** di `achievements.ts`), bonus spesialisasi `obrolan_hangat` (+1 klarifikasi) & `gelombang_jinak` (+3 Jelas/rank) via `UpgradeEngine.getEffectiveStats`, telemetri lokal v1.3.0, serta migrasi Save berantai `v1..v8 -> v9`.

---

## [1.2.0] — Fase 7: Dunia Hidup, Detektif Perbaikan & Proyek Rakitan

### Ditambahkan
- **Wawancara Gejala & Dugaan Berhadiah (`interviews.ts`, `InterviewEngine.ts`, `interviewDetails.ts`, `InspectionOverlay.tsx`)**: opsi 2–3 pertanyaan gejala dari 6 pilihan untuk menyingkap petunjuk modul & komponen, pembekuan waktu antrean saat wawancara, tebakan dugaan berhadiah (`+8 XP`, `+1 part`, `Aliran +0,5` tanpa penalti salah), cerita tambahan bagi 5 tokoh utama, serta pintasan **Inspeksi Cepat** tetap tersedia.
- **Pasar Loak Interaktif & Tawar-Menawar (`vendors.ts`, `FleaMarketEngine.ts`, `FleaMarketModal.tsx`, `JournalModal.tsx`)**: 4 lapak (Rongsokan, Komponen Bekas, Kaset & Piringan, Lapak Misterius saat Malam Minggu/hujan lebat/badai), 6 pedagang unik lengkap dengan **Kartu Pedagang**, **BargainGame** diskon `0–35%` (tetap bisa beli harga normal bila gagal menawar), **Kotak Misterius** transparan (`22%` peluang komponen langka, maks 3/sore + fitur Intip), misi komponen tanpa tenggat, dan tombol **Beli Cepat**.
- **Bangku Proyek, 16 Cetak Biru, Rak Pajangan, Hadiah & Album Karya Sendiri (`blueprints.ts`, `craftSprites.ts`, `CraftingEngine.ts`, `CraftBenchModal.tsx`, `craftGifts.ts`, `AlbumModal.tsx`)**: 16 proyek rakitan unik dengan sprite piksel `16×16` yang dirakit melalui 2–3 modul mini-game nyata (`MiniGameShell`), 3 slot **Rak Pajangan** konter (maks 2 terjual/malam), 3 mod kosmetik (`LED_WARNA`, `STIKER_KUSTOM`, `BIP_KUSTOM`), efek alat bantu terbatas, hadiah favorit ke pelanggan di konter, serta tab **Karya Sendiri** di Album Kenangan.
- **EventDirector & 36 Kejadian Malam (`nightEvents.ts`, `EventDirector.ts`, `NightEventModal.tsx`)**: 36 skenario slice-of-life gang (warga, cuaca, teknis, Kucing Baut, misteri) yang muncul 1–2 kali per malam di waktu konter tenang tanpa menimpa adegan cerita utama, disertai tab **Kejadian Gang (X/36)** di Jurnal.
- **Peta Gang 8 Titik & Kehangatan Tetangga (`neighborhood.ts`, `NeighborhoodEngine.ts`, `NeighborhoodMapModal.tsx`, `CounterSceneCanvas.tsx`, `EndingEngine.ts`)**: tingkat kehangatan `0–5` untuk 8 lokasi di sekitar bengkel, kunjungan sore harian terbatas (maks 3/hari), bonus ringan terbatas (diskon warung, sabar pelanggan, bias kejadian baik), cahaya jendela gedung tetangga dinamis di balik jendela konter, dan paragraf penutup kehangatan gang pada Epilog.
- **Radio Gang (`data/radio/segments.ts`, `RadioEngine.ts`, `RadioWidget.tsx`, `SoundEngine.ts`, `MusicEngine.ts`)**: 3 stasiun (`93.4 FM Gang FM`, `AM 1080 Gelombang Hendra`, & `87.9 MHz Frekuensi K` khusus badai/flag K) dengan **125 segmen siaran** reaktif terhadap cuaca/bendera cerita/kehangatan, subtitle teks langsung di konter, dan auto-ducking `MusicEngine`.
- **Magang Sore Dimas (`InternEngine.ts`, `internDimas.ts`, `InternModal.tsx`)**: syarat buka Level `>= 4` & kehangatan gang `>= 2`, 3 Rank progres, 3 tugas harian (*Lap Debu Awal* `-30%..50%`, *Sortir Komponen*, *Rapikan Laci* `+5..+12 Fokus`), upah opsional `Rp 15.000/sore`, pelepasan lunak tanpa penalti, serta mini-arc 3 babak via `StoryEngine`.
- **Cerita Samping 3 "Musim Gang" (`seasons.ts`, `seasons.ts` dialog, `SeasonEngine.ts`, `SeasonModal.tsx`)**: 3 musim 7 malam bebas urutan (*Pasar Malam Gang Tengah*, *Minggu Pemadaman Bergilir*, *Tujuh Malam Hujan Abadi*) terbuka setelah Hari 14, Mode Santai, atau New Game+ tanpa penguncian tanggal kalender asli.
- **Kustomisasi Teknisi, Susunan Meja & +22 Lencana Baru (`cosmetics.ts`, `CosmeticEngine.ts`, `TechnicianStyleModal.tsx`, `ToolRack.tsx`, `achievements.ts`)**: 24 item kosmetik (Rambut, Jaket, Topi, Aksesori) + palet warna, potret teknisi langsung di konter, pengurutan 6 alat meja (`toolLayout`) sinkron shortcut `1–6`, 22 lencana baru (**64 total**), pembaruan *Rekap Malam* (`LedgerModal`), serta telemetri v1.2 dan migrasi Save **v8** (`v1..v7 -> v8`).

---

## [1.1.0] — Fase 6: Mini-Game Beragam & Tidak Monoton

### Ditambahkan
- **Arsitektur Modul Pluggable (`src/components/minigames/core/`)**: kontrak seragam `MiniGameDefinition`, `ModuleSpec`, `MiniGameResult`, wrapper universal `MiniGameShell` (judul, petunjuk 1 baris, Jeda, Reset modul, Assist, Lewati maks akurasi 60 tanpa penalti, indikator kemajuan, hasil 1–3 bintang, panduan modul pertama yang bisa di-*skip*), abstraksi input `InputAdapter` (pointer + keyboard lengkap `Arrow/WASD`, `Space/Enter`, `Q/E`), dan pusat registrasi `MiniGameRegistry` untuk **15 tipe modul**.
- **Direktur Variasi (`src/engine/VarietyDirector.ts`, `src/data/deviceModules.ts`)**: jadwal buka bertahap aman (Hari 1–3 modul klasik, Hari 4–6 +3 modul, Hari 7–9 +3 modul, Hari 10+ & Endless seluruh modul meja kerja), aturan anti-monoton (maks 2 kali berturut-turut tipe sama, min 3 jenis dalam 5 order, jaminan variasi tiap malam), serta penyelarasan 6 slot alat bengkel.
- **11 Modul Mini-Game Baru (Mesin Murni + Canvas Hi-Bit + Audio + Uji 200 Seed)**:
  1. `PROBE_HUNT` — **Cari Titik Mati** (`ProbeHuntEngine.ts`, `ProbeHuntGame.tsx`): deduksi titik rusak PCB ala *mini-Minesweeper* bersertifikat deduktif + nada beep berbeda angka 0–3 (`SoundEngine.playProbeBeep`).
  2. `COLOR_CODE` — **Baca Pita Warna** (`ColorCodeEngine.ts`, `ColorCodeGame.tsx`): terjemahkan nilai tahanan/sekering menjadi susunan 3–4 pita warna berlabel kode & bentuk.
  3. `FLOW_TILES` — **Alur Arus** (`FlowTilesEngine.ts`, `FlowTilesGame.tsx`): putar kepingan petak tembaga menyambungkan VCC hingga GND sambil mengisolasi jalur korslet.
  4. `BELT_PULLEY` — **Sabuk Karet** (`BeltPulleyEngine.ts`, `BeltPulleyGame.tsx`): pasang ukuran sabuk penggerak & atur pin tensioner pada kaset/piringan (`SoundEngine.playRubberCreak`).
  5. `GEAR_MESH` — **Roda Gigi** (`GearMeshEngine.ts`, `GearMeshGame.tsx`): rakit rangkaian 3–5 roda gigi berputar sinkron menghubungkan penggerak ke target.
  6. `TUBE_WARMUP` — **Pemanasan Tabung** (`TubeWarmupEngine.ts`, `TubeWarmupGame.tsx`): stabilkan heater dan bias agar tabung hampa berpijar hangat optimal tanpa trip termal.
  7. `DISCHARGE` — **Buang Muatan** (`DischargeEngine.ts`, `DischargeGame.tsx`): tuntun probe ground melalui koridor aman menuju titik GND sampai tegangan 0V.
  8. `TUNER_DIAL` — **Cari Stasiun** (`TunerDialEngine.ts`, `TunerDialGame.tsx`, `radioBroadcasts.ts`): putar dial AM/FM hingga sinyal puncak & dengarkan 8 potongan siaran radio tengah malam + auto-ducking `MusicEngine`.
  9. `REFLOW` — **Kurva Panas** (`ReflowEngine.ts`, `ReflowGame.tsx`): kendalikan daya pemanas menjaga grafik suhu mengikuti kurva preheat–soak–reflow–cool.
  10. `LENS_WIPE` — **Pembersihan Lensa** (`LensWipeEngine.ts`, `LensWipeGame.tsx`): seka kaca optik & koloni jamur tipis dengan kain mikrofiber (mendukung bonus perk `kuas_lembut`).
  11. `TWEEZER_SALVAGE` — **Pinset Rongsokan** (`TweezerSalvageEngine.ts`, `TweezerSalvageGame.tsx`, `JunkBinModal.tsx`): sortir komponen utuh & tabung emas langka dari arang hangus untuk bonus hasil bongkar rongsokan (berdampingan dengan **Bongkar Cepat**).
- **Varian Lanjutan 4 Modul Klasik**: *Solder Pin Rapat* (`TIGHT_PINS`), *Slot Salah Cetak* (`WRONG_SLOT`), *Jalur Kabel Terbatas* (`LIMITED_WIRE`), dan *Osiloskop Dual-Channel* (`DUAL_CHANNEL`) pada mesin & UI modul klasik.
- **Mutator Meja Kerja, Tantangan & Hadiah Sempurna (`MutatorEngine.ts`, `ChallengeEngine.ts`)**: 6 mutator lembut pada Tier 2–3 (`REMANG`, `MEJA_GOYANG`, `TANGAN_LICIN`, `KABEL_KUSUT`, `BURU_BURU`, `KOPI_TUMPAH`) dengan proteksi nonaktif di *Zen Mode*, *Assist Mode*, & *Santai*; 3 tantangan baru (`FLAWLESS_STREAK`, `ZERO_ASSIST`, `PROBE_MASTER`); serta bonus tip/XP perbaikan Sempurna.
- **Ruang Latihan, Bintang Penguasaan, 4 Skin Alat & Catatan Teknisi (`MasteryEngine.ts`, `PracticeRoomModal.tsx`, `JournalModal.tsx`, `ToolRack.tsx`)**: bintang penguasaan `0–3` per modul, 4 skin kosmetik alat permanen, latihan bebas uang tanpa risiko (cap `+20 XP/hari`), modul belum terlihat terkunci `???`, serta tips ringan di *Catatan Teknisi*.
- **Konten Tambahan & Migrasi Save `v7`**: +7 perangkat baru total **30 perangkat** (`jam_kuku_antik`, `lampu_lava_retro`, `mesin_jahit_mini`, `kalkulator_tabung`, `radio_mobil_tua`, `pemutar_piringan`, `proyektor_slide`) lengkap dengan sprite piksel, gejala diagnostik, dan +21 fragmen Kenangan total **90 fragmen**; migrasi Save `v1..v6 -> v7` lossless di `SaveManager.ts`.

---

## [1.0.0-beta] — Fase 5: Replayability & "Satu Malam Lagi"

### Ditambahkan
- **Etika Desain & Prinsip Anti Dark Pattern (`docs/DESIGN_PRINCIPLES.md`)**: seluruh sistem replayability bersifat opsional, bebas timer penghukum absen, bebas kehilangan *streak*, dan bebas mata uang premium.
- **Aliran (*Flow Combo*) & Tantangan Opsional (`FlowEngine.ts`, `ChallengeEngine.ts`)**: meter Aliran `0–5` (+4% tip/tingkat non-Zen, tersisa `min(flow, 2)` di pagi berikutnya) serta 12 tantangan opsional (peluang 40%, bonus +10%–25% & +12 XP tanpa penalti gagal).
- **Level Bengkel & 12 Spesialisasi (`LevelEngine.ts`, `src/data/perks.ts`, `SpecializationModal.tsx`)**: XP per kualitas & tier untuk Level `1–10`, 12 spesialisasi di 3 cabang (*Tangan*, *Mata*, *Hati*, maks rank 3), serta **Respec Gratis** saat Persiapan Pagi.
- **Album Kenangan Polaroid (`memories.ts`, `MemoryEngine.ts`, `AlbumModal.tsx`, `MemoryUnlockToast.tsx`)**: 69 fragmen unik (3 per perangkat × 23 perangkat + validator registry), pembobotan perangkat belum lengkap di `DayScheduler`, serta hadiah koleksi setiap kelipatan 10 fragmen.
- **Musik Generatif Lo-Fi 4 Kaset (`MusicGenerator.ts`, `MusicEngine.ts`, `src/data/musicTracks.ts`)**: pembangkit Web Audio murni untuk Rhodes + bass + drum lembut + vinyl crackle, lapisan reaktif Aliran/cuaca/jam, ducking saat SFX/dialog cerita, serta 4 kaset koleksi (*Hujan Pertama*, *Kopi Tubruk*, *Neon Basah*, *Jam 3 Pagi*).
- **Rekap Malam 2.0 (`LedgerSummaryEngine.ts`, `LedgerModal.tsx`)**: animasi hitung naik menghormati *Reduce Motion*, rating 1–5 bintang, *Highlight Malam*, Kenangan baru malam ini, 3 bilah progres target terdekat, *Teaser Besok* bebas spoiler, serta tombol **Simpan & Keluar** langsung.
- **Pelanggan Langganan & 20 Mikro-Cerita (`LoyaltyEngine.ts`, `src/data/customers.ts`, `src/data/dialogue/microStories.ts`)**: 10 sifat pelanggan unik pada pelanggan generik, kedekatan `0–10`, hadiah di tingkat 5, serta 20 mikro-cerita satu malam di tingkat 10.
- **Variasi Mini-Game Tier 2–3 (`MiniGameVariationEngine.ts`)**: *Solder Beruntun*, *Pin Bergeser*, dan *Gelombang Bergerak* yang otomatis nonaktif di difficulty 1 maupun saat *Assist Mode* aktif.
- **Dekorasi 6 Slot, Toko Bintang Bengkel, 42 Lencana & Statistik (`decorations.ts`, `decorSprites.ts`, `DecorEngine.ts`, `achievements.ts`, `AchievementEngine.ts`, `DecorModal.tsx`, `AchievementsStatsModal.tsx`)**: 24 dekorasi + 4 hadiah prestise ★, batas bonus Fokus/kesabaran ketat, 42 lencana lokal, dan pelacakan `playTimeSeconds`.
- **Kartu Malam, Preset Kesulitan, Kesulitan Adaptif & New Game+ (`nightCards.ts`, `CardEngine.ts`, `AdaptiveEngine.ts`)**: 20 Kartu Malam *trade-off* untuk Endless/Shift Harian, 3 preset kesulitan (*Santai*, *Normal*, *Teknisi Sejati*), adaptif lembut transparan, serta NG+ (membawa Album, Dekorasi, Lencana, Kaset, 50% level, sewa +15%/siklus, urutan cerita non-K acak).
- **Shift Harian 3 Malam Offline (`DailyShiftEngine.ts`, `DailyShiftModal.tsx`)**: tantangan deterministik berbasis tanggal `YYYYMMDD` dengan modal tetap Rp 350.000, backup otomatis save utama, Top 30 riwayat skor pribadi, dan kode skor `KK-YYYYMMDD-<skor>`.
- **Telemetri Lokal Opt-In & Simulasi Ekonomi (`TelemetryEngine.ts`, `scripts/simulateEconomy.ts`, `docs/BALANCE_REPORT.md`)**: log playtest JSON opsional offline + verifikasi simulasi 500 run × 3 profil (`ahli/biasa = 1.24x`).
- **Migrasi Save `v6` (`SaveManager.ts`)**: migrasi berantai lossless `v1 -> v2 -> v3 -> v4 -> v5 -> v6`.

---

## [0.95.0] — Fase 4: Peningkatan Visual Piksel, Kucing Baut, Tutorial & Aksesibilitas

### Ditambahkan
- **Fondasi Hi-Bit Pixel Art (`src/art/`, `docs/ART_GUIDE.md`)**: palet malam hangat (`palette.ts`), `SpriteFactory` berbasis grid teks dengan cache `OffscreenCanvas` dan validasi registry (`tests/SpriteFactory.test.ts`), kompositor cahaya 3-tier (`Lighting.ts`), serta penyesuaian kualitas otomatis `QualityEngine.ts` + Galeri Aset (`?gallery=1`).
- **Counter View Piksel 480×270 (`CounterSceneCanvas.tsx`)**: upscaling integer + *letterbox* `#080B14`, paralaks kursor 3 lapis, kota jauh + kendaraan lewat, papan neon *"WARUNG SARI"* berkedip, embun kaca dapat diusap (grid `48×24`), tumpukan kotak titipan, jam analog, mug kopi beruap, dan genangan air.
- **Karakter 48×64, Potret 64×64 & Generator Generik (`characterSprites.ts`, `genericCustomerSprites.ts`)**: sprite animasi idle/bicara + 3 ekspresi untuk 5 tokoh utama dan generator berlapis (`composeSpriteLayers`) untuk 13 profil pelanggan generik.
- **Workbench & 23 Perangkat 192×112 (`workbenchSprites.ts`, `deviceSprites.ts`, `DeviceBoardCanvas.tsx`)**: sprite alat/komponen/sekrup dan seluruh 23 perangkat dengan 2 state (casing tertutup & PCB terbuka dengan jalur tembaga, debu, korosi, dan LED nyala), plus restyle 4 mini-game bertema CRT/PCB retro.
- **Skin UI Retro & Tipografi OFL (`@fontsource/silkscreen`, `src/index.css`)**: header/tombol bergaya retro 9-slice, layar judul berlatar hujan dengan neon huruf K berkedip, opsi **Font Sederhana**, dan **Ukuran Teks Dialog** (100%–150%).
- **Partikel Pool & Game Feel (`Particles.ts`, `tests/Particles.test.ts`)**: `ParticlePool` tanpa alokasi per frame untuk 9 tipe partikel (asap solder, kilau timah, percikan korslet, debu, uap teh, konfeti Masterwork, dll.) dan jeda mikro *hitstop* `45–50 ms`.
- **Kucing Kampung "Baut" (`CatEngine.ts`, `catSprites.ts`, `CatBautWidget.tsx`)**: 8 state perilaku (`SLEEP`, `IDLE_SIT`, `STRETCH`, `GROOM`, `WATCH_RAIN`, `STARTLED`, `PURR`, `WALK`), reaksi petir, elus `+3 Fokus` (1x/malam), suara dengkuran `playCatPurr()`, dan celoteh acak maks 2x/malam.
- **Tutorial Hari 1 & Petunjuk Kontekstual (`TutorialEngine.ts`, `TutorialOverlay.tsx`, `ContextualHintBanner.tsx`)**: 11 langkah pengamatan state tanpa memblokir input, mode latihan solder gratis timah Hari 1, pelindung anti-Botched Hari 1, pesan *"Tersesat?"* setelah 20 detik, tombol *Putar Ulang Tutorial*, dan 6 banner petunjuk sekali muncul.
- **Aksesibilitas Lengkap (`docs/ACCESSIBILITY.md`, `useModalFocusTrap.ts`, `AudioControls.tsx`)**: navigasi keyboard + fokus trap dialog, kustomisasi tombol, mode *Toggle* sebagai pengganti *Hold* (sekrup & solder), *Assist Mode*, *Snap Routing*, 3 mode buta warna + bentuk pembeda, audio mono + teks keterangan suara `[petir]`/`[lonceng pintu]`, serta wilayah `aria-live` pembaca layar.
- **Optimasi & Simulasi 14 Hari (`tests/Playthrough14Days.test.ts`)**: code-splitting `AssetGallery` & `EndingScene` dengan `React.lazy`/`Suspense` dan verifikasi playthrough penuh Hari 1–14 + migrasi Save `v5`.

---

## [0.9.0] — Fase 3b: Cuaca, Event Malam Spesial & Layar Ending

### Ditambahkan
- **WeatherEngine Murni** (`src/engine/WeatherEngine.ts`): tiga kondisi cuaca (`DRIZZLE`, `HEAVY_RAIN`, `THUNDERSTORM`), badai tetap cerita di Hari 4, 9, 13, cuaca acak seeded Endless Mode (batas badai maks 1 dalam 4 hari), prakiraan akurat 100% di koran pagi `MorningPrepModal`, serta dukungan camilan Bu Sari di Malam Minggu.
- **K `requiresWeather` & Fallback Arc**: "K" kini hanya muncul saat cuaca `>= HEAVY_RAIN` dan jam `>= 01:00`, dengan penjadwalan ulang otomatis via `pendingKStoryId` (batas Hari 13) jika terlewat.
- **Visual Hujan & Guntur** (`RainCanvas.tsx`, `SoundEngine.ts`): kepadatan & kecepatan hujan/embun per cuaca, kilat petir seeded tiap 8–15 detik (aman fotosensitif, alternatif redup lembut pada `Reduce Motion`), serta suara guntur prosedural `playThunder()`.
- **Event Blackout 20 Detik** (`BlackoutEngine.ts`, `BlackoutOverlay.tsx`): peluang 35% saat `THUNDERSTORM` (22:30–02:00), menunda saat dialog K, menjeda waktu/kesabaran/Fokus/mini-game, overlay cahaya senter mengikuti kursor, sakelar aki cadangan di pojok ruangan (+10 Fokus / -15 Fokus tanpa penalti reputasi, tanpa penalti di Zen Mode), dan panah petunjuk lembut setelah 8 detik.
- **Malam Minggu & Same-Night** (`DayScheduler.ts`, `InspectionOverlay.tsx`, `CounterView.tsx`): Hari 6 & 12 (+ siklus mingguan Endless), 6–8 pelanggan, kesabaran `-10%`, penonaktifan *Titip* dengan alasan UI untuk order `requiresSameNight`, serta neon & ambience lebih ramai.
- **Layar Ending Sinematik Lengkap** (`EndingEngine.ts`, `src/data/endings.ts`, `EndingScene.tsx`): menggantikan stub ending dengan 4–5 adegan Canvas prosedural per ending (`A_LIGHTS_ON`, `B_PROFESSIONAL`, `C_MOVE_ALLEY`), epilog dinamis `composeEpilogue`, keheningan kota untuk Ending B, ringkasan statistik penuh (`totalRevenue`, `totalTips`, `masterworkCount`, `seenEndings`), dan tombol *Mode Santai*, *Ekspor Save JSON*, serta *Main dari Awal*.
- **Migrasi Save v4** (`SaveManager`): migrasi berantai `v1 -> v2 -> v3 -> v4` beserta unit test lengkap dan simulasi ekonomi 14 hari.

---

## [0.8.0] — Fase 3a: Mesin Narasi & 5 Pelanggan Utama

### Ditambahkan
- **StoryEngine Murni** (`src/engine/StoryEngine.ts`): evaluasi kondisi (`Condition`), resolusi dialog bercabang (`resolveDialogue`), eksekusi efek (`applyEffects`), jadwal cerita (`getScheduledStoryOrders`), evaluasi Ending prioritas `C -> A -> B` (`evaluateEnding`), dan validator data otomatis (`validateDialogueRegistry`).
- **Daftar Flag Resmi** (`src/data/storyFlags.ts`): seluruh flag narasi terdaftar sebagai konstanta bertipe dan divalidasi oleh unit test agar bebas flag liar.
- **Kalender Arc 14 Hari & 10 Perangkat Cerita** (`src/data/storyCalendar.ts`, `src/data/devices.ts`): jadwal kemunculan Bu Sari, Pak Hendra, Mira, Raka, dan "K" (> 01:00), termasuk 10 perangkat baru (*Jam Dinding Neon*, *Senter LED Industri*, *Tape Recorder Tanpa Label*, *Mesin Penggiling Kopi*, *Pedal Efek Gitar*, *Dekoder Sinyal Analog*, *Timbangan Digital*, *GPS Handheld*, *Pemancar Mini FM*, *Hard Drive / Modul Memori Tua*).
- **Dialog Lengkap 5 Karakter & Epilog Hari 14** (`src/data/dialogue/*`): dialog hangat humor kering (maks 3 baris/kotak), crossover Pak Hendra–Mira di Hari 8, pilihan diskon Mira Hari 5, bocoran `Raka_Trusted` di Hari 6, pilihan frekuensi Pak Hendra Hari 12, klimaks dilema moral "K" Hari 13, dan epilog bercabang Hari 14.
- **Sistem `STORY_SCENE` & `DialogueBox` Bercabang**: dukungan pilihan `1–3` (klik & keyboard), efek ketik yang menghormati `Reduce Motion`, serta pemulihan state setelah adegan selesai.
- **Sewa Hari 7 & 14, Fail-Forward, Ending & Endless Mode**: penagihan sewa di `LedgerModal`, pinjaman pemilik ruko (+20% bunga) atau bantuan pelanggan (`affinity >= 8`), layar stub Ending (`EndingStubModal`), serta Endless Cozy Mode dengan sewa naik 10%/minggu.
- **Jurnal Pelanggan** (`JournalModal`): ringkasan progres babak & kedekatan 5 karakter utama tanpa spoiler babak berikutnya.
- **Migrasi Save v3** (`SaveManager`): migrasi berantai `v1 -> v2 -> v3` beserta unit test.

### Diubah
- `UpgradeEngine.getEffectiveStats` sekarang menggabungkan buff biji kopi spesial Bu Sari (`-50%` decay Fokus) secara multiplikatif dengan upgrade Pemutar Kaset Lo-Fi.
- `DayScheduler.generateDailyArrivals` menggantikan slot generik dengan pelanggan cerita terjadwal, mendukung bonus arus `+15%` (`Sari_ShopThriving`), pelanggan nostalgia (`Hendra_OldFreq`), serta menonaktifkan arc di `endlessMode`.

---

## [0.5.0] — Fase 2: Depth & Micro-Management
- Mini-game PCB Trace Routing (`CircuitGridGame` + BFS generator), Signal Calibration / Oscilloscope (`OscilloscopeGame`), perangkat Tier 1–3, 12 pelanggan generik, Junk Bin, Fokus/Kopi, 8 Upgrade permanen, fluktuasi harga ±20%, SoundEngine penuh, dan migrasi Save v2.
