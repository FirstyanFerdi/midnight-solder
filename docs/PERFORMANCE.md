# Laporan Audit Performa & Ukuran Bundle — Midnight Solder (v1.5)

Dokumen ini merangkum hasil pengukuran langsung build produksi (`vite build`), pemisahan kode (*code splitting*), serta audit siklus hidup memori, Canvas, `requestAnimationFrame`, dan Web Audio API pada fase 10.

## 1. Ukuran Bundle Produksi Terverifikasi

Pengukuran langsung dijalankan pada keluaran `corepack.cmd pnpm run build` (`vite v6.4.6`) dengan konfigurasi chunk di `vite.config.ts`:

- **Total direktori `dist/`**: **1.922.647 byte (~1,83 MB)** across 42 berkas (target batas `< 5 MB` terpenuhi dengan selisih besar).
- **Chunk awal (`index`)**: `134,61 kB` minified / **`40,60 kB` gzip**.
- **Vendor inti**:
  - `vendor-react` (`react`, `react-dom`, `zustand`): `141,49 kB` / `45,67 kB` gzip.
  - `vendor-icons` (`lucide-react`): `47,43 kB` / `9,47 kB` gzip.
  - `vendor-misc`: `4,17 kB` / `1,81 kB` gzip.
- **State & Katalog Terpisah (cacheable & bebas circular chunk)**:
  - `store-state`: `440,82 kB` / `137,29 kB` gzip (di bawah batas peringatan 500 kB Vite).
  - `data-world`: `215,01 kB` / `63,31 kB` gzip.
  - `data-dialogue`: `121,04 kB` / `38,27 kB` gzip.
  - `data-letters`: `113,39 kB` / `33,90 kB` gzip.
- **Lazy Chunks (dimuat hanya saat layar/modal dibuka)**:
  - `minigames-ui`: `238,82 kB` / `77,10 kB` gzip — 17 modul mini-game dipisahkan dari entri awal melalui penghapusan impor statis `MiniGameRegistry` di `useGameStore.ts` (diganti konstanta ringan `REGISTERED_MINI_GAME_TYPES` di `src/data/balance.ts`).
  - Modal & view terpisah (`WorkbenchView` `9,77 kB` gzip, `TechnicianBookModal` `12,84 kB` gzip, `AudioControls` `7,56 kB` gzip, `MorningPrepModal` `5,56 kB` gzip, `LedgerModal` `5,54 kB` gzip, dll.) memakai `React.lazy` + `Suspense`.
- **Total JS awal ter-gzip (`index` + vendor + store + data + CSS)**: ~`384 kB` gzip (jauh di bawah batas target `<= 800 KB` gzip), tanpa satu pun warning circular chunk maupun chunk `> 500 kB`.

### Pembaruan Terukur Fase 11 (Gelombang 1 & 2 Final — v1.6)
- **Total direktori `dist/` final (`v1.6`)**: **1.953.800 byte (~1,86 MB)** across **42** berkas (`vite v6.4.6`, build `8,48s`, `0` TypeScript error & `0` Vite warning).
- **Bundle & chunk utama final (`v1.6`)**:
  - `index`: `136,61 kB` (`41,13 kB` gzip)
  - `vendor-react`: `141,49 kB` (`45,67 kB` gzip)
  - `vendor-icons`: `47,43 kB` (`9,47 kB` gzip)
  - `store-state`: `454,32 kB` (`141,47 kB` gzip)
  - `data-world`: `224,60 kB` (`65,92 kB` gzip)
  - `data-dialogue`: `121,04 kB` (`38,27 kB` gzip)
  - `data-letters`: `113,39 kB` (`33,90 kB` gzip)
  - Lazy `minigames-ui`: `239,57 kB` (`77,39 kB` gzip)
