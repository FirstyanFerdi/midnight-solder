# Audit Menyeluruh — Midnight Solder (Baseline v1.5 → Fase 11)

Audit teknis, desain sistem, UI/UX, performa, konten, dan etika kode dilakukan langsung terhadap repositori pada commit `3d4a05e` sebelum melakukan perubahan apa pun di Fase 11.

---

## 1. Titik Awal Terukur (*Baseline Measurements*)

Perintah dijalankan pada repositori awal tanpa modifikasi:

1. **Instalasi (`npm install` / `corepack pnpm`)**:
   - Lingkungan sandbox Windows tidak memiliki akses jaringan keluar maupun akses ke `C:\Users\User\.npmrc` (`[WARN] Issue while reading "C:\Users\User\.npmrc". Access is denied. (os error 5)`). Seluruh dependensi di `node_modules/` sudah terpasang lengkap (`react 18.3.1`, `zustand 5.0.2`, `vite 6.0.5`, `vitest 2.1.8`, `typescript 5.7.2`, `@fontsource/silkscreen`, `lucide-react`, `tailwindcss`).
2. **Build Produksi (`corepack.cmd pnpm run build` -> `tsc -b && vite build`)**:
   - **Status**: Lulus bersih (`0` TypeScript error, `0` Vite/Rollup warning dalam `6.14s`).
   - **Total ukuran `dist/`**: **`1.929.354 byte` (~1,84 MB)** across **42 berkas** (jauh di bawah batas `< 5 MB`).
   - **Bundle JS awal & terpisah**:
     - `index`: `134,61 kB` (`40,59 kB` gzip)
     - `vendor-react`: `141,49 kB` (`45,67 kB` gzip)
     - `vendor-icons`: `47,43 kB` (`9,47 kB` gzip)
     - `store-state`: `441,19 kB` (`137,47 kB` gzip)
     - `data-dialogue` (`121,04 kB` / `38,27 kB` gzip), `data-letters` (`113,39 kB` / `33,90 kB` gzip), `data-world` (`220,80 kB` / `64,83 kB` gzip)
     - `minigames-ui` (lazy): `238,82 kB` (`77,10 kB` gzip)
     - Total JS awal ter-gzip (`index` + `vendor` + `store` + `data`): **~384 kB gzip**.
3. **Pengujian Otomatis (`corepack.cmd pnpm test` -> `vitest run`)**:
   - **Status**: **70 test file lulus (`70/70`), 285/285 test lulus (`0` gagal)** dalam `88.28s`.
   - Cakupan area saat ini: seluruh 17 mesin mini-game, `StoryEngine`, `EconomyEngine`, `DayScheduler`, `VarietyDirector`, `EventDirector`, `CommissionEngine`, `HeirloomEngine`, `ScenarioEngine`, `GhostEngine/Storage`, `AmbienceEngine`, `TargetEngine`, `MasteryEngine`, `WorkshopStyleEngine`, `AutoCompleteEngine`, `ReactionsEngine`/`TemplateText`, `SaveManager`, `SpriteFactory`, `Particles`, `PerformanceAudit`, simulasi 21 malam, dan verifikasi rebrand.
4. **Perkiraan Kinerja Kanvas & Keterbatasan Pengukuran Browser**:
   - *Lingkungan shell/Vitest Node ini tidak menjalankan browser GPU langsung*, sehingga angka FPS real-time di Chrome tidak diklaim terukur langsung oleh skrip headless; prosedur verifikasi FPS manual dicatat di [PERFORMANCE.md](PERFORMANCE.md).
   - Pada inspeksi kode loop terberat (`CounterSceneCanvas.tsx` 981 baris): memakai kanvas logis `480×270` (`imageSmoothingEnabled = false`), jeda otomatis saat `document.hidden`, dan pool array tetap di inisialisasi (`MAX_DROPS = 140`, `MAX_TRICKLES = 16`, `MAX_SPLASHES = 18`, `MAX_STEAM = 14`, `Uint8Array(48×24)` embun). Namun `RainCanvas.tsx` (halaman judul) masih memanggil `ctx.createRadialGradient(...)` **3× per frame** (`lines 171, 187, 234`).

