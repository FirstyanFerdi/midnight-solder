# Catatan Keputusan Desain & Teknis (DECISIONS.md)

Dokumen ini mencatat keputusan yang diambil untuk mengisi bagian yang ambigu pada PRD v2.0 selama pembangunan Fase 1 (MVP v0.1).

1. **Satuan Stok Timah Solder (`solderTin`)**
   - PRD Bab 4.1 menyebut `Timah Solder (roll): Rp15.000 (10 pakai)`.
   - Keputusan: field `inventory.solderTin` menyimpan jumlah **sisa pemakaian (titik solder)**, dimulai dari `10` (setara 1 roll). Membeli 1 roll di Katalog Supplier seharga Rp15.000 menambah `+10` ke `inventory.solderTin`. Nilai satuan komponen saat menghitung tagihan (`Nilai Komponen Terpakai * 1.4`) adalah `15.000 / 10 = Rp1.500` per titik solder yang dipakai.

2. **Slot Alat ke-6 di Fase 1 (`POWER_PROBE`)**
   - PRD Bab 7.1 mencantumkan 6 alat di Tray Alat (Obeng, Kuas, Multimeter, Solder, Sedot Timah, Kabel) dan shortcut `1–6`.
   - Karena modul *PCB Trace Routing* (Kabel) baru dikerjakan di Fase 2, slot tombol `6` pada Fase 1 diisi sebagai **Uji Nyala (`POWER_PROBE`)** agar seluruh shortcut `1–6` langsung fungsional. Di Fase 2 slot `6` dapat diganti/diperluas ke Kabel.

3. **Diskon Nego di Konter (`NEGO`)**
   - PRD Bab 2.3 menyediakan opsi *Nego/Diskon* tanpa menyebut persentase pasti.
   - Keputusan: opsi Nego memberikan potongan **15%** (`ECONOMY_BALANCE.negotiationDiscountRate = 0.15`) pada tarif jasa dasar (`basePay`), langsung masuk ke Meja Kerja seperti *Terima Sekarang*.

4. **Laju Kesabaran Antrean saat Pemain di Workbench**
   - PRD Bab 2.3 menyebut waktu game berjalan `50%` di Workbench dan kesabaran default `90 detik nyata di counter`.
   - Keputusan: saat pemain sedang bekerja di Workbench, laju penurunan kesabaran antrean ikut melambat ke `50%` (mengikuti skala waktu Workbench) agar pemain tidak terkena penalti tak adil ketika menyolder, dan berhenti total saat `Zen Mode` aktif.

5. **Order Titipan (`CARRY_OVER`) & Pergantian Hari**
   - Order yang diterima dengan opsi *Titip (Ambil Besok)* tidak menyita kesabaran antrean di hari pertama dan tetap tersimpan melewati pergantian hari ke `MORNING_PREP` hari berikutnya. Jika sudah berstatus `READY`, pemiliknya dijadwalkan datang menjemput di awal malam berikutnya. Order biasa (*Terima Sekarang*) yang belum selesai hingga tutup buku kas hangus pada pergantian hari.

6. **Penutupan Toko Lebih Awal**
   - Sesuai PRD Bab 2.4, toko bisa ditutup pada jam `03:00` (`clockMinutes >= 360`). Untuk kenyamanan bermain jika seluruh pelanggan terjadwal hari itu sudah datang, antrean kosong, dan tidak ada order malam ini yang tertunda, tombol *Tutup Toko & Buka Buku Kas* juga muncul agar pemain tidak perlu menunggu kosong sampai 03:00.

7. **Format Persistensi & Validasi Save**
   - Zustand `persist` memakai custom `PersistStorage` yang membaca dan menulis format `SaveFile { version: 1, savedAt, state }` lewat `SaveManager`, sehingga auto-save `localStorage` dan fitur Ekspor/Impor JSON memiliki skema tunggal yang tervalidasi.

8. **Lingkungan Package Manager**
   - Pada lingkungan pengembangan Windows dengan Node `v24.22.1`, `npm` bawaan mengalami error internal (`minipass-flush`), sehingga instalasi dependensi dan eksekusi script dilakukan lewat `corepack pnpm` (menghasilkan `node_modules` standar dan file `.npmrc` lokal dengan `verify-deps-before-run=false`).

---

## Keputusan Tambahan Fase 2 (v0.5)

9. **Slot Alat ke-6 menjadi `CABLE` (Kabel Jumper)**
   - Mengikuti PRD Bab 7.1, tombol `6` pada Tray Alat diubah dari `POWER_PROBE` (placeholder Fase 1) menjadi **`CABLE` (Kabel Jumper)** untuk membuka mini-game *PCB Trace Routing*. Uji nyala tetap berjalan melalui tombol `TEKAN TOMBOL POWER` di bagian bawah Meja Kerja, sedangkan *Signal Calibration (Oscilloscope)* dibuka menggunakan `MULTIMETER` (`3`) setelah modul terdiagnosis.

10. **Definisi Alat Berdaya Tinggi & Listrik Harian**
    - Pada `src/data/balance.ts` (`HIGH_POWER_CONFIG`), aktivitas berdaya tinggi didefinisikan sebagai mengoperasikan instrumen **Osiloskop (`OSCILLOSCOPE`)** pada hari tersebut atau memiliki upgrade peralatan listrik tinggi (`solder_digital`, `blower_kompresor`, `kaca_pembesar`, `mesin_kopi`).
    - Tanpa `lampu_amber`, pemakaian daya tinggi mengenakan tarif listrik Rp30.000/hari (dari Rp20.000/hari). Jika `lampu_amber` dimiliki, denda daya tinggi tidak berlaku dan biaya listrik turun Rp7.000/hari menjadi Rp13.000/hari.

11. **Satuan Stok Kabel Tembaga (`copperWire`) & Komponen Langka (`rareParts`)**
    - Membeli 1 unit `copperWire` (Rp10.000) menambah `+5` petak ke `inventory.copperWire` (`COMPONENT_PACK_SIZE.copperWire = 5`), sehingga `EconomyEngine.getUnitComponentValue('copperWire')` bernilai Rp2.000 per petak terpakai. Jika `copperWire` tidak mencukupi saat menyelesaikan routing, pemain otomatis boleh menambal memakai `scrapPart` (`K = 75`) agar tidak buntu.
    - Komponen langka hasil kanibalisasi Junk Bin disimpan pada field `GameState.rareParts` (bukan mengubah skema `ComponentStock`) agar kompatibel penuh dengan struktur save v1.

12. **Migrasi Save v1 → v2 & Kunci Penyimpanan**
    - `SAVE_VERSION` dinaikkan ke `2`, dengan tetap mempertahankan `STORAGE_KEY = 'korslet_kenangan_save_v1'` agar save v1 yang sudah tersimpan di `localStorage` browser pengguna langsung terbaca dan termigrasi otomatis lewat `SaveManager.migrateSave` tanpa kehilangan progres.

13. **Retur Garansi Order `SHODDY`**
    - Sesuai rumus PRD Bab 3.4, hasil *Shoddy* (`40 <= Q < 65`) memiliki peluang 35% (deterministik via RNG seeded) membuat pelanggan kembali `2` hari kemudian untuk servis ulang gratis (`isWarrantyReturn: true`, `basePay = 0`).

---

## Keputusan Tambahan Fase 3a (v0.8)

14. **Pola Fallback Kondisi pada `DialogueNode.next`**
    - Pada node bersyarat (seperti varian hasil `MASTERWORK`/`FUNCTIONAL` vs `SHODDY`/`BOTCHED` serta epilog Hari 14), jika node pertama gagal `condition`, `StoryEngine.resolveDialogue` menelusuri `node.next` secara rekursif ke node varian alternatif. Untuk menghindari eksekusi ganda ketika kondisi pertama *terpenuhi*, kondisi varian alternatif ditulis saling meniadakan (`not` / tier berbeda).

15. **Mekanisme Gagal Lunak Sewa Hari 7 & Hari 14**
    - Jika kas kurang di Hari 7 (`rentDay7 = Rp1.200.000`):
      - Opsi (a) *Pinjaman Pemilik Ruko* mengosongkan kas yang ada (`money = 0`) dan menambahkan `Math.round((rentDue - money) * 1.20)` ke `state.debt` untuk ditagihkan bersama sewa Hari 14.
      - Opsi (b) *Bantuan Bayar di Muka Pelanggan* mencari pelanggan utama (`isMainCast`) dengan `affinity >= 8` selama `advanceHelpUsed === false`, menutup kekurangan sewa satu kali tanpa menambah `debt`, lalu menandai `advanceHelpUsed = true`.
    - Pada Hari 14, sewa sebesar `Rp2.600.000 + state.debt` tidak memiliki pinjaman darurat; kegagalan melunasinya langsung memicu **Ending C (`C_MOVE_ALLEY`)**.

16. **Migrasi Save v2 → v3**
    - `SAVE_VERSION` dinaikkan ke `3` dengan migrasi berantai `v1 -> v2 -> v3` di `SaveManager.migrateSave`. Field baru (`storyFlags`, `coffeeBuffDaysRemaining`, `hasMiraCassette`, `guaranteedRareJunkPending`, `nostalgiaCustomerUnlocked`, `unlockedEvents`, `journalEntries`, `endlessMode`, `rentPaidDay7`, `rentPaidDay14`, `advanceHelpUsed`, `activeStoryNodeId`, `storySceneReturnState`) diisi nilai default aman dan `customers` dilengkapi 5 profil karakter utama.

17. **Endless Cozy Mode Dasar (Hari 15+)**
    - Setelah layar Ending di Hari 14, pemain dapat memilih **Endless Cozy Mode** (`endlessMode = true`): kalender cerita dinonaktifkan (`getScheduledStoryOrders` mengembalikan `[]`), hanya pelanggan generik yang datang, dan setiap kelipatan 7 hari (`day > 14 && day % 7 === 0`) sewa mingguan naik `10%` per minggu (`2.600.000 * 1.1^n`).

18. **Penjadwalan Ulang K & `requiresWeather` (Fase 3b)**
    - Setiap jadwal K memakai `requiresWeather: 'HEAVY_RAIN'` (terpenuhi saat `HEAVY_RAIN` atau `THUNDERSTORM`) dan jam >= 01:00 (`240` menit).
    - Jika jadwal K terlewat saat toko tutup lebih awal atau ditolak/tidak diterima di hari itu (`closeShopToLedger` / `rejectCustomerOrder`), `pendingKStoryId` menyimpan ID jadwal tersebut untuk diprioritaskan lagi di hari berhujan lebat/badai berikutnya dengan batas maksimal Hari 13 untuk menjaga klimaks Arc 3.

