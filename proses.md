# Log Proses Pengembangan — Midnight Solder (eks Korslet Kenangan)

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

---

# Fase 3a — Mesin Narasi & 5 Pelanggan Utama (v0.8)

## Milestone 1: Tipe Data Narasi, `storyFlags.ts`, Balance & Migrasi Save v2 -> v3
- Membuat `src/data/storyFlags.ts` sebagai daftar tunggal seluruh flag cerita yang diizinkan.
- Memperluas `src/types/game.ts` dengan `DialogueNode`, `DialogueChoice`, `Condition`, `Effect`, `StoryCalendarEntry`, `JournalEntry`, `StoryCharacterId`, serta field narasi/sewa/endless pada `GameState`.
- Memperbarui `src/data/balance.ts` (konstanta `RENT_BALANCE`, `ENDING_BALANCE`, `STORY_BUFFS`, `SAVE_VERSION = 3`).
- Memperbarui `src/engine/SaveManager.ts` untuk migrasi berantai `v1 -> v2 -> v3` beserta unit test di `tests/SaveManager.test.ts`.
- Hasil M1: `tsc -b && vite build` sukses, `vitest run` lulus 28/28 test (termasuk migrasi save v1 -> v3 dan v2 -> v3).

## Milestone 2: `StoryEngine` Murni, Validasi Data Dialog & Evaluasi Ending
- Membuat `src/data/storyCalendar.ts` (jadwal 14 hari karakter utama).
- Membuat `src/engine/StoryEngine.ts` (fungsi murni `evaluateCondition`, `resolveDialogue`, `applyEffects`, `getScheduledStoryOrders`, `evaluateEnding` urutan C -> A -> B, dan `validateDialogueRegistry`).
- Memperbarui `src/engine/UpgradeEngine.ts` agar buff biji kopi Bu Sari (`coffeeBuffDaysRemaining > 0`) menumpuk multiplikatif dengan upgrade Pemutar Kaset Lo-Fi (`0.7 * 0.5 = 0.35`).
- Membuat unit test `tests/StoryEngine.test.ts` (skenario Ending A/B/C, validasi flag liar & dead-end node).
- Hasil M2: `tsc -b && vite build` sukses, `vitest run` lulus 33/33 test (`StoryEngine` tervalidasi).

## Milestone 3: 10 Perangkat Cerita Baru & Integrasi Kalender ke `DayScheduler`
- Menambahkan 10 blueprint perangkat cerita di `src/data/devices.ts` (Jam Dinding Neon, Senter LED Industri, Tape Recorder Tanpa Label, Mesin Penggiling Kopi, Pedal Efek Gitar, Dekoder Sinyal Analog, Timbangan Digital, GPS Handheld, Pemancar Mini FM, Hard Drive/Modul Memori Tua).
- Memperbarui `src/engine/DayScheduler.ts` agar pelanggan utama dari `STORY_CALENDAR` menggantikan slot generik secara seeded (termasuk K > 01:00), mendukung `Sari_ShopThriving` (+15% arus pelanggan), `Hendra_OldFreq` (pelanggan nostalgia), dan mode Endless (tanpa arc utama).
- Memperbarui `EconomyEngine.ts` agar mendukung `order.discountRate` (diskon 30% cerita Mira).
- Menambahkan unit test integrasi kalender cerita di `tests/DayScheduler.test.ts`.
- Hasil M3: `tsc -b && vite build` sukses, `vitest run` lulus 34/34 test (10 perangkat baru + kalender `DayScheduler`).

## Milestone 4: `DialogueBox` Bercabang, Sistem `STORY_SCENE` & Dialog Serah Terima
- Memperbarui `src/components/counter/DialogueBox.tsx` agar mendukung pilihan bercabang (maks 3 opsi, klik & shortcut keyboard `1–3`), tombol Lanjut (`Enter`), serta efek ketik ringan yang menghormati `reduceMotion`.
- Membuat `src/components/counter/StorySceneOverlay.tsx` untuk merender adegan cerita (`STORY_SCENE`) di atas Konter.
- Menghubungkan `triggerStoryScene`, `advanceStoryNode`, dan `STORY_SCENE` ke `useGameStore.ts` dan `CounterView.tsx` (termasuk pengembalian state sebelumnya setelah adegan selesai).
- Menghubungkan `coffeeBuffDaysRemaining` ke `FocusCoffeeWidget.tsx` dan `useGameStore.ts`.
- Hasil M4: `tsc -b && vite build` sukses, `vitest run` lulus 34/34 test (`DialogueBox` bercabang + `STORY_SCENE`).

## Milestone 5: Dialog Lengkap Bu Sari, Pak Hendra & Mira (termasuk Crossover Hari 8)
- Membuat `src/data/dialogue/sari.ts` (Arc 1 tutorial ringan, Arc 2 mesin giling, Arc 3 rumor penggusuran, buff biji kopi 3 hari & `Sari_ShopThriving`).
- Membuat `src/data/dialogue/hendra.ts` (Arc 1–3 termasuk pilihan frekuensi legal vs lama `Hendra_OldFreq` di Hari 12).
- Membuat `src/data/dialogue/mira.ts` (Arc 1, Hari 5 pilihan diskon 30% + kaset lo-fi, Hari 8 crossover siaran Pak Hendra di Walkman, dan Arc 3).
- Hasil M5: `tsc -b && vite build` sukses, `vitest run` lulus 34/34 test (`sari.ts`, `hendra.ts`, `mira.ts`).

## Milestone 6: Dialog Raka, "K" & Epilog Hari 14 + Validasi Penuh
- Membuat `src/data/dialogue/raka.ts` (Arc 1–3 termasuk cabang Masterwork `Raka_Trusted` yang membocorkan jadwal Junk Bin langka dan identitas K).
- Membuat `src/data/dialogue/k.ts` (Arc 1–3 termasuk klimaks pilihan moral Hari 13: patuhi `K_Respected`, salin diam-diam `K_CopiedData`, atau bicara jujur `K_TrustedHigh` bila `Raka_Trusted`, serta opsi berbagi dengan Bu Sari -> `SariAlliance`).
- Membuat `src/data/dialogue/epilogues.ts` (minimal 2 varian epilog Hari 14 untuk tiap 5 karakter utama).
- Menambahkan test validasi menyeluruh `STORY_DIALOGUES` & seluruh `STORY_CALENDAR` ke `tests/StoryEngine.test.ts`.
- Hasil M6: `tsc -b && vite build` sukses, `vitest run` lulus 35/35 test (`STORY_DIALOGUES` & `STORY_CALENDAR` tervalidasi 100%).

## Milestone 7: Sewa, Fail-Forward, Evaluasi Ending, Endless Mode & Journal
- Menambahkan fungsi murni sewa/utang/bantuan pelanggan (`calculateRentDue`, `calculateLandlordLoanDebt`, `findAdvanceHelpCandidate`) di `src/engine/EconomyEngine.ts` + unit test di `tests/EconomyEngine.test.ts`.
- Menambahkan test simulasi 3 jalur skenario menuju Ending A, B, dan C di `tests/StoryEngine.test.ts`.
- Membuat `src/components/shop/EndingStubModal.tsx` (layar stub ending A/B/C + tombol Endless Cozy Mode) dan `src/components/shop/JournalModal.tsx` (ringkasan progres 5 karakter tanpa spoiler).
- Memperbarui `LedgerModal.tsx`, `TopBarHUD.tsx`, `useGameStore.ts`, `App.tsx`, `i18n/id.ts`, `README.md`, `DECISIONS.md`, dan `CHANGELOG.md` (v0.8).

---

# Fase 3b — Cuaca, Event Malam Spesial & Layar Ending (v0.9)

