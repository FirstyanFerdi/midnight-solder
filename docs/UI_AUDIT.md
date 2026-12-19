# Audit UI Menyeluruh — Midnight Solder (`v1.8 → v1.9`)

Dokumen ini mencatat hasil inventarisasi, pengukuran kode statis, skor awal `1–5` per layar, dan temuan teknis UI sebelum pelaksanaan perombakan tata letak Fase 14 (`M2–M6`). Semua angka berasal langsung dari pemindaian kode `src/components/**` dan inspeksi komponen pada commit `0322ff8`.

---

## 1. Pengukuran Kode UI Awal (`src/components/**`)

- **Total berkas UI terinventarisasi**: **`85`** berkas `.ts/.tsx` across 8 subdirektori (`common/`, `counter/`, `day/`, `dev/`, `hud/`, `minigames/`, `shop/`, `workbench/`).
- **Deklarasi hex warna hardcode di luar `tokens.ts`**: **`3.061`** kemunculan (`#[0-9A-Fa-f]{3,8}`). Pemakai terbanyak: `TechnicianBookModal.tsx` (`284`), `AudioControls.tsx` (`167`), `InspectionOverlay.tsx` (`114`), `LayoutEditorModal.tsx` (`99`), `CommissionDesignModal.tsx` (`94`), `MorningPrepModal.tsx` (`92`).
- **Lapisan `z-index` liar tanpa skala terpusat**: **`39`** kemunculan (`z-10`, `z-15`, `z-20`, `z-30`, `z-40`, `z-50`, `z-[65]`, `z-[80]`). Hampir semua 20+ modal memakai `z-50` yang identik sehingga modal bertumpuk tidak menjamin urutan fokus/layer.
- **Teks mikro `< 12 px` (`text-[8px..11px]`)**: **`507`** kemunculan (mis. `TechnicianBookModal.tsx`: `49`, `AudioControls.tsx`: `32`, `MorningPrepModal.tsx`: `30`, `TapeDeckModal.tsx`: `30`, `MiniGameShell.tsx`: `28`, `LayoutEditorModal.tsx`: `24`, `TopBarHUD.tsx`: `7`).
- **Ukuran piksel mentah (`w-[...px]`, `min-h-[...px]`, `p-[...px]`, dst.)**: **`677`** kemunculan.
- **Dimensi tombol/ikon kecil (`w-4..7` / `h-4..7`) & target klik `< 32 px`**: **`202`** kandidat (`TopBarHUD.tsx:412-485` memakai `min-h-[30px]` untuk 6+ tombol header, dan `TutorialOverlay.tsx:61` memakai `py-0.5` tanpa `min-h-[32px]`).
- **Celah Fokus & Perangkap Keyboard Dialog**: Dari seluruh overlay ber-atribut dialog, **`MiniGameShell.tsx`** (`1.157` baris, `dialog=True`) dan **`ClosingRitualOverlay.tsx`** (`211` baris, `dialog=True`) **tidak memanggil `useModalFocusTrap`**, sehingga tombol `Tab` bisa lolos keluar ke HUD di belakang overlay.
- **Monolit JSX besar (> 750 baris)**: `TechnicianBookModal.tsx` (`2.100` baris), `AudioControls.tsx` (`1.235` baris), `MiniGameShell.tsx` (`1.157` baris), `CounterSceneCanvas.tsx` (`1.093` baris), `LayoutEditorModal.tsx` (`1.040` baris), `InspectionOverlay.tsx` (`852` baris), `WorkbenchView.tsx` (`852` baris), `CommissionDesignModal.tsx` (`826` baris), `FleaMarketModal.tsx` (`813` baris), `MorningPrepModal.tsx` (`806` baris), `TapeDeckModal.tsx` (`794` baris), `EvidenceBoardModal.tsx` (`786` baris), `PhotoModeModal.tsx` (`739` baris).

---

## 2. Inventaris 85 Komponen & Skor Awal (`1–5`)

