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
