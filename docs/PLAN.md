# Rencana Penyempurnaan Fase 11 — Midnight Solder (v1.6)

Rencana disusun langsung berdasarkan temuan di [AUDIT.md](AUDIT.md), diurutkan berdasarkan **Dampak Pemain / Biaya-Risiko** dan dijalankan dalam **2 gelombang eksekusi (*2 kali jalan*)**:
- **Gelombang 1 (M1–M5)**: Audit, Rencana, Stabilitas/Perbaikan Bug, Ketahanan Save & Error Boundary, serta Optimasi Performa & Budget Kanvas.
- **Gelombang 2 (M6–M12)**: Pendalaman Gameplay & Sinergi, Retensi (Lencana + Tantangan Mingguan + 14 Easter Egg), Konsistensi UI/UX & `i18n`, Audit Audio & Kenyamanan Veteran, Audit Repetisi Konten, Simulasi Balance, serta Dokumentasi Final.

---

## 1. Tabel Prioritas & Penilaian Dampak vs Biaya

Skor: Dampak `1–5` (tinggi lebih baik), Biaya/Risiko `1–5` (rendah lebih murah), Rasio = `Dampak / Biaya`.

| Urutan | Slice | Item Kerja | Dampak | Biaya | Rasio | Status Target |
| :---: | :---: | :--- | :---: | :---: | :---: | :--- |
| 1 | **M4** | Tutup celah penimpaan save korup oleh Zustand `persist`, tambah backup pra-migrasi saat `getItem`, karantina payload korup, bungkus semua modal global & `?feel`/`?gallery` di `ViewErrorBoundary` + test regresi `SAVE_VERSION = 12` *(bila skema berubah di M7)* | 5 | 2 | **2.50** | Gelombang 1 |
| 2 | **M3** | Hapus kode mati (`JournalModal.tsx`), hilangkan `7× no-explicit-any`, bersihkan `4× setTimeout` tak terlacak saat unmount, rapikan `useGameStore.ts` tanpa ubah API publik | 4 | 2 | **2.00** | Gelombang 1 |
| 3 | **M5** | Cache offscreen 3 radial gradient di `RainCanvas.tsx`, verifikasi kebersihan `MusicEngine`/`SoundEngine` & `ParticlePool`, ukur hot-path CPU & bundle di `PERFORMANCE.md` | 4 | 2 | **2.00** | Gelombang 1 |
| 4 | **M7** | **Shift Mingguan (`MSW-`)** & **14 Easter Egg** (Baut + 5 tokoh utama + Radio/Mixtape/Neon) + perluas lencana/statistik + Rekap & toast | 5 | 3 | **1.67** | Gelombang 2 |
| 5 | **M6** | Pendalaman sinergi lintas sistem, cek keseimbangan Teknik & Gaya Bengkel, pastikan nol jalan buntu pengungkapan bertahap | 4 | 3 | **1.33** | Gelombang 2 |
| 6 | **M8** | Konsistensi skin & palet resmi di seluruh layar/modal, hormati `skipAnimations` global, verifikasi Feel Lab & audit juice 17 modul | 4 | 3 | **1.33** | Gelombang 2 |
| 7 | **M9** | Audit audio ducking/captions/Mono + konsistensi hotkey & kenyamanan veteran (cek remap & tooltip semua shortcut) | 4 | 2 | **2.00** | Gelombang 2 |
| 8 | **M10** | Audit repetisi teks & sentralisasi string UI penting ke `src/i18n/id.ts` + pastikan seluruh validator katalog lulus di test | 4 | 3 | **1.33** | Gelombang 2 |
| 9 | **M11** | Poles & integrasi lintas sistem kedua fitur baru (Kontrak Fitur) + pastikan 100% opsional tanpa ganggu cerita | 4 | 2 | **2.00** | Gelombang 2 |
| 10 | **M12** | Telemetri per-modul di ekspor JSON opt-in, simulasi `scripts/simulateEconomy.ts`, playthrough 14+ hari + Endless + 3 ending, pembaruan seluruh docs | 5 | 2 | **2.50** | Gelombang 2 |

