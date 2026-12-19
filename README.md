# Midnight Solder — Bengkel Jam Malam (v1.9)

Game simulasi bengkel elektronik tengah malam saat hujan yang berjalan 100% di browser tanpa backend maupun aset gambar/audio eksternal — kini hadir dalam edisi **v1.9 (*Perombakan Tata Letak UI, Riset, Festival & Kelas Malam*)** dengan **kerangka `AppShell` 16:9 (3 mode kepadatan + skala UI `90–150%`) + pustaka `src/ui/kit/` 17 komponen (`?ui=1`)**, **HUD 3-Zona (*HUD Pin maks 6* + *Tray Status*) & Lompat Cepat `Ctrl+K` / Papan Pintasan `?`**, **Laboratorium Riset (`ResearchBoardModal` 45 simpul, 5 cabang berpasangan, 15 Skema SVG, 10 Eksperimen, 125 Eureka, & Bu Dokter Laras)**, **Festival Gang & Tugu Lampu Gang Tahap 0–6 (6 festival inklusif, 30 Kenangan, 6 kaset, gotong royong bebas rasa bersalah)**, **Kelas Malam Warga (4 murid termasuk Asisten Dimas + 3 metode setara tanpa gagal)**, **Keliling Gang siang (9 simpul + `SCAVENGE`)**, **Mode Tata denah (`MSROOM-`)**, **Ujian Sertifikasi Pak Haji Teguh**, **Tamu 02:00**, **Buku Teknisi (`B`, 27 tab 2-tingkat)**, **244 Lencana**, **20 Rahasia Gang**, **Telemetri `v1.9.0`**, serta **Save v15** ber-checksum dengan 3-slot backup dan Mode Aman.

## Cara Menjalankan

### Cara Cepat (Windows)
Klik dua kali **`dev.bat`** (atau jalankan `.\dev.bat` di terminal). Skrip akan otomatis mengecek `node_modules` dan membuka game di browser.

### Manual via Terminal
> Catatan: Proyek ini menggunakan Vite + React 18 + TypeScript + Tailwind CSS + Vitest. Jika `npm` bawaan sistem bermasalah, gunakan `corepack pnpm`.

```bash
# Instalasi dependensi
npm install
# atau: corepack pnpm install --allow-build=esbuild

# Menjalankan mode pengembangan
npm run dev
# atau: corepack pnpm run dev

# Build produksi
npm run build
# atau: corepack pnpm run build

# Menjalankan unit test
npm test
# atau: corepack pnpm test

# Pemeriksaan keamanan sebelum commit
npm run check:secrets

# Simulasi keseimbangan ekonomi (500 run x 3 profil bot)
corepack pnpm run sim:economy
```

## Kontrol & Shortcut (Dapat Dikustomisasi)

- **Mouse / Trackpad**: seluruh permainan, Keliling Gang siang, Mode Tata denah, Ujian Sertifikasi, Papan Bukti, Mode Foto, Pameran Gang, dan **19 mini-game pluggable** (`17` perbaikan meja/salvage + `BREW` *Ritual Seduh* + `SCAVENGE` *Cari di Tumpukan*) dapat dimainkan lewat klik, klik-tahan, seret, scroll wheel / tombol `-`/`+`, dan klik kanan (putar polaritas / rotasi).
- **Keyboard Penuh (`InputAdapter`) di Seluruh Mini-Game**:
  - `Arrow` / `WASD`: gerakkan kursor, pinset, probe, pita pilihan, slider pemanas, magnet `SCAVENGE`, atau dial tuner; serta navigasi sel Mode Tata (`Enter` pilih/taruh, `R` putar, `Delete` simpan ke gudang).
  - `Space` / `Enter`: aktifkan/tahan/pasang komponen, pilih kotak, atau ketuk titik uji.
  - `Q` / `E`: putar petak/polaritas/roda gigi, sapuan lebar lensa, atau lompat ke komponen rongsokan utuh berikutnya.
- **`1`–`3`** (saat kotak dialog bercabang aktif): pilih opsi dialog secara langsung; **`Enter`**: lanjutkan kotak dialog cerita.
- **`TAB`** *(dapat diubah)*: berpindah antara **Konter Depan** (`COUNTER`) dan **Meja Kerja** (`WORKBENCH`).
- **`1`–`6`** *(dapat diubah)* di Meja Kerja:
  - `1`: Obeng (sekrup casing, **Sabuk Karet**, dan **Roda Gigi**)
  - `2`: Kuas / Blower (bersihkan debu PCB & buka **Pembersihan Lensa**)
  - `3`: Multimeter (diagnosis modul & buka **Osiloskop**, **Cari Titik Mati**, **Baca Pita Warna**, **Buang Muatan**, serta **Cari Stasiun**)
  - `4`: Solder (buka **Precision Soldering** & **Kurva Panas Reflow**)
  - `5`: Sedot Timah (buka **Component Swapping**, **Pemanasan Tabung**, & sortir **Pinset Rongsokan** opsional di Junk Bin)
  - `6`: Kabel Jumper (buka **PCB Trace Routing** & **Alur Arus**)
