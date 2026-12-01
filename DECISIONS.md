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