## Milestone 1: Tipe Data, Balance Cuaca/Blackout/Malam Minggu & Migrasi Save v3 -> v4
- Menambahkan `BlackoutState`, `RunStats`, `weatherByDay`, `isWeekendRush`, `weekendSnackReceived`, `pendingKStoryId`, `seenEndings`, dan `requiresSameNight` di `src/types/game.ts`.
- Menambahkan konstanta `WEATHER_BALANCE`, `BLACKOUT_BALANCE`, `WEEKEND_BALANCE`, dan menaikkan `SAVE_VERSION = 4` di `src/data/balance.ts`.
- Memperbarui `src/engine/SaveManager.ts` dengan migrasi berantai `v1 -> v2 -> v3 -> v4` beserta unit test di `tests/SaveManager.test.ts`.
- Hasil M1: `tsc -b && vite build` sukses, `vitest run` lulus 38/38 test (migrasi save v1/v2/v3 -> v4).

## Milestone 2: `WeatherEngine`, Prakiraan Cuaca Koran, `DayScheduler` & `requiresWeather` K
- Membuat `src/engine/WeatherEngine.ts` (penentuan cuaca cerita & Endless Mode dengan batas badai maks 1 dari 4 hari, `isWeekendNight`, `getCustomerCountRange`, `getWeatherForecastText`, dan `shouldTriggerWeekendSnack`).
- Mengaktifkan `requiresWeather` pada `StoryEngine.getScheduledStoryOrders` serta logika penjadwalan ulang `pendingKStoryId` hingga batas Hari 13.
- Memperbarui `DayScheduler.ts` (jumlah pelanggan per cuaca/Malam Minggu, proporsi Tier 2–3 saat badai, tanda `requiresSameNight`, dan `isStormPayBonus`) serta `EconomyEngine.ts` (+20% bayaran Tier 2–3 saat badai).
- Menampilkan prakiraan cuaca akurat 100% di Koran `MorningPrepModal.tsx` dan menambahkan unit test di `tests/WeatherEngine.test.ts` & `tests/StoryEngine.test.ts`.
- Hasil M2: `tsc -b && vite build` sukses, `vitest run` lulus 43/43 test (`WeatherEngine` + `requiresWeather` K + `DayScheduler`).

## Milestone 3: Visual Hujan Berintensitas, Kilat, Guntur & Reduce Motion
- Memperbarui `src/components/counter/RainCanvas.tsx` dengan parameter kepadatan/kecepatan hujan & embun per cuaca (`DRIZZLE`, `HEAVY_RAIN`, `THUNDERSTORM`), kilat petir seeded tiap 8–15 detik (aman fotosensitif) serta alternatif redup lembut saat `reduceMotion` aktif.
- Menambahkan `playThunder()` (low-pass noise burst dengan decay & pembersihan node/timer), `setWeekendBusyMode()`, dan `setEndingSilence()` di `src/engine/SoundEngine.ts`.
- Menghubungkan callback kilat ke guntur di `CounterView.tsx`.
- Hasil M3: `tsc -b && vite build` sukses, `vitest run` lulus 43/43 test (`RainCanvas` intensitas hujan & kilat aman fotosensitif, `SoundEngine` guntur).

## Milestone 4: Event Listrik Padam 20 Detik (Blackout)
- Membuat `src/engine/BlackoutEngine.ts` (jadwal blackout seeded 35% di `THUNDERSTORM` antara 22:30–02:00, ditunda saat dialog cerita K, hadiah +10 Fokus jika berhasil, penalti -15 Fokus tanpa ubah reputasi jika waktu habis, serta mode tanpa penalti di Zen Mode).
- Membuat `tests/BlackoutEngine.test.ts` dan `src/components/hud/BlackoutOverlay.tsx` (lingkaran senter mengikuti kursor, sakelar aki cadangan di pojok kiri bawah, panah petunjuk lembut setelah 8 detik).
- Menjeda mini-game (`SolderingGame`, `OscilloscopeGame`) dan jam/kesabaran saat blackout aktif di `useGameStore.ts` & `App.tsx`.
- Hasil M4: `tsc -b && vite build` sukses, `vitest run` lulus 46/46 test (`BlackoutEngine` + overlay senter + pause mini-game).

## Milestone 5: Malam Minggu & Permintaan Same-Night
- Menonaktifkan tombol **Titip (Ambil Besok)** beserta alasan pada `InspectionOverlay.tsx` & guardrail di `useGameStore.ts` saat pelanggan membawa permintaan `requiresSameNight`.
- Menambahkan badge bonus badai +20% (Tier 2–3) di `InspectionOverlay.tsx`, pendar neon Malam Minggu & badge `Same-Night` di `CounterView.tsx`, serta sinkronisasi `SoundEngine.setWeekendBusyMode()` di `App.tsx`.
- Hasil M5: `tsc -b && vite build` sukses, `vitest run` lulus 46/46 test (10 file test).

## Milestone 6: `EndingEngine`, Data Adegan Ending & `EndingScene` Sinematik
- Membuat `src/engine/EndingEngine.ts` (`composeEpilogue` & `buildEndingSummary`, murni tanpa React) dan `src/data/endings.ts` (4–5 adegan per ending `A_LIGHTS_ON`, `B_PROFESSIONAL`, `C_MOVE_ALLEY`).
- Membuat `src/components/shop/EndingScene.tsx` dengan renderer HTML5 Canvas `requestAnimationFrame` + delta time, dukungan `Reduce Motion` (fade tanpa pan), skip via klik/`Space`, keheningan kota pada Ending B (`SoundEngine.setEndingSilence(true)`), ringkasan statistik, epilog personal, dan aksi *Lanjut ke Mode Santai*, *Ekspor Save*, serta *Main dari Awal* (2-step konfirmasi).
- Menghubungkan `seenEndings` pada `finishDay14ToEnding` di `useGameStore.ts`, mengganti `EndingStubModal` di `App.tsx`, dan menambahkan `tests/EndingEngine.test.ts`.
- Hasil M6: `tsc -b && vite build` sukses, `vitest run` lulus 50/50 test (11 file test).

## Milestone 7: Polish, Simulasi Ekonomi 14 Hari, Dokumentasi & Verifikasi Akhir
- Meningkatkan layer `BlackoutOverlay.tsx` ke `z-[60]` agar selalu menutup seluruh modal mini-game, menyinkronkan inisialisasi cuaca/weekend pada `continueSavedGame`, dan menghapus komponen lama `EndingStubModal.tsx`.
- Menambahkan unit test bonus badai +20% Tier 2–3 serta simulasi ekonomi 14 hari (cuaca + Malam Minggu + listrik harian) di `tests/EconomyEngine.test.ts` yang memverifikasi kecukupan kas sewa Hari 7 (Rp1.200.000) & Hari 14 (Rp2.600.000).
- Memperbarui `README.md` (v0.9), `DECISIONS.md`, `CHANGELOG.md`, dan `proses.md`.

---

# Fase 4 — Peningkatan Visual, Kucing Baut, Tutorial & Aksesibilitas (v0.95)

## M1: Fondasi Seni (`palette`, `SpriteFactory`, `Lighting`, `QualityEngine`, Asset Gallery) & Migrasi Save v5
- Membuat `src/art/palette.ts` (7 ramp warna resmi 5-tingkat + ramp kayu/metal/kulit dengan aturan shadow indigo & highlight amber/krem, serta konstanta viewport logis `480x270` + `computePixelViewport`).
- Menulis panduan gaya visual di `docs/ART_GUIDE.md` (resolusi logis, hue-shifting, arah cahaya, ukuran sprite, penamaan).
- Membuat `src/art/SpriteFactory.ts` (format sprite array string + peta karakter->warna, cache `OffscreenCanvas`/`HTMLCanvasElement` berdasar id/varian/frame/skala/flipX, `composeSpriteLayers`, dan validator murni `validateSpriteDefinition` & `validateSpriteRegistry`) serta sprite fondasi awal di `src/art/sprites/foundationSprites.ts`.
- Membuat `src/art/Lighting.ts` (`LightingCompositor` offscreen `multiply`/`lighter`/`screen`, bloom downscale 1/4, adaptasi cuaca/blackout/kilat, vignette, dan tile film grain pre-generated).
- Membuat `src/engine/QualityEngine.ts` (`LOW`/`MEDIUM`/`HIGH`, penurunan otomatis bila rata-rata FPS < 45 selama 5 detik) dan menghubungkan monitor FPS di `App.tsx` + selector kualitas & grain di `AudioControls.tsx` & `i18n/id.ts`.
- Membuat `src/components/dev/AssetGallery.tsx` (dibuka lewat `?gallery=1`) untuk memeriksa palet, zoom `1x–8x`, Flip X, animasi frame, dan toggle varian sprite.
- Menaikkan `SAVE_VERSION = 5` di `src/data/balance.ts`, memperluas `src/types/game.ts`, dan menambahkan migrasi `v4 -> v5` di `src/engine/SaveManager.ts` beserta unit test di `tests/SaveManager.test.ts`, `tests/SpriteFactory.test.ts`, dan `tests/QualityEngine.test.ts`.
- Hasil M1: `tsc -b && vite build` lulus (~484 kB), `vitest run` lulus 60/60 test (13 file test), `check-secrets` aman, di-commit ke `e4c8960`.

