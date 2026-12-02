# Korslet Kenangan — Bengkel Setrum Tengah Malam (v1.0-beta)

Game simulasi bengkel elektronik tengah malam saat hujan yang berjalan 100% di browser tanpa backend maupun aset gambar/audio eksternal.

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

- **Mouse / Trackpad**: seluruh permainan, dialog bercabang, dan 4 mini-game dapat dimainkan dengan klik, klik-tahan, seret, scroll wheel / tombol knob, dan klik kanan (putar polaritas pada Component Swapping).
- **`1`–`3`** (saat kotak dialog bercabang aktif): pilih opsi dialog secara langsung; **`Enter`**: lanjutkan kotak dialog cerita.
- **`TAB`** *(dapat diubah)*: berpindah antara **Konter Depan** (`COUNTER`) dan **Meja Kerja** (`WORKBENCH`).
- **`1`–`6`** *(dapat diubah)* di Meja Kerja:
  - `1`: Obeng (klik atau toggle-tahan sekrup hingga masuk mangkuk magnet)
  - `2`: Kuas / Blower (tahan klik & usap PCB untuk membersihkan debu)
  - `3`: Multimeter (diagnosis semua modul & buka kalibrasi **Osiloskop** setelah terdiagnosis)
  - `4`: Solder (buka **Precision Soldering** untuk modul solder terdiagnosis)
  - `5`: Sedot Timah (buka **Component Swapping** untuk modul tukar komponen terdiagnosis)
  - `6`: Kabel Jumper (buka **PCB Trace Routing** untuk modul jalur PCB terdiagnosis)
- **`Space`** *(dapat diubah)*: Jeda / lanjutkan waktu saat Shift Malam.
- **`Esc`**: Buka / tutup menu Pengaturan, Audio, Aksesibilitas, Kustomisasi Tombol, Tutorial, dan Ekspor/Impor Save JSON.
- **`?gallery=1`**: tambahkan `?gallery=1` ke URL dev/preview untuk membuka **Galeri Aset Piksel**.

## Struktur Proyek (v1.0-beta)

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
│   │   ├── devices.ts
│   │   ├── endings.ts
│   │   ├── memories.ts
│   │   ├── musicTracks.ts
│   │   ├── nightCards.ts
│   │   ├── perks.ts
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
│   │   ├── MemoryEngine.ts
│   │   ├── MiniGameVariationEngine.ts
│   │   ├── MusicEngine.ts
│   │   ├── MusicGenerator.ts
│   │   ├── OscilloscopeEngine.ts
│   │   ├── QualityEngine.ts
│   │   ├── SaveManager.ts
│   │   ├── SoundEngine.ts
│   │   ├── StoryEngine.ts
│   │   ├── TelemetryEngine.ts
│   │   ├── TutorialEngine.ts
│   │   ├── UpgradeEngine.ts
│   │   └── WeatherEngine.ts
│   ├── store/useGameStore.ts
│   └── components/
│       ├── common/ (CatBautWidget, SpriteIcon)
│       ├── dev/ (AssetGallery)
│       ├── counter/ (CounterView, CounterSceneCanvas, RainCanvas, CustomerSprite, DialogueBox, StorySceneOverlay)
│       ├── workbench/ (WorkbenchView, DeviceBoardCanvas, ToolRack, ComponentDrawer, InspectionOverlay)
│       ├── minigames/ (SolderingGame, ComponentSwapGame, CircuitGridGame, OscilloscopeGame)
│       ├── shop/ (AchievementsStatsModal, AlbumModal, DailyShiftModal, DecorModal, EndingScene, JournalModal, JunkBinModal, LedgerModal, MorningPrepModal, SpecializationModal, SupplierCatalog)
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
    ├── EconomyEngine.test.ts
    ├── EndingEngine.test.ts
    ├── FlowEngine.test.ts
    ├── LedgerSummaryEngine.test.ts
    ├── LevelEngine.test.ts
    ├── LoyaltyEngine.test.ts
    ├── MarketEngine.test.ts
    ├── MemoryEngine.test.ts
    ├── MiniGameVariationEngine.test.ts
    ├── MusicGenerator.test.ts
    ├── OscilloscopeEngine.test.ts
    ├── Particles.test.ts
    ├── Playthrough14Days.test.ts
    ├── QualityEngine.test.ts
    ├── SaveManager.test.ts
    ├── SpriteFactory.test.ts
    ├── StoryEngine.test.ts
    ├── TutorialEngine.test.ts
    ├── UpgradeEngine.test.ts
    └── WeatherEngine.test.ts
```