- **`Space`** *(dapat diubah)*: Jeda / lanjutkan waktu saat Shift Malam.
- **`Esc`**: Buka / tutup menu Pengaturan, Audio, Kepadatan/Skala UI (*Nyaman/Standar/Ringkas*), Aksesibilitas (4 Preset 1-Klik + Pencarian + togel *Fase Siang*, *Ujian Ramah*, *Tanpa Unsur Supranatural*), Kustomisasi Tombol, Tutorial, Ekspor Telemetri v1.9.0, dan Ekspor/Impor/Backup Save JSON.
- **`B`** *(di seluruh fase setelah Judul)*: Buka / tutup **Buku Teknisi** 2-tingkat (Target & Tangga, **Riset & Skema**, **Festival & Tugu**, **Kelas Malam**, Keliling Siang, Tamu 02:00 *Seberang*, Denah Bengkel, Sertifikasi, Berkas Gang, Rivalitas, Pameran, Album Foto, Pengamat Langit, Pusaka, Kaset, Surat, Tokoh, Kenangan, Peta Gang, Rekor & Rahasia, Lencana, Malam Lain).
- **`Ctrl+K` / `?`**: Buka **Lompat Cepat (`Ctrl+K`)** ke seluruh tab Buku Teknisi maupun papan Riset/Festival/Kelas Malam/Pengaturan, serta **Papan Pintasan `?`** kontekstual per fase.
- **Hotkey Veteran Tambahan**: `M` mute/unmute musik, `F` seduh kopi gratis/berbayar saat shift malam, `A`/`S` terima/titip cepat saat Inspeksi, `R` Uji Nyala di Meja Kerja, dan `D` lompat ke order berikutnya.
- **`?ui=1` / `?gallery=1` / `?feel=1`**: buka **Galeri Komponen `src/ui/kit/`**, **Galeri Aset Piksel**, atau **Feel Lab** (pengujian hitstop, shake, partikel, dan mix audio 19 modul mini-game).

## Struktur Proyek (v1.9)

