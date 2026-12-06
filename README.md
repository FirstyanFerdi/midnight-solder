# Korslet Kenangan — Bengkel Setrum Tengah Malam (v1.1)

Game simulasi bengkel elektronik tengah malam saat hujan yang berjalan 100% di browser tanpa backend maupun aset gambar/audio eksternal, dilengkapi 15 mini-game pluggable, 30 perangkat, 90 fragmen Kenangan, Ruang Latihan, dan Bintang Penguasaan.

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

- **Mouse / Trackpad**: seluruh permainan, dialog bercabang, dan **15 mini-game** dapat dimainkan lewat klik, klik-tahan, seret, scroll wheel / tombol `-`/`+`, dan klik kanan (putar polaritas / rotasi).
- **Keyboard Penuh (`InputAdapter`) di Seluruh Mini-Game**:
  - `Arrow` / `WASD`: gerakkan kursor, pinset, probe, pita pilihan, slider pemanas, atau dial tuner.
  - `Space` / `Enter`: aktifkan/tahan/pasang komponen, pilih kotak, atau ketuk titik uji.
  - `Q` / `E`: putar petak/polaritas/roda gigi, sapuan lebar lensa, atau lompat ke komponen rongsokan utuh berikutnya.
- **`1`–`3`** (saat kotak dialog bercabang aktif): pilih opsi dialog secara langsung; **`Enter`**: lanjutkan kotak dialog cerita.
- **`TAB`** *(dapat diubah)*: berpindah antara **Konter Depan** (`COUNTER`) dan **Meja Kerja** (`WORKBENCH`).
- **`1`–`6`** *(dapat diubah)* di Meja Kerja:
  - `1`: Obeng (klik atau toggle-tahan sekrup hingga masuk mangkuk magnet)
  - `2`: Kuas / Blower (bersihkan debu PCB & buka **Pembersihan Lensa**)
  - `3`: Multimeter (diagnosis modul & buka **Osiloskop**, **Cari Titik Mati**, **Baca Pita Warna**, **Pemanasan Tabung**, **Buang Muatan**, serta **Cari Stasiun**)
  - `4`: Solder (buka **Precision Soldering** & **Kurva Panas / Reflow**)
  - `5`: Sedot Timah (buka **Component Swapping**, **Sabuk Karet**, **Roda Gigi**, & sortir **Pinset Rongsokan** opsional di Junk Bin)
  - `6`: Kabel Jumper (buka **PCB Trace Routing** & **Alur Arus**)
- **`Space`** *(dapat diubah)*: Jeda / lanjutkan waktu saat Shift Malam.
- **`Esc`**: Buka / tutup menu Pengaturan, Audio, Aksesibilitas, Kustomisasi Tombol, Tutorial, dan Ekspor/Impor Save JSON.
- **`?gallery=1`**: tambahkan `?gallery=1` ke URL dev/preview untuk membuka **Galeri Aset Piksel**.