## M2: Counter View Piksel (`480x270`) — Jendela, Kota, Neon, Jam & Interior
- Membuat `src/art/sprites/counterSprites.ts` (`prop_parcel_box`, `prop_coffee_mug`, `prop_sticky_note`, `prop_component_jar`) dan registry terpadu `src/art/sprites/index.ts` (`ALL_SPRITES`).
- Membuat `src/components/counter/CounterSceneCanvas.tsx` dengan kanvas logis `480x270` (`imageSmoothingEnabled = false` + `computePixelViewport`):
  - Parallax 3 lapis (langit/kota jauh + kendaraan lewat ber-lampu, jalan/neon `"WARUNG SARI"` dengan huruf berkedip teratur, serta kaca jendela berembun yang bisa diusap kursor + jalur aliran tetesan & percikan ambang).
  - Interior konter kayu bergoresan, lampu meja amber + cone cahaya via `LightingCompositor`, rak berlabel `R`/`C`/`IC` & toples komponen, tumpukan kotak titipan mengikuti jumlah order titipan aktif, jam dinding analog piksel sinkron `clockMinutes`, kalender/sticky note (`H{day}` + badge Malam Minggu/cuaca), mug kopi beruap, serta genangan air di lantai dekat pintu saat pelanggan basah masuk.
- Memasang `CounterSceneCanvas` di `CounterView.tsx` serta memperbarui `AssetGallery.tsx` dan `tests/SpriteFactory.test.ts` ke `ALL_SPRITES`.
- Hasil M2: `tsc -b && vite build` lulus (~500.2 kB), `vitest run` lulus 60/60 test (13 file test), `check-secrets` aman, di-commit ke `22137c2`.

## M3: Karakter Utama 5 (`48x64` & Potret `64x64`) + 12 Pelanggan Generik Modular
- Membuat `src/art/sprites/pixelBuilder.ts` (`PixelGridBuilder` dengan metode raster primitif & `applyOutline` konsisten 1 px).
- Membuat `src/art/sprites/characterSprites.ts`:
  - Sprite `48x64` untuk `char_sari`, `char_hendra`, `char_mira`, `char_raka`, dan `char_k` dalam 3 ekspresi (`neutral`, `happy`, `anxious`) beserta 4 frame animasi (idle, napas, kedip, bicara).
  - Potret dialog `64x64` untuk kelima karakter utama dalam 3 ekspresi dan 2 frame bicara.
- Membuat `src/art/sprites/genericCustomerSprites.ts` menggunakan `composeSpriteLayers` (lapisan pakaian, badan/kulit, rambut, dan aksesori seeded + frame bicara) sehingga seluruh 12 pelanggan generik (`cust_darma`–`cust_wati`) + `cust_galih` tampil unik.
- Memperbarui `CustomerSprite.tsx`, `DialogueBox.tsx`, `StorySceneOverlay.tsx`, `CounterView.tsx`, `src/art/sprites/index.ts`, dan menambahkan test validasi 5 karakter utama + 12 pelanggan generik unik di `tests/SpriteFactory.test.ts`.
- Hasil M3: `tsc -b && vite build` lulus (~512.1 kB), `vitest run` lulus 62/62 test (13 file test), `check-secrets` aman, di-commit ke `3ab6de4`.

## M4: Workbench Piksel, 23 Perangkat, Alat, Laci, Mangkuk Magnet & Restyle Mini-Game
- Membuat `src/art/sprites/workbenchSprites.ts` (sprite alat obeng, kuas/blower, multimeter berlayar LCD, sedot timah, gulungan kabel, 7 komponen stok + langka, serta sekrup `10x10`).
- Membuat `src/art/sprites/deviceSprites.ts` berisi ilustrasi piksel `192x112` untuk seluruh 23 perangkat di `data/devices.ts` dengan 2 state: casing tertutup (frame 0) dan PCB terbuka (frame 1: jalur tembaga, via berkilau, IC berkaki, resistor berpita warna, kapasitor polaritas, tabung vakum berfilamen, trafo, baterai koin).
- Membuat `src/components/common/SpriteIcon.tsx` dan `src/components/workbench/DeviceBoardCanvas.tsx` (upscale 3x + drop shadow konsisten + debu berkurang saat disapu + korosi/gosong/retak + LED uji nyala).
- Memperbarui `WorkbenchView.tsx` (cutting mat teal bergoresan & noda solder, kursor piksel alat aktif tanpa re-render React, mangkuk magnet bersprite sekrup & efek `*TING!*`, label modul ramah colorblind `?`/`▲`/`✓`), `ToolRack.tsx` (LCD Meter), dan `ComponentDrawer.tsx` (animasi buka/tutup laci, simbol & harga kualitas komponen).
- Me-restyle 4 mini-game (`SolderingGame.tsx` termometer retro + timah cair, `ComponentSwapGame.tsx` kaki pin & slot berkilau + penanda `[+]/[-]`, `CircuitGridGame.tsx` kabel tembaga ber-outline & pola garis berbeda per pasangan, `OscilloscopeGame.tsx` CRT cyan phosphor glow & scanline).
- Memperbarui `src/art/sprites/index.ts` dan menambah validasi 23 perangkat di `tests/SpriteFactory.test.ts`.
- Hasil M4: `tsc -b && vite build` lulus (~528.4 kB), `vitest run` lulus 63/63 test (13 file test).

## M5: Skin UI Retro, Tipografi Piksel OFL, Layar Judul & Transisi View
- Menambahkan ikon piksel HUD kustom (`ui_icon_clock`, `ui_icon_rep`, `ui_icon_power`) ke `src/art/sprites/foundationSprites.ts`.
- Menginstal `@fontsource/silkscreen` (OFL self-hosted) dan memperbarui `src/main.tsx` & `src/index.css` dengan `.retro-panel`, `.retro-btn`, `.font-pixel-heading`, `.font-simple-ui`, animasi `.neon-flicker-k` (berhenti saat `Reduce Motion`), serta `.view-transition-enter` (`200ms`).
- Memperbarui `TopBarHUD.tsx`, `FocusCoffeeWidget.tsx`, `LedgerModal.tsx`, `DialogueBox.tsx` (skala dialog 100%–150%), `AudioControls.tsx`, dan `App.tsx` (Layar Judul dengan `RainCanvas`, huruf K berkedip lembut, tombol Mulai/Lanjut/Jurnal/Pengaturan/Ekspor).
- Hasil M5: `tsc -b && vite build` lulus (`silkscreen` woff2 `8.40 kB`), `vitest run` lulus 63/63 test.

## M6: Sistem Partikel Pool (`ParticlePool`) & Game Feel
- Membuat `src/art/Particles.ts` dengan `ParticlePool` kapasitas tetap (zero per-frame allocations) untuk `SOLDER_SMOKE`, `TIN_SPARKLE`, `ELECTRIC_SPARK`, `DUST_PUFF`, `TEA_STEAM`, `RAIN_SPLASH`, `MASTERWORK_CONFETTI`, `SCORCH_EMBER`, dan `LED_FLASH`.
- Membuat `tests/Particles.test.ts` serta mengintegrasikan `ParticlePool` + `hitstop` `45–50 ms` pada `SolderingGame.tsx`, `ComponentSwapGame.tsx`, dan konfeti hangat Masterwork + potret dialog pada `InspectionOverlay.tsx`.
- Hasil M6: `tsc -b && vite build` lulus, `vitest run` lulus 65/65 test (14 file test).