- **Optimasi `RainCanvas.tsx` (M5)** & **Suite Verifikasi Performa**:
  - Memindahkan seluruh 3 `createRadialGradient` (*lamp bloom, neon cyan, embun tepi kaca*), siluet bangunan, dan 52 titik embun ke 3 buffer kanvas offscreen (`backdrop`, `neonGlow`, `fogOverlay`) via `buildRainStaticLayers()` yang hanya dibangun saat mount/resize; kedipan neon menggunakan `globalAlpha` per frame, dan `strokeStyle` rintik hujan dipra-hitung saat inisialisasi sehingga `drawFrame` berjalan **0 `createRadialGradient` dan 0 alokasi string `rgba(...)`** pada hot loop rintik hujan (`<= 190` tetes).
  - Seluruh **73 file / 296 unit & integration test** lulus penuh termasuk `tests/PerformanceAudit.test.ts` (`3/3`), uji beban 2.000 siklus `ParticlePool` (`items.length === 128`), dan batas cache LRU `SpriteFactory <= 256`.

### Pembaruan Terukur Fase 12 (`v1.7`)
- **Total direktori `dist/` (`v1.7`)**: **2.278.504 byte (~2,17 MB)** across **47** berkas (`vite v6.4.6`, build `6,58s`, `0` TypeScript error, tetap jauh di bawah batas `< 5 MB`).
- **Distribusi chunk utama (`v1.7`)**:
  - `index`: `148,38 kB` (`44,49 kB` gzip)
  - `vendor-react`: `141,49 kB` (`45,67 kB` gzip)
  - `vendor-icons`: `50,50 kB` (`10,06 kB` gzip)
  - `store-state`: `290,90 kB` (`96,32 kB` gzip — turun drastis dibanding `v1.6` berkat pemisahan chunk `engines-features`)
  - `engines-features` (lazy/split): `277,39 kB` (`82,29 kB` gzip)
  - `data-world`: `343,06 kB` (`100,39 kB` gzip)
  - `data-dialogue`: `109,40 kB` (`34,21 kB` gzip)
  - `data-letters`: `121,33 kB` (`36,04 kB` gzip)
  - Lazy UI: `minigames-ui` `234,80 kB` (`76,02 kB` gzip), `TechnicianBookModal` `68,18 kB` (`16,28 kB` gzip), `EvidenceBoardModal` `18,04 kB`, `PhotoModeModal` `14,94 kB`, `RivalMatchModal` `14,43 kB`, `ExhibitionModal` `9,99 kB`.
- **Ketahanan Kuota Penyimpanan Foto (`PhotoStorage.ts`)**: payload data URL citra foto disimpan di `PHOTO_STORAGE_KEY` (`midnight_solder_photos_v1`) + cermin IndexedDB terpisah dari `STORAGE_KEY` agar save cerita tidak pernah terblokir `QuotaExceededError`, serta melindungi foto pameran lewat `featuredInExhibition` saat pemangkasan LRU.

### Pembaruan Terukur Fase 13 (`v1.8`)
- **Total direktori `dist/` (`v1.8`)**: **2.547.925 byte (~2,43 MB)** across **50** berkas (`vite v6.4.6`, build `6,86s`, `0` TypeScript error, tetap di bawah batas `< 5 MB` tanpa satu pun chunk `>= 500 kB`).
- **Distribusi chunk utama terukur (`v1.8`)**:
  - `index`: `155,21 kB` (`46,50 kB` gzip)
  - `vendor-react`: `141,49 kB` (`45,67 kB` gzip)
  - `vendor-icons`: `53,19 kB` (`10,55 kB` gzip)
  - `store-state`: `294,40 kB` (`96,38 kB` gzip)
  - `engines-features` (lazy/split): `327,67 kB` (`102,08 kB` gzip)
  - `data-world`: `453,21 kB` (`133,76 kB` gzip)
  - `data-dialogue`: `111,29 kB` (`34,75 kB` gzip)
  - `data-letters`: `130,48 kB` (`38,47 kB` gzip)
  - Lazy UI baru & diperluas: `minigames-ui` `244,58 kB` (`79,05 kB` gzip), `TechnicianBookModal` `78,00 kB` (`18,29 kB` gzip), `LayoutEditorModal` `24,27 kB` (`7,18 kB` gzip), `LedgerModal` `21,44 kB` (`7,08 kB` gzip), `DayPhaseView` `19,54 kB` (`6,58 kB` gzip), `ExamModal` `11,91 kB` (`3,86 kB` gzip).
