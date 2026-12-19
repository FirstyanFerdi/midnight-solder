# Laporan Simulasi Ekonomi & Keseimbangan — Midnight Solder (v1.9)

Dokumen ini merangkum hasil simulasi otomatis `scripts/simulateEconomy.ts` (`corepack.cmd pnpm run sim:economy 200`), simulasi tata letak `LayoutEngine.test.ts` (`5.000` denah), kalibrasi Ujian `ExamEngine.test.ts` (`500` percobaan), serta keterjangkauan & anti-dominasi **Laboratorium Riset**, **Festival Gang**, dan **Kelas Malam** pada **v1.9**.

## 1. Profil Bot Simulasi

| Profil Bot | Akurasi Dasar (+Offset Modul) | Tingkat Terima Order | Pakai Komponen Segar | Peluang Overheat | Sukses Tantangan Opsional | Aktivitas Tambahan v1.9 |
| :--- | --- | --- | --- | --- | --- | :--- |
| **Pemula** | 56–74 (±2) | 72% | 78% | 25% | 15% | 10% wawancara; Pesanan 3★; Festival pasif; 0 riset/ujian/siang paksa |
| **Pemain Biasa** | 75–89 (±2) | 90% | 95% | 8% | 45% | Keliling Gang siang berbatas cap, Denah, Ujian, Riset, Kelas Malam, Festival, Kasus, Jarot, `BREW`, & 02:00 |
| **Pemain Ahli** | 88–97 (±2) | 100% | 100% | 2% | 85% | Seluruh aktivitas Fase 5–14 optimal dalam batas kap harian & hard-cap sistem |

## 2. Hasil Simulasi Empiris (`200 Run / Profil` — Terukur `v1.9`)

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
| **Simpul Riset H14 / Sesi Kelas Malam H21** | 0.0 / 0.0 | 8.0 / 16.0 | 11.0 / 16.0 |
| **Ujian Lulus / Festival / Tamu 02:00 (21 Hari)** | 0.0 / 1.0 / 0.0 | 5.0 / 1.0 / 1.2 | 5.0 / 1.0 / 1.3 |
| **Pusaka Selesai di Etalase (21 Hari)** | 0.0 | 1.0 | 2.0 |
| **Rentang Kas Akhir H14** | Rp 36.787 – Rp 2.572.822 | Rp 2.084.685 – Rp 4.530.701 | Rp 3.995.198 – Rp 6.657.572 |

## 3. Komparasi 4 Gaya Bengkel, Ujian, Riset, Kelas Malam & Keadilan Rival

| Gaya Bengkel | Rata-rata Pendapatan 14 Hari | Lulus Sewa Hari 14 | Lulus Sewa Endless H21 |
| :--- | --- | --- | --- |
| **Montir Cepat (`MONTIR_CEPAT`)** | Rp 8.717.596 | 100.0% | 100.0% |
| **Penyelaras (`PENYELARAS`)** | Rp 8.602.251 | 100.0% | 100.0% |
| **Restorator (`RESTORATOR`)** | Rp 8.587.157 | 100.0% | 100.0% |
| **Pengrajin (`PENGRAJIN`)** | Rp 8.741.389 | 100.0% | 100.0% |

- **Selisih Gaya Tertinggi vs Terendah**: **`1.018×` (`1,8%` <= batas `15%`)**.
- **Rasio Pendapatan Ahli / Biasa**: **`1.27×`** (`10.868.280 / 8.554.469` <= batas `1.60×`).
- **Pendapatan Siang Bebas Eksploit (`dayEarningsBoundedWithinCap`)**: **`true`** (`Rp 97.500` jauh di bawah batas 14 hari `<= 14 × DAY_PHASE_BALANCE.dailyEarningsCap`).
- **Hard-Cap Fase 14 (`ResearchEngine` & `ClassEngine`)**: efek akumulatif 45 simpul Riset dibatasi maksimal **`+20%`** (`RESEARCH_BALANCE.maxStatContributionCap = 0.2`), bonus pasif Kelas Malam maksimal **`+8%`** (`NIGHT_CLASS_BALANCE.maxPassiveBonusCap = 0.08`), dan bonus Suasana Festival maksimal **`+8`** (`FESTIVAL_BALANCE.ambienceMaxBonus = 8`), menjaga `Ahli/Biasa = 1.27×`.
- **Kalibrasi Ujian Dasar (`ExamEngine.test.ts` — 500 run/profil)**: Pemula lulus **15–35%**, Biasa **>= 60%**, dan Ahli **>= 95%**.
- **Anti-Dominasi Tata Ruang (`LayoutEngine.test.ts` — 5.000 susunan acak)**, **Metode Kelas Malam (`ClassEngine.test.ts`)**, **51 Teknik**, & **24 Skenario (`scenariosBalanced24`)**: seluruhnya tervalidasi **LULUS**.

## 4. Perintah Reproduksi Simulasi

```bash
corepack.cmd pnpm run sim:economy
# atau ubah jumlah run per profil:
node scripts/runSimulateEconomy.mjs 200
```