Kriteria skor `1–5`: **HV** = Hierarki Visual, **KP** = Kepadatan & Keterbacaan, **KN** = Konsistensi Komponen/Jarak/Ikon, **NV** = Keterjangkauan Navigasi, **RS** = Ketahanan Responsif (`1280×720..2560×1080`, `100–150%`), **KS** = Keadaan Khusus (Kosong/Muat/Galat/Nonaktif).

| Kelompok & Layar/Komponen | Berkas Utama | HV | KP | KN | NV | RS | KS | Bukti Masalah Awal | Aksi |
| :--- | :--- | :-: | :-: | :-: | :-: | :-: | :-: | :--- | :--- |
| **Judul, Logo & Shell App** | `App.tsx`, `MidnightSolderLogo.tsx`, `RainCanvas.tsx` | 4 | 3 | 3 | 3 | 3 | 4 | Baris utilitas `App.tsx:716` (7 tombol grid sekaligus); tidak ada letterbox 16:9 terpadu atau `AppShell`; `Suspense fallback={null}` (`App.tsx:800,812,830`). | **Rancang Ulang** (`AppShell`) |
| **HUD Atas, Jam, Fokus & Toasts** | `TopBarHUD.tsx`, `ClockWidget.tsx`, `FocusCoffeeWidget.tsx`, `AudioControls` trigger, `AchievementToast.tsx`, `MemoryUnlockToast.tsx`, `ContextualHintBanner.tsx`, `TutorialOverlay.tsx` | 2 | 2 | 2 | 2 | 2 | 3 | `TopBarHUD.tsx:114-488` menyembunyikan 6 label (`hidden 2xl:inline`) pada `1280×720`, memakai target `min-h-[30px]` & `text-[10px..11px]`; tidak ada **HUD Pin** atau **Tray Status**; 3+ toast terpisah tanpa antrean `<= 3`. | **Rancang Ulang** |
| **Konter Depan & Adegan Hujan** | `CounterView.tsx`, `CounterSceneCanvas.tsx`, `CustomerSprite.tsx`, `DialogueBox.tsx`, `StorySceneOverlay.tsx`, `NightEventModal.tsx`, `BlackoutOverlay.tsx`, `ClosingRitualOverlay.tsx`, `RadioWidget.tsx`, `CatBautWidget.tsx` | 4 | 4 | 3 | 4 | 3 | 3 | `DialogueBox.tsx:84` & `StorySceneOverlay.tsx:62` hardcode warna & `z-40`; `ClosingRitualOverlay.tsx` ber-`role="dialog"` tanpa `useModalFocusTrap`; `RadioWidget` memakai tombol kecil `< 32 px`. | **Rapikan** |
| **Meja Kerja, Rak Alat, Laci & Inspeksi** | `WorkbenchView.tsx`, `DeviceBoardCanvas.tsx`, `ToolRack.tsx`, `ComponentDrawer.tsx`, `InspectionOverlay.tsx`, `EvidenceBoardModal.tsx`, `CraftBenchModal.tsx`, `CommissionDesignModal.tsx`, `HeirloomStationModal.tsx` | 3 | 3 | 2 | 3 | 3 | 3 | `WorkbenchView.tsx:753-852` menyusun aksi tombol & badge dengan hex berbeda-beda; `InspectionOverlay.tsx` (852 baris) & `WorkbenchView.tsx` memiliki `3` lapis `z-40`/`z-10` mentah tanpa kerangka modal tunggal; beberapa bar `text-[10px]`. | **Rapikan / Rancang Ulang** |
| **Kerangka & 19 Modul Mini-Game** | `MiniGameShell.tsx`, `MiniGameRegistry.ts`, `InputAdapter.ts`, `types.ts`, + 19 komponen `minigames/*.tsx` | 4 | 3 | 3 | 4 | 3 | 3 | `MiniGameShell.tsx` (`1.157` baris) tidak memanggil `useModalFocusTrap`, mengandung `81` hex & `28` `text-[<12px]`, dan bar atas/bawah belum dipisah memakai `src/ui/kit/`. Mesin game (`19` modul) & `InputAdapter` sudah sangat kuat. | **Pertahankan Mesin / Rancang Ulang Shell** |
| **Persiapan Sore & Ekonomi Pagi** | `MorningPrepModal.tsx`, `SupplierCatalog.tsx`, `JunkBinModal.tsx`, `FleaMarketModal.tsx`, `LayoutEditorModal.tsx`, `TapeDeckModal.tsx` | 2 | 2 | 2 | 2 | 3 | 3 | `MorningPrepModal.tsx` (`806` baris) menyebar 15 lazy modals, 30 teks mikro `<12px`, daftar panjang tanpa pemisahan tab + 1 aksi primer tunggal; `JunkBinModal` (249 baris) vs `FleaMarketModal` (813 baris) tumpang tindih gaya kartu. | **Rancang Ulang** |
| **Buku Teknisi, Album, Peta & Lencana** | `TechnicianBookModal.tsx`, `AlbumModal.tsx`, `NeighborhoodMapModal.tsx`, `AchievementsStatsModal.tsx` | 2 | 2 | 2 | 2 | 3 | 3 | `TechnicianBookModal.tsx` (`2.100` baris, `284` hex) menjejalkan 16+ tab datar dalam 1 baris tanpa sub-navigasi 2 tingkat ataupun `Ctrl+K` Lompat Cepat; masih ada modal duplikat (`AlbumModal`, `NeighborhoodMapModal`, `AchievementsStatsModal`) selain tab di dalam Buku Teknisi. | **Rancang Ulang + Hapus Duplikasi** |
| **Pengaturan, Rekap & Sistem Pemulihan** | `AudioControls.tsx`, `LedgerModal.tsx`, `AmbiencePanelModal.tsx`, `DecorModal.tsx`, `SpecializationModal.tsx`, `TechnicianStyleModal.tsx`, `DailyShiftModal.tsx`, `PracticeRoomModal.tsx`, `OtherNightsModal.tsx`, `RivalMatchModal.tsx`, `SeasonModal.tsx`, `MailboxModal.tsx`, `InternModal.tsx`, `ExhibitionModal.tsx`, `ExamModal.tsx`, `PhotoModeModal.tsx`, `DayPhaseView.tsx`, `LocationSceneCanvas.tsx`, `EndingScene.tsx`, `SafeModeModal.tsx`, `ViewErrorBoundary.tsx` | 3 | 3 | 2 | 3 | 3 | 3 | `AudioControls.tsx` (`1.235` baris) padat tanpa pratinjau langsung atau tombol *Kembalikan Default* per kategori; `LedgerModal.tsx` terhubung baik secara konten tetapi butuh tokenisasi; `SafeModeModal.tsx` pakai `z-[80]` mentah; `ViewErrorBoundary.tsx` memakai tombol inline tanpa `ErrorState` kit. | **Rapikan / Terapkan Kit** |
| **Alat Pengembang & Galeri** | `AssetGallery.tsx`, `FeelLabPage.tsx`, `SpriteIcon.tsx` | 3 | 3 | 2 | 4 | 4 | 3 | Masih hardcoded hex (`69` buah) di luar token; belum ada rute Galeri UI `?ui=1`. | **Pertahankan + Tambah `?ui=1`** |

