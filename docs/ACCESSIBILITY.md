# Audit Aksesibilitas — Midnight Solder (v1.7)

Dokumen ini merangkum audit aksesibilitas dari Fase 4 hingga **Fase 12 (`v1.7`)** yang mencakup seluruh UI bengkel, **18 mini-game pluggable**, **Papan Bukti Kasus Misteri**, **Lomba Servis Bang Jarot**, **Mode Foto & Pameran Gang**, **8 Peristiwa Langit ramah fotosensitif**, **Buku Teknisi (`B`) dengan 5 tab baru**, serta **4 Preset Aksesibilitas 1-Klik**.

## Ringkasan Daftar Periksa Inti

| Kategori | Kriteria | Status | Implementasi Utama |
| :--- | :--- | :---: | :--- |
| **Kontras Teks** | Rasio minimal `4.5:1` pada HUD, dialog, dan panel | **Lulus** | Latar `#0F1423` vs `#EAE4D3` (`13.8:1`), `#F5A623` (`8.9:1`), `#4EF0D0` (`11.4:1`), serta opsi `HIGH_CONTRAST` (`#FFFFFF` murni). |
| **Ukuran Target Klik** | Target interaktif minimal `32×32 px` | **Lulus** | Tombol menu, tab pengaturan, `MiniGameShell` (*Jeda*, *Reset*, *Assist*, *Lewati*, *Info*), tombol tutup modal (`36×36 px`), kontrol Radio Gang, pilihan Kejadian Malam, & Peta Gang memenuhi standar target sentuh aman. |
| **Tanpa Ketergantungan Warna** | Seluruh status, kabel, pita, baterai, tingkat tawar & kehangatan memakai teks/ikon | **Lulus** | Laci komponen (`● Ori`, `◆ Scrap`, `★ Langka`); BargainGame Pasar Loak menuliskan suasana hati teks eksplisit (`Tenang`, `Senang`, `Curiga`, `Kesal`); tingkat kehangatan gang memakai angka `X/5` + bilah indikator; seluruh 15 mini-game memiliki label/bentuk non-warna. |
| **Mode Buta Warna** | Protanopia/Deuteranopia, Tritanopia, Kontras Tinggi | **Lulus** | Opsi `colorMode` mengubah variabel CSS global, palet kabel `CircuitGridGame` & `FlowTilesGame`, serta mempertahankan simbol tekstual di seluruh UI baru v1.2. |
| **Navigasi Keyboard Penuh** | Seluruh UI baru & 15 mini-game dapat dimainkan tanpa mouse | **Lulus** | Modal baru (`FleaMarketModal`, `CraftBenchModal`, `NightEventModal`, `NeighborhoodMapModal`, `InternModal`, `SeasonModal`, `TechnicianStyleModal`) memakai `useModalFocusTrap`; Pasar Loak mendukung `ArrowLeft`/`ArrowRight` antarlapa; **ToolRack** mendukung pemindahan urutan tombol `↑`/`↓` via keyboard serta shortcut `1–6` otomatis mengikuti `toolLayout`. |
| **Remap Tombol** | Shortcut dapat diubah & disimpan ke Save v8 | **Lulus** | `keyBindings` (`toggleView`, `pause`, `menu`, `tools[0..5]`) bekerja selaras dengan urutan custom `toolLayout` pada meja kerja. |
| **Pembaca Layar (ARIA)** | Label ARIA, `aria-live`, & subtitle audio | **Lulus** | `role="dialog" aria-modal="true"`, `aria-live="polite"` pada status kas/feedback, `NightEventModal`, `RadioWidget` (menampilkan subtitle teks langsung setiap segmen radio `[93.4 FM · Host] "..."`), serta keterangan SFX audio `[bunyi putaran radio]` / `[statis radio 87.9 MHz]`. |
| **Gagal Lunak & Pintasan Cepat** | Semua sistem opsional; pintasan lama dipertahankan | **Lulus** | `InspectionOverlay` selalu menyediakan tab **Inspeksi Cepat (1-Klik)** berdampingan dengan **Wawancara Gejala**; `FleaMarketModal` menyediakan **Beli Cepat** tanpa menawar; `CraftBenchModal` dapat ditutup di tengah langkah tanpa menghilangkan bahan baku; *Zen Mode* menghentikan tekanan jam di wawancara/kejadian malam. |
| **Audio, Ducking & Captions** | Audio Mono, keterangan live, & auto-ducking | **Lulus** | `MusicEngine` otomatis mengecilkan volume latar ke `RADIO_BALANCE.musicDuckRatio` (`0.28`) saat **Radio Gang** aktif, serta saat mini-game audio seperti *Cari Stasiun* berjalan. |
| **Reduce Motion & Jeda Aman** | Menghentikan getar/partikel & membekukan jam di dialog/kejadian | **Lulus** | `reduceMotion` menonaktifkan animasi tambahan pada kanvas Pasar Loak, Jendela Konter, dan modal; jam & kesabaran pelanggan berhenti sejenak selama `INSPECTION` wawancara & `NightEventModal`. |