- **Kanvas Siang & Isyarat `02:00`**: `LocationSceneCanvas` dan `CounterSceneCanvas` membersihkan seluruh `requestAnimationFrame` + event listener saat unmount serta menggunakan alpha lambat ramah fotosensitif tanpa alokasi hot-path per frame.

### Pembaruan Terukur Fase 14 (`v1.9`)
- **Total direktori `dist/` (`v1.9`)**: **2.785.951 byte (~2,66 MB)** across **55** berkas (`50` berkas JS = **2.689.881 byte**, `vite v6.4.6`, build `6,73s`, `0` TypeScript error, jauh di bawah target `< 5 MB`).
- **JS Awal yang Dimuat `index.html` (`10` modul statis/preload)**: `638.785 byte` (~`623,8 kB` gzip, di bawah batas `<= 800 KB` gzip), dengan chunk UI baru terpisah lazy via `React.lazy`:
  - `ResearchBoardModal`: `19,12 kB` (`5,96 kB` gzip)
  - `FestivalModal`: `12,87 kB` (`3,78 kB` gzip)
  - `NightClassModal`: `9,85 kB` (`3,19 kB` gzip)
  - `TechnicianBookModal` (diperluas ke 27 tab): `85,18 kB` (`19,96 kB` gzip)
  - `UiGalleryPage` (`?ui=1`): `7,95 kB` (`3,19 kB` gzip)
- **Pengujian Skala & Kualitas Memori**: seluruh **90 file / 380 unit & integration test** lulus penuh termasuk `PerformanceAudit.test.ts`, `DesignTokensAndUiContract.test.ts`, dan `SpriteFactory.test.ts`.

## 2. Audit Kebocoran Memori, Canvas & Audio

1. **`requestAnimationFrame` / `cancelAnimationFrame` (`src/components/**`)**:
   - Seluruh 25 komponen ber-loop `requestAnimationFrame` (`CounterSceneCanvas`, `RainCanvas`, `FeelLabPage`, `MidnightSolderLogo`, `EndingScene`, `FleaMarketModal`, `LedgerModal`, `InspectionOverlay`, `WorkbenchView`, serta ke-17 komponen mini-game) dipastikan memanggil `cancelAnimationFrame` di fungsi cleanup `useEffect`.
   - `WorkbenchView` juga membersihkan `holdRafRef` dan `sparkTimeoutRef` ketika unmount maupun saat berganti order.
2. **Web Audio API (`SoundEngine.ts` & `MusicEngine.ts`)**:
   - Seluruh oscillator dan buffer source sementara memasang handler `onended` untuk memanggil `.disconnect()` otomatis pada oscillator, filter, modulator, dan envelope gain node.
   - `MusicEngine.stop()` & `dispose()` membersihkan `schedulerId` (`clearInterval`), `duckTimeoutId` (`clearTimeout`), serta memutus `vinylSrc`, `wobbleOsc`, `musicBus`, dan `duckBus`.
3. **Ring Buffer Partikel (`src/art/Particles.ts`)**:
   - `ParticlePool` (kapasitas baku `128`) memakai array tetap yang didaur ulang secara siklik (`cursor = (cursor + 1) % items.length`) sehingga nol alokasi objek partikel baru per frame pada render loop.
4. **Cache Sprite Terikat (`src/art/SpriteFactory.ts`)**:
   - `SpriteFactoryImpl` kini menerapkan batas **LRU maksimal `256` entri** (`MAX_SPRITE_CACHE_ENTRIES = 256`), menyegarkan posisi pada cache hit dan menghapus entri tertua saat penuh agar penggunaan RAM tetap datar selama sesi maraton.

## 3. Daftar Periksa Verifikasi Runtime & Soak

Untuk menguji sesi panjang manual di browser (`npm run dev` atau `npm run preview`):
- Aktifkan kecepatan `2x` di Pengaturan untuk menguji banyak siklus malam berturut-turut; pantau memori JS Heap DevTools setelah >= 30 menit bermain serta gonta-ganti Kaset Lo-Fi / mini-game.
- Pengujian otomatis terkait (`tests/PerformanceAudit.test.ts`) memastikan kapasitas konstan `ParticlePool` dan batas cache LRU `SpriteFactory` <= 256 entri.
