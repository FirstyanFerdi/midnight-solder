# Rencana Pelaksanaan — Fase 14: Perombakan Tata Letak UI & Pengembangan Fitur (`v1.9`)

> Prinsip utama: **RAPIKAN DULU, baru tambah** (`M1–M6` fokus Sistem Desain, `AppShell`, UI Kit, HUD 3-zona, & penyatuan modal/tab sebelum membangun 3 fitur dalam pada `M7–M12`). Cerita utama 14 hari, rumus kualitas `Q`, syarat 3 ending, dan kontrak `MiniGameDefinition` tidak diubah.

---

## 1. Baseline Awal Terukur (`0322ff8` / Fase 13 Selesai)

- **Build produksi (`corepack.cmd pnpm run build`)**: Lulus bersih dalam `6.48s` (`0` TypeScript error); total output `dist/` `2.547.925 byte` across `50` berkas (`< 5 MB`).
- **Pengujian otomatis (`corepack.cmd pnpm test`)**: `85/85` file test / `352/352` kasus lulus (`0` gagal, `0` dilewati).
- **Simulasi ekonomi (`sim:economy 200`)**: Pemula lulus Hari 14 `95.5%` / Hari 21 `78.5%`, Biasa `100%`, Ahli `100%`, rasio `Ahli/Biasa = 1.27×`, sebaran `4 Gaya = 1.018×` (anti-dominasi terpenuhi).
- **Audit statis UI pra-perombakan** (`src/components/**`, `85` berkas `.ts/.tsx`): `3.061` hex warna hardcode, `39` deklarasi `z-index` liar (`z-40`/`z-50`/`z-[65]`/`z-[80]`), `507` teks mikro `< 12 px` (`text-[8px..11px]`), `677` ukuran piksel mentah Tailwind, `2` layar ber-role dialog tanpa `useModalFocusTrap` (`MiniGameShell.tsx`, `ClosingRitualOverlay.tsx`).

---

## 2. Kontrak Fitur Baru (Tiga Sistem Terhubung)

Setiap fitur hanya diterima bila memenuhi semua kolom kontrak etis (0 timer absen, 0 streak hilang, 0 FOMO permanen, 0 mata uang premium, 0 judi, gagal selalu lunak).

| Aspek Kontrak | D. Laboratorium Riset & Skema | E. Festival Gang & Gotong Royong | F. Kelas Malam & Warga Terampil |
| :--- | :--- | :--- | :--- |
| **Tujuan bagi Pemain** | Membuka cara bermain unik lewat pilihan bercabang eksklusif dan eksperimen santai tanpa grinding. | Memberi acara komunal berskala gang yang menyatukan kreasi, perbaikan, dan suasana toko. | Mengembangkan peran Dimas dan warga menjadi murid dengan gaya bimbingan tanpa stres atau kegagalan. |
| **Input Pemain** | **Catatan Riset** & **Jam Riset** (dari perbaikan teliti, Wawancara, Kasus, Ujian, Kelas); memilih cabang berpasangan & Reset gratis `1×/hari`; memainkan 1 *Eksperimen Kecil* opsional. | Menyelesaikan pesanan/aktivitas bertema festival (*Gotong Royong*), memasang dekor/kaset tema festival, mengikuti lomba/pameran tematik. | Memilih sesi **Demonstrasi** (1 modul), **Bimbingan** (dialog pilihan 15m), atau **Proyek Kecil** murid saat sore/malam sepi; mengatur peran Asisten Dimas. |
| **Output & Hadiah** | Skema tercetak (masuk Album), modifikasi teknik/bengkel berbatas keras (`<= +20%` total di `getEffectiveStats`), variasi penemuan `"Eureka!"` (`>= 120` deskripsi), mini-arc **Bu Dokter Laras**. | **6 Festival Siklus** tiap 14 hari + **Tugu Lampu Gang** 6 tahap tampil di `CounterSceneCanvas`, 6 lagu festival, 30+ Kenangan, dekorasi/furnitur tanpa kedaluwarsa. | Progres 4 murid (*Dimas*, *Sinta*, *Bayu*, *Bu Nisa*) berujung gelar **Warga Terampil**, furnitur pajangan bersama, bonus pasif kecil berbatas keras, & proyek festival. |
| **Posisi di Loop Harian** | Dibuka bertahap mulai Hari 4 (`RESEARCH_LAB`) di tab *Riset* & meja **Papan Riset**. | Aktif berkala mulai Hari 7 (`GANG_FESTIVALS`, tiap 14 hari / kapan saja via Papan Proyek Festival setelah Hari 14) tanpa menggusur hari arc utama. | Dibuka mulai Hari 6 (`NIGHT_CLASS`) sore atau jam sepi malam; 1 sesi/malam opsional, `0` hukuman bila absen. |
| **Metrik Keberhasilan & Keadilan** | Validasi DAG asiklik + semua `40–50` simpul terjangkau `<= 30` hari; test tidak ada cabang selalu dominan. | Papan *Gotong Royong* tetap lulus sah walau kontribusi minim (tanpa rasa bersalah); 6 festival netral budaya/inklusif. | Uji bot menunjukkan ketiga pendekatan mengajar (*Demonstrasi/Bimbingan/Proyek*) seimbang dan tidak ada murid yang gagal/keluar. |
| **Risiko & Rencana Mundur** | Power creep di atas `+20%` dicegah oleh hard-cap di `RESEARCH_BALANCE` + `getEffectiveStats`; *Riset Ulang* gratis `1×/hari` mencegah build terkunci. | Festival membanjiri jadwal cerita: dicegah dengan menunda ke hari non-arc & tombol *"Ikut Sebisanya"*. | Menu terlalu ramai: dibungkus UI kit seragam + diumpan bertahap lewat `FEATURE_UNLOCK_RULES` & `showAllFeatures`. |

