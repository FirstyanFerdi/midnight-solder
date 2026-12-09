# Laporan Simulasi Ekonomi & Keseimbangan — Korslet Kenangan (v1.4)

Dokumen ini merangkum hasil simulasi otomatis `scripts/simulateEconomy.ts` (`corepack pnpm run sim:economy`) sebanyak **500 kali simulasi penuh (Hari 1–14 Cerita + Hari 15–21 Endless)** untuk tiga profil pemain pada v1.4 (mencakup *VarietyDirector* lintas modul meja kerja + `RUST_SCRUB` & `COIL_WINDING`, 30 perangkat, 90 fragmen Kenangan, Mutator Tier 2–3, Wawancara Gejala, Bangku Proyek & Rak Pajangan, Kejadian Malam, Peta Gang, Magang Sore Dimas, Pesanan Khusus mulai Hari ke-5, **Restorasi Pusaka Multi-Malam** mulai Hari ke-6, dan verifikasi statistik **24 Skenario Malam Lain**).

## 1. Profil Bot Simulasi

| Profil Bot | Akurasi Dasar (+Offset Modul) | Tingkat Terima Order | Pakai Komponen Segar | Peluang Overheat | Sukses Tantangan Opsional | Aktivitas Fase 7–9 (v1.4) |
| :--- | --- | --- | --- | --- | --- | --- |
| **Pemula** | 56–74 (±2) | 72% | 78% | 25% | 15% | 10% wawancara; 45% terima Pesanan Khusus (3★); tanpa mutator; 0 Pusaka |
| **Pemain Biasa** | 75–89 (±2) | 90% | 95% | 8% | 45% | 35% wawancara; 80% terima Pesanan Khusus (4★); 1 rakitan/3 hari; Magang, Peta Gang & 1 Pusaka (21 hari) |
| **Pemain Ahli** | 88–97 (±2) | 100% | 100% | 2% | 85% | 65% wawancara; 100% terima Pesanan Khusus (5★ + nego); 1 rakitan/3 hari; Magang, Peta Gang & 2 Pusaka (21 hari) |

## 2. Hasil Simulasi Empiris (500 Run / Profil — v1.4)

| Metrik | Pemula | Pemain Biasa | Pemain Ahli |
| :--- | --- | --- | --- |
| **Lulus Sewa Hari 7 (langsung)** | 99.0% | 100.0% | 100.0% |
| **Lulus Sewa Hari 14** | 92.6% (target >= 35%) | 100.0% (target >= 70%) | 100.0% (target >= 95%) |
| **Lulus Sewa Endless Hari 21** | 73.6% | 100.0% | 100.0% |
| **Rata-rata Total Pendapatan 14 Hari** | Rp 5.383.072 | Rp 8.439.735 | Rp 10.619.191 |
| **Rata-rata Kas Akhir Hari 14** | Rp 886.975 | Rp 3.050.279 | Rp 4.881.429 |
| **Rata-rata Upgrade Dimiliki** | 2.0 | 4.0 | 6.0 |
| **Rata-rata Level Bengkel (1–10)** | 8.8 | 10.0 | 10.0 |
| **Rata-rata Fragmen Kenangan (dari 90)** | 37.2 | 60.7 | 77.1 |
| **Modul Meja Kerja Unik Dijumpai (14 Hari)** | 14.0 / 14 | 14.0 / 14 | 14.0 / 14 |
| **Pesanan Khusus Selesai (14 Hari)** | 2.1 | 4.6 | 6.3 |
| **Order Bermutator Selesai (14 Hari)** | 0 (nonaktif) | 10.9 | 11.2 |
| **Rakitan Terjual di Etalase (14 Hari)** | 0.0 | 4.0 | 4.0 |
| **Pusaka Selesai di Etalase (21 Hari)** | 0.0 | 1.0 | 2.0 |
| **Kejadian Malam Dialami (14 Hari)** | 14.0 | 14.0 | 14.0 |
| **Total Kehangatan Gang (Akhir H14)** | 9.7 / 40 | 16.6 / 40 | 16.7 / 40 |
| **Rentang Kas Akhir H14** | Rp 11.319 – Rp 2.599.616 | Rp 1.623.225 – Rp 4.640.050 | Rp 3.555.196 – Rp 6.446.787 |

## 3. Verifikasi Ambang Keseimbangan v1.4

- **Pemain Biasa lulus sewa Hari 7 & Hari 14 `>= 70%`**: **LULUS** (100.0% Hari 7, 100.0% Hari 14).
- **Pemula tetap bisa bertahan (`>= 35%` tanpa buntu)**: **LULUS** (92.6% langsung, tetap dilindungi jalur pinjaman ruko / bantuan pelanggan).
- **Pemain Ahli lulus sewa Hari 14 `>= 95%`**: **LULUS** (100.0%).
- **Rasio pendapatan Ahli vs Biasa tidak melebihi `1.6x`**: **LULUS** — rasio **Pemain Ahli / Pemain Biasa = `1.26x`** (`10.619.191 / 8.439.735 = 1.26`).
- **Restorasi Pusaka Tidak Menjadi Eksploit Uang**: biaya komponen tiap tahap bersifat netral/keluar kas ringan; imbalannya berupa Etalase konter, cerita asal-usul, kosmetik/kaset, dan bonus Fokus awal pasif berbatas keras maksimal **`+10`**.
- **Validasi 24 Skenario *Malam Lain* (`scenariosBalanced24 = true`)**: seluruh 24 skenario di 4 bab lulus uji keterpecahan aturan dan kurva bintang (*biasa* >= 80% 1★ & >= 40% 2★, *ahli* >= 40% 3★, *pemula* < 10% 3★).

## 4. Catatan Penyetelan (*Tuning Notes*) v1.3

1. **Keseimbangan Pesanan Khusus (1,3–1,6× Tier 3 Net)**:
   - Peluang tawaran dibatasi maksimal **1 pesanan baru per malam** mulai Hari ke-5 (`COMMISSION_BALANCE.maxNewOffersPerNight`) dan maksimal **2 pesanan aktif sekaligus** (`maxActiveCommissions = 2`), sehingga tidak menggeser servis reguler maupun menggulingkan kurva kas.
   - Seluruh opsi bodi, inti, modul, dan pelengkap disetel tanpa dominasi Pareto ketat across 5 atribut, dan keterlambatan hanya menurunkan pengali bonus tepat waktu menjadi `0.35×` tanpa memotong bayaran pokok.
2. **Mixtape Maker & Kotak Surat Anti-Eksploit**:
   - Hadiah kaset dan bonus Endless dibatasi `endlessComplimentBaseChance = 22%` (+Rp 6.000 tip), sedangkan lampiran Kotak Surat dikirim tertunda `1–4 hari` (`<= 3 surat/pagi`) dengan kas kecil terbatas (`Rp 14.000 – Rp 25.000`) sehingga hangat dan berarti tanpa merusak ekonomi.

## 5. Perintah Menjalankan Ulang Simulasi

```bash
corepack.cmd pnpm run sim:economy
# atau ubah jumlah run per profil:
node scripts/runSimulateEconomy.mjs 500
```