## Ringkasan Kontrol Keyboard Utama

- **Umum & Navigasi**: `TAB` pindah Konter/Meja Kerja, `1–6` pilih alat sesuai urutan `toolLayout`, `Space` jeda malam, `Esc` tutup modal / buka pengaturan, `Arrow`/`Tab`/`Enter` navigasi daftar & tombol modal.
- **Pasar Loak Sore**: `ArrowLeft` / `ArrowRight` berpindah lapak (`Rongsokan`, `Komponen Bekas`, `Kaset & Piringan`, `Lapak Misterius`).
- **Mini-Game (`InputAdapter`)**: `Arrow`/`WASD` menggerakkan kursor/slider/dial, `Space`/`Enter` aksi utama, `Q`/`E` putar polaritas/petak/roda gigi atau lompat target.
- **Fase 8 (`CommissionDesignModal`, `TapeDeckModal`, `MailboxModal`)**: seluruh modal memakai `useModalFocusTrap`, slider Tempo & Swing standar keyboard (`ArrowLeft`/`ArrowRight`), bilah atribut berlabel teks + nilai numerik (zero color-only), tombol *"Baca semua nanti"* tanpa penalti pada Kotak Surat, animasi reel & VU Meter nonaktif otomatis pada `reduceMotion`, dan keterangan live `[kaset diputar: judul]` bila `captionsEnabled` aktif.
- **Fase 9 (`RustScrubGame`, `CoilWindingGame`, `HeirloomStationModal`, `OtherNightsModal`, `MiniGameShell` Ghost, `ClosingRitualOverlay`)**:
  - `RUST_SCRUB` dan `COIL_WINDING` mendukung penuh kontrol pointer maupun keyboard (`WASD`/`Panah` + `Spasi`/`Enter` + `Q`/`E`), indikator tekanan & Zona Rapi memakai persentase numerik serta bentuk penanda (tidak hanya warna), dan tombol **Lewati** tetap tersedia tanpa penalti.
  - **Hantu Rekor**: kursor hantu memakai bentuk belah ketupat geometris (`SVG`) beserta teks **Pembanding Waktu** langsung (`-X,Xd` / `+X,Xd`) dan keterangan `[Hantu: ...]` bila `captionsEnabled` aktif; di mode `reduceMotion`, animasi jejak lintasan otomatis dimatikan.
  - **Penutup Malam (`ClosingRitualOverlay`)**: tiap sakelar lampu memiliki `aria-label` jelas dan dapat dioperasikan penuh via `Tab`/`Enter`/`Space`, mendukung lewati seketika lewat `Spasi`/`Esc` atau dinonaktifkan permanen di Pengaturan.