---

## 3. Skoring Kandidat (Dampak / Biaya) & Jadwal `M1–M12`

Urutan pelaksanaan: **Perbaikan Fondasi UI dulu (`M1–M6`, Dampak 5 / Biaya 3)** → **Fitur Baru Terhubung (`M7–M11`, Dampak 4–5 / Biaya 3–4)** → **Integrasi, Simulasi & Dokumentasi Final (`M12`)**.

| Milestone | Ruang Lingkup | Prioritas (Dampak/Biaya) | Kriteria Lulus |
| :---: | :--- | :---: | :--- |
| **M1** | Audit UI menyeluruh (`docs/UI_AUDIT.md`), kontrak fitur D/E/F (`docs/PLAN.md`), & fondasi **Save `v15`** (`types/game.ts`, `balance.ts`, `SaveManager.ts`, `useGameStore.ts`). | **5 / 2** | 85 komponen terinventaris & diskor, Save `v1..v14 -> v15` teruji, `build` & `test` lulus. |
| **M2** | Token desain (`src/ui/tokens.ts` + CSS vars `src/index.css`), kerangka `AppShell` (`16:9` safe letterbox + `3` kepadatan + skala UI/teks), rule test lint token & cakupan `i18n`. | **5 / 3** | Zero raw hex/px/z pada `AppShell` & UI kit, uji skala & token lint hijau. |
| **M3** | Pustaka komponen `src/ui/kit/` (`Panel`, `Button`, `Toggle`, `Slider`, `Tab`, `Modal <= 2`, `Toast <= 3`, `Tooltip`, `ProgressBar`, `Badge`, `EmptyState`, `ErrorState`, `LoadingState`, `ListItem`, `Card`, `DialogBox`, `KeyHint`) + Galeri `?ui=1` + `docs/UI_GUIDE.md`. | **5 / 3** | Seluruh komponen kit memakai token, target klik `>= 32×32 px`, aksesibel keyboard & mode warna. |
| **M4** | Perombakan **HUD 3-Zona** (`TopBarHUD` + **HUD Pin** maks 6 + **Tray Status**), **Counter & Workbench** bersih (KeyHint bawah), dan **MiniGameShell** seragam (header + canvas + bottom bar + `useModalFocusTrap`). | **5 / 3** | Zero tombol HUD hilang pada `1280×720`, fokus terjebak di `MiniGameShell`, build & test hijau. |
| **M5** | Perombakan **Buku Teknisi** (navigasi 2 tingkat + **Lompat Cepat `Ctrl+K`**), **Meja Pagi**, **Rekap Malam/Siang**, **Pengaturan** berkategori + pratinjau + *Reset Kategori*, tumpukan Modal/Toast, & **Papan Pintasan `?`**. | **5 / 4** | Akses cepat `Ctrl+K` berfungsi, maks `<= 2` modal & `<= 3` toast aktif, ESC berjenjang. |
| **M6** | Terapkan kit pada layar sisa (*Peta Gang/Siang*, *Pameran/Foto*, *Mode Tata*, *Papan Bukti*, *Ujian*, *Malam Lain*, *Tape Deck*, *Ending*, *Mode Aman*) + **uji pseudolokalisasi `+40%`** & verifikasi matriks resolusi. | **4 / 3** | `0` overflow / teks terpotong pada uji `+40%`, `docs/UI_AUDIT.md` diperbarui. |
| **M7** | **Laboratorium Riset (Bagian 1)**: `ResearchEngine.ts` + `data/research.ts` (`45` simpul, `5` cabang berpasangan eksklusif, `RESEARCH_BALANCE` cap `+20%`, reset `1×/hari`) + integrasi `getEffectiveStats`. | **4 / 3** | Validasi DAG & keterjangkauan `<= 30` hari lulus, unit test anti-dominasi & cap. |
| **M8** | **Laboratorium Riset (Bagian 2)**: UI **Papan Riset** pan/zoom keyboard+mouse, koleksi **Skema**, layar *"Eureka!"* (`>= 120` entri), *Eksperimen Kecil*, & mini-arc 3 babak **Bu Dokter Laras**. | **4 / 3** | Sprite 48×64 & potret 3 ekspresi 64×64 terverifikasi, `storyFlags` terdaftar, modal memakai UI kit. |
| **M9** | **Festival Gang (Bagian 1)**: `FestivalEngine.ts` + `data/festivals.ts` (**6 festival** inklusif, **Papan Proyek Gotong Royong** anti-bersalah, **Tugu Lampu Gang** 6 tahap di `CounterSceneCanvas`). | **4 / 3** | Semua festival berputar adil di Endless/pasca Hari 7, tidak mengganggu hari arc cerita utama. |
| **M10** | **Festival Gang (Bagian 2)**: pelanggan tematik 2 babak, 3 aktivitas/festival, dekorasi/furnitur/trek kaset festival, `>= 30` Kenangan, layar Festival terhubung Pameran/Jarot/Kasus/Siang/Mixtape. | **4 / 3** | Katalog festival lolos audit keunikan & integrasi lintas sistem diuji unit/integrasi test. |
| **M11** | **Kelas Malam**: `ClassEngine.ts` + `data/students.ts` (4 murid: *Dimas*, *Sinta*, *Bayu*, *Bu Nisa*, mini-arc 3 babak, gelar *Warga Terampil*, manfaat pasif berbatas) + UI **Kelas Malam** memakai kit. | **4 / 3** | Uji bot memverifikasi zero kegagalan/kehilangan murid dan tidak ada metode mengajar dominan. |
| **M12** | Integrasi akhir: Buku Teknisi (+3 tab & `Ctrl+K`), Rekap Malam, `+36`+ Lencana, Easter Egg, Telemetri `v1.9.0`, `sim:economy`, `Playthrough14Days`, update `UI_AUDIT.md`, `AUDIT.md`, `PERFORMANCE.md`, `ACCESSIBILITY.md`, `BALANCE_REPORT.md`, `README.md`, `CHANGELOG.md`, `DECISIONS.md`. | **5 / 2** | `build`, seluruh `vitest`, `sim:economy 200`, `check-secrets`, dan audit rebrand lulus 100%. |

---

## Arsip Fase Sebelumnya
Seluruh **Fase 11–13 (`v1.6–v1.8`)** selesai bersih pada commit `0322ff8` (`build` `2.547.925 byte` / `50` berkas, `85/85` file / `352/352` test lulus, `sim:economy 200` berimbang). Detail historis tercatat lengkap di [CHANGELOG.md](../CHANGELOG.md), [DECISIONS.md](../DECISIONS.md), dan [AUDIT.md](AUDIT.md).
