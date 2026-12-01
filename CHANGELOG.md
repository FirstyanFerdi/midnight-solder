# Changelog

## [0.5.0] — Fase 2: Depth & Micro-Management

### Ditambahkan
- **Mini-Game PCB Trace Routing** (`CircuitGridGame` + `CircuitRoutingEngine`): grid 5×5 hingga 7×7 sesuai difficulty, generator level seeded dijamin solvable dengan rintangan hangus/lubang baut, perhitungan jalur optimal BFS, simbol & warna ramah buta warna, serta pemakaian stok `copperWire`.
- **Mini-Game Signal Calibration / Oscilloscope** (`OscilloscopeGame` + `OscilloscopeEngine`): layar CRT phosphor cyan dengan gelombang target & pemain, 2–3 knob putar (drag & scroll wheel), kunci sinyal ≥95% selama 1,5 detik, audio statis dinamis yang meredup saat mendekati target.
- **Perangkat & Pelanggan Baru**: 2 perangkat Tier 1 nyeleneh (*Kipas Mini Ngambek*, *Senter Tahan Banting*), 4 perangkat Tier 2 (*Walkman Kaset*, *Game Handheld*, *Pager Malam*, *Blender Dapur*), 4 perangkat Tier 3 (*Radio Tabung Antik*, *Mini Synth Analog*, *CRT Portable*, *Kamera Film Otomatis*), serta 8 pelanggan generik baru (total 12 pelanggan).
- **Progresi Tier Harian** (`DayScheduler.selectDeviceTierForDay`): Hari 1–3 mayoritas Tier 1, Hari 4–7 campuran Tier 1–2, Hari 8+ muncul Tier 3, ditambah jadwal servis ulang garansi 2 hari kemudian untuk hasil *Shoddy*.
- **Sistem Fokus & Kopi/Teh** (`FocusCoffeeWidget`): Fokus mulai 80 tiap malam, turun 1/4 detik di Workbench (nonaktif di Zen Mode), getaran solder saat Fokus < 40 (maks 6 px), pelebaran zona emas +10% saat Fokus ≥ 80, serta pemulihan lewat Teh, Kopi, atau Kopi Tubruk Gratis.
- **Katalog 8 Upgrade Permanen** (`data/upgrades.ts` & `UpgradeEngine.getEffectiveStats`): seluruh efek upgrade dipusatkan dalam satu fungsi murni.
- **Junk Bin & Fluktuasi Harga** (`JunkBinModal` & `MarketEngine`): 2–3 barang rongsokan per sore, pembongkaran 20 menit game saat konter sepi menghasilkan 2–4 komponen bekas + peluang komponen langka (`K = 100`), serta pergeseran harga ±20% tiap 2 hari beserta rumor di Koran/Buletin Lokal.
- **Audio Penuh** (`SoundEngine`): intensitas hujan dinamis sesuai cuaca, audio statis osiloskop, percikan polaritas salah, dan pembersihan node Web Audio API secara menyeluruh.
- **Migrasi Save v2** (`SaveManager`): menaikkan `SAVE_VERSION` ke 2 dengan migrasi aman dari save v1.

### Diperbaiki / Diubah
- `ToolRack` slot `6` disesuaikan menjadi **Kabel Jumper (`CABLE`)** untuk modul Trace Routing.
- `EconomyEngine.calculateDailyElectricity` mendukung tarif daya tinggi (Rp30.000) dan penghematan **Lampu Meja Amber Hemat Daya**.
- Penambahan unit test baru untuk `CircuitRoutingEngine` (600 seed), `OscilloscopeEngine`, `UpgradeEngine`, `MarketEngine`, migrasi `SaveManager` v1→v2, dan progresi tier `DayScheduler`.