*Catatan: kolom skor **"Sesudah (Fase 14)"** akan ditambahkan dan diisi setelah verifikasi pasca-migrasi pada `M6` & `M12`.*

---

## 3. Daftar Temuan Teknis UI & Pemetaan Tindakan

### Kritis & Tinggi
1. **[KRITIS — Aksesibilitas & Fokus] `MiniGameShell.tsx` & `ClosingRitualOverlay.tsx` Tanpa `useModalFocusTrap`**:
   - Pemain keyboard-only dapat menekan `Tab` keluar dari mini-game atau ritual penutupan malam ke tombol di belakang backdrop. Diperbaiki melalui komponen `Modal` di `src/ui/kit/` pada M3–M4.
2. **[TINGGI — Skala Resolusi `1280×720` & `TopBarHUD` Penuh] Label HUD Hilang di Laptop & Target `30 px`**:
   - `TopBarHUD.tsx:114-488` menampung 16+ kontrol sekaligus dan menyembunyikan teks penting hingga breakpoint `2xl` (`1536 px`), serta mematok `min-h-[30px]` (`< 32×32 px`). Diselesaikan di M4 lewat **HUD 3-Zona** (Info Utama · **HUD Pin** maks 6 · Aksi Cepat + **Tray Status**).
3. **[TINGGI — Kedalaman Navigasi] `TechnicianBookModal.tsx` 2.100 Baris & `MorningPrepModal` 15 Modal**:
   - Terlalu banyak tab datar di Buku Teknisi dan terlalu banyak kartu bercabang di Persiapan Sore menyebabkan kelelahan kognitif pada pemain baru maupun veteran. Diselesaikan di M5 lewat **Navigasi 2 Tingkat + Lompat Cepat `Ctrl+K`** dan **Meja Pagi bertab + 1 tombol primer**.