## M7: Kucing Kampung "Baut" (`CatEngine`, `32x24` Sprite & Interaksi)
- Membuat `src/art/sprites/catSprites.ts` (`cat_baut` `32x24`, 11 frame animasi untuk 8 state `SLEEP`/`IDLE_SIT`/`STRETCH`/`GROOM`/`WATCH_RAIN`/`STARTLED`/`PURR`/`WALK` + varian `blackout` mata bersinar) dan `src/data/catLines.ts`.
- Membuat state machine murni `src/engine/CatEngine.ts` + unit test `tests/CatEngine.test.ts`, efek suara dengkuran `SoundEngine.playCatPurr()`, serta komponen `src/components/common/CatBautWidget.tsx` di `CounterView` & `WorkbenchView` (`petCat` memberi `+3 Fokus` maks 1x/malam, gelembung komentar nyeleneh maks 2x/malam, tersembunyi saat `STORY_SCENE`).
- Hasil M7: `tsc -b && vite build` lulus, `vitest run` lulus 68/68 test (15 file test).

## M8: Tutorial Interaktif Hari 1 (`TutorialEngine`) & Petunjuk Kontekstual
- Membuat `src/engine/TutorialEngine.ts` (murni tanpa React, 11 langkah berbasis observasi state game tanpa mengunci pemain, mode latihan solder gratis timah Hari 1, dan pelindung anti-Botched Hari 1) + unit test `tests/TutorialEngine.test.ts`.
- Membuat `src/components/hud/TutorialOverlay.tsx` (petunjuk singkat, tombol *Lewati*, serta info `"Tersesat?"` setelah 20 detik diam) dan `src/components/hud/ContextualHintBanner.tsx` (petunjuk sekali muncul untuk Junk Bin, Upgrade, Fokus, Trace Routing, Osiloskop, dan Blackout, serta tombol *Putar Ulang Tutorial* di `AudioControls.tsx`).
- Hasil M8: `tsc -b && vite build` lulus (~579 kB total), `vitest run` lulus 70/70 test (16 file test).

## M9: Aksesibilitas Penuh & `docs/ACCESSIBILITY.md`
- Membuat `src/utils/useModalFocusTrap.ts` dan menerapkannya pada dialog `AudioControls.tsx`, `JournalModal.tsx`, dan `JunkBinModal.tsx` agar fokus keyboard tertahan di dalam modal dan kembali ke elemen pemicu saat ditutup.
- Menambahkan dukungan *Audio Mono* (`setMonoAudio`) dan sistem *Visual Captions* (`subscribeCaption`) di `src/engine/SoundEngine.ts` untuk `[petir]`, `[lonceng pintu]`, `[percikan korslet]`, `[modul selesai]`, `[peringatan/overheat]`, `[statis mereda]`, dan `[dengkuran Baut]`.
- Menambahkan mode *Toggle-Hold* pada sekrup (`WorkbenchView.tsx`) & solder (`SolderingGame.tsx`), *Assist Mode* pada solder & osiloskop (+ dukungan panah keyboard dan tombol `-`/`+` minimal `32×32 px`), *Snap Routing* & palet kabel ramah buta warna di `CircuitGridGame.tsx`, tema `.color-protan-deutan` / `.color-tritan` / `focus-visible` di `src/index.css`, kustomisasi tombol (`keyBindings`) & tab Aksesibilitas lengkap di `AudioControls.tsx`, region `aria-live` di `src/App.tsx`, serta audit lengkap di `docs/ACCESSIBILITY.md`.
- Hasil M9: `tsc -b && vite build` lulus, `vitest run` lulus 70/70 test (16 file test).

## M10: Optimasi Bundle, Playthrough 14 Hari & Dokumentasi Final v0.95
- Memecah bundle dengan `React.lazy` + `Suspense` di `src/App.tsx` untuk `AssetGallery`, `EndingScene`, `AudioControls`, dan `JournalModal` sehingga chunk utama berada di bawah batas 500 kB Vite dan total aset produksi `dist/` tetap jauh di bawah batas 5 MB.
- Menambahkan `tests/Playthrough14Days.test.ts` untuk memverifikasi simulasi penuh Hari 1–14 (tutorial, cuaca badai Hari 4/9/13, blackout, Malam Minggu Hari 6/12, kucing Baut, sewa Hari 7 & 14, Ending A + epilog, roundtrip Save v5) serta uji budget performa `ParticlePool` 1000 frame.
- Memperbarui dokumentasi proyek (`README.md`, `CHANGELOG.md` ke `v0.95.0`, `DECISIONS.md`, dan `proses.md`) serta `dev.bat` (pengecekan paket `@fontsource/silkscreen` dan dukungan `dev.bat gallery`).

## Fase 5 — M1: Tipe, Balance, Migrasi Save v6 & Prinsip Desain
- Membuat `docs/DESIGN_PRINCIPLES.md` yang menetapkan aturan anti *dark pattern* serta kerangka aturan kesulitan adaptif lembut.
- Menambahkan tipe replayability di `src/types/game.ts` (`OrderChallenge`, `MemoryFragment`, `PerkId`, `DecorSlot`, `NightCardDefinition`, `DailyShiftHistoryEntry`, `PlayerStats`, `NightTelemetryEntry`, `DifficultyPreset`, `CustomerTrait`, `MusicTrackId`) dan konstanta ekonomi/level/preset di `src/data/balance.ts`.
- Menaikkan `SAVE_VERSION` ke `6` di `src/engine/SaveManager.ts` beserta migrasi berantai `v1..v5 -> v6` dan pengujian unit di `tests/SaveManager.test.ts`.

## Fase 5 — M2: FlowEngine, ChallengeEngine & Integrasi HUD
- Membuat `src/engine/FlowEngine.ts` (tingkat 0–5, bonus tip +4%/tingkat non-Zen, batas awal hari `min(flow, 2)`, kehangatan lampu meja, dan lapisan musik lo-fi) + `tests/FlowEngine.test.ts`.
- Membuat `src/engine/ChallengeEngine.ts` dengan 12 jenis tantangan opsional seeded (`NO_OVERHEAT`, `CLEAN_100`, `FAST_90S`, `SCRAP_ONLY`, `MIN_ACC_85`, `NO_MULTIMETER`, `TIN_SAVER_3`, `OPTIMAL_ROUTING`, `ZERO_WRONG_SWAP`, `QUICK_OSCILLOSCOPE`, `SINGLE_PASS_BRUSH`, `PERFECT_POWER_TEST`) tanpa penalti bila gagal + `tests/ChallengeEngine.test.ts`.
- Mengintegrasikan Aliran & Tantangan ke `EconomyEngine.ts`, `useGameStore.ts`, `TopBarHUD.tsx`, `InspectionOverlay.tsx`, `WorkbenchView.tsx`, dan `ComponentSwapGame.tsx`.

## Fase 5 — M3: XP, Level Bengkel (1–10) & 12 Spesialisasi
- Membuat `src/data/perks.ts` (12 Spesialisasi di 3 cabang: Tangan, Mata, Hati, maks 3 rank) dan mesin murni `src/engine/LevelEngine.ts` (rumus XP berdasar tier × kualitas + tantangan, level 1–10, respec gratis) + `tests/LevelEngine.test.ts`.
- Memperluas `getEffectiveStats` di `src/engine/UpgradeEngine.ts` untuk menggabungkan efek upgrade, preset kesulitan, dekorasi, dan seluruh 12 Spesialisasi.
- Membuat `src/components/shop/SpecializationModal.tsx` (pratinjau efek & respec gratis di Morning Prep) serta mengintegrasikan seluruh efek spesialisasi ke `useGameStore.ts`, `SolderingGame.tsx`, `WorkbenchView.tsx`, `CircuitGridGame.tsx`, `OscilloscopeGame.tsx`, `InspectionOverlay.tsx`, `MorningPrepModal.tsx`, `TopBarHUD.tsx`, dan `App.tsx`.