---

## 2. Inventaris & Skor Sistem Nyata (`1–5`)

Skala: `1` (sangat dangkal/bermasalah) → `5` (matang, saling terhubung, reaktif, variatif).

| # | Sistem Nyata di Kode | Kemahiran | Sinergi | Juice | Variasi | Bukti Kode & Kondisi Gameplay Saat Ini |
| :---: | :--- | :---: | :---: | :---: | :---: | :--- |
| 1 | **17 Modul Mini-Game, `MiniGameShell` & Penguasaan** | 5 | 4 | 5 | 5 | `MiniGameRegistry.ts` mendaftarkan 17 modul (`generate`/`computeAccuracy` murni), 36 Teknik (`techniques.ts`), 6 Teknik Warisan, Momentum `1.0–1.3×`, Gas Terus, Feel Lab (`?feel=1`), & 12 Varian Rahasia. |
| 2 | **`VarietyDirector` & Mutator Meja** | 4 | 4 | 4 | 5 | `VarietyDirector.ts` membatasi pengulangan beruntun `<= 5%`, `MutatorEngine.ts` mengelola 6 mutator Tier 2+ yang terhubung ke tip/XP dan mati di mode aksesibel. |
| 3 | **Aliran (`FlowEngine`) & Tantangan Opsional** | 4 | 4 | 4 | 4 | Meter `0–5` (cap awal hari `min(flow, 2)`), tip `+20%`, layering `MusicEngine`, lampu hangat workbench, & 12+ tantangan opsional (`ChallengeEngine.ts`) terhubung ke Target/Kenangan. |
| 4 | **Cerita 14 Hari (`StoryEngine`), Tokoh & Epilog** | 3 | 5 | 4 | 5 | 5 tokoh utama, 3 ending (`EndingEngine.ts`), 15 *Momen Bersama*, 6 *Adegan Silang* (`MomenEngine.ts`), 6 *Warga Tetap*, & epilog *"Satu Musim Kemudian"* membaca Suasana & Kehangatan Gang. |
| 5 | **Ekonomi Inti, Rumus Q, Sewa & Adaptif** | 4 | 4 | 3 | 4 | Rumus `Q = clamp(0.20*C + 0.50*A + 0.30*K - P, 0, 100)`, preset Santai/Normal/Teknisi Sejati, kesulitan adaptif transparan (`AdaptiveEngine.ts`), terverifikasi 200 run (`Ahli/Biasa = 1.27×`). |
| 6 | **Penjadwalan Malam, Cuaca, Blackout & Malam Minggu** | 3 | 4 | 4 | 4 | `DayScheduler.ts`, `WeatherEngine.ts`, & `BlackoutEngine.ts` memicu kilat konter, senter mouse saat blackout, & penalti nol FOMO. |
| 7 | **Wawancara Gejala, Dugaan & Teks Dinamis** | 4 | 4 | 4 | 4 | `InterviewEngine.ts` membekukan kesabaran saat bertanya, `ReactionsEngine.ts` (156 komentar bertag, anti-ulang 10 langkah), & `TemplateText.ts` (`>= 1000` kombinasi). |
| 8 | **Pasar Pagi, Koran Tren & Pasar Loak (`FleaMarket`)** | 4 | 4 | 4 | 4 | `MarketTrendEngine.ts` menampilkan sparkline 7 hari di `MorningPrepModal`, sementara `FleaMarketEngine.ts` memutar 6 pedagang di 4 lapak + `BargainGame` + Kotak Misterius (cap 3/hari). |
| 9 | **Bangku Proyek (Rakitan) & Rak Pajangan** | 4 | 5 | 4 | 4 | 16 cetak biru (`blueprints.ts`) dirakit lewat mini-game nyata, memberi mod kosmetik, hadiah afinitas, kontribusi ke **Suasana Toko**, dan sinergi **Gaya Pengrajin**. |
| 10 | **Pesanan Khusus (*Commission*)** | 4 | 4 | 4 | 4 | 42 brief terverifikasi solver (`commissions.ts`), 5 atribut (`DAYA–GAYA`), 1× revisi gratis, dan sinergi ke surat, kenangan & Pengrajin. |
| 11 | **Mixtape Maker & `MusicEngine` Generatif** | 4 | 5 | 4 | 4 | Studio `TapeDeckModal`, codec `MSTAPE-`/`KKTAPE-`, `MusicGenerator.ts` deterministik, kecocokan mood×cuaca menyumbang ke `AmbienceEngine`, & ducking otomatis saat SFX/Radio/Audio mini-game. |
| 12 | **Radio Gang (`RadioEngine`)** | 4 | 4 | 4 | 4 | 3 stasiun (`GANG_FM`, `STASIUN_HENDRA`, `FREKUENSI_K`), 165+ segmen di `radio/segments.ts`, subtitle live ARIA, & auto-ducking musik (`0.28×`). |
| 13 | **Kotak Surat & Kartu Pos Prosedural** | 4 | 4 | 4 | 5 | 169+ surat (`letters/`), 14 template kartu pos piksel, lampiran (komponen/kode kaset NPC), balasan 2 nada tanpa tekanan kadaluarsa. |
| 14 | **Restorasi Pusaka Multi-Malam & Etalase** | 4 | 5 | 5 | 4 | 6 Pusaka (`heirlooms.ts`), sprite 5–7 kondisi, 1× ulang gratis/malam, & Pusaka bermutu *Istimewa* membuka **6 Teknik Warisan** unik serta slot Suasana Toko. |
| 15 | **Mode Skenario *"Malam Lain"*** | 4 | 4 | 4 | 4 | 24 skenario di 4 bab (`scenarios/chapter1..4.ts`), sandbox terisolasi via `ScenarioEngine.ts`, kurva bintang teruji bot (`scenariosBalanced24 = true`). |
| 16 | **Shift Harian (`DailyShiftEngine`)** | 3 | 3 | 3 | **2** | **[TINGKATKAN]** Hanya tersedia *Shift Harian* 3 malam berbasis `YYYYMMDD` (`MS-`/`KK-`); **Tantangan Mingguan / Shift Mingguan** (`YYYY-Www`) yang disarankan untuk retensi berkala belum ada. |
| 17 | **Hantu Rekor & Ruang Latihan** | 4 | 4 | 4 | 4 | Codec `MSG1:`/`KKG1:` (`<= 4 KB`, Vault lokal terpisah `<= 200` hantu / `600 KB`), pembanding waktu langsung, ekspor `.json` ber-checksum, & Varian Rahasia. |
| 18 | **Kejadian Malam, Peta Gang, Magang & Musim Gang** | 4 | 4 | 4 | 4 | 60 event (`nightEvents.ts`), Peta Gang 8 titik (`neighborhood.ts`), Magang Dimas (`InternEngine.ts`), & 3 Musim 7 malam (`SeasonEngine.ts`). |
| 19 | **Suasana Toko, Dekorasi, Kosmetik, Gaya Bengkel & Alat** | 5 | 5 | 4 | 5 | `AmbienceEngine` (9 penyumbang berbatas), 6 Tema, 4 Gaya Bengkel (`24` perk, selisih simulasi `1.02×`), & 13 Mod Loadout Alat + Patina. |
| 20 | **Buku Teknisi, Papan Target, Tangga & Pengungkapan Bertahap** | 5 | 5 | 4 | 4 | `TechnicianBookModal` (`B`), 42 Target Malam, 7 Gelar Tangga, & `FeatureUnlockEngine` + opsi tampilkan semua fitur. |
| 21 | **Lencana (`130`), Kenangan (`120`) & Konten Tersembunyi** | 3 | 3 | 4 | **2** | **[TINGKATKAN]** `achievements.ts` sudah sangat kaya (`130`), namun belum ada sistem terstruktur **Easter Egg / Rahasia Tersembunyi (`>= 12`)** yang memberi hadiah temuan spesifik terkait tokoh utama, Baut, Radio, atau papan neon. |
| 22 | **Kucing Baut (`CatEngine`) & Visual Piksel Prosedural** | 3 | 4 | 4 | 3 | `CatEngine` 8 state + `CatBautWidget` + dialog tambahan + berbaring di konter saat Suasana Nyaman, tetapi interaksi Baut belum terkait ke Easter Egg tersembunyi dan `RainCanvas` mengalokasikan gradien tiap frame. |
| 23 | **Tutorial 11 Langkah & Aksesibilitas Penuh** | 4 | 4 | 4 | 3 | 4 preset 1-klik, font piksel/sans, mode warna, caption, keyboard-only, kecepatan `1×/1.5×/2×`, Auto-Complete Tier 1 ★5, & hotkey veteran (`B`/`M`/`F`/`A`/`S`/`R`/`D`). |
| 24 | **Ketahanan Save (`SaveManager` v11) & Error Boundary** | 3 | 4 | 3 | 3 | Checksum + 3-slot backup + `SafeModeModal` + `ViewErrorBoundary` sudah ada, **tetapi memiliki celah penimpaan diam-diam saat save korup + celah migrasi Zustand + modal global belum dibungkus ErrorBoundary**. |
| 25 | **Telemetri Lokal Opt-In (`TelemetryEngine` v1.5)** | 3 | 4 | 3 | 3 | Ekspor JSON `1.5.0` lokal opt-in lengkap dengan `featureTelemetry` & `fase10Summary`, namun belum mencatat breakdown durasi per jenis modul atau statistik pemakaian Easter Egg/Shift Mingguan. |