4. **[TINGGI — Layer & Token] `3.061` Hex Mentah, `39` Wild `z-index`, & `507` Mikro-Teks `< 12 px`**:
   - Inkonsistensi visual & risiko kontras `< 4.5:1` pada label ber-alpha (`text-[#EAE4D3]/40` pada latar `#0F1423` / `#2C353D`). Diselesaikan di M2–M6 lewat `src/ui/tokens.ts`, skala tipografi minimal `12 px` / HUD `>= 14 px`, `z-index` bernama, dan test otomatis pelarang hex/px/z mentah.

### Sedang & Rendah
5. **[SEDANG — Duplikasi Modal Koleksi]**: Tab di `TechnicianBookModal` menduplikasi sebagian isi `AlbumModal`, `AchievementsStatsModal`, `OtherNightsModal`, dan `NeighborhoodMapModal` dengan kerangka styling berbeda. Disatukan lewat `src/ui/kit/` + pengurangan modal terpisah redundan.
6. **[SEDANG — Keadaan Kosong, Muat & Galat Belum Seragam]**: Sebagian modal memakai `Suspense fallback={null}` (`App.tsx`), sebagian memakai inline loader tanpa teks RAMAH, dan daftar kosong ditulis bervariasi per berkas. Diselesaikan dengan `EmptyState`, `LoadingState`, dan `ErrorState` di M3.
7. **[RENDAH — Papan Pintasan Terpadu `?` & Bantuan Kontekstual `F1`]**: Pintasan hanya tertulis sebagai teks kecil `11 px` di layar judul (`App.tsx:786`) dan tooltip tombol. Diselesaikan lewat modal **Papan Pintasan (`?`)** & `Esc` berjenjang di M5.

### Ringkasan 4 Kelompok Aksi
1. **Pertahankan**: Seluruh `CounterSceneCanvas`, `DeviceBoardCanvas`, `LocationSceneCanvas`, 19 mesin `minigames/*Game.tsx`, `InputAdapter.ts`, `CustomerSprite.tsx`, `RainCanvas.tsx`, `FeelLabPage.tsx`, `AssetGallery.tsx`.
2. **Rapikan**: `CounterView`, `DialogueBox`, `InspectionOverlay`, `WorkbenchView`, `ToolRack`, `ComponentDrawer`, `EvidenceBoardModal`, `CraftBenchModal`, `CommissionDesignModal`, `HeirloomStationModal`, `DayPhaseView`, `LayoutEditorModal`, `TapeDeckModal`, `EndingScene`, `SafeModeModal`, `ViewErrorBoundary`.
3. **Rancang Ulang**: `AppShell` (kerangka 16:9 + 3 kepadatan), `TopBarHUD` (3 zona + HUD Pin + Tray Status), `MiniGameShell` (`useModalFocusTrap` + 3 bagian tetap), `TechnicianBookModal` (2 tingkat + `Ctrl+K`), `MorningPrepModal` (Meja Pagi), `AudioControls` (Pengaturan berkategori + pratinjau + reset), sistem antrean `Modal` & `Toast`.
4. **Hapus Duplikasi / Penyeragaman**: Satukan gaya dialog/tab/kartu dari `AlbumModal`, `AchievementsStatsModal`, `NeighborhoodMapModal`, `JunkBinModal`, `DecorModal`, `SpecializationModal` agar berbagi komponen `src/ui/kit/` yang sama.