## Fase 5 — M4: Kenangan (69 Fragmen, Album Polaroid & Bobot Perangkat)
- Menulis 69 fragmen Kenangan unik (3 per perangkat × 23 perangkat) beserta validator otomatis `validateMemoriesRegistry` di `src/data/memories.ts`.
- Membuat `src/engine/MemoryEngine.ts` (evaluasi pembukaan Memori #1/Masterwork/Rahasia, hadiah koleksi tiap kelipatan 10 fragmen untuk kaset musik/dekorasi) + `tests/MemoryEngine.test.ts`.
- Memperbarui `DayScheduler.ts` (`pickDeviceIdByTier`) agar perangkat dengan fragmen Kenangan belum lengkap mendapat bobot kemunculan lebih tinggi.
- Membuat `src/components/shop/AlbumModal.tsx` (kartu polaroid & siluet terkunci dengan petunjuk tanpa spoiler), `src/components/hud/MemoryUnlockToast.tsx`, serta `SoundEngine.playMemoryUnlock()`.

## Fase 5 — M5: MusicEngine Generatif Lo-Fi & 4 Kaset Reaktif
- Membuat `src/data/musicTracks.ts` (4 kaset: `hujan_pertama`, `kopi_tubruk`, `neon_basah`, `jam_3_pagi`) dan pembangkit nada murni `src/engine/MusicGenerator.ts` (`generateProgression`, `generateBar`, bebas Web Audio) + `tests/MusicGenerator.test.ts`.
- Membuat `src/engine/MusicEngine.ts` (piano Rhodes triangle+LPF, sine bass, drum sintetis kick/snare/hat, vinyl crackle, tape wobble LFO, ducking saat SFX/dialog cerita, serta pelepasan node bersih di `stop`/`dispose`).
- Mengintegrasikan sinkronisasi musik reaktif Aliran/cuaca/jam malam/Ending B ke `SoundEngine.ts`, `useGameStore.ts`, `AudioControls.tsx`, `TopBarHUD.tsx`, dan `App.tsx`.

## Fase 5 — M6: Rekap Malam 2.0 (`LedgerSummaryEngine` & `LedgerModal`)
- Membuat `src/engine/LedgerSummaryEngine.ts` (rating 1–5 bintang malam, kalkulasi 3 bilah progres target terdekat, serta teaser hari esok tanpa spoiler) + `tests/LedgerSummaryEngine.test.ts`.
- Menambahkan `SoundEngine.playLedgerTick()` dan aksi `saveAndExitToTitle()` di `useGameStore.ts` agar tombol *"Simpan & Keluar"* keluar bersih tanpa pop-up bersalah.
- Memperbarui `src/components/shop/LedgerModal.tsx` dengan animasi hitung naik (`requestAnimationFrame` + hormati `Reduce Motion`), kartu bintang 1–5, Highlight Malam, daftar Kenangan baru malam ini, bilah progres target terdekat, dan teaser besok.

## Fase 5 — M7: Pelanggan Langganan, Sifat Unik & 20 Mikro-Cerita
- Menambahkan 10 sifat pelanggan unik (`TELITI`, `DERMAWAN`, `TERBURU`, `SANTAI`, `NOSTALGIA`, `REWEL`, `TUKANG_CERITA`, `LOYAL`, `PEMALU`, `HEMAT`) pada 10 pelanggan generik pertama di `src/data/customers.ts`.
- Menulis 20 mikro-cerita satu malam di `src/data/dialogue/microStories.ts` (3–4 node, dialog bercabang & hadiah kecil via `StoryEngine`) dan menggabungkannya ke `STORY_DIALOGUES` di `src/data/dialogue/index.ts`.
- Membuat `src/engine/LoyaltyEngine.ts` (affinity 0–10, hadiah di affinity 5, mikro-cerita di affinity 10, dan pembobotan kembali pelanggan langganan) + `tests/LoyaltyEngine.test.ts`, serta mengintegrasikannya ke `DayScheduler.ts`, `EconomyEngine.ts`, `useGameStore.ts`, `InspectionOverlay.tsx`, dan `JournalModal.tsx`.

## Fase 5 — M8: Variasi Mini-Game (Solder Beruntun, Pin Bergeser, Gelombang Bergerak)
- Membuat `src/engine/MiniGameVariationEngine.ts` (murni tanpa React) untuk menentukan variasi *Solder Beruntun* (3–5 pin berurutan), *Pin Bergeser* (zona emas bergeser pelan pada difficulty 3), dan *Gelombang Bergerak* (target osiloskop melayang pelan pada difficulty 3) + `tests/MiniGameVariationEngine.test.ts`.
- Mengintegrasikan seluruh variasi ke `SolderingGame.tsx` dan `OscilloscopeGame.tsx`, otomatis nonaktif pada difficulty 1 atau saat `assistMode` aktif, serta menghormati `reduceMotion` dan `toggleHoldMode`.

## Fase 5 — M9: Dekorasi Toko (24 Item), 42 Lencana & Halaman Statistik
- Membuat `src/data/decorations.ts` (24 item dekorasi di 6 slot ruangan + daftar item prestise Bintang Bengkel), `src/art/sprites/decorSprites.ts` (sprite piksel `16×16` terdaftar ke `ALL_SPRITES`), dan `src/engine/DecorEngine.ts` (batas bonus Fokus awal `+10` & kesabaran `+10%`).
- Membuat `src/data/achievements.ts` (42 lencana lokal di 4 kategori) dan `src/engine/AchievementEngine.ts` + `tests/DecorAndAchievements.test.ts`.
- Membuat `src/components/shop/DecorModal.tsx`, `src/components/shop/AchievementsStatsModal.tsx`, dan `src/components/hud/AchievementToast.tsx`, serta menampilkan dekorasi aktif di `CounterView.tsx` dan pelacakan `playTimeSeconds` di `App.tsx`.

## Fase 5 — M3: XP/Level Bengkel & 12 Spesialisasi
- Membuat katalog 12 Spesialisasi di `src/data/perks.ts` (3 cabang: `TANGAN`, `MATA`, `HATI`; maks 3 rank per perk) dan mesin XP/level/respec murni `src/engine/LevelEngine.ts` + `tests/LevelEngine.test.ts`.
- Memperluas `UpgradeEngine.getEffectiveStats` agar seluruh efek upgrade, preset kesulitan, dan ke-12 Spesialisasi terhitung terpusat dan terhubung ke `SolderingGame.tsx`, `WorkbenchView.tsx`, `CircuitGridGame.tsx` (petunjuk `Mata Elang`), `OscilloscopeGame.tsx` (`Gelombang Jinak`), `InspectionOverlay.tsx` (`Pembaca Gejala` & `Tawar Menawar`), serta `useGameStore.ts`.
- Membuat `src/components/shop/SpecializationModal.tsx` (dengan pratinjau efek & Respec gratis di Persiapan Pagi) serta tombol akses dari `MorningPrepModal.tsx` dan `TopBarHUD.tsx`.

## Fase 5 — M3: XP, Level Bengkel & 12 Spesialisasi
- Membuat `src/data/perks.ts` berisi 12 Spesialisasi dalam 3 cabang (`TANGAN`, `MATA`, `HATI`, masing-masing maks 3 rank) dan `src/engine/LevelEngine.ts` (kurva XP Level 1–10, `calculateRepairXp`, `upgradePerkRank`, dan `respecAllPerks`) + `tests/LevelEngine.test.ts`.
- Memperluas `getEffectiveStats` di `src/engine/UpgradeEngine.ts` sebagai sumber kebenaran tunggal untuk seluruh bonus Spesialisasi, lalu memasangnya pada `SolderingGame.tsx`, `WorkbenchView.tsx`, `CircuitGridGame.tsx` (`Mata Elang`), `OscilloscopeGame.tsx` (`Gelombang Jinak`), `InspectionOverlay.tsx` (`Pembaca Gejala` & `Tawar Menawar`), serta `useGameStore.ts`.
- Membuat `src/components/shop/SpecializationModal.tsx` (pratinjau efek & Respec gratis di Persiapan Pagi) dan tombol akses dari `MorningPrepModal.tsx`, `TopBarHUD.tsx`, serta `App.tsx`.


## Fase 5 — M10: Kartu Malam, Preset Kesulitan, Kesulitan Adaptif & New Game+
- Membuat `src/data/nightCards.ts` (20 Kartu Malam berimbang *trade-off*), `src/engine/CardEngine.ts` (`drawNightCardOffers`, `getNightCardModifiers`, `simulateCardBalanceScore`), serta unit test `tests/CardEngine.test.ts`.
- Membuat `src/engine/AdaptiveEngine.ts` (`evaluateAdaptiveDifficulty`: bantuan ringan transparan & tantangan lembut opsional tanpa *dark pattern*) serta menguji NG+ & adaptif di `tests/AdaptiveAndNGPlus.test.ts`.
- Memperbarui `EconomyEngine.ts` (skala sewa berdasar `difficultyPreset` + siklus NG+), `StoryEngine.ts` (`getScheduledStoryOrders` pengacakan deterministik hari cerita non-K di NG+), `DayScheduler.ts`, `MarketEngine.ts`, `useGameStore.ts` (`buyPrestigeItem`, `selectNightCard`, `setDifficultyPreset`, `setAdaptiveDifficulty`, Bintang Bengkel ★ mingguan Endless), serta UI di `App.tsx`, `TopBarHUD.tsx`, `MorningPrepModal.tsx`, `DecorModal.tsx`, `LedgerModal.tsx`, `StorySceneOverlay.tsx`, `EndingScene.tsx`, dan `AudioControls.tsx`.
- Hasil M10: `tsc -b && vite build` lulus (`630.24 kB` main chunk), `vitest run` lulus 111/111 test (28 file test), `check-secrets` aman (163 berkas).


## Fase 5 — M11: Shift Harian (3 Malam Offline & Kode Skor Lokal)
- Membuat `src/engine/DailyShiftEngine.ts` (penentuan seed deterministik dari tanggal `YYYYMMDD`, konfigurasi tetap 3 malam modal `Rp 350.000`, cuaca & kartu malam unggulan deterministik, rumus skor akhir, kode berbagi `KK-YYYYMMDD-<skor>`, serta pencatatan top 30 skor pribadi tanpa penalti absen) dan unit test `tests/DailyShiftEngine.test.ts`.
- Memperbarui `src/types/game.ts`, `src/engine/DayScheduler.ts` (melewatkan antrean cerita selama mode Shift Harian aktif), dan `src/store/useGameStore.ts` (`startDailyShift`, pencadangan save utama ke `korslet_kenangan_shift_backup_v1` agar progres cerita utama tidak pernah tertimpa, pencatatan kualitas & skor akhir di malam ke-3, serta `exitDailyShiftToTitle`).
- Membuat `src/components/shop/DailyShiftModal.tsx` serta memperbarui `src/App.tsx`, `src/components/hud/TopBarHUD.tsx`, dan `src/components/shop/LedgerModal.tsx` untuk menampilkan ringkasan skor akhir & salin kode skor lokal.


## Fase 5 — M12: Telemetri Lokal Opt-In, Simulasi Ekonomi 500×3, Playthrough 21 Hari & Rilis v1.0-beta
- Membuat `src/engine/TelemetryEngine.ts` dan menyambungkannya ke `useGameStore.ts` + tab Pengaturan di `AudioControls.tsx` untuk mencatat log playtest anonim lokal (*opt-in* penuh, default mati) beserta ekspor `.json` dan hapus log.
- Membuat `scripts/simulateEconomy.ts` dan `scripts/runSimulateEconomy.mjs` (`pnpm run sim:economy`), menjalankan simulasi 500 run × 3 profil (*Pemula*, *Pemain Biasa*, *Pemain Ahli*), dan mencatat temuan lengkap ke `docs/BALANCE_REPORT.md`.
- Memecah `MorningPrepModal`, `LedgerModal`, `WorkbenchView`, dan `InspectionOverlay` menggunakan `React.lazy` + `Suspense` di `src/App.tsx`.
- Memperluas `tests/Playthrough14Days.test.ts` dengan simulasi penuh 14 hari cerita + 7 hari Endless (21 malam) yang memverifikasi Aliran, Tantangan, XP/Perk, Album Kenangan, Kartu Malam, Bintang Bengkel, Adaptif, Lencana, Telemetri, Shift Harian, serta Save `v6`.
- Memperbarui `README.md`, `CHANGELOG.md` ke `v1.0.0-beta`, `DECISIONS.md`, dan `proses.md`.


## Poles Tata Letak UI/UX (Pasca v1.0-beta)
- Menghapus `min-width: 1280px` kaku di `src/index.css` dan `src/App.tsx`, menambahkan gaya *scrollbar* kustom bertema indigo-cyan, dan memisahkan `h-screen` agar tiap fase (`TITLE`, `MORNING_PREP`, `DAILY_LEDGER`, `ENDING`) dapat menggulir aman tanpa memotong tombol atas/bawah di layar laptop `720p`.
- Merapikan Layar Judul di `src/App.tsx`: menyembunyikan bar gameplay `TopBarHUD` saat di Layar Judul agar fokus & bersih, menyertakan tombol *Dekor* dan *Lencana* langsung di Layar Judul, serta menyatukan jalur notifikasi pojok kanan atas (`feedback`, `MemoryUnlockToast`, `AchievementToast`, petunjuk Fokus) & *TutorialOverlay* di top-center agar tidak pernah menumpuk di atas kotak dialog atau tombol aksi bawah.
- Menyederhanakan `TopBarHUD.tsx` dan `FocusCoffeeWidget.tsx` agar muat nyaman dalam satu baris pada lebar `1280 px` (dan membungkus rapi di `1024 px`) dengan kelompok tombol meta seragam serta `ClockWidget` varian `pill` tanpa duplikasi jam analog ganda di `CounterView.tsx`.
- Memperbaiki `CounterView.tsx`, `DialogueBox.tsx`, `StorySceneOverlay.tsx`, `WorkbenchView.tsx`, `DeviceBoardCanvas.tsx`, `ToolRack.tsx`, `ComponentDrawer.tsx`, `InspectionOverlay.tsx`, dan 4 mini-game (`SolderingGame`, `ComponentSwapGame`, `CircuitGridGame`, `OscilloscopeGame`): menambatkan `CatBautWidget` workbench di kanan atas sebelah mangkuk magnet (bebas overlap footer), membuat papan PCB `aspect-[12/7]` responsif hingga `576×336`, dan memberi scroll mandiri pada sidebar serta modal.
- Menyeragamkan struktur header/scroll/close-button seluruh modal toko & pengaturan (`MorningPrepModal`, `SupplierCatalog`, `LedgerModal`, `JournalModal`, `JunkBinModal`, `SpecializationModal`, `EndingScene`, dan `AudioControls`).


## Perbaikan Darurat Kanvas Mini-Game Blank (`SolderingGame`, `ComponentSwapGame`, `CircuitGridGame`, `OscilloscopeGame`)
- Akar masalah: `<App />` berlangganan langsung ke `clockMinutes` dan `focus` yang diperbarui tiap frame `requestAnimationFrame` (~60 fps), memicu re-render `WorkbenchView` serta pembuatan referensi `onClose={() => ...}` baru setiap frame. Karena keempat mini-game mencantumkan `onClose` (dan beberapa callback/nilai turunan) di dependency array `useEffect`, loop `requestAnimationFrame(draw)` selalu dibatalkan sebelum frame pertama sempat menggambar satu piksel pun di `<canvas>`.
- Solusi:
  1. Memisahkan `NightShiftMusicSync` dan `LowFocusHintObserver` di `src/App.tsx` sehingga root `<App />` tidak re-render pada tick `clockMinutes`/`focus` per frame.
  2. Membungkus `closeMiniGame` dengan `useCallback` di `WorkbenchView.tsx`.
  3. Menyimpan seluruh callback (`onClose`, aksi store) dan properti dinamis di `ref` dalam `SolderingGame.tsx`, `ComponentSwapGame.tsx`, `CircuitGridGame.tsx`, dan `OscilloscopeGame.tsx`, mempersempit dependency `useEffect` hanya ke ID modul/level, melakukan render Frame 0 secara sinkron saat mount sebelum menjadwalkan loop berikutnya, serta menjaga kanvas tetap ter-render saat *hitstop* / *blackout*.


---

# Fase 6 — Mini-Game Beragam & Tidak Monoton (v1.1)

- **Arsitektur Pluggable & Save v7 (`core/`, `SaveManager.ts`, `ClassicMiniGamesEngine.ts`)**: membangun kontrak seragam `MiniGameDefinition`, pembungkus universal `MiniGameShell.tsx`, kontrol terpadu `InputAdapter.ts` (pointer + keyboard penuh), serta `MiniGameRegistry.ts`; memigrasikan keempat modul klasik dan menaikkan `SAVE_VERSION = 7` dengan migrasi berantai `v1..v6 -> v7`.
- **VarietyDirector & Pemetaan Perangkat (`VarietyDirector.ts`, `src/data/deviceModules.ts`)**: menambahkan pembukaan bertahap modul (Hari 1–3 klasik, Hari 4–6 batch 1, Hari 7–9 batch 2, Hari 10+ & Endless seluruh modul meja kerja), aturan anti-monoton, serta verifikasi simulasi 1000 malam dan 14 hari di `tests/VarietyDirector.test.ts`.
- **11 Modul Mini-Game Baru + Varian Lanjutan Klasik (`src/engine/games/`, `src/components/minigames/`)**:
  - `PROBE_HUNT` (*Cari Titik Mati*), `COLOR_CODE` (*Baca Pita Warna*), `FLOW_TILES` (*Alur Arus*), `BELT_PULLEY` (*Sabuk Karet*), `GEAR_MESH` (*Roda Gigi*), `TUBE_WARMUP` (*Pemanasan Tabung*), `DISCHARGE` (*Buang Muatan*), `TUNER_DIAL` (*Cari Stasiun* + `radioBroadcasts.ts` + auto-ducking `MusicEngine`), `REFLOW` (*Kurva Panas*), `LENS_WIPE` (*Pembersihan Lensa*), dan `TWEEZER_SALVAGE` (*Pinset Rongsokan* opsional di `JunkBinModal.tsx`); serta 4 varian lanjutan modul klasik (`TIGHT_PINS`, `WRONG_SLOT`, `LIMITED_WIRE`, `DUAL_CHANNEL`). Seluruh generator lolos uji 200 seed per tingkat kesulitan.
- **Mutator, Penguasaan, Ruang Latihan & Konten v1.1 (`MutatorEngine.ts`, `MasteryEngine.ts`, `PracticeRoomModal.tsx`)**: menambahkan 6 mutator lembut Tier 2–3 (nonaktif di Zen/Assist/Santai), 3 tantangan baru, hadiah perbaikan Sempurna, bintang penguasaan `0–3`, 4 skin kosmetik alat di `ToolRack.tsx`, tab *Catatan Teknisi* di `JournalModal.tsx`, serta ekspansi katalog menjadi **30 perangkat** dan **90 fragmen Kenangan**.
- **Simulasi Ekonomi, Uji 14 Hari & Dokumentasi Final**: menjalankan `scripts/simulateEconomy.ts` (`500 × 3` run) dengan seluruh profil lulus sewa (`Pemula 84.0%`, `Biasa 100.0%`, `Ahli 100.0%`, rasio `ahli/biasa = 1.23x`, `14.0/14` modul dijumpai), memperluas `tests/Playthrough14Days.test.ts`, dan memutakhirkan `README.md`, `DECISIONS.md`, `CHANGELOG.md`, `docs/ACCESSIBILITY.md`, `docs/BALANCE_REPORT.md`, serta `dev.bat`.


---

# Fase 7 — Dunia Hidup, Detektif Perbaikan & Proyek Rakitan (v1.2)

- **Fondasi & Save v8 (`types/game.ts`, `balance.ts`, `SaveManager.ts`, `DESIGN_PRINCIPLES.md`)**: menambahkan seluruh tipe data v1.2, konstanta ekonomi/balance, bagian 4 etika desain tanpa *dark pattern*, serta migrasi berantai `v1..v7 -> v8`.
- **Wawancara Gejala & Pasar Loak (`InterviewEngine.ts`, `interviews.ts`, `FleaMarketEngine.ts`, `vendors.ts`, `FleaMarketModal.tsx`)**: percakapan 2–3 pertanyaan dari 6 opsi (`Inspeksi Cepat` tetap ada), dugaan kerusakan berhadiah (`+8 XP`, `+1 part`, `Aliran +0,5`), 4 lapak dengan 6 pedagang, tawar-menawar `0–35%` (*BargainGame*), Kotak Misterius transparan `22%` langka (maks 3/sore + Intip), misi tanpa tenggat, dan *Kartu Pedagang* di `JournalModal.tsx`.
- **Bangku Proyek, Rak Pajangan, Hadiah & Album Karya Sendiri (`blueprints.ts`, `craftSprites.ts`, `CraftingEngine.ts`, `CraftBenchModal.tsx`, `craftGifts.ts`, `AlbumModal.tsx`)**: 16 cetak biru prosedural dirakit lewat 2–3 modul `MiniGameShell` nyata (`isPractice={true}`), 3 slot Rak Pajangan konter (maks 2 terjual/malam), 3 mod kosmetik (`LED_WARNA`, `STIKER_KUSTOM`, `BIP_KUSTOM`), efek alat bantu terbatas, hadiah pelanggan favorit, dan tab *Karya Sendiri* di Album Kenangan.
- **EventDirector, Peta Gang, Radio Gang, Magang Sore & 3 Musim Gang**:
  - 36 Kejadian Malam (`nightEvents.ts`, `EventDirector.ts`, `NightEventModal.tsx`) + tab *Kejadian Gang (X/36)*.
  - 8 titik Peta Gang (`neighborhood.ts`, `NeighborhoodEngine.ts`, `NeighborhoodMapModal.tsx`) berdampak ke cahaya jendela gedung konter & epilog (`EndingEngine.ts`).
  - Radio Gang 3 stasiun & 125 segmen reaktif (`data/radio/segments.ts`, `RadioEngine.ts`, `RadioWidget.tsx`) dengan subtitle & auto-ducking `MusicEngine`.
  - Magang Sore Dimas (`InternEngine.ts`, `internDimas.ts`, `InternModal.tsx`) 3 rank & mini-arc 3 babak; plus 3 Musim Gang 7 malam bebas urutan (`seasons.ts`, `SeasonEngine.ts`, `SeasonModal.tsx`).
- **Kustomisasi, +22 Lencana, Telemetri, Simulasi Ekonomi & Rilis v1.2**: 24 item kosmetik (`cosmetics.ts`, `CosmeticEngine.ts`, `TechnicianStyleModal.tsx`), penyusunan 6 alat `ToolRack.tsx` sinkron shortcut, **64 total lencana** (`achievements.ts`), pembaruan *Rekap Malam*, perluasan `TelemetryEngine.ts`, simulasi ekonomi `500 × 3` run (`ahli/biasa = 1.23x`), uji playthrough 14+7 hari + performa partikel (`tests/Playthrough14Days.test.ts`), serta pembaruan lengkap `README.md`, `CHANGELOG.md`, `DECISIONS.md`, `docs/ACCESSIBILITY.md`, `docs/BALANCE_REPORT.md`, dan `dev.bat`.

---

# Fase 8 — Pesanan Khusus, Mixtape Maker & Kotak Surat (v1.3)

- **Fondasi & Migrasi Save `v9` (`types/game.ts`, `balance.ts`, `DESIGN_PRINCIPLES.md`, `SaveManager.ts`, `useGameStore.ts`)**: penambahan skema state v9 (`activeCommissions`, `commissionHistory`, `tapesOwned`, `activeTapeId`, `tapeGiftHistory`, `tapeTasteKnown`, `mailbox`, `lettersAlbum`, `postcardsCollected`, +9 telemetri fitur), bagian 5 prinsip etika Fase 8 tanpa *dark pattern*, serta migrasi berantai `v1..v8 -> v9`.
- **Pesanan Khusus, Solver 42 Brief & Layar Rancang (`commissionParts.ts`, `commissions.ts`, `CommissionEngine.ts`, `CommissionDesignModal.tsx`, `DayScheduler.ts`, `dialogue/commissions.ts`)**: matriks bebas dominasi penuh across `DAYA/TAHAN/JELAS/MUDAH/GAYA`, **42 brief** (`32 generik + 10 pelanggan utama`) seluruhnya lolos solver `findAchievableSolutionForBrief` (`>= 4★` di `unlockDay`), 2 pertanyaan klarifikasi, perakitan nyata lewat `<MiniGameShell isPractice={true} />`, **1× revisi gratis** pada hasil `<= 2★`, dan penawaran non-cerita mulai Hari 5 tanpa menggeser antrean cerita.
- **Mixtape Maker, Codec `KKTAPE-`, `MusicEngine` & Hadiah Kaset (`mixtapePresets.ts`, `tapeTaste.ts`, `MixtapeEngine.ts`, `TapeDeckModal.tsx`, `MusicEngine.ts`, `RadioEngine.ts`, `InspectionOverlay.tsx`)**: studio kaset lengkap dengan sampul piksel prosedural `<canvas>`, codec Crockford Base32 + CRC-8 lolos 1.200+ mutasi tanpa throw, pemutaran langsung di `MusicEngine` saat shift malam, profil selera pelanggan (`+1..+4` afinitas), lapisan gitar Mira, serta segmen *Kiriman Pendengar* di Radio Gang.
- **Kotak Surat, Kartu Pos & 109 Surat Anti-Spoiler (`postcardSprites.ts`, `letters/*.ts`, `MailboxEngine.ts`, `MailboxModal.tsx`)**: 14 template kartu pos piksel, pengantaran tertunda `1–4 hari` tanpa kedaluwarsa, lampiran termasuk kaset NPC `KKTAPE-` yang langsung dapat diputar, balasan 2 nada tanpa opsi salah, serta validasi `109 surat` (`>= 10` per tokoh utama, anti-spoiler `arcStage`).
- **Rekap Malam, Journal, +16 Lencana, Telemetri & Simulasi v1.3**: tab **Pesanan**, **Kaset**, dan **Surat** di `JournalModal.tsx`, ringkasan Fase 8 di `LedgerModal.tsx`, **80 total lencana** (`achievements.ts`), bonus spesialisasi di `UpgradeEngine.getEffectiveStats`, simulasi `500 × 3` run (`Pemula 92.6%`, `Biasa 100.0%`, `Ahli 100.0%`, rasio `ahli/biasa = 1.26x`), uji playthrough 21 malam, serta dokumentasi v1.3.

# Fase 9 — Restorasi Pusaka, Malam Lain, Hantu Rekor & Penutup Malam (v1.4)

- **Fondasi & Migrasi Save `v10` (`types/game.ts`, `balance.ts`, `DESIGN_PRINCIPLES.md`, `SaveManager.ts`, `useGameStore.ts`)**: penambahan state v10 (`heirlooms`, `activeHeirloomIds`, `etalaseSlots`, `scenarioProgress`, `personalRecords`, `ghostIndex`, `ghostSettings`, `closingRitualEnabled`, `lastClosingLines`), Bagian 6 prinsip etika Fase 9 tanpa *dark pattern*, serta migrasi berantai `v1..v9 -> v10` (`tests/SaveManager.test.ts`).
- **2 Modul Baru & Registry 17 Modul (`RustScrubEngine.ts`, `RustScrubGame.tsx`, `CoilWindingEngine.ts`, `CoilWindingGame.tsx`, `MiniGameRegistry.ts`)**: `RUST_SCRUB` (*Gosok Karat*) dan `COIL_WINDING` (*Gulung Kumparan*) memakai kontrak `MiniGameDefinition` + `MiniGameShell` + `InputAdapter`, lolos validasi deterministik 200 seed × 3 difficulty (`tests/RustScrubAndCoilWinding.test.ts`).
- **Restorasi Pusaka, Etalase & Arc Pak Hendra (`data/heirlooms.ts`, `HeirloomEngine.ts`, `heirloomSprites.ts`, `HeirloomStationModal.tsx`, `CounterSceneCanvas.tsx`, `dialogue/hendra.ts`)**: 6 Pusaka bersejarah (`5–7` tahap & `4–6` fragmen asal-usul), batas slot aktif `1` (`2` pada Lv >= 6 atau Bintang >= 1), 1× ulang tahap gratis per malam, sprite progresif (`rusty`/`partial`/`polished`/`curtain`) di Etalase, jalur perolehan anti-FOMO + tawaran Pak Hendra di Arc 2 + surat Pemilik Lama, serta tab **Pusaka** di `JournalModal.tsx`.
- **Malam Lain — 24 Skenario Sandbox (`ScenarioEngine.ts`, `data/scenarios/chapter1..4.ts`, `OtherNightsModal.tsx`)**: 24 skenario tematik dalam 4 bab dengan pelindung `activeScenarioRunId` + backup save cerita agar progres utama tidak tercemar, evaluasi 1–3 bintang transparan, pembukaan bab berambang `>= 6` bintang, serta lolos verifikasi solver & keseimbangan bot (`tests/ScenarioEngine.test.ts`).
- **Hantu Rekor & Papan Rekor (`GhostEngine.ts`, `GhostStorage.ts`, `MiniGameShell.tsx`, `PracticeRoomModal.tsx`, `JournalModal.tsx`)**: perekam 20 Hz terkuantisasi delta+RLE+FNV-1a `<= 4 KB`, penyimpanan terpisah `korslet_kenangan_ghosts_v1` (cap 200 / 600 KB LRU aman), kursor hantu & `deltaAtTime` langsung hanya pada seed tetap (*Seed Tetap A/B/C*, *Malam Lain*, *Shift Harian*), ekspor/impor `.json` lolos 1.050 fuzz test (`tests/GhostEngine.test.ts`), serta tab **Rekor & Piala Gang**.
- **Penutup Malam, Integrasi, Simulasi Ekonomi & Dokumentasi (`closingLines.ts`, `ClosingRitualEngine.ts`, `ClosingRitualOverlay.tsx`, `LedgerModal.tsx`, `achievements.ts`, `UpgradeEngine.ts`, `TelemetryEngine.ts`, `scripts/simulateEconomy.ts`, `Playthrough14Days.test.ts`)**: ritual sakelar `<= 7.5 detik` dengan 62 kalimat anti-ulang 5 malam (`tests/ClosingRitualEngine.test.ts`), +20 lencana baru, perluasan `getEffectiveStats` (`kuas_lembut`, `tangan_dingin`), simulasi `500 × 3` run (`Pemula 92.6%`, `Biasa 100%`, `Ahli 100%`, rasio `1.26x`, 24 skenario seimbang), serta pembaruan dokumentasi rilis `v1.4`.
- **Pembaruan Nama Game menjadi *Midnight Solder***: seluruh identitas antarmuka, judul halaman (`index.html`), adegan ending, ekspor save/log (`midnight-solder-*.json`), telemetri, `package.json`, `dev.bat`, serta dokumentasi aktif diganti ke **Midnight Solder** (*Bengkel Jam Malam*) dengan tetap menjaga kompatibilitas penuh save & kode berbagi lama.
