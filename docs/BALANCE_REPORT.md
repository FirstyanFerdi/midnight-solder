# Laporan Simulasi Ekonomi & Keseimbangan — Korslet Kenangan (v1.0-beta)

Dokumen ini merangkum hasil simulasi otomatis `scripts/simulateEconomy.ts` (`pnpm run sim:economy`) sebanyak **500 kali simulasi penuh (Hari 1–14 Cerita + Hari 15–21 Endless)** untuk tiga profil pemain: **Pemula**, **Pemain Biasa**, dan **Pemain Ahli**.

## 1. Profil Bot Simulasi

| Profil Bot | Akurasi Mini-Game | Tingkat Terima Order | Pakai Komponen Segar | Peluang Overheat | Sukses Tantangan Opsional | Kebiasaan Upgrade |
| --- | --- | --- | --- | --- | --- | --- |
| **Pemula** | 56–74 | 72% | 78% | 25% | 15% | 1–2 upgrade hemat bila kas di atas cadangan Rp 250.000 |
| **Pemain Biasa** | 75–89 | 90% | 95% | 8% | 45% | Maks 4 upgrade inti bila kas di atas cadangan Rp 180.000 |
| **Pemain Ahli** | 88–97 | 100% | 100% | 2% | 85% | Maks 6 upgrade strategis bila kas di atas cadangan Rp 140.000 |

## 2. Hasil Simulasi Empiris (500 Run / Profil)

| Metrik | Pemula | Pemain Biasa | Pemain Ahli |
| --- | --- | --- | --- |
| **Lulus Sewa Hari 7 (langsung)** | 99.2% | 100.0% | 100.0% |
| **Lulus Sewa Hari 14** | 85.4% (target >= 35%) | 100.0% (target >= 70%) | 100.0% (target >= 95%) |
| **Lulus Sewa Endless Hari 21** | 58.2% | 100.0% | 100.0% |
| **Rata-rata Total Pendapatan 14 Hari** | Rp 5.071.757 | Rp 7.602.842 | Rp 9.417.998 |
| **Rata-rata Kas Akhir Hari 14** | Rp 832.456 | Rp 2.582.724 | Rp 4.053.650 |
| **Rata-rata Upgrade Dimiliki** | 2.0 | 4.0 | 6.0 |
| **Rata-rata Level Bengkel (1–10)** | 8.9 | 10.0 | 10.0 |
| **Rata-rata Fragmen Kenangan (dari 69)** | 30.1 | 50.3 | 61.8 |
| **Rentang Kas Akhir H14** | Rp 3.835 – Rp 2.596.772 | Rp 980.638 – Rp 4.082.172 | Rp 2.846.508 – Rp 5.426.830 |

## 3. Verifikasi Ambang Keseimbangan

- **Pemain Biasa lulus sewa Hari 7 & Hari 14 `>= 70%`**: **LULUS** (100% Hari 7, 100% Hari 14).
- **Pemula tetap bisa bertahan (`>= 35%` tanpa buntu)**: **LULUS** (85.4% langsung + tetap memiliki mekanik gagal lunak pinjaman/bantuan pelanggan di Hari 7).
- **Pemain Ahli lulus sewa Hari 14 `>= 95%`**: **LULUS** (100%).
- **Rasio pendapatan Pemula/Ahli vs Biasa tidak melebihi `1.6x`**: **LULUS** — rasio **Pemain Ahli / Pemain Biasa = `1.24x`** (`9.417.998 / 7.602.842 = 1.24`).

## 4. Analisis Penyetelan (*Tuning Notes*)

1. **Batas Bonus Sistem Baru Terkendali**:
   - Bonus tip *Aliran (Flow Combo)* dibatasi maksimal `+20%` (`5 x 4%`) dan turun lunak di awal hari menjadi `min(flow, 2)` sehingga tidak menyebabkan inflasi kas di luar kendali.
   - Bonus Dekorasi dibatasi keras (`+10` Fokus awal dan `+10%` kesabaran) di `DecorEngine.ts` agar dekorasi tetap bernilai kosmetik hangat tanpa memaksa pemain membeli semuanya untuk menang.
   - Tantangan Opsional hanya memberi bonus `+10%–25%` + `+12 XP` tanpa penalti bila gagal.
2. **Kurva Level Bengkel (1–10)**:
   - Pemain rata-rata mencapai Level 8–10 tepat pada rentang Hari 12–14 sehingga seluruh fitur Spesialisasi 3 cabang (*Tangan*, *Mata*, *Hati*) terasa berguna selama kampanye utama maupun Endless Mode.
3. **Koleksi 69 Kenangan & Replayability**:
   - Satu kali permainan normal membuka ~50/69 fragmen; sisa fragmen *Masterwork* dan *Rahasia* memberi alasan alami untuk melanjutkan ke **Endless Mode** (dengan bobot perangkat belum lengkap di `DayScheduler.ts`) atau **New Game+**.

## 5. Perintah Menjalankan Ulang Simulasi

```bash
corepack pnpm run sim:economy
# atau ubah jumlah run per profil:
node scripts/runSimulateEconomy.mjs 500
```