19. **Blackout 20 Detik Saat Badai Petir**
    - Peluang blackout `35%` (seeded) pada malam `THUNDERSTORM` antara pukul 22:30–02:00 (`90..300` menit shift). Jika bertepatan dengan adegan dialog K, blackout ditunda hingga dialog selesai.
    - Saat aktif, jam malam, kesabaran, decay Fokus, dan mini-game dijeda total (`z-[60]` overlay senter mengikuti kursor). Menekan sakelar aki cadangan dalam 20 detik memberi `+10` Fokus; kehabisan waktu menurunkan `-15` Fokus tanpa mengurangi reputasi. Pada `Zen Mode`, tidak ada batas waktu maupun penalti Fokus.

20. **Malam Minggu & Opsi Same-Night**
    - Malam Minggu aktif di Hari 6 & Hari 12 (fase cerita) serta setiap hari ke-6 dalam siklus mingguan di Endless Mode (`day > 14 && (day - 1) % 7 === 5`, mis. Hari 20, 27).
    - Arus 6–8 pelanggan, antrean maks 3, pelanggan Malam Minggu bertanda `requiresSameNight` (tombol *Titip* dinonaktifkan dengan alasan jelas di UI), kesabaran dasar `-10%` (nonaktif di Zen Mode), pendar neon & ambience lebih ramai, serta kiriman camilan gratis Bu Sari (+20 Fokus sekali per malam) bila flag `Sari_ShopThriving` aktif.

21. **Migrasi Save v3 → v4 & Layar Ending Sinematik**
    - `SAVE_VERSION` dinaikkan ke `4` dengan migrasi berantai `v1 -> v2 -> v3 -> v4` untuk field cuaca, status blackout, Malam Minggu, `pendingKStoryId`, `seenEndings`, dan `runStats`.
    - `EndingScene` menyajikan 4–5 adegan prosedural Canvas (`requestAnimationFrame` + delta time, transisi fade lembut saat `Reduce Motion`), keheningan total kota di Ending B (`SoundEngine.setEndingSilence`), epilog personal `composeEpilogue`, statistik penuh, serta aksi *Mode Santai*, *Ekspor Save*, dan *Main dari Awal*.

22. **Fondasi Pixel Art, Kualitas Grafis & Migrasi Save v4 → v5 (Fase 4 — M1)**
    - Resolusi logis piksel ditetapkan `480×270` (`computePixelViewport` mengutamakan skala bilangan bulat saat layar memadai dan *letterbox* `#080B14` pada rasio lain) agar aset tetap tajam tanpa mengaburkan UI DOM/Tailwind di atasnya.
    - `SpriteFactory` memakai format teks grid karakter per baris agar 100% prosedural, mudah divalidasi oleh Vitest (`validateSpriteRegistry`), serta di-cache di `OffscreenCanvas` (dengan fallback `HTMLCanvasElement` untuk lingkungan tanpa `OffscreenCanvas`).
    - Penurunan kualitas otomatis `QualityEngine` memantau sampel FPS tiap jendela 5 detik saat `NIGHT_SHIFT` tidak dijeda; bila rata-rata `< 45 FPS`, level turun satu tingkat (`HIGH -> MEDIUM -> LOW`) dan menampilkan notifikasi kecil.
    - `SAVE_VERSION` dinaikkan ke `5` dengan migrasi berantai `v1 -> v2 -> v3 -> v4 -> v5` di `SaveManager.ts`; save lama yang memiliki `settings.highContrast = true` otomatis diarahkan ke `colorMode = 'HIGH_CONTRAST'`, sementara `keyBindings`, `tutorialProgress`, `hintsSeen`, dan `catState` diisi default aman.
    - Asset Gallery (`?gallery=1`) dirender di `App.tsx` memakai `URLSearchParams` agar dapat dibuka langsung saat dev maupun preview tanpa memengaruhi bundle produksi utama secara signifikan.

23. **Counter View Piksel 480×270 & Penggantian `RainCanvas` di Counter (Fase 4 — M2)**
    - `CounterSceneCanvas.tsx` menggantikan `RainCanvas.tsx` di dalam `CounterView` (sedangkan `RainCanvas.tsx` tetap dipertahankan sementara untuk layar latar sebelum M5).
    - Kanvas logis `480×270` dirender dengan `imageSmoothingEnabled = false` dan diperbesar via `computePixelViewport` (`letterbox` `#080B14`); seluruh pool partikel (140 rintik hujan, 16 aliran kaca, 18 percikan ambang, 14 partikel uap, 48×24 `Uint8Array` grid embun usap, 1 kendaraan lewat) dialokasikan sekali agar bebas GC di loop 60 FPS.
    - Tumpukan kotak titipan pada rak kiri konter dirender hingga `min(6, carryOverCount)` kotak agar memberi umpan balik visual langsung atas order titipan aktif tanpa memadati komposisi piksel.

24. **Pipeline Karakter Piksel 48×64, Potret 64×64 & Generator Modular Generik (Fase 4 — M3)**
    - `PixelGridBuilder` (`src/art/sprites/pixelBuilder.ts`) memproduksi array string `SpriteDefinition` persis sesuai dimensi (`48×64` dan `64×64`) saat inisialisasi modul, sehingga tetap mematuhi format teks piksel `SpriteFactory`, di-cache `OffscreenCanvas`, dan lolos validasi Vitest otomatis tanpa rawan kesalahan lebar baris manual.
    - Bu Sari memakai celemek warung & kerudung sederhana netral; Pak Hendra memakai kemeja kotak-kotak + headphone radio; Mira memakai hoodie + tas gitar; Raka memakai helm kurir + jas hujan basah bertetesan air; "K" memakai jas hujan gelap bertudung yang menutupi wajah dalam bayangan.
    - `StorySceneOverlay` menafsirkan ekspresi potret (`neutral`/`happy`/`anxious`) secara deterministik dari ID node dialog atau `lastResultTier` tanpa perlu menambah skema field baru pada seluruh file data dialog.

25. **Workbench 3× Scale, 23 Perangkat `192×112` 2-State & Restyle Mini-Game (Fase 4 — M4)**
    - Seluruh 23 perangkat pada `src/data/devices.ts` memiliki sprite `192×112` ber-2 frame (`casing tertutup` & `PCB terbuka`) yang dibentuk secara deterministik dari kategori/tier dan ID perangkat, lalu dirender oleh `DeviceBoardCanvas` pada skala piksel bulat (`3×` -> `576×336`).
    - Penanda status modul menggunakan kombinasi ikon + warna (`?` belum dicek, `▲` rusak, `✓` selesai) dan kursor alat aktif mengikuti pointer langsung di DOM ref agar terbebas dari re-render React setiap pergerakan mouse.

26. **Tipografi Piksel Self-Hosted (`@fontsource/silkscreen`) & Skin Retro (Fase 4 — M5)**
    - Font `@fontsource/silkscreen` (OFL, ~8.4 kB `woff2`) dibundel secara lokal untuk heading/angka HUD dan dapat diganti seketika dengan font sans/mono standar via opsi *Font Sederhana*, sedangkan isi dialog tetap memakai font sans/mono bersih agar mudah dibaca pada ukuran 100%–150%.

27. **Zero-Allocation `ParticlePool` & Kucing Baut `CatEngine` (Fase 4 — M6 & M7)**
    - `ParticlePool` mengalokasikan objek slot tetap di awal pembuatan pool agar 9 jenis efek partikel berjalan tanpa GC pressure pada 60 FPS; jeda *hitstop* `45–50 ms` otomatis dilewati saat `Reduce Motion` aktif.
    - `CatEngine` mengelola 8 state kucing Baut secara murni, disembunyikan otomatis saat `STORY_SCENE` agar tidak menutupi dialog cerita, dan membatasi bonus elus `+3 Fokus` (1x/malam) serta gelembung komentar (2x/malam) agar tidak merusak keseimbangan ekonomi Fokus.

28. **Tutorial Hari 1 Berbasis Observasi State & Mode Aksesibilitas (Fase 4 — M8 & M9)**
    - `TutorialEngine` memajukan 11 langkah tutorial dengan mengamati perubahan state nyata (`COUNTER`/`WORKBENCH`, debu, sekrup, multimeter, solder, hasil servis) tanpa mengunci interaksi lain; pada Hari 1 tutorial, solder gratis timah dan hasil minimal *Shoddy* agar pemain tidak langsung bangkrut di malam pertama.
    - Penggantian mode tahan menjadi *Toggle* diterapkan khusus pada pencabutan sekrup dan pemanasan solder, sedangkan *Assist Mode* dan *Snap Routing* membantu akurasi tanpa meniadakan mekanik utama mini-game.

29. **Optimasi Bundle & Lazy Code-Splitting (Fase 4 — M10)**
    - `AssetGallery` (`?gallery=1`) dan `EndingScene` dimuat secara *lazy* memakai `React.lazy` + `Suspense` agar chunk utama aplikasi tetap ringan dan bebas beban kode galeri developer maupun adegan ending saat Shift Malam reguler berlangsung.

30. **Fondasi Tipe Replayability, Prinsip Etika & Migrasi Save v5 → v6 (Fase 5 — M1)**
    - Seluruh aturan anti *dark pattern* dan transparansi *adaptive difficulty* didokumentasikan di `docs/DESIGN_PRINCIPLES.md`.
    - `SAVE_VERSION` dinaikkan ke `6` dengan migrasi berantai `v1 -> v2 -> v3 -> v4 -> v5 -> v6` di `SaveManager.ts`; progres statistik lama dari `runStats` (`totalRepairs`, `masterworkCount`, `totalTips`, `totalRevenue`) disalin otomatis ke `stats` v6 agar pemain lama tidak kehilangan riwayat pencapaian.
    - Kesulitan adaptif lembut diterapkan tanpa menghukum pemain (lihat `ADAPTIVE_BALANCE` di `balance.ts`): aktif membantu bila `consecutiveBotched >= 2` atau kas <= 50% tagihan sewa saat hari sewa mendekat, dan menaikkan tantangan ringan saat kas >= 200% tagihan sewa, serta dapat dinonaktifkan kapan saja.

