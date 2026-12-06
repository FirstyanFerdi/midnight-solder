# Audit Aksesibilitas — Korslet Kenangan (v1.1)

Dokumen ini merangkum audit aksesibilitas dari Fase 4 hingga **Fase 6 (v1.1)** yang mencakup seluruh UI bengkel, sistem variasi modul, dan **15 mini-game pluggable**.

## Ringkasan Daftar Periksa Inti

| Kategori | Kriteria | Status | Implementasi Utama |
| :--- | :--- | :---: | :--- |
| **Kontras Teks** | Rasio minimal `4.5:1` pada HUD, dialog, dan panel | **Lulus** | Latar `#0F1423` vs `#EAE4D3` (`13.8:1`), `#F5A623` (`8.9:1`), `#4EF0D0` (`11.4:1`), serta opsi `HIGH_CONTRAST` (`#FFFFFF` murni). |
| **Ukuran Target Klik** | Target interaktif minimal `32×32 px` | **Lulus** | Tombol menu, tab pengaturan, kontrol `MiniGameShell` (*Jeda*, *Reset*, *Assist*, *Lewati*, *Info*), tombol `-`/`+`, tombol tutup modal, dan interaksi Kucing Baut memenuhi minimal `32×32 px`. |
| **Tanpa Ketergantungan Warna** | Seluruh status, kabel, pita, baterai & node memakai bentuk/teks | **Lulus** | Laci komponen (`● Ori`, `◆ Scrap`, `★ Langka`); PCB (`?`, `▲`, `✓`); Trace Routing (`●`, `▲`, `■` + pola putus); Component Swap (`[+]/[-]`); Pita Warna menampilkan kode 3-huruf warna + simbol; Flow Tiles memakai huruf pin/warna kontras; Lensa Optik menandai jamur dengan simbol `+`; Pinset Rongsokan menandai arang hangus dengan `[X]` dan langka dengan `★`. |
| **Mode Buta Warna** | Protanopia/Deuteranopia, Tritanopia, Kontras Tinggi | **Lulus** | Opsi `colorMode` mengubah variabel CSS global, palet kabel `CircuitGridGame` & `FlowTilesGame`, serta menjaga kontras simbol di seluruh 15 modul. |
| **Navigasi Keyboard Penuh** | Seluruh UI & 15 mini-game dapat dimainkan tanpa mouse | **Lulus** | `InputAdapter` menyatukan `Arrow`/`WASD` (gerak/geser kursor/slider), `Enter`/`Space` (aksi/pilih/tahan/lepas), `Q`/`E` (putar bagian / lompat item / sapu lebar), plus `Tab`/`Shift+Tab` & `Esc` pada modal lewat `useModalFocusTrap`. |
| **Remap Tombol** | Shortcut dapat diubah & disimpan ke Save v7 | **Lulus** | `keyBindings` (`toggleView`, `pause`, `menu`, `tools[0..5]`) dapat diubah via tab **Aksesibilitas & Tombol** dan di-reset ke default. |
| **Pembaca Layar (ARIA)** | Label ARIA, `aria-live`, & petunjuk teks satu baris | **Lulus** | `role="dialog" aria-modal`, `role="status" aria-live="polite"` pada dialog, tutorial, status kemajuan `MiniGameShell`, perubahan kas, hasil perbaikan, dan keterangan suara live. |
| **Gagal Lunak & Assist Mode** | Alternatif tahan-klik, *Assist*, *Snap Routing*, & tombol *Lewati* | **Lulus** | `toggleHoldMode` (klik-mulai/klik-berhenti); `MiniGameShell` menyediakan tombol **Assist**, **Reset Modul**, dan **Lewati** (akurasi dibatasi maks 60 tanpa penalti cerita/reputasi); Zen Mode menghapus batas waktu & penalti uang Aliran; `TWEEZER_SALVAGE` mempertahankan tombol cepat **"Bongkar Cepat"**. |
| **Audio, Ducking & Captions** | Keterangan suara live, Audio Mono & Ducking musik | **Lulus** | `captionsEnabled` menampilkan teks status live pada `MiniGameShell` & HUD (nada probe 0–3, stasiun radio tuner, ledakan lembut, `[petir]`, `[lonceng pintu]`, `[statis mereda]`, `[dengkuran Baut]`); `MusicEngine` otomatis mengecilkan musik saat modul audio seperti *Cari Stasiun* aktif. |
| **Reduce Motion & Mutator** | Nonaktifkan getar/partikel/efek berat + proteksi mutator | **Lulus** | `reduceMotion` mematikan parallax, micro-shake, getaran meja, efek neon/kilat, dan transisi; Mutator Meja Kerja (`REMANG`, `MEJA_GOYANG`, `TANGAN_LICIN`, `KABEL_KUSUT`, `BURU_BURU`, `KOPI_TUMPAH`) **otomatis nonaktif** saat *Zen Mode*, *Assist Mode*, *Preset Santai*, atau opsi mutator dimatikan. |

## Ringkasan Kontrol Keyboard 15 Modul (`InputAdapter`)

- **Precision Soldering / Kurva Panas / Pemanasan Tabung**: `Arrow`/`WASD` mengatur suhu/target atau arah, tahan/klik `Space`/`Enter` untuk memanaskan/menjaga di zona emas.
- **Component Swap / Flow Tiles / Roda Gigi / Sabuk Karet**: `Arrow`/`WASD` memilih slot atau petak, `Q`/`E` memutar polaritas/petak atau memilih roda/puli, `Space`/`Enter` memasang/mengunci.
- **Trace Routing / Buang Muatan / Pembersihan Lensa / Pinset Rongsokan**: `Arrow`/`WASD` menggerakkan kursor, `Space`/`Enter` menggambar/mengambil/menyeka, `Q`/`E` memutar arah atau melompat ke target utuh/sapuan lebar.
- **Cari Titik Mati (Probe Hunt) / Baca Pita Warna / Cari Stasiun / Osiloskop**: `Arrow`/`WASD` menggeser titik uji, pilihan pita warna, frekuensi dial, atau knob; `Space`/`Enter` mengecek/memasang/mengunci sinyal.