---

## 3. Daftar Temuan Teknis (Dengan Keparahan & Bukti)

### Kritis & Tinggi
1. **[TINGGI — Risiko Save] Penimpaan Save Korup oleh Zustand Persist Saat Safe Mode (`src/store/useGameStore.ts:838-863` & `src/App.tsx:254-268`)**:
   - Saat save di `STORAGE_KEY` rusak, `saveFilePersistStorage.getItem` mengembalikan `null` dan `App.tsx` membuka `SafeModeModal`. Namun bila pemain (atau hook UI seperti pengaturan/audio/preset judul) memicu mutasi store apa pun sebelum klik *Pulihkan*, `saveFilePersistStorage.setItem` langsung **menimpa `STORAGE_KEY`** dengan state default kosong sehingga payload rusak di storage hilang permanen.
2. **[TINGGI — Ketahanan Save] Migrasi via Zustand `getItem` Tidak Mencatat Backup Pra-Migrasi (`src/store/useGameStore.ts:839-854` vs `src/engine/SaveManager.ts:1518-1535`)**:
   - Backup `Pre-Migrasi vX` hanya tercatat di `migrateLegacySaveStorageIfNeeded()` (kunci lama) dan `loadStateFromLocalStorage()`. Karena UI React memboot lewat Zustand `persist.getItem` -> `parseAndValidateSave`, save lama yang sudah berada di `STORAGE_KEY` (`v10 -> v11`) ter-upgrade tanpa menyalin payload mentah sebelumnya ke slot backup bergulir!