---

## 2. Kontrak Fitur Baru (2 Fitur, Maksimal 3)

Seluruh kandidat fitur dipilih dari kesenjangan skor `<= 2` di [AUDIT.md](AUDIT.md). **Tidak ada fitur ke-3** yang ditambahkan demi menjaga fokus kedalaman.

### Fitur 1 — Tantangan Mingguan (*Weekly Shift `MSW-`*)
- **Tujuan bagi pemain**: Memberikan tantangan mingguan bertema (3 malam pendek ber-seed minggu lokal ISO `YYYY-Www`) yang segar untuk dibagikan kodenya bersama teman tanpa server atau tekanan harian.
- **Input**: Tanggal kalender lokal -> identifikasi kunci minggu (`YYYY-Www`), seed deterministik minggu tersebut, pilihan tema kartu malam mingguan, serta skor uang + kualitas + tantangan.
- **Output / Hadiah**: Rekap hasil 20 skor mingguan lokal terbaik (`weeklyHistory`), kode hasil `MSW-YYYYWww-SKOR` (parseable via fungsi murni), + Poin Tangga Teknisi, dan pemicu lencana terkait.
- **Tempat di loop harian**: Tab baru *"Shift Mingguan"* di dalam modal `DailyShiftModal` pada Layar Judul (memakai ulang mekanik backup & isolasi save cerita milik `DailyShift` tanpa menimpa save utama).
- **Cara mengukur keberhasilan**: Unit test determinisme per minggu `YYYY-Www`, round-trip `MSW-` parser/formatter, isolasi backup save cerita, serta pencatatan di telemetri lokal.
- **Risiko & cara mundur**: Risiko pemain bingung antara harian dan mingguan → beri penjelas teks 1 baris & tombol kembali aman yang memulihkan cadangan save cerita setiap kali keluar.
- **Koneksi ke >= 2 sistem**: (1) `DailyShiftEngine` & `CardEngine` (modifier malam mingguan), (2) `TargetEngine` / Tangga Teknisi (`ladderPoints`), (3) `AchievementEngine` & `TechnicianBookModal` (tab Rekor/Shift).

### Fitur 2 — Rahasia Gang (*14 Easter Egg Tersembunyi*)
- **Tujuan bagi pemain**: Menghargai rasa ingin tahu dan pengamatan detail pemain di sekitar bengkel dengan kejutan hangat terkait Kucing Baut, Pak Hendra, Mira, Raka, Bu Sari, K, Radio Gang, dan Papan Neon.
- **Input**: Pemicu aksi nyata yang sudah ada (mis. klik papan neon judul, usap Baut tengah malam saat badai, setel frekuensi K/Hendra dengan kondisi spesifik, mainkan kaset dengan selera sempurna, temukan angka kualitas `69`/`100` beruntun, ubah nama alat tertentu).
- **Output / Hadiah**: Penemuan tercatat permanen (`easterEggsFound`), baris dialog/reaksi lucu satu kali, Poin Tangga kecil (+5 pt), dan halaman *"Rahasia Gang (X/14)"* berisi petunjuk samar tanpa spoiler di *Buku Teknisi*, serta lencana penemu rahasia.
- **Tempat di loop harian**: Organik dan pasif di Layar Judul, Konter, Meja Kerja, Radio, dan Gaya Alat tanpa pop-up memaksa atau menghalangi dialog cerita utama.
- **Cara mengukur keberhasilan**: Unit test murni untuk ke-14 aturan Easter Egg (`EasterEggEngine.ts`), zero duplikasi ID, bebas error di simulasi 21 malam.
- **Risiko & cara mundur**: Risiko pemicu sulit ditebak → sertakan petunjuk siluet bertema hangat di Buku Teknisi yang bisa diabaikan 100% tanpa mengurangi nilai akhir cerita maupun ending.
- **Koneksi ke >= 2 sistem**: (1) `CatEngine` (Baut), (2) `StoryEngine` / 5 Pelanggan Utama & `RadioEngine`, (3) `TechnicianBookModal` & `AchievementEngine` & `TargetEngine`.