- **Fase 10 (`v1.5`) — Preset 1-Klik, Buku Teknisi & QoL Veteran**:
  - **4 Preset Aksesibilitas 1-Klik** di Pengaturan (*Rendah Gerak*, *Kontras Tinggi*, *Keyboard Saja*, *Fokus Santai*) + bilah pencarian & 5 tab terstruktur.
  - **Buku Teknisi (`B`)**: satu titik akses keyboard dengan pencarian, penanda titik tenang tanpa angka mendesak, dan opsi mematikan rekomendasi netral.
  - **Suasana Toko & Loadout Alat**: seluruh indikator Suasana (*Dingin–Legendaris*), skor numerik, dan slot Modifikasi Alat tampil dengan teks & angka lengkap (bukan warna saja).
  - **Kecepatan Konter (`1× / 1.5× / 2×`)**: hanya mempercepat waktu & antrean konter di luar Workbench; seluruh 17 mini-game tetap berjalan pada kecepatan baku `1×` sehingga pemain tidak pernah diburu waktu saat berinteraksi.
  - **Hotkey Veteran Opsional**: `B` (Buku Teknisi), `M` (Mute/Unmute Musik), `F` (Seduh Kopi), `A`/`S` (Terima/Titip di Inspeksi dengan badge `[A]`/`[S]`), `R` (Uji Nyala), dan `D` (Order Berikutnya) dengan guard otomatis saat fokus berada di `<input>` / `<textarea>` / `<select>`.
- **Fase 11 (`v1.6`) — Penjaga Dialog, `.skip-animations`, `:focus-visible` & `Pintasan Veteran`**:
  - Root container menerapkan kelas `.skip-animations` secara menyeluruh saat opsi *Lewati Animasi* aktif (mematikan animasi pop-in, transisi view, count-up `LedgerModal`, dan mempercepat `ClosingRitualOverlay`).
  - Seluruh elemen interaktif (`button`, `input`, `select`, `textarea`, `[role='button']`) memiliki outline `:focus-visible` Cyan Fosfor (`#4EF0D0`), sementara pintasan global `App.tsx` otomatis nonaktif saat `<select>` atau modal `[role="dialog"]` sedang terbuka agar tidak memicu tabrakan input mini-game/dialog.
  - `ProbeHuntGame` kini mengaktifkan audio ducking `MusicEngine.setModuleAudioDuck(true)` layaknya `TunerDialGame`, dan `SoundEngine.setMonoAudio()` ikut tersinkron pada impor/pemulihan save JSON.
- **Fase 12 (`v1.7`) — Papan Bukti, Mode Foto, Pameran, Peristiwa Langit & `BREW`**:
  - **`EvidenceBoardModal`**: navigasi penuh keyboard (`Panah`, `P` pin/tanda, `X` eliminasi, `1–5` ganti alat penyelidikan); setiap penguat/pelemah/eliminasi hipotesis menampilkan ikon + teks non-warna, disertai transkrip teks untuk *Pustaka Bunyi & Bau* (`audioMatchedId`).
  - **`PhotoModeModal` & `ExhibitionModal`**: kontrol sudut/filter/bingkai/stiker beroperasi penuh lewat keyboard, setiap foto otomatis memiliki deskripsi teks `ariaDescription` yang deskriptif, tombol kilat diganti kedip/glow halus tanpa flash tajam saat `reduceMotion` atau `photosLowFlashMode` aktif, serta unduh PNG lokal via `canvas.toBlob`.
  - **Peristiwa Langit & `BREW`**: 8 Peristiwa Langit dirender sebagai lapisan statis ber-alpha rendah tanpa kilatan tajam di `CounterSceneCanvas`; modul ke-18 `BREW` mendukung `Arrow`/`WASD` + `Space`/`Enter` + tombol *Lewati* tanpa penalti, dan *Baut Berkembang* beroperasi via tombol ARIA tanpa timer paksa.
