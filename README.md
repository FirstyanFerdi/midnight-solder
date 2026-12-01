# Korslet Kenangan — Bengkel Setrum Tengah Malam (MVP v0.1)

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
```

## Kontrol & Shortcut

- **Mouse / Trackpad**: seluruh permainan dan mini-game dapat dimainkan dengan klik, klik-tahan, seret, dan klik kanan (putar polaritas pada Component Swapping).
- **`TAB`**: berpindah antara **Konter Depan** (`COUNTER`) dan **Meja Kerja** (`WORKBENCH`).
- **`1`–`6`** (di Meja Kerja):
  - `1`: Obeng (klik & tahan sekrup hingga masuk mangkuk magnet)
  - `2`: Kuas / Blower (tahan klik & usap PCB untuk membersihkan debu)
  - `3`: Multimeter (klik modul pada PCB untuk diagnosis)
  - `4`: Solder (klik modul solder terdiagnosis untuk membuka mini-game Precision Soldering)
  - `5`: Sedot Timah (klik modul komponen terdiagnosis untuk membuka mini-game Component Swapping)
  - `6`: Uji Nyala (tekan tombol POWER setelah semua modul selesai)
- **`Space`**: Jeda / lanjutkan waktu saat Shift Malam.
- **`Esc`**: Buka / tutup menu Pengaturan, Audio, Zen Mode, dan Ekspor/Impor Save JSON.

## Struktur Proyek (Fase 1)

```text
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── README.md
├── DECISIONS.md
├── proses.md
├── src/
│   ├── i18n/id.ts
│   ├── types/game.ts
│   ├── utils/
│   │   ├── format.ts
│   │   ├── math.ts
│   │   └── rng.ts
│   ├── data/
│   │   ├── balance.ts
│   │   ├── components.ts
│   │   ├── customers.ts
│   │   └── devices.ts
│   ├── engine/
│   │   ├── DayScheduler.ts
│   │   ├── EconomyEngine.ts
│   │   ├── SaveManager.ts
│   │   └── SoundEngine.ts
│   ├── store/useGameStore.ts
│   └── components/
│       ├── counter/ (CounterView, RainCanvas, CustomerSprite, DialogueBox)
│       ├── workbench/ (WorkbenchView, ToolRack, ComponentDrawer, InspectionOverlay)
│       ├── minigames/ (SolderingGame, ComponentSwapGame)
│       ├── shop/ (MorningPrepModal, SupplierCatalog, LedgerModal)
│       └── hud/ (TopBarHUD, ClockWidget, AudioControls)
└── tests/
    ├── DayScheduler.test.ts
    ├── EconomyEngine.test.ts
    └── SaveManager.test.ts
```
