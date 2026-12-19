# Panduan Sistem Desain UI — Midnight Solder (`v1.9`)

Dokumen ini menjadi acuan tunggal untuk seluruh layar, dialog, panel, dan komponen antarmuka di bawah `src/ui/` maupun komponen yang dimigrasi di `src/components/`.

---

## 1. Aturan Wajib Kode & Token (`src/ui/tokens.ts`)

1. **Dilarang hardcode nilai mentah di luar berkas token**:
   - Semua warna memakai `--ms-*` CSS variables (`src/index.css`) atau `UI_COLORS` / `UI_SEMANTIC_TOKENS` di [tokens.ts](../src/ui/tokens.ts).
   - Dilarang menulis hex warna (`#...`), ukuran piksel bracket Tailwind (`w-[12px]`, `text-[10px]`), maupun `z-index` mentah (`z-40`, `z-50`, `z-[80]`) di dalam `src/ui/**` (kecuali `tokens.ts`). Penegakan dijalankan otomatis lewat `tests/DesignTokensAndUiContract.test.ts`.
2. **Skala Jarak & Tipografi**:
   - Jarak dasar kelipatan **4 / 8 px** (`SPACING_PX`: `4, 8, 12, 16, 20, 24, 32, 40`).
   - Tipografi 6 tingkat (`FONT_SCALE_PX`): **Caption `12 px` (minimum teks terkecil)**, **HUD `14 px` (minimum teks HUD)**, Body `14 px`, Subtitle `16 px`, Title `20 px`, Display `28 px`.
3. **Kepadatan & Skala UI**:
   - `NYAMAN` (target minimal `40 px`, jarak lega), `STANDAR` (`36 px`, default), `RINGKAS` (`32 px`, veteran).
   - `uiScale` (`90%–150%`) menyesuaikan kepadatan & komponen secara proporsional tanpa merusak batas `>= 32×32 px` dan terpisah dari `dialogScale` (`100%–150%`).

---

## 2. Aksesibilitas, Kontras & Akses Keyboard

- **Kontras WCAG AA `>= 4.5:1`**: seluruh pasangan teks & latar semantik (`info`, `success`, `warning`, `danger`, `disabled`) teruji secara matematis di `DesignTokensAndUiContract.test.ts`.
- **Bebas Ketergantungan Warna**: setiap `Badge`, `Toast`, `Toggle`, dan `ProgressBar` menyertakan simbol/ikon pendamping (`[i]`, `[✓]`, `[!]`, `[×]`, `[○]`, pola garis diagonal opsional).
- **Navigasi Keyboard**:
  - `Modal` selalu memakai `useModalFocusTrap`, menutup dengan `Esc`, dan membatasi tumpukan maksimal **`2` lapisan** (`Z_LAYERS.modalBase` & `Z_LAYERS.modalTop`).
  - `Tab` mendukung `ArrowLeft` / `ArrowRight` / `Home` / `End`.
  - `Toast` mendukung antrean maksimal **`3` kartu**, menjeda timer tutup otomatis saat `:hover` maupun `:focus`.

---

## 3. Pustaka Komponen (`src/ui/kit/`) & Rute Galeri (`?ui=1`)

Seluruh komponen standar diimpor dari `src/ui/kit`:
- **Struktur**: `AppShell`, `Panel`, `Card`, `ListItem`, `DialogBox`
- **Aksi & Input**: `Button` (`primary` / `secondary` / `danger` / `ghost` / `icon`), `Toggle`, `Slider`, `Tab`, `KeyHint`
- **Umpan Balik & Lapisan**: `Badge`, `ProgressBar`, `Tooltip`, `Modal`, `Toast`, `EmptyState`, `LoadingState`, `ErrorState`

Untuk meninjau seluruh komponen dalam berbagai keadaan (*normal, disabled, loading, empty, error, stacked modal, density switch*), buka **`http://localhost:4173/?ui=1`** setelah `pnpm preview`.
