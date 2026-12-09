# Korslet Kenangan — Bengkel Setrum Tengah Malam (v1.4)

Game simulasi bengkel elektronik tengah malam saat hujan yang berjalan 100% di browser tanpa backend maupun aset gambar/audio eksternal — kini lengkap dengan **17 mini-game pluggable** (termasuk *Gosok Karat* & *Gulung Kumparan*), **6 Pusaka Bersejarah & Etalase**, **24 skenario Malam Lain (4 Bab)**, **Hantu Rekor lokal (`<=4 KB`, Vault terpisah)**, **Penutup Malam interaktif**, **30 perangkat**, **90 fragmen Kenangan**, **Wawancara Gejala**, **Pasar Loak 4 lapak**, **Bangku Proyek (16 cetak biru)**, **Pesanan Khusus (42 brief + Meja Rancang)**, **Mixtape Maker (`KKTAPE-`)**, **Kotak Surat (116 surat + 14 kartu pos prosedural)**, **36 Kejadian Malam**, **Peta Gang 8 titik**, **Radio Gang 125+ segmen**, **Magang Sore Dimas**, **3 Musim Gang**, **100 Lencana**, dan **Kustomisasi Teknisi & Meja**.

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
  - `1`: Obeng (sekrup casing, **Sabuk Karet**, dan **Roda Gigi**)
  - `2`: Kuas / Blower (bersihkan debu PCB & buka **Pembersihan Lensa**)
  - `3`: Multimeter (diagnosis modul & buka **Osiloskop**, **Cari Titik Mati**, **Baca Pita Warna**, **Buang Muatan**, serta **Cari Stasiun**)
  - `4`: Solder (buka **Precision Soldering** & **Kurva Panas Reflow**)
  - `5`: Sedot Timah (buka **Component Swapping**, **Pemanasan Tabung**, & sortir **Pinset Rongsokan** opsional di Junk Bin)
  - `6`: Kabel Jumper (buka **PCB Trace Routing** & **Alur Arus**)
- **`Space`** *(dapat diubah)*: Jeda / lanjutkan waktu saat Shift Malam.
- **`Esc`**: Buka / tutup menu Pengaturan, Audio, Aksesibilitas, Kustomisasi Tombol, Tutorial, dan Ekspor/Impor Save JSON.
- **`?gallery=1`**: tambahkan `?gallery=1` ke URL dev/preview untuk membuka **Galeri Aset Piksel**.

## Struktur Proyek (v1.3)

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
│   └── components/
│       ├── common/ (CatBautWidget, SpriteIcon)
│       ├── dev/ (AssetGallery)
│       ├── counter/ (CounterView, CounterSceneCanvas, RainCanvas, CustomerSprite, DialogueBox, NightEventModal, RadioWidget, StorySceneOverlay)
│       ├── workbench/ (WorkbenchView, DeviceBoardCanvas, ToolRack, ComponentDrawer, InspectionOverlay, CraftBenchModal, CommissionDesignModal)
│       ├── minigames/ (SolderingGame, ComponentSwapGame, CircuitGridGame, OscilloscopeGame, ProbeHuntGame, ColorCodeGame, FlowTilesGame, BeltPulleyGame, GearMeshGame, TubeWarmupGame, DischargeGame, TunerDialGame, ReflowGame, LensWipeGame, TweezerSalvageGame + core/)
│       ├── shop/ (AchievementsStatsModal, AlbumModal, DailyShiftModal, DecorModal, EndingScene, FleaMarketModal, InternModal, JournalModal, JunkBinModal, LedgerModal, MailboxModal, MorningPrepModal, NeighborhoodMapModal, PracticeRoomModal, SeasonModal, SpecializationModal, SupplierCatalog, TapeDeckModal, TechnicianStyleModal)
│       └── hud/ (AchievementToast, AudioControls, BlackoutOverlay, ClockWidget, ContextualHintBanner, FocusCoffeeWidget, MemoryUnlockToast, TopBarHUD, TutorialOverlay)
└── tests/ (53 test suites — 218+ test terintegrasi penuh Fase 1–8)