31. **Meter Aliran (FlowEngine) & 12 Tantangan Opsional (ChallengeEngine) (Fase 5 — M2)**
    - `FlowEngine` membawa maksimal 2 tingkat ke hari berikutnya (`min(flow, 2)`) agar pemain mendapat awalan hangat tanpa tekanan menjaga *streak* sempurna antarhari, dan di Zen Mode bonus uang dimatikan sehingga Aliran murni kosmetik.
    - `ChallengeEngine` memvalidasi kelayakan tantangan terhadap modul perangkat, stok *scrap*, dan kepemilikan *Kaca Pembesar LED* (`NO_MULTIMETER`) sehingga tidak pernah memunculkan tantangan mustahil maupun memberi penalti ketika gagal.

32. **XP/Level Bengkel 1–10 & 12 Spesialisasi via `getEffectiveStats` (Fase 5 — M3)**
    - Seluruh bonus Spesialisasi disalurkan melalui `getEffectiveStats` agar tidak memunculkan angka ganda atau konflik dengan upgrade/preset kesulitan; *Tawar Menawar* mengurangi potongan tarif negosiasi (`-2%/rank`, batas bawah 5%) sekaligus memberi sinyal apresiasi pelanggan tanpa penalti.
    - Respec Spesialisasi bersifat 100% gratis selama `MORNING_PREP` agar pemain bebas bereksperimen tanpa kehilangan progres.

