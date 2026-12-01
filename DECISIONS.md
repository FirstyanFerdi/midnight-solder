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
    - Setelah layar stub Ending di Hari 14, pemain dapat memilih **Endless Cozy Mode** (`endlessMode = true`): kalender cerita dinonaktifkan (`getScheduledStoryOrders` mengembalikan `[]`), hanya pelanggan generik yang datang, dan setiap kelipatan 7 hari (`day > 14 && day % 7 === 0`) sewa mingguan naik `10%` per minggu (`2.600.000 * 1.1^n`).