```text
├── dev.bat
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── README.md
├── DECISIONS.md
├── CHANGELOG.md
├── SECURITY.md
├── docs/
│   ├── ACCESSIBILITY.md
│   ├── ART_GUIDE.md
│   ├── BALANCE_REPORT.md
│   ├── DEPTH_AUDIT.md
│   ├── DESIGN_PRINCIPLES.md
│   └── PERFORMANCE.md
├── proses.md
├── scripts/
│   ├── check-secrets.mjs
│   ├── runSimulateEconomy.mjs
│   └── simulateEconomy.ts
├── src/
│   ├── art/
│   │   ├── palette.ts
│   │   ├── SpriteFactory.ts
│   │   ├── Lighting.ts
│   │   ├── Particles.ts
│   │   └── sprites/ (pixelBuilder, foundationSprites, counterSprites, characterSprites, genericCustomerSprites, workbenchSprites, deviceSprites, catSprites, decorSprites, index)
│   ├── i18n/id.ts
│   ├── types/game.ts
│   ├── utils/ (format, math, rng, useModalFocusTrap)
│   ├── data/
│   │   ├── achievements.ts
│   │   ├── balance.ts
│   │   ├── blueprints.ts
│   │   ├── catLines.ts
│   │   ├── components.ts
│   │   ├── cosmetics.ts
│   │   ├── customers.ts
│   │   ├── decorations.ts
│   │   ├── deviceModules.ts
│   │   ├── devices.ts
│   │   ├── endings.ts
│   │   ├── interviews.ts
│   │   ├── memories.ts
│   │   ├── musicTracks.ts
│   │   ├── neighborhood.ts
│   │   ├── nightCards.ts
│   │   ├── nightEvents.ts
│   │   ├── perks.ts
│   │   ├── radioBroadcasts.ts
│   │   ├── seasons.ts
│   │   ├── storyCalendar.ts
│   │   ├── storyFlags.ts
│   │   ├── upgrades.ts
│   │   ├── vendors.ts
│   │   ├── radio/ (segments)
│   │   └── dialogue/ (sari, hendra, mira, raka, k, epilogues, microStories, interviewDetails, craftGifts, commissions, tapeGifts, internDimas, seasons, index)
│   │   ├── letters/ (mainCast, genericAndSeasonal, index)
│   │   ├── commissionParts.ts
│   │   ├── commissions.ts
│   │   ├── mixtapePresets.ts
│   │   └── tapeTaste.ts
│   ├── engine/
│   │   ├── AchievementEngine.ts
│   │   ├── AdaptiveEngine.ts
│   │   ├── BlackoutEngine.ts
│   │   ├── CommissionEngine.ts
│   │   ├── MailboxEngine.ts
│   │   ├── MixtapeEngine.ts
│   │   ├── CardEngine.ts
│   │   ├── CatEngine.ts
│   │   ├── ChallengeEngine.ts
│   │   ├── CircuitRoutingEngine.ts
│   │   ├── CosmeticEngine.ts
│   │   ├── CraftingEngine.ts
│   │   ├── DailyShiftEngine.ts
│   │   ├── DayScheduler.ts
│   │   ├── DecorEngine.ts
│   │   ├── EconomyEngine.ts
│   │   ├── EndingEngine.ts
│   │   ├── EventDirector.ts
│   │   ├── FleaMarketEngine.ts
│   │   ├── FlowEngine.ts
│   │   ├── InternEngine.ts
│   │   ├── InterviewEngine.ts
│   │   ├── LedgerSummaryEngine.ts
│   │   ├── LevelEngine.ts
│   │   ├── LoyaltyEngine.ts
│   │   ├── MarketEngine.ts
│   │   ├── MasteryEngine.ts
│   │   ├── MemoryEngine.ts
│   │   ├── MiniGameVariationEngine.ts
│   │   ├── MusicEngine.ts
│   │   ├── MusicGenerator.ts
│   │   ├── MutatorEngine.ts
│   │   ├── NeighborhoodEngine.ts
│   │   ├── OscilloscopeEngine.ts
│   │   ├── QualityEngine.ts
│   │   ├── RadioEngine.ts
│   │   ├── SaveManager.ts
│   │   ├── SeasonEngine.ts
│   │   ├── SoundEngine.ts
│   │   ├── StoryEngine.ts
│   │   ├── TelemetryEngine.ts
│   │   ├── TutorialEngine.ts
│   │   ├── UpgradeEngine.ts
│   │   ├── VarietyDirector.ts
│   │   ├── WeatherEngine.ts
│   │   └── games/ (BeltPulleyEngine, ClassicMiniGamesEngine, ColorCodeEngine, DischargeEngine, FlowTilesEngine, GearMeshEngine, LensWipeEngine, ProbeHuntEngine, ReflowEngine, TubeWarmupEngine, TunerDialEngine, TweezerSalvageEngine)
│   ├── store/useGameStore.ts
│   ├── ui/ (`tokens.ts`, `AppShell.tsx`, `QuickJumpPalette.tsx`, `ShortcutHelpModal.tsx`, `UiGalleryPage.tsx`, `ToastQueueView.tsx`, `hudPins.ts`, `pseudoloc.ts`, `kit/*`)
│   └── components/
│       ├── common/ (CatBautWidget, SpriteIcon, PhotoModeModal)
│       ├── dev/ (AssetGallery, FeelLabPage)
│       ├── day/ (DayPhaseView, LocationSceneCanvas)
│       ├── counter/ (CounterView, CounterSceneCanvas, RainCanvas, CustomerSprite, DialogueBox, NightEventModal, RadioWidget, StorySceneOverlay, ClosingRitualOverlay)
│       ├── workbench/ (WorkbenchView, DeviceBoardCanvas, ToolRack, ComponentDrawer, InspectionOverlay, CraftBenchModal, CommissionDesignModal, EvidenceBoardModal, ResearchBoardModal)
│       ├── minigames/ (SolderingGame, ComponentSwapGame, CircuitGridGame, OscilloscopeGame, ProbeHuntGame, ColorCodeGame, FlowTilesGame, BeltPulleyGame, GearMeshGame, TubeWarmupGame, DischargeGame, TunerDialGame, ReflowGame, LensWipeGame, TweezerSalvageGame, RustScrubGame, CoilWindingGame, BrewGame, ScavengeGame + core/)
│       ├── shop/ (AchievementsStatsModal, AlbumModal, DailyShiftModal, DecorModal, EndingScene, ExamModal, FestivalModal, FleaMarketModal, HeirloomStationModal, InternModal, JunkBinModal, LayoutEditorModal, LedgerModal, MailboxModal, MorningPrepModal, NeighborhoodMapModal, NightClassModal, OtherNightsModal, PracticeRoomModal, RivalMatchModal, SeasonModal, SpecializationModal, SupplierCatalog, TapeDeckModal, TechnicianBookModal, TechnicianStyleModal)
│       └── hud/ (AchievementToast, AmbiencePanelModal, AudioControls, BlackoutOverlay, ClockWidget, ContextualHintBanner, FocusCoffeeWidget, MemoryUnlockToast, SafeModeModal, TopBarHUD, TutorialOverlay)
└── tests/ (90 test suites — 380 unit & integration tests Fase 1–14)
