# Laporan Simulasi Ekonomi & Keseimbangan — Midnight Solder (v1.7)

Dokumen ini merangkum hasil simulasi otomatis `scripts/simulateEconomy.ts` (`corepack.cmd pnpm run sim:economy 200`) dan simulasi rivalitas `RivalEngine.test.ts` (`1.000` pertandingan per tingkat keahlian) pada **v1.7** (mencakup Kasus Misteri, Bang Jarot Lomba Servis, Pameran Gang, Peristiwa Langit, dan *Ritual Seduh `BREW`* tanpa eksploit uang tunai).

## 1. Profil Bot Simulasi

| Profil Bot | Akurasi Dasar (+Offset Modul) | Tingkat Terima Order | Pakai Komponen Segar | Peluang Overheat | Sukses Tantangan Opsional | Aktivitas Tambahan v1.7 |
| :--- | --- | --- | --- | --- | --- | :--- |
| **Pemula** | 56–74 (±2) | 72% | 78% | 25% | 15% | 10% wawancara; 45% Pesanan Khusus (3★); Peristiwa Langit pasif; 0 Lomba/Pameran |
| **Pemain Biasa** | 75–89 (±2) | 90% | 95% | 8% | 45% | Wawancara, Pesanan Khusus (4★), Rakitan, Pusaka, Kasus Misteri, Lomba Jarot, Pameran & `BREW` |
| **Pemain Ahli** | 88–97 (±2) | 100% | 100% | 2% | 85% | Wawancara optimal, Pesanan Khusus (5★), 2 Pusaka, Kasus Misteri, Lomba Jarot, Pameran & `BREW` |

## 2. Hasil Simulasi Empiris (`200 Run / Profil` — Terukur `v1.7`)

| Metrik | Pemula | Pemain Biasa | Pemain Ahli |
| :--- | --- | --- | --- |
| **Lulus Sewa Hari 7 (langsung)** | 99.5% | 100.0% | 100.0% |
| **Lulus Sewa Hari 14** | 95.5% (target >= 35%) | 100.0% (target >= 70%) | 100.0% (target >= 95%) |
| **Lulus Sewa Endless Hari 21** | 78.5% | 100.0% | 100.0% |
| **Rata-rata Total Pendapatan 14 Hari** | Rp 5.501.477 | Rp 8.558.574 | Rp 10.880.123 |
| **Rata-rata Kas Akhir Hari 14** | Rp 931.958 | Rp 3.189.204 | Rp 5.141.823 |
| **Rata-rata Upgrade Dimiliki** | 2.0 | 4.0 | 6.0 |
| **Rata-rata Level Bengkel** | 8.8 | 10.0 | 10.0 |
| **Rata-rata Fragmen Kenangan** | 36.6 | 60.2 | 77.3 |
| **Kasus Misteri Terpecahkan (14 Hari)** | 0.0 | 2.9 | 2.9 |
| **Lomba Jarot / Pameran / Langit (21 Hari)** | 0.0 / 0.0 / 1.6 | 2.0 / 2.0 / 1.6 | 2.0 / 2.0 / 1.6 |
| **Pusaka Selesai di Etalase (21 Hari)** | 0.0 | 1.0 | 2.0 |
| **Rentang Kas Akhir H14** | Rp 36.787 – Rp 2.572.822 | Rp 2.006.685 – Rp 4.452.701 | Rp 3.897.698 – Rp 6.672.272 |

## 3. Komparasi 4 Gaya Bengkel & Keadilan Rival Bang Jarot

| Gaya Bengkel | Rata-rata Pendapatan 14 Hari | Lulus Sewa Hari 14 | Lulus Sewa Endless H21 |
| :--- | --- | --- | --- |
| **Montir Cepat (`MONTIR_CEPAT`)** | Rp 8.725.719 | 100.0% | 100.0% |
| **Penyelaras (`PENYELARAS`)** | Rp 8.609.427 | 100.0% | 100.0% |
| **Restorator (`RESTORATOR`)** | Rp 8.596.648 | 100.0% | 100.0% |
| **Pengrajin (`PENGRAJIN`)** | Rp 8.749.637 | 100.0% | 100.0% |

- **Selisih Gaya Tertinggi vs Terendah**: **`1.018×` (`1,8%` <= batas `15%`)**.
- **Rasio Pendapatan Ahli / Biasa**: **`1.27×`** (`10.880.123 / 8.558.574` <= batas `1.60×`).
- **Keadilan Lomba Servis 1.000 Pertandingan (`RivalEngine.test.ts`)**: peluang menang **Pemula `25–45%`**, **Biasa `40–60%`**, dan **Ahli `55–75%`** melalui *rubber-banding* `85–105%` rata-rata 10 order terakhir pemain tanpa rentetan ekstrem.
- **Anti-Dominasi 48 Teknik, 6 Teknik Warisan & 13 Mod Alat**: seluruh item tervalidasi memiliki imbal balik (*trade-off*) nyata di `MasteryTechniquesAndMomentum.test.ts` & `WorkshopStyleAndMarketTrend.test.ts`.
- **Keseimbangan 24 Skenario *Malam Lain* (`scenariosBalanced24`)**: **LULUS**.

## 4. Perintah Reproduksi Simulasi

```bash
corepack.cmd pnpm run sim:economy
# atau ubah jumlah run per profil:
node scripts/runSimulateEconomy.mjs 200
```
