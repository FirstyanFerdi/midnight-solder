# Laporan Simulasi Ekonomi & Keseimbangan — Midnight Solder (v1.8)

Dokumen ini merangkum hasil simulasi otomatis `scripts/simulateEconomy.ts` (`corepack.cmd pnpm run sim:economy 200`), simulasi tata letak `LayoutEngine.test.ts` (`5.000` denah), kalibrasi Ujian `ExamEngine.test.ts` (`500` percobaan), dan simulasi rivalitas `RivalEngine.test.ts` (`1.000` pertandingan per tingkat keahlian) pada **v1.8**.

## 1. Profil Bot Simulasi

| Profil Bot | Akurasi Dasar (+Offset Modul) | Tingkat Terima Order | Pakai Komponen Segar | Peluang Overheat | Sukses Tantangan Opsional | Aktivitas Tambahan v1.8 |
| :--- | --- | --- | --- | --- | --- | :--- |
| **Pemula** | 56–74 (±2) | 72% | 78% | 25% | 15% | 10% wawancara; Pesanan 3★; 0 siang/ujian/02:00 paksa |
| **Pemain Biasa** | 75–89 (±2) | 90% | 95% | 8% | 45% | Keliling Gang siang berbatas cap, Denah, Ujian Sertifikasi, Kasus, Jarot, Pameran, `BREW`, & 02:00 |
| **Pemain Ahli** | 88–97 (±2) | 100% | 100% | 2% | 85% | Seluruh aktivitas Fase 5–13 optimal dalam batas kap harian |

## 2. Hasil Simulasi Empiris (`200 Run / Profil` — Terukur `v1.8`)

| Metrik | Pemula | Pemain Biasa | Pemain Ahli |
| :--- | --- | --- | --- |
| **Lulus Sewa Hari 7 (langsung)** | 99.5% | 100.0% | 100.0% |
| **Lulus Sewa Hari 14** | 95.5% (target >= 35%) | 100.0% (target >= 70%) | 100.0% (target >= 95%) |
| **Lulus Sewa Endless Hari 21** | 78.5% | 100.0% | 100.0% |
| **Rata-rata Total Pendapatan 14 Hari** | Rp 5.501.477 | Rp 8.554.469 | Rp 10.868.280 |
| **Rata-rata Kas Akhir Hari 14** | Rp 931.958 | Rp 3.263.884 | Rp 5.228.655 |
| **Rata-rata Upgrade Dimiliki** | 2.0 | 4.0 | 6.0 |
| **Rata-rata Level Bengkel** | 8.8 | 10.0 | 10.0 |
| **Rata-rata Fragmen Kenangan** | 36.6 | 60.2 | 77.2 |
| **Pendapatan Siang (H2–H14, cap terikat)** | Rp 0 | Rp 78.000 | Rp 97.500 |
| **Ujian Lulus / Tamu 02:00 (21 Hari)** | 0.0 / 0.0 | 5.0 / 1.2 | 5.0 / 1.3 |
| **Pusaka Selesai di Etalase (21 Hari)** | 0.0 | 1.0 | 2.0 |
| **Rentang Kas Akhir H14** | Rp 36.787 – Rp 2.572.822 | Rp 2.084.685 – Rp 4.530.701 | Rp 3.995.198 – Rp 6.657.572 |

## 3. Komparasi 4 Gaya Bengkel, Ujian, Denah & Keadilan Rival

| Gaya Bengkel | Rata-rata Pendapatan 14 Hari | Lulus Sewa Hari 14 | Lulus Sewa Endless H21 |
| :--- | --- | --- | --- |
| **Montir Cepat (`MONTIR_CEPAT`)** | Rp 8.717.507 | 100.0% | 100.0% |
| **Penyelaras (`PENYELARAS`)** | Rp 8.602.251 | 100.0% | 100.0% |
| **Restorator (`RESTORATOR`)** | Rp 8.587.157 | 100.0% | 100.0% |
| **Pengrajin (`PENGRAJIN`)** | Rp 8.741.389 | 100.0% | 100.0% |

- **Selisih Gaya Tertinggi vs Terendah**: **`1.018×` (`1,8%` <= batas `15%`)**.
- **Rasio Pendapatan Ahli / Biasa**: **`1.27×`** (`10.868.280 / 8.554.469` <= batas `1.60×`).
- **Pendapatan Siang Bebas Eksploit (`dayEarningsBoundedWithinCap`)**: **`true`** (`Rp 97.500` jauh di bawah batas 14 hari `<= 14 × DAY_PHASE_BALANCE.dailyEarningsCap`).
- **Kalibrasi Ujian Dasar (`ExamEngine.test.ts` — 500 run/profil)**: Pemula lulus **15–35%**, Biasa **>= 60%**, dan Ahli **>= 95%**.
- **Anti-Dominasi Tata Ruang (`LayoutEngine.test.ts` — 5.000 susunan acak)**: sinergi terikat oleh `LAYOUT_BALANCE.synergyCaps` tanpa tata letak dominan ekstrem.
- **Anti-Dominasi 51 Teknik (`19` modul) & Keseimbangan 24 Skenario (`scenariosBalanced24`)**: seluruhnya tervalidasi **LULUS**.

## 4. Perintah Reproduksi Simulasi

```bash
corepack.cmd pnpm run sim:economy
# atau ubah jumlah run per profil:
node scripts/runSimulateEconomy.mjs 200
```
