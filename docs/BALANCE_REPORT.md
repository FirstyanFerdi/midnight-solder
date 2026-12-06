# Laporan Simulasi Ekonomi & Keseimbangan — Korslet Kenangan (v1.1)

Dokumen ini merangkum hasil simulasi otomatis `scripts/simulateEconomy.ts` (`corepack pnpm run sim:economy`) sebanyak **500 kali simulasi penuh (Hari 1–14 Cerita + Hari 15–21 Endless)** untuk tiga profil pemain pada v1.1 (mencakup *VarietyDirector* lintas 14 modul meja kerja, 30 perangkat, 90 fragmen Kenangan, dan Mutator Meja Kerja Tier 2–3).

## 1. Profil Bot Simulasi

| Profil Bot | Akurasi Dasar (+Offset Modul) | Tingkat Terima Order | Pakai Komponen Segar | Peluang Overheat | Sukses Tantangan Opsional | Kebiasaan Upgrade & Mutator |
| --- | --- | --- | --- | --- | --- | --- |
| **Pemula** | 56–74 (±2) | 72% | 78% | 25% | 15% | 1–2 upgrade hemat bila kas di atas Rp 250.000; tanpa mutator aktif |
| **Pemain Biasa** | 75–89 (±2) | 90% | 95% | 8% | 45% | Maks 4 upgrade inti bila kas di atas Rp 180.000; mutator Tier 2–3 aktif |
| **Pemain Ahli** | 88–97 (±2) | 100% | 100% | 2% | 85% | Maks 6 upgrade strategis bila kas di atas Rp 140.000; mutator Tier 2–3 aktif |

## 2. Hasil Simulasi Empiris (500 Run / Profil — v1.1)

| Metrik | Pemula | Pemain Biasa | Pemain Ahli |
| --- | --- | --- | --- |
| **Lulus Sewa Hari 7 (langsung)** | 98.4% | 100.0% | 100.0% |
| **Lulus Sewa Hari 14** | 84.0% (target >= 35%) | 100.0% (target >= 70%) | 100.0% (target >= 95%) |
| **Lulus Sewa Endless Hari 21** | 62.0% | 100.0% | 100.0% |
| **Rata-rata Total Pendapatan 14 Hari** | Rp 5.170.253 | Rp 7.966.161 | Rp 9.824.865 |
| **Rata-rata Kas Akhir Hari 14** | Rp 865.966 | Rp 2.804.367 | Rp 4.326.975 |
| **Rata-rata Upgrade Dimiliki** | 2.0 | 4.0 | 6.0 |
| **Rata-rata Level Bengkel (1–10)** | 8.9 | 10.0 | 10.0 |
| **Rata-rata Fragmen Kenangan (dari 90)** | 37.2 | 62.3 | 78.7 |
| **Modul Meja Kerja Unik Dijumpai (14 Hari)** | 14.0 / 14 | 14.0 / 14 | 14.0 / 14 |
| **Order Bermutator Selesai (14 Hari)** | 0 (nonaktif) | 11.9 | 12.6 |
| **Rentang Kas Akhir H14** | Rp 1.995 – Rp 2.599.652 | Rp 1.492.649 – Rp 3.998.363 | Rp 2.912.104 – Rp 5.899.999 |

## 3. Verifikasi Ambang Keseimbangan v1.1

- **Pemain Biasa lulus sewa Hari 7 & Hari 14 `>= 70%`**: **LULUS** (100% Hari 7, 100% Hari 14).
- **Pemula tetap bisa bertahan (`>= 35%` tanpa buntu)**: **LULUS** (84.0% langsung, dan tetap dilindungi jalur pinjaman ruko atau bantuan pelanggan di Hari 7).
- **Pemain Ahli lulus sewa Hari 14 `>= 95%`**: **LULUS** (100%).
- **Rasio pendapatan Pemula/Ahli vs Biasa tidak melebihi `1.6x`**: **LULUS** — rasio **Pemain Ahli / Pemain Biasa = `1.23x`** (`9.824.865 / 7.966.161 = 1.23`).
- **Cakupan Variasi Modul (`VarietyDirector`)**: rata-rata **14 / 14 modul meja kerja** muncul alami dalam 1 kali tamat 14 hari pada seluruh tingkat keahlian, tanpa mengorbankan kurva ekonomi maupun cerita.

## 4. Catatan Penyetelan (*Tuning Notes*)

1. **Kesimbangan Mutator & Hadiah Sempurna**:
   - Mutator meja kerja hanya muncul di perangkat Tier 2–3 (`peluang 30%`, bonus tip `+12%` atau `+15%` untuk `BURU_BURU`, plus `+6 XP`), sehingga hanya menyumbang sedikit dorongan pada pemain biasa/ahli tanpa membuat Pemula kewalahan (otomatis mati di mode Santai, Zen, dan Assist).
   - Hadiah *Sempurna* (`flawless` >= 95% & tanpa skip) memberi `+2 XP` per modul (maks `+4 XP/order`) dan bonus tip `10%`, menjaga rasio pendapatan Ahli/Biasa tetap di kisaran `1.23x`.
2. **Batas Ketat Ruang Latihan**:
   - *Ruang Latihan* memberi `+4 XP` hanya jika akurasi `>= 65%`, dibatasi maksimal `20 XP/hari kalender`, dan `0 Rupiah` agar latihan tetap menyenangkan tanpa pernah berubah menjadi mesin *farming* uang.
3. **Koleksi 90 Fragmen Kenangan (30 Perangkat × 3 Fragmen)**:
   - Satu run Pemain Biasa membuka rata-rata `62.3 / 90` fragmen; sisa fragmen *Masterwork* dan *Rahasia* tersebar seimbang untuk dikejar di Endless Mode atau New Game+.

## 5. Perintah Menjalankan Ulang Simulasi

```bash
corepack.cmd pnpm run sim:economy
# atau ubah jumlah run per profil:
node scripts/runSimulateEconomy.mjs 500
```
