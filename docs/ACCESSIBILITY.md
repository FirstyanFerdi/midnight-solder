# Audit Aksesibilitas — Korslet Kenangan (v0.95)

Dokumen ini mencatat hasil audit aksesibilitas menyeluruh pada **Fase 4 (M9)** mencakup navigasi, pembaca layar, motorik, penglihatan, audio, dan pengurangan gerak.

## Ringkasan Daftar Periksa

| Kategori | Kriteria | Status | Implementasi Utama |
| :--- | :--- | :---: | :--- |
| **Kontras Teks** | Rasio minimal `4.5:1` pada HUD, dialog, dan panel | **Lulus** | Latar `#0F1423` vs `#EAE4D3` (`13.8:1`), `#F5A623` (`8.9:1`), `#4EF0D0` (`11.4:1`), serta opsi `HIGH_CONTRAST` (`#FFFFFF` murni). |
| **Ukuran Target Klik** | Target interaktif minimal `32×32 px` | **Lulus** | Tombol menu, tab pengaturan, tombol `-`/`+` osiloskop, tombol tutup modal, dan interaksi Kucing Baut (`44×44 px`) distandardisasi minimal `32×32 px`. |
| **Tanpa Ketergantungan Warna** | Status/komponen dibedakan bentuk, pola, & teks | **Lulus** | Laci komponen memakai simbol (`● Ori`, `◆ Scrap`, `★ Langka`); PCB menandai modul dengan `?`, `▲`, `✓`; Trace Routing memakai simbol (`●`, `▲`, `■`) + pola garis putus berbeda; Component Swap memakai tanda `[+]/[-]` & strip katoda. |
| **Mode Buta Warna** | Protanopia/Deuteranopia, Tritanopia, Kontras Tinggi | **Lulus** | Opsi `colorMode` di Pengaturan mengubah variabel CSS & palet kabel `CircuitGridGame`. |
| **Navigasi Keyboard** | Seluruh UI non-mini-game bebas mouse & tanpa *focus trap* | **Lulus** | `Tab`/`Shift+Tab`, `Enter`/`Space`, `Esc`, dan `useModalFocusTrap` menjaga fokus di dalam modal aktif dan memulihkannya saat ditutup; fokus terlihat dengan outline `#4EF0D0` 3px. |
| **Remap Tombol** | Shortcut dapat diubah & disimpan ke Save v5 | **Lulus** | `keyBindings` (`toggleView`, `pause`, `menu`, `tools[0..5]`) dapat diubah via tab **Aksesibilitas & Tombol** dan di-reset ke default. |
| **Pembaca Layar (ARIA)** | Label ARIA & `aria-live` dinamis | **Lulus** | `role="dialog" aria-modal`, `role="status" aria-live="polite"` pada dialog, tutorial, perubahan kas (`money`), dan hasil perbaikan, serta `aria-label` deskriptif pada kanvas. |
| **Alternatif Tahan-Klik & Assist** | Mode toggle, Assist, dan Snap Routing | **Lulus** | `toggleHoldMode` (klik mulai/klik berhenti) pada Obeng & Solder; `assistMode` memperlebar zona emas & melonggarkan kunci osiloskop; `snapRouting` mengklik garis lurus di Trace Routing. |
| **Audio & Keterangan Visual** | Caption SFX opsional & Audio Mono | **Lulus** | `captionsEnabled` menampilkan `[petir]`, `[lonceng pintu]`, `[statis mereda]`, `[dengkuran Baut]`; `monoAudio` menggabungkan kanal `AudioContext.destination`. |
| **Reduce Motion & Tipografi** | Nonaktifkan shake/flash/parallax + font sederhana + skala dialog | **Lulus** | `reduceMotion` mematikan parallax, micro-shake, flicker K neon, kilat terang, dan hitstop serta menurunkan partikel; `fontMode: 'SIMPLE'` mengganti font piksel; `dialogScale` mengatur teks dialog `100%–150%`. |

## Catatan Pengujian Lanjutan
- Pengoperasian seluruh UI non-mini-game (`TITLE`, `MORNING_PREP`, `CounterView`, `InspectionOverlay`, `LedgerModal`, `JournalModal`, `AudioControls`, `EndingScene`) diverifikasi dapat dicapai lewat keyboard penuh (`Tab`, `Enter`, `Space`, `Esc`, angka pilihan `1–3`).
- Mini-game osiloskop mendukung tombol panah keyboard pada setiap knob maupun tombol `-`/`+` berukuran `≥32×32 px`.