3. **[TINGGI — Error Boundary Layar Putih] Modal Global & Rute Dev di `src/App.tsx:485-528, 866-951` di Luar `ViewErrorBoundary`**:
   - Hanya konten 5 fase (`TITLE`, `MORNING_PREP`, `NIGHT_SHIFT`, `DAILY_LEDGER`, `ENDING`) yang dibungkus `ViewErrorBoundary`. Apabila komponen global seperti `TechnicianBookModal`, `AudioControls`, `TapeDeckModal`, `FeelLabPage`, `AssetGallery`, atau `NightEventModal` melempar galat render, React akan mencabut seluruh aplikasi menjadi layar putih.

### Sedang
4. **[SEDANG — Ketat Tipe TypeScript] `7× eslint-disable @typescript-eslint/no-explicit-any`**:
   - Terdapat pada `src/components/minigames/core/MiniGameRegistry.ts` (`lines 21, 24, 29, 38`), `src/components/minigames/core/MiniGameShell.tsx:122`, dan `src/components/shop/PracticeRoomModal.tsx` (`54, 80`) akibat varians tipe generik `MiniGameDefinition<TInstance, TRawInput>`.
5. **[SEDANG — Kode Mati] Komponen Usang `src/components/shop/JournalModal.tsx`**:
   - Wrapper 23 baris ini tidak pernah diimpor di mana pun di `src/` atau `tests/` setelah digantikan langsung oleh `TechnicianBookModal.tsx`.
