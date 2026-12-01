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

---

# Fase 2 — Depth & Micro-Management (v0.5)

## Milestone 1: Tipe Data, Balance Ekonomi, & Migrasi Save v1 -> v2
- Menambahkan tipe untuk `UpgradeId`, `JunkItem`, `ShoddyReturnEntry`, `rareParts`, `junkBinItems`, `ownedJunkItems`, `marketRumor`, `freeCoffeeUsedTonight`, `highPowerToolUsedToday`, dan `icChipBoughtToday` di `src/types/game.ts`.
- Menambahkan konstanta Fokus/Kopi, Junk Bin, Fluktuasi Harga, batas IC Chip harian, dan definisi alat berdaya tinggi di `src/data/balance.ts`; menaikkan `SAVE_VERSION` ke `2`.
- Mengimplementasikan migrasi bertingkat `v1 -> v2` di `src/engine/SaveManager.ts` beserta unit test di `tests/SaveManager.test.ts`.
- Hasil M1: `tsc -b && vite build` sukses, `vitest run` lulus 13/13 test (termasuk test migrasi save v1 -> v2).

## Milestone 2: Perangkat Tier 1–3, 12 Pelanggan Generik & Progresi Tier DayScheduler
- Menambahkan 2 perangkat Tier 1 nyeleneh, 4 perangkat Tier 2, dan 4 perangkat Tier 3 di `src/data/devices.ts`; membuka penjualan `copperWire` dan `icChip` di `src/data/components.ts`.
- Menambahkan 8 pelanggan generik baru (total 12) di `src/data/customers.ts`.
- Memperbarui `DayScheduler.ts` dengan `selectDeviceTierForDay` (Hari 1–3 mayoritas Tier 1, Hari 4–7 campuran Tier 1–2, Hari 8+ muncul Tier 3) serta antrean garansi ulang order *Shoddy*.
- Hasil M2: `tsc -b && vite build` sukses, `vitest run` lulus 14/14 test (termasuk test progresi tier Hari 1–3, 4–7, 8+). Menambah koordinat sekrup 3/5/6 di `WorkbenchView.tsx`.

## Milestone 3: PCB Trace Routing (Generator Seeded, BFS, & Canvas UI)
- Membuat `src/engine/CircuitRoutingEngine.ts` (generator level seeded yang dijamin solvable dengan rintangan `SCORCHED`/`SCREW_HOLE`, solver BFS jalur optimal, dan rumus skor `100 * optimal / pemain` min `40`).
- Membuat `tests/CircuitRoutingEngine.test.ts` (verifikasi 200 seed per difficulty = 600 level).
- Membuat `src/components/minigames/CircuitGridGame.tsx` (Canvas rAF + delta time, colorblind-friendly warna + simbol, konsumsi stok `copperWire`).
- Menyesuaikan slot alat ke-6 (`CABLE` / Kabel Jumper) untuk `CIRCUIT_ROUTE`.
- Hasil M3: `tsc -b && vite build` sukses, `vitest run` lulus 17/17 test (termasuk 600 level `CircuitRoutingEngine`).

## Milestone 4: Signal Calibration / Oscilloscope & Audio Statis
- Membuat `src/engine/OscilloscopeEngine.ts` (fungsi murni kalkulasi kesejajaran gelombang RMS dan skor akurasi waktu).
- Membuat `tests/OscilloscopeEngine.test.ts` (validasi gelombang identik = 100%, fase terbalik < 50%, skor waktu 60–100).
- Menambahkan audio statis osiloskop dinamis di `SoundEngine.ts` dengan pembersihan node otomatis.
- Membuat `src/components/minigames/OscilloscopeGame.tsx` (layar CRT Canvas rAF + delta time, 2–3 knob interaktif drag/wheel, kunci 1,5 detik di >= 95%) dan mengintegrasikannya ke `WorkbenchView.tsx` dan `useGameStore.ts`.
- Hasil M4: `tsc -b && vite build` sukses, `vitest run` lulus 21/21 test (`OscilloscopeEngine` tervalidasi).

## Milestone 5: Sistem Fokus/Kopi, 8 Upgrade Permanen & `getEffectiveStats`
- Membuat `src/data/upgrades.ts` (katalog 8 upgrade sesuai PRD Bab 6.1) dan `src/engine/UpgradeEngine.ts` (fungsi murni `getEffectiveStats`, jitter & bonus zona emas Fokus).
- Memperbarui `EconomyEngine.ts` untuk perhitungan listrik harian dengan alat berdaya tinggi & Lampu Amber Hemat Daya, serta menambah unit test campuran 4 modul.
- Membuat `tests/UpgradeEngine.test.ts` dan `src/components/hud/FocusCoffeeWidget.tsx`.
- Mengintegrasikan efek upgrade & Fokus ke `useGameStore.ts`, `WorkbenchView.tsx`, `SolderingGame.tsx`, `SupplierCatalog.tsx`, `TopBarHUD.tsx`, dan `CounterView.tsx` (kucing Baut).
- Hasil M5: `tsc -b && vite build` sukses, `vitest run` lulus 25/25 test (`UpgradeEngine`, `EconomyEngine` campuran 4 modul & listrik daya tinggi).

## Milestone 6: Junk Bin, Fluktuasi Harga & Koran Buletin
- Membuat `src/engine/MarketEngine.ts` (fluktuasi harga ±20% deterministik tiap 2 hari beserta rumor koran, generator 2–3 rongsokan Junk Bin Rp15rb–40rb, dan kanibalisasi 2–4 komponen + peluang komponen langka).
- Membuat `tests/MarketEngine.test.ts` dan `src/components/shop/JunkBinModal.tsx`.
- Menghubungkan Pasar Loak, pembongkaran rongsokan (hanya saat antrean kosong, -20 menit game), serta rumor harga di `MorningPrepModal.tsx`, `WorkbenchView.tsx`, dan `useGameStore.ts`.
- Hasil M6: `tsc -b && vite build` sukses, `vitest run` lulus 27/27 test (`MarketEngine` tervalidasi).

## Milestone 7: SoundEngine Penuh, Polish Game Feel & Dokumentasi v0.5
- Melengkapi `SoundEngine.ts` dengan intensitas hujan dinamis sesuai cuaca (`DRIZZLE`, `HEAVY_RAIN`, `THUNDERSTORM`), `playSparkError()` untuk percikan polaritas salah, serta pembersihan/disconnect semua node sementara via `onended`.
- Menambahkan badge garansi ulang pada `InspectionOverlay.tsx`, penyesuaian tinggi grid `SupplierCatalog.tsx` untuk layar 1280×720, dan sinkronisasi cuaca audio di `App.tsx`.
- Memperbarui `README.md`, `DECISIONS.md`, dan membuat `CHANGELOG.md` untuk rilis v0.5.
