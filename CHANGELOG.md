# Changelog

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
