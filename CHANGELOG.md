# Changelog

## [0.8.0] — Fase 3a: Mesin Narasi & 5 Pelanggan Utama

### Ditambahkan
- **StoryEngine Murni** (`src/engine/StoryEngine.ts`): evaluasi kondisi (`Condition`), resolusi dialog bercabang (`resolveDialogue`), eksekusi efek (`applyEffects`), jadwal cerita (`getScheduledStoryOrders`), evaluasi Ending prioritas `C -> A -> B` (`evaluateEnding`), dan validator data otomatis (`validateDialogueRegistry`).
- **Daftar Flag Resmi** (`src/data/storyFlags.ts`): seluruh flag narasi terdaftar sebagai konstanta bertipe dan divalidasi oleh unit test agar bebas flag liar.
- **Kalender Arc 14 Hari & 10 Perangkat Cerita** (`src/data/storyCalendar.ts`, `src/data/devices.ts`): jadwal kemunculan Bu Sari, Pak Hendra, Mira, Raka, dan "K" (> 01:00), termasuk 10 perangkat baru (*Jam Dinding Neon*, *Senter LED Industri*, *Tape Recorder Tanpa Label*, *Mesin Penggiling Kopi*, *Pedal Efek Gitar*, *Dekoder Sinyal Analog*, *Timbangan Digital*, *GPS Handheld*, *Pemancar Mini FM*, *Hard Drive / Modul Memori Tua*).
- **Dialog Lengkap 5 Karakter & Epilog Hari 14** (`src/data/dialogue/*`): dialog hangat humor kering (maks 3 baris/kotak), crossover Pak Hendra–Mira di Hari 8, pilihan diskon Mira Hari 5, bocoran `Raka_Trusted` di Hari 6, pilihan frekuensi Pak Hendra Hari 12, klimaks dilema moral "K" Hari 13, dan epilog bercabang Hari 14.
- **Sistem `STORY_SCENE` & `DialogueBox` Bercabang**: dukungan pilihan `1–3` (klik & keyboard), efek ketik yang menghormati `Reduce Motion`, serta pemulihan state setelah adegan selesai.
- **Sewa Hari 7 & 14, Fail-Forward, Ending & Endless Mode**: penagihan sewa di `LedgerModal`, pinjaman pemilik ruko (+20% bunga) atau bantuan pelanggan (`affinity >= 8`), layar stub Ending (`EndingStubModal`), serta Endless Cozy Mode dengan sewa naik 10%/minggu.
- **Jurnal Pelanggan** (`JournalModal`): ringkasan progres babak & kedekatan 5 karakter utama tanpa spoiler babak berikutnya.
- **Migrasi Save v3** (`SaveManager`): migrasi berantai `v1 -> v2 -> v3` beserta unit test.

### Diubah
- `UpgradeEngine.getEffectiveStats` sekarang menggabungkan buff biji kopi spesial Bu Sari (`-50%` decay Fokus) secara multiplikatif dengan upgrade Pemutar Kaset Lo-Fi.
- `DayScheduler.generateDailyArrivals` menggantikan slot generik dengan pelanggan cerita terjadwal, mendukung bonus arus `+15%` (`Sari_ShopThriving`), pelanggan nostalgia (`Hendra_OldFreq`), serta menonaktifkan arc di `endlessMode`.

---

## [0.5.0] — Fase 2: Depth & Micro-Management
- Mini-game PCB Trace Routing (`CircuitGridGame` + BFS generator), Signal Calibration / Oscilloscope (`OscilloscopeGame`), perangkat Tier 1–3, 12 pelanggan generik, Junk Bin, Fokus/Kopi, 8 Upgrade permanen, fluktuasi harga ±20%, SoundEngine penuh, dan migrasi Save v2.