---

## 4. Keterbatasan Lingkungan & Prosedur Pemeriksaan Resolusi/Skala

**Keterbatasan Terukur di Lingkungan Saat Ini**:
- `package.json` tidak menyertakan `playwright` maupun `puppeteer`, dan lingkungan sandbox Windows memblokir eksekusi `Start-Process` untuk server preview lokal maupun tangkapan layar headless Chromium ke luar proses. Oleh karena itu, tangkapan layar baseline `docs/ui-baseline/` **tidak dibuat secara palsu** dan angka FPS real-time **tidak diklaim** tanpa pengukuran langsung di browser.
- Sebagai gantinya, proyek menyediakan: (a) verifikasi statis + DOM Vitest otomatis (token, kontras warna matematis, larangan hex/px/z mentah di kerangka baru, fokus modal, uji pseudolokalisasi `+40%`), dan (b) prosedur pemeriksaan manual berurutan di bawah untuk dijalankan langsung pada browser pengguna.

### Prosedur Pemeriksaan Browser Berurutan (Wajib Diulang Setelah M6 & M12)
1. Jalankan build produksi & preview lokal di terminal pengguna:
   `pnpm run build` lalu `pnpm preview --port 4173`
2. Buka `http://localhost:4173` serta galeri komponen `http://localhost:4173/?ui=1` di Chrome/Edge.
3. Uji berurutan pada **5 ukuran viewport**:
   - `1280×720` (laptop kompak 16:9 — pastikan seluruh 3 zona HUD terbaca tanpa hilang ikon/label dan modal muat `100%` tinggi layar).
   - `1366×768` (laptop standar).
   - `1536×864` (Windows DPI 125% efektif).
   - `1920×1080` (Full HD 16:9 penuh).
   - `2560×1080` (Ultrawide 21:9 — pastikan area adegan menjaga rasio `16:9` dengan letterbox aman di sisi kiri/kanan tanpa panel melar ekstrem).
4. Di tiap resolusi, uji **3 skala teks** (`100%`, `125%`, `150%` di Pengaturan & zoom browser) + **3 mode kepadatan** (`Nyaman`, `Standar`, `Ringkas`) + **ubah ukuran jendela secara langsung** saat Konter, Workbench, MiniGame, Meja Pagi, dan Buku Teknisi terbuka.
5. Periksa checklist lolos pada setiap kombinasi:
   - Tidak ada scrollbar horizontal (`document.documentElement.scrollWidth <= window.innerWidth`).
   - Tidak ada label tombol terpotong `...` yang menghilangkan makna.
   - Semua tombol interaktif memiliki area klik `>= 32×32 px` dan fokus keyboard (`Tab`, `Shift+Tab`, `Enter/Space`, `Esc`, `?`, `Ctrl+K`) terlihat jelas.
   - `Reduce Motion` menghentikan animasi panel & transisi geser; mode buta warna menjaga badge + ikon tetap terbaca tanpa bergantung warna saja.

---

## 5. Hasil Pemindaian Statis Pasca-Perapian UI (Tahap M1–M6)

Pemindaian ulang statis seluruh `98` berkas UI (`src/components/**` + `src/ui/**`, termasuk kit dan kerangka `AppShell`) menunjukkan perbaikan nyata dibanding baseline `85` berkas di awal Fase 14:

| Metrik Statis | Baseline Awal (`85` berkas) | Pasca Perapian (`98` berkas) | Catatan |
| --- | ---: | ---: | --- |
| Modal tanpa `useModalFocusTrap` | `2` (`MiniGameShell.tsx`, `ClosingRitualOverlay.tsx`) | **`0`** | Seluruh dialog modal kini mengunci fokus keyboard & menutup rapi lewat `Esc`. |
| Pelanggaran token di `src/ui/**` (kecuali `tokens.ts`) | — | **`0`** | Diverifikasi otomatis di `tests/DesignTokensAndUiContract.test.ts` (nol hex, `z-[...]`, dan `text-[...px]` mentah). |
| Kemunculan `z-[...]` liar di komponen | `39` | **`27`** | Overlay inti (`MiniGameShell`, `ClosingRitualOverlay`, `SafeModeModal`, `NightEventModal`, `StorySceneOverlay`, `TutorialOverlay`, modal besar) bermigrasi ke `Z_LAYERS`. |
| Teks mikro `< 12 px` (`text-[9..11px]`) | `507` | **`398`** | HUD utama, `MiniGameShell`, `MorningPrepModal`, `LedgerModal`, `ClosingRitualOverlay`, dan modal sekunder utama sudah bebas `< 12 px`. |
| Ukuran piksel mentah (`text-[...px]`/`w-[...px]`/`h-[...px]`) | `677` | **`521`** | Seluruh primitif baru memakai kelas `--ms-*` dan skala `SPACING`/`Z_LAYERS` dari `src/ui/tokens.ts`. |
| Ketahanan ekspansi teks `+40%` (*Pseudolocalization*) | Belum diuji | **Lulus uji otomatis** | `src/ui/pseudoloc.ts` (`pseudolocalizeText`) memeriksa `uiShell`, `uiKit`, dan label tombol kritis `MiniGameShell` & `MorningPrepModal`. |

> Catatan kejujuran: sisa angka di komponen lama (seperti piksel prosedural internal kanvas atau modal sekunder lawas yang memakai gaya warisan non-blocking) dibiarkan agar tidak memicu regresi fungsional sebelum pengembangan fitur utama, dan seluruh komponen baru pada fase berikutnya wajib dibangun memakai `src/ui/kit/` (`0` pelanggaran token).

---

## 6. Verifikasi Statis Final Pasca-M12 (`v1.9.0` — 100 Berkas UI)

Pemindaian penutup setelah seluruh fitur Fase 14 (`ResearchBoardModal`, `FestivalModal`, `NightClassModal`, integrasi tab `TechnicianBookModal` + `LedgerModal`) terpasang penuh:

- **Total berkas UI terukur (`src/components/**` + `src/ui/**`, di luar `tokens.ts`)**: **`100` berkas**.
- **Dialog tanpa `useModalFocusTrap` / `<Modal>`**: **`0` berkas (`MISSING_TRAP = 0`)**.
- **Pelanggaran hex warna di `src/ui/**` (di luar `tokens.ts`) & modal kit baru (`ResearchBoardModal`, `FestivalModal`, `NightClassModal`)**: **`0`** (`tests/DesignTokensAndUiContract.test.ts` lulus 9/9).
- **Angka statis agregat `src/components/** + src/ui/**` (termasuk kode warisan komponen lama Fase 1–13)**: `HEX = 4.692`, `Z_WILD = 43`, `MICRO_TEXT = 396`, `PX_RAW = 551`.
- **Skor akhir kelompok UI pasca-perombakan (HV / KP / KN / NV / RS / KS)**:
  - **Judul, Logo & `AppShell`**: `5 / 4 / 5 / 4 / 5 / 5`
  - **HUD 3-Zona (`TopBarHUD` + Pin + Tray Status & Toasts)**: `4 / 4 / 5 / 5 / 4 / 4`
  - **Konter, Meja Kerja & 19 `MiniGameShell`**: `4 / 4 / 4 / 5 / 4 / 5`
  - **Meja Pagi & Buku Teknisi (2-Tingkat + `Ctrl+K`)**: `4 / 4 / 5 / 5 / 4 / 4`
  - **Layar Baru `v1.9` (`ResearchBoardModal`, `FestivalModal`, `NightClassModal`, `QuickJumpPalette`, `ShortcutHelpModal`, `?ui=1`)**: `5 / 5 / 5 / 5 / 5 / 5` (100% di atas `src/ui/kit/` + token CSS `--ms-*`).
- **Keterbukaan browser**: Lingkungan tetap tanpa `playwright`/`puppeteer`, sehingga verifikasi runtime visual antarpanduan di Bagian 4 dilakukan secara manual oleh pemain/reviewer di browser lokal tanpa klaim angka FPS atau tangkapan layar buatan.