---

## 3. Rincian Slice Eksekusi

### Gelombang 1 (`Jalan 1`)
- **M1**: Audit lengkap (`docs/AUDIT.md`) + baseline build/test. ✅
- **M2**: Rencana prioritas & Kontrak Fitur (`docs/PLAN.md`).
- **M3**: Perbaikan kode mati (`JournalModal.tsx`), hapuskan `7× no-explicit-any`, bersihkan `4× setTimeout` tanpa unmount cleanup, tambah test regresi tipe/cleanup, & rapikan duplikasi/monolit `useGameStore.ts` (`extractSlice` ringan bila aman atau ekstrak helper murni).
- **M4**: Ketahanan save: kunci `saveFilePersistStorage.setItem` ketika status awal `CORRUPT` agar Safe Mode tidak menimpa payload rusak; tambah karantina backup korup & backup pra-migrasi sebelum `getItem` meng-upgrade; bungkus semua modal global & `?feel`/`?gallery` di `ViewErrorBoundary`; verifikasi test save rusak & pemulihan.
- **M5**: Optimasi performa: cache 3 gradien radial offscreen di `RainCanvas.tsx`, audit ulang `AudioContext`/RAF/ParticlePool, ukur ulang `dist/` & perbarui `docs/PERFORMANCE.md` & `docs/PROGRESS.md`.

### Gelombang 2 (`Jalan 2`) — SELESAI
- **M6**: Pendalaman gameplay & verifikasi sinergi, perbaikan bug batas level perk Rank-6 Gaya Bengkel (`minLevel: 11 -> 10`), koneksi Rak Pajangan / Aliran / Musim ke `ReactionsEngine` (`156 -> 174` reaksi), & uji trade-off `LEGACY_TECHNIQUES` / `TOOL_LOADOUT_MODS`. ✅
- **M7**: Implementasi **Shift Mingguan (`MSW-`, `YYYYWww`)** + **14 Easter Egg *Rahasia Gang*** + **+6 Lencana (136 total)** (`SAVE_VERSION = 12`, migrasi `v1..v11 -> v12`). ✅
- **M8**: Audit konsistensi visual, `:focus-visible`, `animate-pop-in` seragam di modal, penerapan global `skipAnimations`, & audit juice 17 modul via Feel Lab. ✅
- **M9**: Audit audio ducking (`ProbeHuntGame` + `TunerDialGame`), sinkronisasi `monoAudio` saat impor/pulih save, pengaman konflik hotkey vs modal `[role="dialog"]`/`<select>`, & panel *Pintasan Veteran*. ✅
- **M10**: Audit repetisi narasi 7 katalog (0 duplikat), perluasan sentralisasi `i18n/id.ts` (`shiftMode`, `technicianBook`, `safeMode`), & validasi penuh `StoryEngine` (`ContentRepetitionAndI18nAudit.test.ts`). ✅
- **M11**: Pelestarian progres lintas mode sandbox `Malam Lain`/`Shift Mingguan`, uji keterabaian 100% aman terhadap 14 hari & 3 ending (`A_LIGHTS_ON`, `B_PROFESSIONAL`, `C_MOVE_ALLEY`). ✅
- **M12**: Ekspor telemetri lokal `v1.6.0` dengan `moduleTelemetrySummary`, `sim:economy 200` (`maxVsMinRatio = 1.018`), `build` (`1.953.800` byte across 42 berkas), `73/73` file / `296/296` test lulus, dan pembaruan dokumentasi final. ✅
