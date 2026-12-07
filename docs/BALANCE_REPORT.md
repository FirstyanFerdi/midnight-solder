# Laporan Simulasi Ekonomi & Keseimbangan — Korslet Kenangan (v1.2)

Dokumen ini merangkum hasil simulasi otomatis `scripts/simulateEconomy.ts` (`corepack pnpm run sim:economy`) sebanyak **500 kali simulasi penuh (Hari 1–14 Cerita + Hari 15–21 Endless)** untuk tiga profil pemain pada v1.2 (mencakup *VarietyDirector* lintas 14 modul meja kerja, 30 perangkat, 90 fragmen Kenangan, Mutator Tier 2–3, **Wawancara Gejala**, **Bangku Proyek & Rak Pajangan**, **Kejadian Malam**, **Peta Gang**, dan **Magang Sore Dimas**).

## 1. Profil Bot Simulasi

| Profil Bot | Akurasi Dasar (+Offset Modul) | Tingkat Terima Order | Pakai Komponen Segar | Peluang Overheat | Sukses Tantangan Opsional | Aktivitas Fase 7 (v1.2) |
| :--- | --- | --- | --- | --- | --- | --- |
| **Pemula** | 56–74 (±2) | 72% | 78% | 25% | 15% | 10% coba tebak wawancara; 1 kejadian malam/hari; tanpa mutator aktif |
| **Pemain Biasa** | 75–89 (±2) | 90% | 95% | 8% | 45% | 35% wawancara (60% tepat); merakit 1 proyek/3 hari; kunjungan gang & Magang Dimas |
| **Pemain Ahli** | 88–97 (±2) | 100% | 100% | 2% | 85% | 65% wawancara (85% tepat); merakit 1 proyek/3 hari; kunjungan gang & Magang Dimas |

## 2. Hasil Simulasi Empiris (500 Run / Profil — v1.2)

| Metrik | Pemula | Pemain Biasa | Pemain Ahli |
| :--- | --- | --- | --- |
| **Lulus Sewa Hari 7 (langsung)** | 98.2% | 100.0% | 100.0% |
| **Lulus Sewa Hari 14** | 87.2% (target >= 35%) | 100.0% (target >= 70%) | 100.0% (target >= 95%) |
| **Lulus Sewa Endless Hari 21** | 62.8% | 100.0% | 100.0% |
| **Rata-rata Total Pendapatan 14 Hari** | Rp 5.169.263 | Rp 8.161.708 | Rp 10.059.389 |
| **Rata-rata Kas Akhir Hari 14** | Rp 791.804 | Rp 2.741.736 | Rp 4.294.161 |
| **Rata-rata Upgrade Dimiliki** | 2.0 | 4.0 | 6.0 |
| **Rata-rata Level Bengkel (1–10)** | 8.9 | 10.0 | 10.0 |
| **Rata-rata Fragmen Kenangan (dari 90)** | 37.1 | 62.6 | 78.8 |
| **Modul Meja Kerja Unik Dijumpai (14 Hari)** | 14.0 / 14 | 14.0 / 14 | 14.0 / 14 |
| **Order Bermutator Selesai (14 Hari)** | 0 (nonaktif) | 11.9 | 12.7 |
| **Rakitan Terjual di Etalase (14 Hari)** | 0.0 | 4.0 | 4.0 |
| **Kejadian Malam Dialami (14 Hari)** | 14.0 | 14.0 | 14.0 |
| **Total Kehangatan Gang (Akhir H14)** | 9.7 / 40 | 16.6 / 40 | 16.7 / 40 |
| **Rentang Kas Akhir H14** | Rp 683 – Rp 2.676.854 | Rp 1.221.117 – Rp 3.967.107 | Rp 3.036.600 – Rp 5.842.068 |

## 3. Verifikasi Ambang Keseimbangan v1.2

- **Pemain Biasa lulus sewa Hari 7 & Hari 14 `>= 70%`**: **LULUS** (100% Hari 7, 100% Hari 14).
- **Pemula tetap bisa bertahan (`>= 35%` tanpa buntu)**: **LULUS** (87.2% langsung, tetap dilindungi jalur pinjaman ruko / bantuan pelanggan).
- **Pemain Ahli lulus sewa Hari 14 `>= 95%`**: **LULUS** (100%).
- **Rasio pendapatan Ahli vs Biasa tidak melebihi `1.6x`**: **LULUS** — rasio **Pemain Ahli / Pemain Biasa = `1.23x`** (`10.059.389 / 8.161.708 = 1.23`).
- **Cakupan Variasi Modul (`VarietyDirector`)**: rata-rata **14.0 / 14 modul meja kerja** muncul alami dalam 14 hari pada seluruh tingkat keahlian.

## 4. Catatan Penyetelan (*Tuning Notes*) v1.2

1. **Keseimbangan Bangku Proyek & Rak Pajangan (Anti-Eksploit)**:
   - Seluruh 16 cetak biru menetapkan `baseSellPrice` pada margin wajar terhadap harga komponen satuannya, ditambah batas maksimal **3 slot Rak Pajangan** dan maksimal **2 penjualan etalase per malam** (`CRAFTING_BALANCE`), sehingga perakitan terasa hangat & bermakna tanpa pernah menggantikan servis pelanggan.
2. **Batas Bonus Kehangatan Gang & Alat Bantu Rakitan**:
   - Seluruh 8 titik Kehangatan Gang (`0–5` per titik) hanya memberi maksimal diskon warung `-12%`, kesabaran ekstra `+8%`, dan bias kejadian positif `+15%` (`GANG_WARMTH_BALANCE`), sedangkan Alat Bantu Rakitan maksimal aktif 2 dan fokus awal dibatasi ketat (`<= +6 Fokus`).
3. **Keseimbangan Pasar Loak, Magang Sore & Wawancara**:
   - Kotak Misterius dibatasi maksimal 3 per sore dengan peluang Langka transparan (`22%`); tawar-menawar dibatasi maksimal `35%`; Magang Dimas memiliki upah sukarela `Rp 15.000/sore` tanpa menghukum bila diistirahatkan; dugaan wawancara tepat berhadiah `+8 XP`, `1 part`, dan `+0,5 Aliran` sementara tebakan salah bebas penalti.

## 5. Perintah Menjalankan Ulang Simulasi

```bash
corepack.cmd pnpm run sim:economy
# atau ubah jumlah run per profil:
node scripts/runSimulateEconomy.mjs 500
```