## Struktur Proyek (v1.1)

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
│   └── DESIGN_PRINCIPLES.md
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
│   │   ├── catLines.ts
│   │   ├── components.ts
│   │   ├── customers.ts
│   │   ├── decorations.ts
│   │   ├── deviceModules.ts
│   │   ├── devices.ts
│   │   ├── endings.ts
│   │   ├── memories.ts
│   │   ├── musicTracks.ts
│   │   ├── nightCards.ts
│   │   ├── perks.ts
│   │   ├── radioBroadcasts.ts
│   │   ├── storyCalendar.ts
│   │   ├── storyFlags.ts
│   │   ├── upgrades.ts
│   │   └── dialogue/ (sari, hendra, mira, raka, k, epilogues, microStories, index)
│   ├── engine/
│   │   ├── AchievementEngine.ts
│   │   ├── AdaptiveEngine.ts
│   │   ├── BlackoutEngine.ts
│   │   ├── CardEngine.ts
│   │   ├── CatEngine.ts
│   │   ├── ChallengeEngine.ts
│   │   ├── CircuitRoutingEngine.ts
│   │   ├── DailyShiftEngine.ts
│   │   ├── DayScheduler.ts
│   │   ├── DecorEngine.ts
│   │   ├── EconomyEngine.ts
│   │   ├── EndingEngine.ts
│   │   ├── FlowEngine.ts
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
│   │   ├── OscilloscopeEngine.ts
│   │   ├── QualityEngine.ts
│   │   ├── SaveManager.ts
│   │   ├── SoundEngine.ts
│   │   ├── StoryEngine.ts
│   │   ├── TelemetryEngine.ts
│   │   ├── TutorialEngine.ts
│   │   ├── UpgradeEngine.ts
│   │   ├── VarietyDirector.ts
│   │   ├── WeatherEngine.ts
│   │   └── games/ (BeltPulleyEngine, ClassicMiniGamesEngine, ColorCodeEngine, DischargeEngine, FlowTilesEngine, GearMeshEngine, LensWipeEngine, ProbeHuntEngine, ReflowEngine, TubeWarmupEngine, TunerDialEngine, TweezerSalvageEngine)
│   ├── store/useGameStore.ts
│   └── components/
│       ├── common/ (CatBautWidget, SpriteIcon)
│       ├── dev/ (AssetGallery)
│       ├── counter/ (CounterView, CounterSceneCanvas, RainCanvas, CustomerSprite, DialogueBox, StorySceneOverlay)
│       ├── workbench/ (WorkbenchView, DeviceBoardCanvas, ToolRack, ComponentDrawer, InspectionOverlay)
│       ├── minigames/ (SolderingGame, ComponentSwapGame, CircuitGridGame, OscilloscopeGame, ProbeHuntGame, ColorCodeGame, FlowTilesGame, BeltPulleyGame, GearMeshGame, TubeWarmupGame, DischargeGame, TunerDialGame, ReflowGame, LensWipeGame, TweezerSalvageGame + core/)
│       ├── shop/ (AchievementsStatsModal, AlbumModal, DailyShiftModal, DecorModal, EndingScene, JournalModal, JunkBinModal, LedgerModal, MorningPrepModal, PracticeRoomModal, SpecializationModal, SupplierCatalog)
│       └── hud/ (AchievementToast, AudioControls, BlackoutOverlay, ClockWidget, ContextualHintBanner, FocusCoffeeWidget, MemoryUnlockToast, TopBarHUD, TutorialOverlay)
└── tests/
    ├── AdaptiveAndNGPlus.test.ts
    ├── BlackoutEngine.test.ts
    ├── CardEngine.test.ts
    ├── CatEngine.test.ts
    ├── ChallengeEngine.test.ts
    ├── CircuitRoutingEngine.test.ts
    ├── DailyShiftEngine.test.ts
    ├── DayScheduler.test.ts
    ├── DecorAndAchievements.test.ts
    ├── DevicesAndMemoriesV11.test.ts
    ├── DischargeAndTunerDial.test.ts
    ├── EconomyEngine.test.ts
    ├── EndingEngine.test.ts
    ├── FlowEngine.test.ts
    ├── FlowTilesAndBeltPulley.test.ts
    ├── GearMeshAndTubeWarmup.test.ts
    ├── LedgerSummaryEngine.test.ts
    ├── LevelEngine.test.ts
    ├── LoyaltyEngine.test.ts
    ├── MarketEngine.test.ts
    ├── MasteryAndPractice.test.ts
    ├── MemoryEngine.test.ts
    ├── MiniGameRegistry.test.ts
    ├── MiniGameVariationEngine.test.ts
    ├── MusicGenerator.test.ts
    ├── MutatorAndChallengeIntegration.test.ts
    ├── OscilloscopeEngine.test.ts
    ├── Particles.test.ts
    ├── Playthrough14Days.test.ts
    ├── ProbeHuntAndColorCode.test.ts
    ├── QualityEngine.test.ts
    ├── ReflowAndClassicVariants.test.ts
    ├── SaveManager.test.ts
    ├── SpriteFactory.test.ts
    ├── StoryEngine.test.ts
    ├── StretchModules.test.ts
    ├── TutorialEngine.test.ts
    ├── UpgradeEngine.test.ts
    ├── VarietyDirector.test.ts
    └── WeatherEngine.test.ts
```