6. **[SEDANG — Timer / Listener Tanpa Pembersihan Unmount] 4 Lokasi `window.setTimeout` Tak Terlacak**:
   - `CatBautWidget.tsx:73` (`setHeartVisible`), `FeelLabPage.tsx:86` (`setHitstopFlash`), `TapeDeckModal.tsx:179,182` (`setCopiedCode`), dan `WorkbenchView.tsx:270` (`setParticles`) menjalankan timer tanpa menyimpan ID untuk dibersihkan pada unmount.
7. **[SEDANG — Performa Hot Loop Title Screen] Alokasi 3 Gradien/Frame di `src/components/counter/RainCanvas.tsx:171,187,234`**:
   - Fungsi render frame membuat ulang 3 `CanvasGradient` radial setiap 16 ms pada layar judul yang bisa di-cache pada permukaan offscreen saat resize.
8. **[SEDANG — Monolit Ukuran Besar & Sebaran i18n]**:
   - `useGameStore.ts` mencapai **7.258 baris (267,5 KB)**, `TechnicianBookModal.tsx` **1.277 baris**, dan `AudioControls.tsx` **1.178 baris**. Sementara `src/i18n/id.ts` baru menampung `292 baris`, sehingga sebagian besar label dialog/UI fitur Fase 6–10 masih tertulis langsung di JSX komponen dan belum terpusat penuh di `i18n/id.ts`.
9. **[SEDANG — Gap Retensi E.2 & E.3]**:
   - **Shift Mingguan (`YYYY-Www`)** berbasis kalender minggu lokal belum tersedia di samping Shift Harian (`DailyShiftEngine.ts`).
   - **Easter Egg (`>= 12`)** terkait 5 tokoh utama, Baut, neon logo, dan konter belum memiliki registri, pelacakan penemuan, maupun hadiah kosmetik/lencana terpadu.

### Rendah
10. **[RENDAH — Konsistensi Kulit & Transisi]**:
    - Sebagian kelas kartu/tombol di modal lama vs baru memiliki variasi halus pada padding (`p-3` vs `p-4`), border opacity (`border-[#EAE4D3]/15` vs `/20`), dan belum memanfaatkan opsi `settings.skipAnimations` pada transisi CSS `animate-pop-in` / `view-transition-enter` di semua modal (`App.tsx` hanya menerapkannya di beberapa transisi).
11. **[RENDAH — Telemetri Per-Modul]**:
    - `TelemetryEngine.ts` sudah mengekspor `NightTelemetryEntry[]`, `featureTelemetry`, dan `fase10Summary`, namun belum menyertakan ringkasan `moduleTelemetry` (durasi rata-rata, gagal, skip, assist per modul) ke dalam ekspor `.json` opt-in meski data `state.moduleTelemetry` sudah terkumpul di store!

---

## 4. Pengelompokan Hasil Audit

### (i) Pertahankan
- Rumus kualitas inti `Q = clamp(0.20*C + 0.50*A + 0.30*K - P, 0, 100)`, seluruh konten cerita utama 14 hari & 3 ending, serta prinsip etika `docs/DESIGN_PRINCIPLES.md`.
- Arsitektur `MiniGameDefinition` / `MiniGameShell` / `InputAdapter` untuk 17 modul pluggable beserta validasi data katalog otomatis di Vitest.
- Keseimbangan ekonomi (`Ahli/Biasa = 1.27×`, `4 Gaya Bengkel = 1.02×`) dan split chunk DAG tanpa circular warning (`dist/ ~1.84 MB`).

