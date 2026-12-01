# Log Proses Pengembangan — Korslet Kenangan (Fase 1 MVP v0.1)

Dokumen ini mencatat seluruh langkah, perubahan file, hasil build/test, dan keputusan teknis selama pembangunan Fase 1 MVP.

---

## Milestone 1: Setup Proyek, Tipe Data, Balance, Store & SaveManager
- Membaca dan menganalisis `PRD Korslet Kenangan.md` (v2.0).
- Memeriksa environment: Node `v24.22.1`, `npm.cmd` `11.19.1`.
- Membuat `package.json`, konfigurasi Vite, TypeScript (strict), Tailwind CSS, dan Vitest.
- Membuat `types/game.ts`, `data/balance.ts`, `data/components.ts`, `data/devices.ts`, `data/customers.ts`, `i18n/id.ts`, `utils/*`.
- Membuat logika murni `EconomyEngine.ts`, `DayScheduler.ts`, `SaveManager.ts`, dan `SoundEngine.ts`.
- Membuat Zustand store `useGameStore.ts` dengan persist `localStorage` versi save `v1`.
- Hasil M1: `npm run build` (`tsc -b && vite build`) sukses, `vitest run` lulus 11/11 test (`EconomyEngine`, `DayScheduler`, `SaveManager`).
- Catatan environment: `npm` global di mesin mengalami error `minipass-flush` pada Node v24; instalasi dan script dijalankan lewat `corepack.cmd pnpm` (`node_modules` tetap standar). Menambahkan `.npmrc` dengan `verify-deps-before-run=false`.

## Milestone 2: Counter View, RainCanvas & Alur Pelanggan
- Membuat `ClockWidget.tsx`, `AudioControls.tsx`, `TopBarHUD.tsx`.
- Membuat `RainCanvas.tsx` (60 FPS `requestAnimationFrame` + delta time, embun & neon), `CustomerSprite.tsx`, `DialogueBox.tsx`, `InspectionOverlay.tsx`, `CounterView.tsx`.
- Hasil M2: `tsc -b && vite build` sukses (1602 modul), `vitest run` lulus 11/11 test.

## Milestone 3: Workbench View, Buka Baut, Pembersihan Debu & Diagnosis Multimeter
- Membuat `ToolRack.tsx` (shortcut 1–6), `ComponentDrawer.tsx` (laci stok colorblind-friendly + selector order), dan `WorkbenchView.tsx` (matras milimeter, mangkuk magnet, klik-tahan baut, sapu debu, diagnosis multimeter, dan tombol Uji Nyala).
- Hasil M3: `tsc -b && vite build` sukses (1605 modul), `vitest run` lulus 11/11 test.

## Milestone 4: Mini-Game Precision Soldering & Component Swapping
- Membuat `SolderingGame.tsx` (Canvas `requestAnimationFrame` + delta time, zona emas, cold joint, overheat, partikel asap).
- Membuat `ComponentSwapGame.tsx` (Canvas `requestAnimationFrame` + delta time, cabut komponen gosong, pilih stok asli/scrap, klik kanan putar polaritas, penalti -20 per salah pasang).
- Menghubungkan kedua mini-game ke `WorkbenchView.tsx`.
- Hasil M4: `tsc -b && vite build` sukses (1607 modul), `vitest run` lulus 11/11 test.

## Milestone 5: Morning Prep, SupplierCatalog, Daily Ledger & Alur Title Screen
- Membuat `SupplierCatalog.tsx`, `MorningPrepModal.tsx`, dan `LedgerModal.tsx`.
- Menghubungkan semua fase (`TITLE` -> `MORNING_PREP` -> `NIGHT_SHIFT` -> `DAILY_LEDGER` -> hari berikutnya) di `App.tsx` beserta toast feedback.
- Hasil M5: `tsc -b && vite build` sukses (1610 modul), `vitest run` lulus 11/11 test.

## Milestone 6: SoundEngine, Polish Game Feel, Zen Mode & Dokumentasi
- Menambahkan feedback micro-shake + toast pada overheat solder (`useGameStore.ts`) dan kesalahan polaritas (`ComponentSwapGame.tsx`).
- Menambahkan indikator LED `POWER ON · OK` pada PCB saat uji nyala (`WorkbenchView.tsx`) dan banner jeda `Space` (`App.tsx`).
- Menambahkan test simulasi loop 3 hari berturut-turut di `tests/DayScheduler.test.ts`.
- Menyusun `README.md` dan `DECISIONS.md`.
- Hasil M6 (Final): `tsc -b && vite build` sukses (`dist/assets/index-B9QBwR64.js` 270.44 kB, gzip 82.01 kB), `vitest run` lulus 12/12 test di 3 berkas test (`EconomyEngine.test.ts`, `SaveManager.test.ts`, `DayScheduler.test.ts`).

## Penambahan Git Ignore & Keamanan Repositori
- Membuat `.gitignore` untuk mengabaikan `node_modules/`, `dist/`, `*.tsbuildinfo`, `.env*`, `.npmrc`, kunci/sertifikat (`*.pem`, `*.key`, `*credentials*.json`, `secrets/`), file save ekspor (`korslet-kenangan-save*.json`), serta file OS/IDE.
- Membuat `.gitattributes` untuk konsistensi line-ending.
- Membuat `scripts/check-secrets.mjs` dan `.githooks/pre-commit` untuk memblokir commit file sensitif maupun pola token/private key, serta menambahkan script `check:secrets` di `package.json`.
- Membuat `SECURITY.md` dan mengaktifkan `git config --local core.hooksPath .githooks`.

## Penambahan Launcher `dev.bat`
- Membuat `dev.bat` untuk menjalankan server pengembangan dengan mudah (otomatis `cd` ke direktori proyek, mengecek/menginstal `node_modules` jika belum ada, dan menjalankan Vite dengan `--open`).
- Memperbarui `README.md` dengan petunjuk pemakaian `dev.bat`.