33. **Koleksi 69 Fragmen Kenangan & Bobot Perangkat Anti-FOMO (Fase 5 — M4)**
    - Seluruh 23 perangkat memiliki tepat 3 fragmen (69 total): non-Botched (#1), Masterwork (#2), dan Rahasia (#3 via tantangan opsional, komponen langka, atau peluang seeded dari *Kenangan Tajam*).
    - `DayScheduler.pickDeviceIdByTier` memberi bobot `1 + missingFragments` untuk perangkat yang fragmennya belum lengkap sehingga tidak ada fragmen yang terlewat permanen; hadiah kelipatan 10 fragmen membuka kaset musik (10, 30, 50) atau dekorasi toko (20, 40, 60).

34. **MusicEngine Generatif Lo-Fi Tanpa Aset Eksternal (Fase 5 — M5)**
    - Pembangkit progresi & bar (`MusicGenerator.ts`) dipisahkan murni dari lapisan Web Audio (`MusicEngine.ts`) sehingga pengetesan tangga nada dan kepadatan per layer Aliran/cuaca/jam berjalan deterministik tanpa browser audio.
    - `MusicEngine` meminjam `AudioContext` tunggal milik `SoundEngine` (tanpa membuat konteks ganda), menerapkan *ducking* halus saat dialog cerita (`0.35×`) dan SFX penting (`0.55×`), serta membuang seluruh node/interval di `dispose()`.

35. **Rekap Malam 2.0 & Simpan & Keluar Tanpa Penalti (Fase 5 — M6)**
    - `saveAndExitToTitle` mempersiapkan hari berikutnya (`proceedToNextDay`) lalu keluar langsung ke layar judul (`TITLE`) tanpa dialog konfirmasi bersalah sehingga ketika pemain menekan *Lanjut*, permainan berlanjut tepat di Persiapan Pagi berikutnya.

36. **Pelanggan Langganan, 10 Sifat Unik & 20 Mikro-Cerita (Fase 5 — M7)**
    - Pelanggan generik mempertahankan sistem `affinity` terpisah berskala `0–10`; pada `affinity 5` memberi hadiah komponen/kopi satu kali dan pada `affinity 10` memutar salah satu mikro-cerita yang belum ditonton lewat `StoryEngine` yang sama tanpa menambah flag baru.

37. **Variasi Mini-Game Tier 2–3 Ramah Aksesibilitas (Fase 5 — M8)**
    - Variasi *Solder Beruntun*, *Pin Bergeser*, dan *Gelombang Bergerak* ditentukan deterministik dari ID modul + `difficulty` di `MiniGameVariationEngine.ts`, nonaktif otomatis saat `assistMode` aktif agar pemain tetap punya opsi aksesibilitas penuh, serta memperlambat osilasi ketika `reduceMotion` menyala.

38. **Dekorasi 6 Slot, Buff Terbatas & 42 Lencana Evaluasi Data-Driven (Fase 5 — M9)**
    - Mode Dekorasi menggunakan pemilihan slot + item lewat keyboard/klik (tanpa drag bebas) dan membatasi akumulasi buff kosmetik maksimal `+10` Fokus awal serta `+10%` kesabaran agar tidak menggeser keseimbangan ekonomi.
    - Seluruh 42 lencana di `data/achievements.ts` dievaluasi oleh fungsi murni `AchievementEngine.evaluateAchievements(state)` dan dipicu otomatis pada milestone handover, elusan kucing, bongkar rongsokan, upgrade, dekorasi, respec, dan ending.

39. **Kartu Malam, Preset Kesulitan, Adaptif Transparan & New Game+ (Fase 5 — M10)**
    - Setiap pagi di Endless Mode (atau Shift Harian) ditawarkan 3 Kartu Malam opsional deterministik dengan *upside* dan *downside* seimbang; item Toko Loak ekstra kartu dibersihkan bila pilihan dibatalkan sebelum buka toko.
    - Bintang Bengkel (`starsWorkshop`) diperoleh +1 setiap sewa mingguan Endless terbayar (`day > 14 && day % 7 === 0`) dan hanya membeli hadiah kosmetik/kaset permanen.
    - New Game+ membawa Album Kenangan, Dekorasi, Kaset, Lencana, dan 50% level bengkel (`floor(level * 0.5)`), menaikkan sewa +15% per siklus, serta mengacak deterministik urutan malam non-K di `StoryEngine` sambil meringkas teks dialog agar terasa segar tanpa merusak alur K.


40. **Shift Harian 3 Malam Offline dengan Backup Save Otomatis (Fase 5 — M11)**
    - Shift Harian memakai seed deterministik penuh dari tanggal kalender lokal (`YYYYMMDD`) dan sama sekali tidak menghubungi server; jika pemain melewatkan satu atau banyak hari tidak ada *streak* yang hilang.
    - Saat pemain memulai Shift Harian dari Layar Judul, save cerita/Endless aktif dicadangkan sementara ke `korslet_kenangan_shift_backup_v1` dan dipulihkan otomatis saat Shift Harian berakhir atau keluar ke menu, sambil membawa pulang catatan skor pribadi (`dailyHistory`), lencana, dan Kenangan yang terbuka.


41. **Telemetri Lokal Opt-In, Code-Splitting & Simulasi Ekonomi 500×3 (Fase 5 — M12)**
    - Telemetri keseimbangan (`NightTelemetryEntry[]`) hanya aktif apabila pemain menyalakan opsi *Log Playtest Lokal (Opt-In)* secara sadar di Pengaturan; seluruh data hanya tersimpan lokal dan dapat dihapus atau diekspor sebagai `.json` tanpa panggilan jaringan.
    - `MorningPrepModal`, `LedgerModal`, `WorkbenchView`, dan `InspectionOverlay` dipecah sebagai lazy chunk tambahan (`React.lazy`/`Suspense`) di `src/App.tsx` agar ukuran chunk awal tetap ringkas.
    - Simulasi `scripts/simulateEconomy.ts` dijalankan via Vite SSR (`node scripts/runSimulateEconomy.mjs`) sebanyak 500 run per profil (*Pemula*, *Biasa*, *Ahli*), menghasilkan tingkat kelulusan sewa Hari 14 berturut-turut `85.4%`, `100%`, `100%` dan rasio pendapatan `ahli / biasa = 1.24x` (`<= 1.6x`) tanpa perlu merusak ekonomi utama.

---

## Keputusan Tambahan Fase 6 (v1.1)

42. **Kontrak Pluggable `MiniGameShell`, `InputAdapter` & Migrasi Save v6 → v7**
    - Seluruh 15 mini-game dibungkus seragam oleh `MiniGameShell.tsx` dengan kontrak murni (`generate`, `computeAccuracy`, varian, langkah tutorial, opsi assist, dan `requiredTools`) yang terdaftar pada `MiniGameRegistry.ts`.
    - `SAVE_VERSION` dinaikkan dari `6` menjadi `7` di `balance.ts` dengan migrasi berantai `v1..v6 -> v7` di `SaveManager.ts` untuk menyimpan `modulesSeen`, `variantsSeen`, `masteryStars`, `masteryStats`, `practiceRecords`, `varietyHistory`, `mutatorsEnabled`, `adaptiveModuleDifficulty`, `moduleConsecutiveResults`, `toolSkins`, `dailyPracticeXpDate`, `dailyPracticeXpEarned`, dan `moduleTelemetry`.

43. **Pemetaan 15 Modul ke 6 Slot Alat Meja Kerja**
    - Karena *Tool Rack* menggunakan 6 shortcut ergonomis (`1–6`: Obeng, Kuas, Multimeter, Solder, Sedot Timah, Kabel Jumper), seluruh modul baru dipetakan ke alat terdekatnya secara intuitif (`SCREWDRIVER`: Sabuk Karet & Roda Gigi; `BRUSH`: Pembersihan Lensa; `MULTIMETER`: Osiloskop, Cari Titik Mati, Baca Pita Warna, Buang Muatan, Cari Stasiun; `SOLDER`: Soldering & Kurva Panas Reflow; `DESOLDER_PUMP`: Component Swap, Pemanasan Tabung, & Pinset Rongsokan; `CABLE`: Trace Routing & Alur Arus).

44. **Jadwal Buka Modul Bertahap & Anti-Monoton (`VarietyDirector`)**
    - Hari 1–3 dibatasi hanya pada 4 modul klasik agar pemain baru tidak kewalahan oleh tutorial awal; batch 1 (`PROBE_HUNT`, `COLOR_CODE`, `FLOW_TILES`) terbuka mulai Hari 4 (atau Level >= 3), batch 2 (`BELT_PULLEY`, `GEAR_MESH`, `TUNER_DIAL`) mulai Hari 7 (atau Level >= 5), dan batch 3 (`TUBE_WARMUP`, `DISCHARGE`, `REFLOW`, `LENS_WIPE`) mulai Hari 10 (atau Level >= 7), sedangkan Endless Mode langsung membuka seluruh 14 modul meja kerja.
    - Penyeimbang `VarietyDirector` mencegah modul identik beruntun melebihi 2 kali, memastikan minimal 3 jenis dalam 5 order, memberi bobot lebih besar bagi modul yang belum pernah ditemui, dan tetap mematuhi slot komponen asli perangkat.

45. **Gagal Lunak, Mutator Aksesibel & Batas Ruang Latihan**
    - Tombol **Lewati** pada `MiniGameShell` mengunci akurasi maksimal `60` (`MINIGAME_SHELL_BALANCE.skipMaxAccuracy`) tanpa memotong reputasi atau cerita, sehingga rumus mutu `Q = clamp(0.20*C + 0.50*A + 0.30*K - P, 0, 100)` tetap patuh sepenuhnya.
    - Seluruh 6 mutator meja kerja dibatasi untuk perangkat Tier >= 2 dengan peluang `30%` dan otomatis nonaktif bila pemain menyalakan *Zen Mode*, *Assist Mode*, *Preset Santai*, atau menonaktifkan mutator secara eksplisit di Pengaturan.
    - *Ruang Latihan* menyembunyikan modul yang belum pernah terlihat di permainan utama sebagai `"???"`, memberi `0 Rupiah`, dan membatasi hadiah latihan menjadi maksimal `20 XP/hari` untuk menjaga keseimbangan level.

46. **Pinset Rongsokan (`TWEEZER_SALVAGE`) Bersifat Opsional**
    - Modul bongkar rongsokan interaktif dipasang di `JunkBinModal.tsx` lewat tombol **"Pinset (+Bonus)"** tepat di sebelah tombol instan **"Bongkar Cepat (-20m)"**. Pemain tetap bisa memilih bongkar cepat 1-klik setiap saat, sementara bermain pinset dengan akurasi >= 88% memberi +1 komponen bonus dan peluang komponen langka lebih tinggi tanpa meniadakan hasil dasar.

47. **Ekspansi Katalog 30 Perangkat & 90 Fragmen Kenangan**
    - Penambahan 7 perangkat baru melengkapi kategori optik, mekanik, audio vintage, dan tabung VFD menjadi 30 perangkat (`devices.ts`, `deviceSprites.ts`), masing-masing tetap memiliki tepat 3 fragmen Kenangan (`memories.ts`, total 90 fragmen) dan dibobot adil oleh `DayScheduler`.

---

## Keputusan Tambahan Fase 7 (v1.2)

48. **Migrasi Save `v7 -> v8` & Kompatibilitas Pintasan Klasik (Fase 7)**
    - `SAVE_VERSION` dinaikkan ke `8` di `src/data/balance.ts` dengan fungsi migrasi murni berantai `v1..v7 -> v8` di `src/engine/SaveManager.ts` untuk seluruh bidang baru (`interviewHistory`, `guessStats`, `marketState`, `vendorMissions`, `vendorAffinity`, `blueprintsUnlocked`, `craftedItems`, `craftedAlbumIds`, `displayShelf`, `activeCraftBuffIds`, `giftsGivenHistory`, `nightEventHistory`, `neighborhoodWarmth`, `radioState`, `internState`, `seasonsProgress`, `cosmeticsUnlocked`, `equippedCosmetics`, `toolLayout`, `featureTelemetry`).
    - Seluruh fitur interaktif v1.2 memiliki jalur pintas cepat klasik (`Inspeksi Cepat` berdampingan dengan `Wawancara`, `Beli Cepat` di samping `BargainGame`, tombol istirahat opsional untuk Dimas) agar tidak memaksa pemain mana pun.

49. **Wawancara Gejala, Hadiah Dugaan & `Aliran` Setengah Langkah**
    - `FlowEngine` mendukung penambahan fraksional (seperti `+0.5` saat menebak diagnosis wawancara dengan benar, menggunakan `addFlowPartial`), sekaligus membekukan timer antrean aktif (`tickPatienceQueue`) selama panel `INSPECTION` terbuka sehingga pemain dapat membaca cerita dan petunjuk gejala dengan tenang.

50. **Perakitan `Bangku Proyek` Anti-Eksploit & Pembatalan Aman**
    - `CraftBenchModal` meluncurkan 2–3 mini-game nyata melalui `<MiniGameShell isPractice={true} />` tanpa memengaruhi order perbaikan aktif. Bahan baku hanya dipotong ketika tahap perakitan terakhir selesai (`completeCraftProject`), sehingga menekan `Esc` di tengah langkah membatalkan proyek dengan aman tanpa membuang komponen.
    - Harga jual 16 cetak biru (`blueprints.ts`) disetel proporsional terhadap nilai komponennya serta dibatasi maksimal **3 slot Rak Pajangan** dan **2 penjualan/malam**, terverifikasi lewat simulasi 500×3 (`ahli/biasa = 1.23x`, bebas eksploit kas).

51. **Kejadian Malam Bebas Tabrakan & Etika Bebas FOMO**
    - `EventDirector` (`36` kejadian di `nightEvents.ts`) hanya memicu pada status `COUNTER_IDLE` (tidak pernah memotong `STORY_SCENE` maupun saat `blackoutState.active`), tidak pernah mengulang ID sama berurutan, dan membatasi seluruh efek agar kegagalan tetap lunak (`moneyDelta >= -20.000`, `focusDelta >= -10`).
    - Ketiga **Musim Gang** (7 malam masing-masing) dapat dimulai dalam urutan mana pun begitu cerita Hari 14, Endless Mode, atau NG+ tercapai, tanpa kunci kalender waktu nyata.

52. **Radio Gang & Auto-Ducking Audio Prosedural**
    - Menambahkan `radioActive` pada `MusicEngine.syncState` yang merundukkan volume musik lo-fi secara halus (`RADIO_BALANCE.musicDuckRatio = 0.28`) serta `SoundEngine.playRadioCue` untuk respons tuning 3 stasiun (`GANG_FM`, `STASIUN_HENDRA`, `FREKUENSI_K`).

53. **Kustomisasi Teknisi Kosmetik Murni & Pengurutan `toolLayout`**
    - Seluruh 24 item kosmetik dan palet warna di `cosmetics.ts` bersifat kosmetik murni (`0` bonus uang/stat tempur); susunan 6 alat pada `ToolRack.tsx` disimpan ke `toolLayout` dan disinkronkan langsung dengan shortcut keyboard `1–6` di `App.tsx`.

---

## Keputusan Tambahan Fase 8 (v1.3)

54. **Migrasi Save `v8 -> v9` & Pemisahan State Fase 8**
    - `SAVE_VERSION` dinaikkan ke `9` di `src/data/balance.ts` dengan migrasi berantai `v1..v8 -> v9` di `src/engine/SaveManager.ts` untuk `activeCommissions`, `commissionHistory`, `tapesOwned`, `activeTapeId`, `tapeGiftHistory`, `tapeTasteKnown`, `mailbox`, `lettersAlbum`, `postcardsCollected`, dan 9 counter telemetri baru pada `featureTelemetry`.
    - Pesanan Khusus memakai antrean `CommissionOrder` terpisah (`maxActiveCommissions = 2`, tawaran maksimal `1/malam` mulai Hari 5) sehingga rumus kualitas servis reguler `Q = clamp(0.20*C + 0.50*A + 0.30*K - P, 0, 100)` serta jadwal cerita utama 14 hari tetap tidak tersentuh.

55. **Matriks Komponen Pesanan Khusus Bebas Dominasi & Revisi Gratis 1×**
    - Seluruh kategori di `src/data/commissionParts.ts` (*7 casing, 7 komponen inti, 5 modul perakitan, 7 pelengkap*) diuji secara matematis pada `tests/CommissionEngine.test.ts` agar tidak ada satu opsi pun yang mendominasi penuh (*strict Pareto dominance*) seluruh 5 atribut (`DAYA`, `TAHAN`, `JELAS`, `MUDAH`, `GAYA`).
    - Seluruh 42 brief (`32 generik + 10 tokoh utama`) diverifikasi dengan solver `findAchievableSolutionForBrief` agar pasti dapat diselesaikan (`>= 4★`) di hari bukanya; hasil `<= 2★` otomatis memperoleh **1× revisi gratis** tanpa potongan kas atau komponen ulang dan penalti reputasi dibatasi maksimal `-1`.

56. **Codec `KKTAPE-` Crockford Base32 + CRC-8 & Perluasan `MusicEngine`**
    - Parameter `MixtapeParams` dikemas ke payload 8-byte (termasuk checksum CRC-8 polinomial `0x07`) lalu di-encode ke string `KKTAPE-XXXXX-XXXXX-XXX` memakai alfabet Crockford Base32 tanpa huruf membingungkan `I/L/O/U`, lengkap dengan pemeriksaan padding bit agar mutasi karakter acak ditolak bersih tanpa melempar *exception*.
    - `MusicEngine.ts` memutar trek buatan `generateTrack(params)` ketika `activeTapeId` menunjuk ke `CustomMixtape` atau pratinjau `TapeDeckModal`, menyesuaikan ketebalan vinyl crackle & wobble kaset, memutar layer gitar tambahan Mira saat dibuka, serta membersihkan seluruh node Web Audio ketika berhenti atau tutup.

57. **Kotak Surat Tanpa Tekanan & Validasi Anti-Spoiler 109 Surat**
    - Surat diantar tertunda `1–4 hari` (`MAILBOX_BALANCE`), bertahan permanen tanpa kedaluwarsa, memakai indikator titik kecil non-mendesak + tombol **"Baca semua nanti"**, dan mendukung balasan 2 nada (*Hangat* vs *Jenaka*) tanpa jawaban salah.
    - `validateLettersRegistry()` pada `src/data/letters/index.ts` memvalidasi `>= 100` surat (`109` total, `>= 10` per tokoh utama), validitas seluruh template kartu pos (`14` template di `postcardSprites.ts`), keabsahan semua `StoryFlag`, serta validitas dekode `KKTAPE-` pada kaset kiriman NPC.

58. **Hadiah Kaset Lintas Sistem & Keseimbangan Ekonomi v1.3**
    - Menghadiahkan mixtape ke pelanggan membuka interaksi khas tiap tokoh (`char_mira`: lapisan gitar akustik pada kaset, `char_hendra`: peluang segmen *Kiriman Pendengar* di Radio Gang, `char_sari` / `char_raka`: kehangatan titik gang) sekaligus mencatat selera di Journal tab *Kaset*.
    - Simulasi ekonomi `500 × 3` pada `scripts/simulateEconomy.ts` diperluas mencakup bot yang mengerjakan Pesanan Khusus mulai Hari 5, membuktikan keseimbangan pendapatan **Pemain Ahli / Pemain Biasa = 1.26x** (`<= 1.6x`) dengan kelulusan sewa Hari 14 berturut-turut `92.6%`, `100%`, `100%`.

59. **Save `v10` Berantai (`v1..v9 -> v10`) & Prinsip Anti-Dark-Pattern Fase 9**
    - `SAVE_VERSION` dinaikkan ke `10` di `src/data/balance.ts` dengan migrasi berantai `v1..v9 -> v10` di `src/engine/SaveManager.ts` untuk `heirlooms`, `activeHeirloomIds`, `heirloomVaultIds`, `etalaseHeirloomIds`, `heirloomStageDoneMorningDay`, `scenarioRecords`, `unlockedScenarioChapters`, `activeScenarioRunId`, `personalRecords`, `ghostIndex`, `ghostSettings`, `closingRitualEnabled`, `lastClosingLines`, dan 5 counter baru pada `featureTelemetry`.
    - `docs/DESIGN_PRINCIPLES.md` diperluas dengan Seksi 6 (*Aturan Etika Fase 9*): tidak ada hukuman bila Pusaka ditunda, mode *Malam Lain* diisolasi penuh dari save cerita, Hantu Rekor murni visual tanpa keuntungan uang/FOMO, dan *Penutup Malam* dapat dilewati kapan saja.

60. **Penyimpanan Terpisah Hantu Rekor (`<= 4 KB/run`, `<= 600 KB` Total, LRU Non-Destruktif)**
    - Rekaman kursor 20 Hz + event diskret di-encode memakai delta-encoding, RLE statis, serta checksum FNV-1a (`KKG1:`) dengan pemangkasan sampel `MOVE` deterministik bila melebihi `4.096 byte` (`GhostEngine.ts`), dan disimpan terpisah di `localStorage['korslet_kenangan_ghosts_v1']` (`GhostStorage.ts`) sehingga ukuran berkas save utama tidak membengkak.
    - Pemangkasan LRU (cap `200` rekaman / `600 KB`) memprioritaskan penghapusan entri `LAST` dan selalu menjaga rekaman `BEST` pribadi, serta menolak `1.050+` input fuzz rusak tanpa exception.

61. **Isolasi Sandbox *Malam Lain* & Validasi Kurva Bintang 24 Skenario**
    - Saat `activeScenarioRunId` aktif, `saveStateToLocalStorage()` dan `saveFilePersistStorage.setItem()` otomatis menahan penulisan ke save utama dan memulihkan cadangan save cerita (`korslet_kenangan_scenario_backup_v1`) saat selesai/batal, hanya menyinkronkan `scenarioRecords`, bab terbuka, lencana, dan hadiah kosmetik.
    - Seluruh **24 skenario** across 4 bab diverifikasi oleh `simulateScenarioBotRates` agar `biasa >= 80% 1★`, `biasa >= 40% 2★`, `ahli >= 40% 3★`, dan `pemula < 10% 3★`.

62. **Restorasi Pusaka Multi-Malam Tanpa Eksploit Ekonomi**
    - Tiap tahap Pusaka memiliki biaya bahan kecil dan hanya dapat dikerjakan 1 tahap per sore (`-10` Fokus awal malam, gratis di Zen Mode) atau saat konter sepi (`30` menit jam malam), dengan **1× ulang gratis per malam** (`retriedStagesTonight` direset tiap pagi) untuk memperbaiki skor tahap tanpa mengulang biaya bahan.
    - Hadiah utama berupa pameran permanen di **Etalase Konter**, fragmen cerita asal-usul, surat terima kasih pemilik lama, dekorasi/kaset/skin, serta bonus Fokus awal dibatasi maksimal **`+10` total** (`HEIRLOOM_BALANCE.maxPassiveFocusBonusTotal`), menjaga rasio pendapatan simulasi Ahli/Biasa tetap `1.26x`.

63. **Rebrand Identitas ke *Midnight Solder* dengan Kompatibilitas Save Penuh**
    - Nama aplikasi di UI (`i18n/id.ts`, `App.tsx`, `index.html`), dialog konter, peta gang, adegan ending (`EndingScene.tsx`, `EndingEngine.ts`, `endings.ts`), nama unduhan (`midnight-solder-*.json`), telemetri (`app: 'Midnight Solder'`), `package.json`, `dev.bat`, dan seluruh dokumentasi aktif diganti menjadi **Midnight Solder** (*Bengkel Jam Malam*).
    - Kunci `localStorage` internal (`STORAGE_KEY = 'korslet_kenangan_save_v1'`, `korslet_kenangan_ghosts_v1`, serta kunci cadangan Shift/Scenario) beserta prefiks kode berbagi offline (`KKTAPE-`, `KKG1:`, `KK-`) sengaja dipertahankan agar save lama pemain tidak hilang, dan `GhostStorage.importGhostArtifactJson` menerima header baru `'MIDNIGHT_SOLDER_GHOST_FILE'` maupun format lama `'KORSLET_GHOST_FILE'`.

---

## Keputusan Tambahan Fase 10 (v1.5)

64. **Migrasi Kunci Penyimpanan `midnight_solder_*`, Prefiks Baru (`MSTAPE-` / `MS-` / `MSG1:`) & Save `v11` Ber-Checksum**
    - Kunci `localStorage` bermigrasi sekali dari `korslet_kenangan_*` ke `midnight_solder_save_v1`, `midnight_solder_ghosts_v1`, `midnight_solder_shift_backup_v1`, `midnight_solder_scenario_backup_v1`, serta `midnight_solder_backups_v1` sambil tetap mempertahankan salinan kunci lama agar aman dari rollback dan tetap mengimpor format lama (`KKTAPE-`, `KK-`, `KKG1:`, `KORSLET_GHOST_FILE`).
    - `SAVE_VERSION` dinaikkan ke `11` (`SaveManager.ts`) dengan checksum integritas (`checksum`), rotasi cadangan otomatis `<= 3` slot (`BACKUP_SLOTS_STORAGE_KEY`), serta **Mode Aman (`SafeModeModal`)** bila save korup.

65. **Penghubung Antar-Sistem via `AmbienceEngine`, `TargetEngine` & `FeatureUnlockEngine`**
    - `AmbienceEngine` membatasi kontribusi tiap sumber (*dekorasi, keselarasan 6 tema, kaset×cuaca/jam, Baut, Kehangatan Gang, Etalase Pusaka, kebersihan, Aliran, Rak Pajangan*) agar tidak satu pun faktor dapat mencapai *Legendaris* (`90+`) sendirian, dengan batas bonus tip `<= +12%` dan kesabaran `<= +10%`.
    - `TargetEngine` menyediakan 42 Target Malam lunak (3 dari 6 ditawarkan, tanpa kedaluwarsa/penalti) yang menyumbang ke **7 Gelar Tangga Teknisi**, sedangkan `FeatureUnlockEngine` mengungkapkan menu secara bertahap agar Hari 1 tetap bersih sambil memberi opsi *Tampilkan Semua Fitur* di Pengaturan.

66. **Kedalaman Mini-Game: Penguasaan 1–5, 36+6 Teknik, Momentum, Gas Terus & Feel Lab**
    - Setiap modul memiliki Peringkat Penguasaan `1–5`, 3 Teknik ber-trade-off (tervalidasi otomatis tanpa teknik dominan mutlak), serta **6 Teknik Warisan** (`workshopStyles.ts`) yang hanya terbuka bila Pusaka terkait selesai bermutu `ISTIMEWA`.
    - **Momentum** (`1.0× -> 1.3×`) hanya mereset antar-perangkat, dan **Gas Terus** memberi ronde bonus sukarela `<= 10 detik` pada akurasi `>= 90` tanpa penalti bila gagal; seluruh parameter visual/audio 17 modul diaudit melalui `?feel=1` (`FeelLabPage.tsx`) dan `data/feelPresets.ts`.

67. **4 Gaya Bengkel Seimbang, Loadout Alat (2 Slot + Patina) & Tren Pasar 7 Hari**
    - Seluruh 4 **Gaya Bengkel** (*Montir Cepat, Penyelaras, Restorator, Pengrajin*) & 13 Modifikasi Alat mengalir melalui `UpgradeEngine.getEffectiveStats` agar tidak terjadi duplikasi logika. Simulasi 200×4 run membuktikan sebaran pendapatan antargaya hanya **`1.02×` (~2,0%)**, jauh di bawah batas `<= 15%`.
    - Koran Morning Prep menampilkan sparkline tren 7 hari (`MarketTrendEngine`) dan Patina alat (*Kilap Baru* -> *Pusaka Meja Kerja* pada `120+` pemakaian) bersama custom tool names di `ToolRack.tsx`.

68. **QoL Veteran Berintegritas: Kecepatan `1×/1.5×/2×`, Hotkey & Auto-Complete Tier 1 ★5**
    - `settings.gameSpeed` (`1 | 1.5 | 2`) hanya mempercepat jam dan antrean di Konter (`COUNTER`), menjaga seluruh mini-game di `WORKBENCH` tetap `1×`.
    - `AutoCompleteEngine` hanya aktif bila dinyalakan pemain pada order **Tier 1** non-cerita dan non-garansi yang semua modulnya sudah **Peringkat Penguasaan 5**, membatasi hasil pada `0.95×` rata-rata 10 percobaan (`65–94%`), `0.5×` XP, `0` Penguasaan, dan `0` Momentum.

69. **Code Splitting DAG & Batas Cache Memori (`docs/PERFORMANCE.md`)**
    - Penghapusan impor `MiniGameRegistry` dari `useGameStore.ts` dan pemecahan `vite.config.ts` (`vendor-react`, `vendor-icons`, `data-dialogue`, `data-letters`, `data-world`, `store-state`, `minigames-ui`) menghasilkan `dist/` `1.83 MB` tanpa warning chunk `> 500 kB` atau circular chunk, disertai batas LRU `256` entri di `SpriteFactory.ts`.

---

## Keputusan Tambahan Fase 11 — Gelombang 1 (v1.6-wip)

70. **Kontrak `AnyMiniGameDefinition` & `MiniGameShell` Generik Tanpa `any`**
    - Untuk menghilangkan ke-7 `eslint-disable @typescript-eslint/no-explicit-any` di `MiniGameRegistry.ts`, `MiniGameShell.tsx`, dan `PracticeRoomModal.tsx` sambil tetap mendukung komponen modul ber-`ComponentClass` ketat React, `src/components/minigames/core/types.ts` mendefinisikan `AnyMiniGameDefinition = MiniGameDefinition<unknown, never>` khusus di registry, sementara `MiniGameShell<TInstance, TRawInput>` dibuat generik agar pemanggilan langsung dengan definisi modul konkret (`SolderingMiniGameDef`, `TweezerSalvageMiniGameDef`, dll.) tetap type-safe tanpa cast `any`.

71. **Karantina Save Rusak & Guard Anti-Overwrite di `saveFilePersistStorage`**
    - Ketika `STORAGE_KEY` gagal divalidasi saat store Zustand terhidrasi, `SaveManager` mengaktifkan guard modul (`isCorruptSaveOverwriteBlocked()`) dan menyalin muatan mentah ke `CORRUPT_SAVE_QUARANTINE_KEY` (`midnight_solder_corrupt_quarantine_v1`) sehingga `saveFilePersistStorage.setItem` maupun `saveStateToLocalStorage` tidak pernah menimpa save korup akibat mutasi setting/UI sampai pemain memulihkan slot backup, mengimpor JSON baru, atau memilih *Mulai Baru*.
    - Jika `STORAGE_KEY` berisi versi skema lama (`originalVersion < SAVE_VERSION`), `saveFilePersistStorage.getItem` otomatis mencatat slot backup `Pre-Migrasi` sebelum mengembalikan state termigrasi. Seluruh modal global dan rute dev (`?feel=1`, `?gallery=1`) juga dibungkus `ViewErrorBoundary` mandiri.

72. **Caching Offscreen 3 Gradien `RainCanvas.tsx`**
    - `RainCanvas.tsx` membekukan `backdrop`, `neonGlow`, dan `fogOverlay` + 52 titik embun ke buffer offscreen (`buildRainStaticLayers`) yang hanya diregenerasi pada inisialisasi dan event `resize`, serta memprakomputasi `Drop.strokeStyle` agar render loop bebas dari `createRadialGradient` maupun alokasi string `rgba(...)` per rintik hujan per frame.

73. **Perbaikan Ambang Level Perk Rank-6 & Sinergi Reaksi Rak Pajangan/Aliran/Musim**
    - Audit batas level (`XP_LEVEL_BALANCE.maxLevel = 10`) menemukan seluruh perk Rank-6 pada 4 Gaya Bengkel (`mc_6`, `py_6`, `rs_6`, `pg_6`) sebelumnya mensyaratkan `minLevel: 11` sehingga tidak pernah bisa dibuka; seluruhnya diperbaiki menjadi `minLevel: 10` dan divalidasi oleh `validateWorkshopStylesData()`.
    - `ReactionsEngine` kini membaca keberadaan Rak Pajangan (`CRAFT_SHELF`), Aliran `>= 3` (`HIGH_FLOW`), dan Musim Gang aktif (`SEASON_ACTIVE`) dengan `+18` dialog baru (`156 -> 174`), menjaga 100% keterikatan organik antar sistem.

74. **Save `v12`: Shift Mingguan (`MSW-`) & 14 Easter Egg *Rahasia Gang* (`WeeklyShift`, `EasterEggEngine`)**
    - `SAVE_VERSION` dinaikkan ke `12` (`SaveManager.ts`) untuk menyimpan `weeklyHistory` (`<= 20` entri) dan `easterEggsFound` (`<= 14`), dengan migrasi berantai aman `v1..v11 -> v12`.
    - *Shift Mingguan* memakai ulang mekanik isolasi `SHIFT_BACKUP_KEY` milik Shift Harian lewat mode `'WEEKLY'`, kunci kalender lokal ISO `YYYYWww`, 4 tema mingguan deterministik, kode berbagi offline `MSW-YYYYWww-SKOR`, serta `+10` Poin Tangga per selesai 3 malam tanpa penalti absen.
    - *Rahasia Gang* (`14` item di `data/easterEggs.ts`) memicu hadiah kecil organik (`+5` Poin Tangga/item, cap `+70`) lewat aksi alami di Layar Judul, Baut, 5 tokoh utama, Radio, Rak Alat, Mixtape, Pasar Loak, dan Kotak Surat, dengan 6 lencana baru (`130 -> 136` total).

75. **Telemetri Lokal `v1.6.0`, Pelestarian Sandbox Lintas Mode & Sentralisasi UI (`skipAnimations` + `i18n/id.ts`)**
    - `TelemetryEngine.serializeTelemetryLogs` (`v1.6.0`) mengekspor `moduleTelemetrySummary` (jumlah percobaan, gagal, lewati, assist, flawless, serta durasi rata-rata per modul) bersama jumlah Shift Mingguan dan Rahasia Gang secara murni lokal (`anonymousLocalOnly: true`).
    - Penyelesaian atau pembatalan *Malam Lain* (`finishScenarioRun` / `abortScenarioRun`) menjaga `dailyHistory`, `weeklyHistory`, `easterEggsFound`, dan `ladderPoints` tetap utuh saat memulihkan save cerita utama dari `SCENARIO_BACKUP_KEY`.
    - `settings.skipAnimations` diterapkan seragam di level CSS (`.skip-animations`), `LedgerModal`, serta `ClosingRitualOverlay`, sementara pengamanan `[role="dialog"]`/`<select>` pada handler keyboard global `App.tsx` mencegah konflik pintasan saat pemain berada di modal atau menu dropdown.

---

## Keputusan Fase 12 — Misteri, Rivalitas & Pameran (v1.7)

76. **Skema Save `v13`, Isolasi Rival Bang Jarot (`isMainCast: false`), & Titik Peta Gang Ke-9 (`bengkel_jarot`)**
    - `SAVE_VERSION` dinaikkan dari `12` ke `13` (`src/data/balance.ts`, `src/engine/SaveManager.ts`) untuk menyimpan `activeCases`, `casesSolved`, `detectiveXp`/`detectiveRank`, `lastCaseOfferDay`, `rivalState`, `exhibitionState`, `photoAlbum` (metadata saja <= 60 entri; gambar disimpan terpisah di `PHOTO_STORAGE_KEY` / IndexedDB ber-LRU), `skyEventsSeen`/`activeSkyEventId`/`lastSkyEventDay`, `brewState`, serta `bautEvolution`, dengan migrasi berantai aman `v1..v12 -> v13`.
    - Tokoh rival **"Bang Jarot"** (`char_jarot`) diset `isMainCast: false` dengan status mini-arc dan afinitas mandiri pada `rivalState` serta `STORY_FLAGS` baru, sehingga `EndingEngine.evaluateEnding` (yang menghitung `isMainCast && arcStage >= 3`) tetap identik terhadap ketiga ending cerita utama 14 hari.
    - `bengkel_jarot` (*Bengkel Kilat Bang Jarot*) ditambahkan langsung sebagai titik ke-9 pada `GangSpotId` dan `GANG_SPOTS` (`45` total kehangatan maksimal), terhubung ke `NeighborhoodEngine` (`composeNeighborhoodEpilogueLine`) dan `NeighborhoodMapModal`.

77. **Model Solver Kendala Kasus Misteri (`CaseEngine.solveCaseConstraints`)**
    - Setiap `MysteryCaseSpec` menggunakan relasi eksplisit per kartu bukti (`supportsIds`, `weakensIds`, `eliminatesIds` dengan penanda ikon + teks agar aksesibel buta warna). Solver memastikan: (a) hanya tepat 1 hipotesis tersisa setelah eliminasi seluruh bukti, (b) bukti non-pengecoh tidak boleh mencoret atau melemahkan solusi benar, (c) satu kartu bukti tunggal tidak boleh langsung mengeliminasi seluruh kandidat salah sekaligus, dan (d) teks gejala maupun kartu tidak membocorkan label jawaban secara harfiah.
    - Bila pemain gagal pada puzzle Skema Lusuh, `investigateCaseWithTool` menghasilkan bukti `FUZZY` sebagai kegagalan lunak, dan pemain selalu dapat memilih jalur *Trial & Error* kapan saja tanpa penalti reputasi maupun kehilangan progres cerita.

78. **Rubber-Banding Adaptif Lomba Servis Bang Jarot (`85–105%`) & Hadiah Kalah Terhormat (`RivalEngine.ts`)**
    - Kinerja hantu sintetis Bang Jarot menskalakan keahliannya mengikuti rata-rata 10 order terakhir pemain (`recentPlayerQ`) pada rentang `85–105%` dengan penyeimbang lembut agar simulasi 1.000 lomba (`simulateRivalMatchSeries`) menjaga peluang menang pemula `25–45%`, biasa `40–60%`, dan ahli `55–75%` tanpa rentetan kalah/menang ekstrem. Lomba selalu gratis tanpa taruhan uang, dan kekalahan tetap memberikan Teknik uji coba `"Saran dari Jarot"` 1 hari + XP.

79. **Penyimpanan Gambar Foto Terpisah (`PhotoStorage.ts`) & Ekonomi Non-Eksploit Pameran Gang (`ExhibitionEngine.ts`)**
    - Metadata ringan foto (`<= 60` entri) tinggal di `GameState.photoAlbum`, sedangkan payload data URL disimpan di `PHOTO_STORAGE_KEY` (`midnight_solder_photos_v1`) + cerminan IndexedDB dengan mekanisme pemangkasan LRU yang melindungi foto berflag `featuredInExhibition` serta penanganan aman `QuotaExceededError`. Pameran Gang memberi Pita, XP, Poin Tangga, Kenangan, dan Kehangatan Gang (tanpa imbalan uang tunai besar) agar tidak menjadi eksploit ekonomi.

80. **Pemisahan Registri `BREW` (`REGISTERED_MINI_GAME_TYPES` vs `ALL_WORKBENCH_MODULE_TYPES`) & Audit `18` Feel Presets**
    - Modul ke-18 `BREW` (*Ritual Seduh*) memakai penuh kontrak `MiniGameDefinition`, `InputAdapter`, `MiniGameShell`, `MasteryEngine`, `PracticeRoomModal`, dan `FEEL_PRESETS_BY_MODULE` (`validateFeelPresetsRegistry` diperbarui ke `18` modul), tetapi sengaja tidak dimasukkan ke `ALL_WORKBENCH_MODULE_TYPES` agar `VarietyDirector` tidak pernah menugaskan seduh kopi untuk memperbaiki perangkat elektronik pelanggan.

81. **Peristiwa Langit Ramah Fotosensitif (`SkyEventEngine.ts`) & Baut Berkembang Bebas Hukuman (`CatEngine.ts`, `bautEvolution.ts`)**
    - Ke-8 *Peristiwa Langit* tampil lembut sebagai lapisan jendela ber-alpha stabil di `CounterSceneCanvas.tsx` (selama 12–20 malam antarkejadian, melewati Hari 14) tanpa kilatan berfrekuensi tinggi, sedangkan *Baut Berkembang* memakai hitungan interaksi positif (*pet*, kostum, trik `1×/malam`, dan kunjungan anak kucing *Kecil* kosmetik) dengan larangan keras metrik lapar, sakit, ataupun kematian.

82. **Integrasi M11: +36 Lencana (`172`), +12 Teknik Modul Lanjutan (`48`), & Telemetri Lokal `v1.7.0`**
    - Seluruh 6 modul lanjutan (`REFLOW`, `TWEEZER_SALVAGE`, `LENS_WIPE`, `RUST_SCRUB`, `COIL_WINDING`, `BREW`) masing-masing memperoleh 2 Teknik seimbang (`TECHNIQUES_CATALOG` `36 -> 48`, bebas dominasi matematis); `seduhan_cermat` kini ikut memperkuat `buildBrewBuffEffect`; `ACHIEVEMENTS` bertambah 36 lencana (`136 -> 172`); dan `TelemetryEngine.serializeTelemetryLogs` (`v1.7.0`) mengekspor `fase12Summary` secara 100% lokal opt-in.

---

## Keputusan Fase 13 — Siang Hari, Tata Ruang, Ujian & Jam Hantu (v1.8)

83. **Skema Save `v14`, Migrasi Berantai & Konverter Denah Otomatis (`SaveManager.ts`, `LayoutEngine.ts`)**
    - `SAVE_VERSION` dinaikkan dari `13` ke `14` untuk menyimpan `dayPhase`, `layout`, `examState`, serta `nightGuestState` beserta tiga opsi Pengaturan baru (`showDaytime`, `noSupernatural`, `examFriendlyMode`). Migrasi `v1..v13 -> v14` otomatis memetakan dekorasi, Etalase, Tape Deck, sudut kopi, serta Kucing Baut lama menjadi penempatan denah sah bebas bentrok di `RUANG_DEPAN` dengan penjaga konektivitas BFS dan mencatat slot backup `Pre-Migrasi`.

84. **Validasi Denah Grid Multi-Zona, 14 Sinergi Berbatas & Kode `MSROOM-` (`LayoutEngine.ts`)**
    - Grid 4 ruangan (`RUANG_DEPAN` 10×6, `RUANG_BELAKANG` 8×5, `GUDANG` 6×4, `LOTENG` 6×4) memvalidasi jalur bebas halangan BFS dari pintu menuju konter dan meja kerja, rotasi `0°/90°`, `Undo/Redo`, *Susun Otomatis*, 3 slot simpanan, serta format kode impor/ekspor `MSROOM-1-` teruji fuzz 1.000 input. Seluruh 14 aturan sinergi berbatas keras di `LAYOUT_BALANCE` sehingga simulasi 5.000 tata letak acak membuktikan tidak ada tata letak tunggal mendominasi ekstrem.

85. **Fase Siang *Keliling Gang* Opsional & Pembatasan Kas Harian (`DayPhaseEngine.ts`, `dayEvents.ts`)**
    - `DAY_PHASE` ditempatkan sebelum `MORNING_PREP` mulai Hari 2+ dengan tombol bypassed instan *"Langsung ke Sore"* dan togel `showDaytime: false` yang menjaga seluruh cerita utama 14 hari + 3 ending 100% utuh bila dilewati. Mengunjungi 9 simpul tidak mengonsumsi slot, slot harian (`4..6`) reset tiap pagi tanpa penalti, pengantaran `DELIVER_ORDER` memangkas antrean malam lewat `DayScheduler`, serta pendapatan siang dibatasi ketat (`DAY_PHASE_BALANCE.dailyEarningsCap`) agar tidak menggantikan perbaikan malam atau Pasar Loak.

86. **Modul Pluggable Ke-19 `SCAVENGE` (*Cari di Tumpukan*) & Registri 19 Modul**
    - `SCAVENGE` mengimplementasikan penuh kontrak `MiniGameDefinition`, `InputAdapter`, `MiniGameShell`, 3 Teknik seimbang + varian rahasia `JEJAK_TERTIMBUN`, dan preset feel ke-19 (`FEEL_PRESETS_BY_MODULE`), dipetakan khusus untuk aktivitas *Cari di Tumpukan* (`TUMPUKAN_KARDUS`, `GOT_KERING`, `LACI_KIOS`) di Fase Siang tanpa mengganggu komposisi modul elektronik malam `ALL_WORKBENCH_MODULE_TYPES`.

87. **Ujian Sertifikasi Teknisi, Pak Haji Teguh & Keadilan Kalibrasi (`ExamEngine.ts`, `teguh.ts`, `teguhComments.ts`)**
    - Kelima jenjang ujian (`DASAR` Lv 3 s.d. `MASTER` Lv 10) memakai `fixedSeed`, bobot nilai `65%` akurasi / `20%` kebersihan / `15%` efisiensi, tanpa biaya masuk maupun batas percobaan, serta opsi *"Ujian Ramah"* (`×0.88` + toleransi Assist). Penguji *Pak Haji Teguh* memakai `isMainCast: false` dengan 2 babak mini-arc, `84` komentar ber-anti-ulang, 5 surat resmi, dan piagam pajangan denah.

88. **Jam Hantu Pukul `02:00`, 10 Mutator Halus & Filter Teks `noSupernatural` (`NightGuestEngine.ts`, `nightGuests.ts`)**
    - Tamu pukul `02:00` (`clockMinutes >= 300`) muncul langka tiap `10–14` malam setelah Hari 8 saat hujan dan Suasana `>= Hangat`, menghindari Malam Minggu maupun malam arc penuh (`Hari 14`, malam ganda, malam `char_k`). Ke-10 tokoh masing-masing membawa 1 dari 10 mutator aman aksesibilitas/fotosensitif (nonaktif otomatis bila Assist/Zen aktif) serta dua set narasi lengkap dengan validator otomatis `SUPERNATURAL_FORBIDDEN_REGEX` menjamin **0 istilah supranatural/mistis** ketika `noSupernatural: true`.

89. **Integrasi Buku Teknisi (+4 Tab), Rekap Malam, +36 Lencana (`208`) & Telemetri `v1.8.0`**
    - Buku Teknisi (`B`) menambahkan 4 tab terintegrasi (*Siang*, *Denah*, *Sertifikasi*, *Seberang*), `LedgerModal` merangkum aktivitas Fase 13 & teaser besok, `ACHIEVEMENTS` bertambah 36 lencana (`172 -> 208`), `EASTER_EGGS_CATALOG` bertambah 3 item (`14 -> 17`), dan `TelemetryEngine` (`v1.8.0`) menambahkan `fase13Summary` secara lokal anonim.

---

## Keputusan Fase 14 — Perombakan Tata Letak UI & Pengembangan Fitur (v1.9)

90. **Kebijakan "Rapikan UI Dulu, Baru Tambah Fitur" & Kejujuran Pengukuran Browser (`docs/UI_AUDIT.md`, `docs/PLAN.md`)**
    - Perombakan sistem desain, `AppShell` (`16:9` + `3` kepadatan *Nyaman/Standar/Ringkas*), pustaka `src/ui/kit/`, perombakan HUD 3-zona + `MiniGameShell` (`useModalFocusTrap`), serta penyederhanaan Buku Teknisi (`2` tingkat + `Ctrl+K`) & Meja Pagi dikunci pada `M1–M6` sebelum menambahkan *Laboratorium Riset*, *Festival Gang*, dan *Kelas Malam* pada `M7–M12`.
    - Karena `package.json` tidak menyertakan `playwright`/`puppeteer` dan lingkungan sandbox memblokir spawn server preview eksternal via `Start-Process`, audit baseline memakai pengukuran kode statis nyata (`85` berkas, `3.061` hex, `39` wild z-index, `507` mikro-teks `< 12px`, `677` px mentah) + test Vitest otomatis + prosedur verifikasi browser manual berurutan pada `1280×720` s.d. `2560×1080` & skala teks `100–150%` (tanpa mengklaim tangkapan layar atau FPS yang tidak diukur).
91. **Skema Save `v15` & Migrasi Berantai `v1..v14 -> v15` (`SaveManager.ts`, `types/game.ts`, `balance.ts`)**
    - `SAVE_VERSION` dinaikkan dari `14` ke `15` untuk menampung preferensi UI (`uiDensity`, `uiScale`, `hudPins` maks `6`, `recentDestinations`, `quickJumpHistory`) beserta state runtime Fase 14 (`researchState`, `festivalState`, `classState`), `FEATURE_UNLOCK_RULES` baru (`RESEARCH_LAB`, `NIGHT_CLASS`, `GANG_FESTIVALS`), serta konstanta penyeimbang `UI_LAYOUT_BALANCE`, `RESEARCH_BALANCE`, `FESTIVAL_BALANCE`, dan `NIGHT_CLASS_BALANCE`. Migrasi `v14 -> v15` menjaga kompatibilitas penuh seluruh save lama dan meng-clamp `uiScale` (`0.9–1.5`) serta `hudPins` (`<= 6`) secara aman.
92. **Token Desain Terpusat, `AppShell` 16:9 & Uji Kontrak UI Ketat (`src/ui/tokens.ts`, `AppShell.tsx`, `DesignTokensAndUiContract.test.ts`)**
    - Seluruh warna permukaan & status UI terhubung langsung ke `OFFICIAL_RAMPS` dengan pasangan teks bahaya `#FF9D8F` di atas `#3E1B18` agar setiap pasangan semantik memenuhi WCAG AA `>= 4.5:1` secara matematis disertai simbol tekstual (`[i]`, `[✓]`, `[!]`, `[×]`, `[○]`).
    - `AppShell` menyediakan kerangka panggung `16:9` terpusat aman ultrawide (`2560×1080`), 3 mode kepadatan (`NYAMAN` min `40px`, `STANDAR` `36px`, `RINGKAS` `32px`), variabel CSS reaktif, serta test lint otomatis melarang hex warna, ukuran `px`, dan `z-index` mentah di `src/ui/**` (kecuali `tokens.ts`).
93. **Pustaka 17 Komponen `src/ui/kit/`, Batas Tumpukan `2/3` & Rute Galeri `?ui=1` (`docs/UI_GUIDE.md`)**
    - Seluruh dialog & kontrol standar menyatu pada `Panel`, `Button`, `Toggle`, `Slider`, `Tab`, `Modal` (`MAX_MODAL_STACK = 2`, wajib `useModalFocusTrap`), `Toast` (`MAX_TOAST_VISIBLE = 3`, jeda timer saat hover/fokus), `Tooltip` (hover + fokus keyboard), `ProgressBar`, `Badge` (`[i]/[✓]/[!]/[×]/[○]`), `EmptyState`, `ErrorState`, `LoadingState`, `ListItem`, `Card`, `DialogBox`, dan `KeyHint`. Seluruh 17 komponen mematuhi larangan zero hex/px/z mentah dan dipamerkan interaktif di rute `?ui=1` (`UiGalleryPage`).
94. **HUD 3-Zona + Pin HUD Maks 6 + Tray Status & Perbaikan Trap Fokus `MiniGameShell` (`TopBarHUD.tsx`, `MiniGameShell.tsx`, `hudPins.ts`)**
    - `TopBarHUD` dipecah menjadi 3 zona tetap agar tidak kehilangan label pada viewport `1280×720`: Info Utama (Hari/Cuaca/Kas/Rep/Jam/Fokus minimal `14 px` HUD), **HUD Pin** (`resolveHudPins`/`toggleHudPin` maks `6` tombol cepat yang dapat diatur pemain), serta Aksi Cepat + **Tray Status** untuk informasi sekunder (*Aliran*, *Suasana*, *Kaset*, *Kartu Malam*, *Zen Mode*).
    - `MiniGameShell.tsx` sekarang mengikat `useModalFocusTrap` secara penuh pada kontainer dialognya, menghapus seluruh `text-[<12px]`, dan menstandardisasi target sentuh tombol kontrol `>= 32×32 px` serta bilah `KeyHint` 1 baris pada Konter & Meja Kerja.
95. **Navigasi 2-Tingkat Buku Teknisi + Lompat Cepat `Ctrl+K`, Meja Pagi & Papan Pintasan `?` (`QuickJumpPalette.tsx`, `ShortcutHelpModal.tsx`, `MorningPrepModal.tsx`)**
    - `TechnicianBookModal` kini menyusun bab ke 4 kelompok induk (*Ringkas & Target*, *Warga & Gang*, *Koleksi & Karya*, *Ujian, Mode & Rekor*) + sub-tab terarah, didukung palet pencarian instan `Ctrl+K` (`QuickJumpPalette`, `stackLevel: 2`) dan riwayat tujuan terakhir (`recentDestinations`, `quickJumpHistory`).
    - `MorningPrepModal` (*Meja Pagi*) dirombak menjadi 3 tab ringkas dengan 1 tombol aksi primer *"SAKELAR: BUKA TOKO"* di bagian atas, `AudioControls` menambah pratinjau langsung UI + tombol *"Kembalikan Default"* per kategori (`GAMEPLAY`, `AUDIO`, `ACCESSIBILITY`), & `?` membuka `ShortcutHelpModal` kontekstual per fase.

96. **Standarisasi Modal Sekunder, Penutupan Celah Focus-Trap & Uji Pseudolokalisasi `+40%` (`ClosingRitualOverlay.tsx`, `src/ui/pseudoloc.ts`)**
    - Menutup celah focus-trap terakhir pada `ClosingRitualOverlay.tsx` via `useModalFocusTrap`, mengganti `z-[...]` liar pada overlay sistem/cerita (`SafeModeModal`, `NightEventModal`, `StorySceneOverlay`, `TutorialOverlay`) menjadi `Z_LAYERS`, dan menyatukan tombol/tipografi modal sekunder (`PhotoModeModal`, `ExhibitionModal`, `LayoutEditorModal`, `EvidenceBoardModal`, `ExamModal`, `OtherNightsModal`, `TapeDeckModal`, `EndingScene`, `DayPhaseView`, `ViewErrorBoundary`) ke kelas `--ms-*` (`MISSING_TRAP = 0`).
    - Menambahkan utilitas murni `pseudolocalizeText(input, 0.4)` (`src/ui/pseudoloc.ts`) beserta kontrak batas panjang teks di `tests/DesignTokensAndUiContract.test.ts` tanpa mengubah isi cerita atau mekanik mini-game.

97. **Laboratorium Riset Bercabang Eksklusif & Batas Keras `+20%` (`src/data/research.ts`, `src/engine/ResearchEngine.ts`)**
    - Merancang **45 simpul** (`9` simpul × `5` cabang: *Presisi*, *Diagnostik*, *Sumber & Suku Cadang*, *Ergonomi Meja*, *Komunitas & Arsip*) dalam struktur DAG 6 tingkat berpasangan eksklusif pada tingkat genap (`t2`, `t4`, `t6`) dengan prasyarat `ANY` pada simpul penggabung (`t3`, `t5`) sehingga pemain dapat melanjutkan cabang tanpa jalan buntu sekaligus bebas menukar jalur lewat **Riset Ulang gratis `1×/hari`** (tanpa menghilangkan Skema & penemuan *"Eureka!"* yang sudah didapat).
    - Menyematkan pembatasan keras `RESEARCH_BALANCE.maxStatContributionCap = 0.2` (`+20%`) di `aggregateResearchEffects` dan `UpgradeEngine.getEffectiveStats`, sehingga seluruh sumber pasif tetap terkendali dan tidak mendominasi cabang lain.

98. **Antarmuka Papan Riset Pan/Zoom, Eksperimen Kecil & Mini-Arc Bu Dokter Laras (`ResearchBoardModal.tsx`, `larasSprites.ts`, `laras.ts`)**
    - Membangun `ResearchBoardModal.tsx` di atas pustaka `src/ui/kit/` dengan 0 hex/px/z mentah, mendukung geser (`Panah`/drag) dan zoom (`+`/`-`/`0`), inspektor simpul berpasangan, pratinjau *Skema SVG*, arsip *125 Eureka!*, serta peluncuran *Eksperimen Kecil* ke `MiniGameShell` secara eksklusif (hanya 1 dialog fokus aktif pada satu waktu).
    - Menambahkan tokoh sekunder opsional **Bu Dokter Laras** (`char_laras`, sprite `48×64`, potret `64×64` × 3 ekspresi tervalidasi di `SpriteFactory.test.ts`) dengan mini-arc 3 babak di `src/data/dialogue/laras.ts` yang menyinkronkan flag `LARAS_*` tanpa menyentuh alur cerita 14 hari.

99. **Siklus Festival Gang Inklusif, Papan Gotong Royong Anti-Bersalah & Tugu Lampu Gang (`FestivalEngine.ts`, `src/data/festivals.ts`, `CounterSceneCanvas.tsx`)**
    - Merancang **6 festival budaya inklusif** (`PASAR_MALAM_GANG`, `MALAM_HAJATAN`, `LOMBA_AGUSTUSAN`, `BAZAR_AMAL`, `PANEN_HUJAN`, `PERGANTIAN_TAHUN`) yang otomatis ditunda oleh `advanceFestivalForMorning` bila bertepatan dengan hari arc utama H1–H14, dan berputar adil tiap 14 hari di pasca H14 / Mode Santai.
    - Menjamin partisipasi *"Ikut Sebisanya"* tetap sah bahkan pada `0%` kontribusi papan tanpa hukuman reputasi maupun rasa bersalah, selalu memajukan **Tugu Lampu Gang tahap 0–6** (`CounterSceneCanvas.tsx`) dan memberi bonus Suasana berbatas `FESTIVAL_BALANCE.ambienceMaxBonus = 8` via `AmbienceEngine.ts`.

100. **Konten Festival Penuh, 30 Kenangan & Koneksi Lintas Sistem (`FestivalModal.tsx`, `memories.ts`, `musicTracks.ts`, `ExhibitionEngine.ts`)**
    - Melengkapi tiap festival dengan **5 Kenangan Polaroid** (total `30` entri baru di `memories.ts`), **6 dekorasi + 6 furnitur** dengan relasi `legacyDecorId` valid di `furniture.ts`, **6 trek kaset lo-fi festival** deterministik (`MusicGenerator.ts`), **2 babak pelanggan tematik**, serta koneksi lintas sistem ke *Pameran Gang* (`+5` bonus tema selaras), *Keliling Siang*, *Lomba Jarot*, *Berkas Gang*, dan *Mixtape Maker*.
    - Penuntasan atau partisipasi aktivitas festival selalu membuka hadiah & fragmen kenangan secara bertahap tanpa FOMO permanen maupun pengulangan wajib.

101. **Kelas Malam & Warga Terampil tanpa Kegagalan (`ClassEngine.ts`, `src/data/students.ts`, `NightClassModal.tsx`)**
    - Merancang **4 murid** (*Dimas*, *Sinta*, *Bayu*, *Bu Nisa*) dengan kelanjutan alami dari peran magang *Dimas* menjadi Asisten Pengajar (*Dimas TA Rank 0–3*) serta **3 metode mengajar setara** (`DEMONSTRASI`, `BIMBINGAN`, `PROYEK_KECIL`) yang seluruhnya memajukan kemahiran secara *fail-forward* (skor terendah tetap menambah kemahiran, nol siswa mundur/gagal).
    - Memasang batas keras kolektif `NIGHT_CLASS_BALANCE.maxPassiveBonusCap = 0.08` (`+8%`) di `computeClassPassiveBonuses` dan `UpgradeEngine.getEffectiveStats`, serta merakit `NightClassModal.tsx` memakai komponen baku `src/ui/kit/` + sprite piksel 48×64 di `studentSprites.ts`.

102. **Integrasi Terpadu Fase 14 (`27` Tab Buku Teknisi, `244` Lencana, `20` Rahasia, Telemetri `v1.9.0`, & Verifikasi Penutup)**
    - Menyatukan **Laboratorium Riset**, **Festival Gang & Tugu Lampu**, dan **Kelas Malam Warga** ke dalam `TechnicianBookModal` (total 27 tab 2-tingkat), `QuickJumpPalette` (`BOOK:*` + peluncur global `ACTION:RESEARCH`/`FESTIVAL`/`NIGHT_CLASS` di `App.tsx`), serta ringkasan malam & teaser `LedgerModal` / `LedgerSummaryEngine`.
    - Menambahkan **+36 Lencana** (`208 -> 244` di `achievements.ts`), **+3 Rahasia Gang** (`17 -> 20` untuk Bu Laras, Dimas TA/Baut, & Tugu Tahap 6), serta `fase14Summary` lokal anonim di `TelemetryEngine` (`v1.9.0`) tanpa mengubah cerita utama 14 hari maupun 3 ending (`Playthrough14Days.test.ts` + migrasi `Save v14 -> v15`).
    - Memvalidasi integrasi lintas-sistem ke `scripts/simulateEconomy.ts` (`sim:economy 200`: Pemula `95,5%` / Biasa `100%` / Ahli `100%`, `Ahli/Biasa 1,27×`, `4 Gaya 1,018×`) serta audit statis akhir (`MISSING_TRAP = 0` di 100 berkas UI, `0` hex/px/z di `src/ui/**`, `check-secrets --all` 430 berkas bersih).






