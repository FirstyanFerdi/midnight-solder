# Laporan Simulasi Ekonomi & Keseimbangan — Midnight Solder (v1.5)

Dokumen ini merangkum hasil simulasi otomatis `scripts/simulateEconomy.ts` (`corepack.cmd pnpm run sim:economy 200`) untuk tiga profil pemain serta komparasi keempat **Gaya Bengkel** pada **v1.5** (Hari 1–14 Cerita + Hari 15–21 Endless, mencakup 17 modul mini-game + `VarietyDirector`, 30 perangkat, 120+ fragmen Kenangan, Pesanan Khusus, Bangku Proyek, Restorasi Pusaka, **Suasana Toko**, **Momentum**, **Gaya Bengkel**, dan **24 Skenario Malam Lain**).

## 1. Profil Bot Simulasi

| Profil Bot | Akurasi Dasar (+Offset Modul) | Tingkat Terima Order | Pakai Komponen Segar | Peluang Overheat | Sukses Tantangan Opsional | Aktivitas Tambahan v1.5 |
| :--- | --- | --- | --- | --- | --- | :--- |
| **Pemula** | 56–74 (±2) | 72% | 78% | 25% | 15% | 10% wawancara; 45% Pesanan Khusus (3★); tanpa mutator; 0 Pusaka |
| **Pemain Biasa** | 75–89 (±2) | 90% | 95% | 8% | 45% | 35% wawancara; 80% Pesanan Khusus (4★); Rakitan & Pusaka; uji 4 Gaya Bengkel |
| **Pemain Ahli** | 88–97 (±2) | 100% | 100% | 2% | 85% | 65% wawancara; 100% Pesanan Khusus (5★ + nego); 2 Pusaka; Magang & Peta Gang |

## 2. Hasil Simulasi Empiris (200 Run / Profil — v1.5)

| Metrik | Pemula | Pemain Biasa | Pemain Ahli |
| :--- | --- | --- | --- |
| **Lulus Sewa Hari 7 (langsung)** | 99.5% | 100.0% | 100.0% |
| **Lulus Sewa Hari 14** | 95.5% (target >= 35%) | 100.0% (target >= 70%) | 100.0% (target >= 95%) |
| **Lulus Sewa Endless Hari 21** | 78.5% | 100.0% | 100.0% |
| **Rata-rata Total Pendapatan 14 Hari** | Rp 5.501.477 | Rp 8.552.299 | Rp 10.829.212 |
| **Rata-rata Kas Akhir Hari 14** | Rp 931.718 | Rp 3.182.979 | Rp 5.090.622 |
| **Rata-rata Upgrade Dimiliki** | 2.0 | 4.0 | 6.0 |
| **Rata-rata Level Bengkel** | 8.8 | 10.0 | 10.0 |
| **Rata-rata Fragmen Kenangan** | 36.6 | 60.2 | 77.3 |
| **Modul Meja Kerja Unik (14 Hari)** | 14.0 / 14 | 14.0 / 14 | 14.0 / 14 |
| **Pesanan Khusus Selesai (14 Hari)** | 2.2 | 4.6 | 6.2 |
| **Order Bermutator Selesai (14 Hari)** | 0 (nonaktif) | 10.8 | 11.3 |
| **Rakitan Terjual di Etalase (14 Hari)** | 0.0 | 4.0 | 4.0 |
| **Pusaka Selesai di Etalase (21 Hari)** | 0.0 | 1.0 | 2.0 |
| **Rentang Kas Akhir H14** | Rp 36.787 – Rp 2.572.822 | Rp 2.002.296 – Rp 4.447.136 | Rp 3.858.656 – Rp 6.600.623 |

## 3. Komparasi Keseimbangan 4 Gaya Bengkel (200 Run / Gaya — Profil Biasa)

| Gaya Bengkel | Rata-rata Pendapatan 14 Hari | Lulus Sewa Hari 14 | Lulus Sewa Endless H21 |
| :--- | --- | --- | --- |
| **Montir Cepat (`MONTIR_CEPAT`)** | Rp 8.677.703 | 100.0% | 100.0% |
| **Penyelaras (`PENYELARAS`)** | Rp 8.552.299 | 100.0% | 100.0% |
| **Restorator (`RESTORATOR`)** | Rp 8.536.815 | 100.0% | 100.0% |
| **Pengrajin (`PENGRAJIN`)** | Rp 8.708.184 | 100.0% | 100.0% |

- **Selisih Gaya Tertinggi vs Terendah**: **`1.02×` (~2.0%)** — jauh di bawah batas toleransi target **`<= 1.15×` (`<= 15%`)**, sehingga keempat Gaya Bengkel dapat dipilih murni sesuai gaya main tanpa strategi dominan tunggal.

## 4. Verifikasi Seluruh Ambang Target v1.5

- **Pemula Hari 14 `>= 35%`**: **LULUS** (`95.5%`).
- **Pemain Biasa Hari 14 `>= 70%`**: **LULUS** (`100.0%`).
- **Pemain Ahli Hari 14 `>= 95%`**: **LULUS** (`100.0%`).
- **Rasio Pendapatan Ahli / Biasa `<= 1.60×`**: **LULUS** (`1.27×` = `10.829.212 / 8.552.299`).
- **Selisih 4 Gaya Bengkel `<= 15%`**: **LULUS** (`1.02×`).
- **Keseimbangan 24 Skenario *Malam Lain* (`scenariosBalanced24`)**: **LULUS**.
- **Anti-Eksploit QoL Veteran**: *Selesaikan Otomatis Tier 1* membatasi akurasi pada `95%` rata-rata 10 percobaan (rentang `65–94`), memberi **½ XP**, **0 Penguasaan**, dan mereset **Momentum** ke `0`, sehingga pemain manual tetap unggul dalam kualitas dan XP.

## 5. Perintah Reproduksi Simulasi

```bash
corepack.cmd pnpm run sim:economy
# atau ubah jumlah run per profil:
node scripts/runSimulateEconomy.mjs 200
```