### (ii) Tingkatkan
- **Ketahanan Save (`M4`)**: blokir penimpaan `STORAGE_KEY` saat status `CORRUPT` di `SafeModeModal`, karantina salinan save korup otomatis, dan catat backup `Pre-Migrasi` sebelum migrasi via Zustand `persist`.
- **Error Boundary (`M4`)**: bungkus seluruh modal global & halaman dev (`?feel=1`, `?gallery=1`) dengan `ViewErrorBoundary`.
- **Shift Harian → Harian + Mingguan (`M7`)**: tambah *Tantangan Mingguan (Shift Mingguan)* berbasis seed `YYYY-Www` lokal & kode berbagi `MSW-`.
- **Konten Rahasia (`M7`)**: tambah sistem **12+ Easter Egg** terkait Baut, Pak Hendra, Mira, Raka, Bu Sari, K, Radio, & Papan Neon.
- **Kenyamanan & UI/UX (`M8–M9`)**: terapkan `skipAnimations` secara menyeluruh pada kelas animasi global CSS, seragamkan komponen modal & `i18n/id.ts` pada string penting yang disentuh, serta perluas ekspor telemetri dengan `moduleTelemetry`.

### (iii) Perbaiki
- Hapus kode mati `JournalModal.tsx`.
- Hilangkan seluruh 7 `eslint-disable @typescript-eslint/no-explicit-any` dengan kontrak tipe TypeScript strict (`MiniGameRegistry.ts`, `MiniGameShell.tsx`, `PracticeRoomModal.tsx`).
- Bersihkan 4 kebocoran `setTimeout` tak terlacak saat unmount (`CatBautWidget`, `FeelLabPage`, `TapeDeckModal`, `WorkbenchView`).
- Optimasi cache offscreen 3 gradien radial di `RainCanvas.tsx` + buat benchmark ringan loop kanvas tanpa alokasi per frame.
- Pecah helper murni/aksi domain dari `useGameStore.ts` ke slice/helper terpisah secara aman agar ukuran file monolit menyusut tanpa memutus API publik.

### (iv) Kandidat Fitur Baru (Maks 3 untuk M2 `docs/PLAN.md`)
1. **Shift Mingguan / Tantangan Mingguan (`WeeklyShiftEngine`)** — run 3 malam mingguan ber-seed minggu lokal (`YYYY-Www`) dengan aturan mutator tematik + riwayat 20 rekor & kode berbagi offline `MSW-`, terhubung ke *Daily/Shift UI*, *Tangga Teknisi*, dan *Lencana*.
2. **Buku Rahasia Gang / 14 Easter Egg (`EasterEggEngine` + `data/easterEggs.ts`)** — 14 temuan tersembunyi interaktif (klik beruntun neon, elus Baut larut malam, frekuensi radio ganjil, kombinasi kode mixtape khusus, dll.) dengan catatan petunjuk tanpa spoiler di *Buku Teknisi*, afinitas/dialog lucu, serta lencana koleksi.
3. **Catatan Serah Terima & Filter Pintar Buku Teknisi (`Checklist / Pin Order` atau Ringkasan Cerdas Telemetri Build)** — hanya bila diperlukan setelah M6/M10 audit teks & UI; evaluasi biaya/dampak di `docs/PLAN.md`.

---

## 5. Status Resolusi Pasca-Fase 11 (Terverifikasi `v1.6`)

| Temuan Audit | Resolusi Akhir & Verifikasi |
| :--- | :--- |
| **Tinggi #1–#2 (`SaveManager` Safe Mode overwrite & pra-migrasi)** | Ditutup lewat guard `isCorruptSaveOverwriteBlocked()`, karantina `CORRUPT_SAVE_QUARANTINE_KEY`, & backup `Pre-Migrasi` otomatis pada `saveFilePersistStorage.getItem` (`SAVE_VERSION = 12`, teruji di `SaveManager.test.ts` 18/18). |
| **Tinggi #3 (`ViewErrorBoundary` modal global & rute dev)** | Rute `?feel=1`, `?gallery=1`, 9 modal global, & `SafeModeModal` dibungkus `ViewErrorBoundary` mandiri di `App.tsx`. |
| **Sedang #4–#7 (Kode mati, `7× any`, `4× setTimeout`, `RainCanvas`)** | `JournalModal.tsx` dihapus; 0 `no-explicit-any` tersisa; seluruh 4 `setTimeout` dibersihkan saat unmount; `RainCanvas.tsx` memakai 3 offscreen buffer on-resize (`PerformanceAudit.test.ts` & `StabilityAndCodeQuality.test.ts` lulus). |
| **Sedang #8–#9 (Synergy, Shift Mingguan, 14 Easter Egg, `i18n/id.ts`)** | `Rank-6 minLevel: 11 -> 10` diperbaiki; Rak Pajangan/Aliran/Musim terhubung ke `ReactionsEngine` (`174` reaksi); **Shift Mingguan (`MSW-`)** & **14 Easter Egg *Rahasia Gang*** aktif + 6 lencana (`136` total); `i18n/id.ts` diperluas & 7 katalog teks bebas duplikat (`ContentRepetitionAndI18nAudit.test.ts`). |
| **Rendah #10–#11 (`skipAnimations`, hotkey, `moduleTelemetry`)** | `.skip-animations` & `:focus-visible` aktif global di `index.css`/`App.tsx`; guard `[role="dialog"]` & `<select>` mengamankan hotkey; `TelemetryEngine` `v1.6.0` menyertakan `moduleTelemetrySummary`. |
| **Hasil Akhir Terukur (`v1.6`)** | **`sim:economy 200`** (`Ahli/Biasa 1.27×`, `4 Gaya 1.018×`, `scenariosBalanced24 = true`), **`vite build`** `8.48s` (`0` error, **`1.953.800 byte` / 42 berkas**), **`73/73` file test / `296/296` test lulus**, `check-secrets` aman (`342` berkas). |
| **Peningkatan Terukur Pasca-Fase 12 (`v1.7`)** | Tambahan `CaseEngine` (**30 kasus + solver**), `RivalEngine` (**Bang Jarot + 1.000-lomba fairness**), `ExhibitionEngine` + `PhotoStorage`, `SkyEventEngine` (**8 event**), modul ke-18 `BREW`, **Baut Berkembang**, **5 tab baru Buku Teknisi**, **172 Lencana**, **48 Teknik**, **`dist/` `2.278.504 byte` (`47` berkas)**, `sim:economy 200` seimbang (`Ahli/Biasa 1.27×`, `4 Gaya 1.018×`), & `check-secrets` aman (`370` berkas). |
| **Peningkatan Terukur Pasca-Fase 13 (`v1.8`)** | Tambahan `DayPhaseEngine` (**9 simpul, 32 event siang**), modul ke-19 **`SCAVENGE`**, `LayoutEngine` (**44 furnitur, 14 sinergi, `MSROOM-1-`**), `ExamEngine` (**5 ujian + Pak Haji Teguh**), `NightGuestEngine` (**10 tamu 02:00 + `noSupernatural`**), **208 Lencana**, **17 Rahasia**, **Save v14**, **`dist/` `2.547.925 byte` (`50` berkas)**, & `85/85` file (`352/352` test). |
| **Peningkatan Terukur Pasca-Fase 14 (`v1.9`)** | Perombakan UI (`AppShell` 16:9, `src/ui/kit/` 17 komponen `?ui=1`, HUD 3-zona, navigasi 2-tingkat + `Ctrl+K`, `MISSING_TRAP = 0` di 100 berkas UI, uji pseudolokalisasi `+40%`), **Laboratorium Riset** (`ResearchEngine`, 45 simpul, 15 Skema, 125 Eureka, Bu Laras), **Festival Gang & Tugu Lampu 0–6** (`FestivalEngine`), **Kelas Malam** (`ClassEngine`, 4 murid + Dimas TA), **27 tab Buku Teknisi**, **244 Lencana**, **20 Rahasia**, **Save v15**, Telemetri `v1.9.0`, `sim:economy 200` seimbang (`Ahli/Biasa 1.27×`, `4 Gaya 1.018×`), & **`90/90` file (`380/380` test lulus)**. |
