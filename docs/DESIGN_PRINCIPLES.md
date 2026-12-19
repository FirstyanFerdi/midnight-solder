# Prinsip Desain & Etika — Midnight Solder (v1.9)

Dokumen ini menjadi pegangan desain seluruh sistem **Fase 5–14** agar permainan tetap hangat, cozy, bebas *dark pattern*, dan menghormati waktu pemain.

## 1. Tiga Lapis Tujuan Pemain
- **Detik ke Menit**: Meter Aliran (*Flow Combo*), umpan balik audio-visual hangat, serta Tantangan Opsional per order.
- **Per Malam**: Rekap Malam 2.0 (kartu bintang, perbaikan terbaik, bilah progres terdekat, serta teaser besok tanpa spoiler).
- **Jangka Panjang**: Level & 12 Spesialisasi Bengkel, Album Kenangan (60+ fragmen polaroid), Dekorasi Toko, 40+ Lencana, Kartu Malam di Endless Mode, Shift Harian offline, dan New Game+.

## 2. Aturan Etika Desain (Anti Dark Pattern)
1. **Tanpa hukuman absen**: tidak ada timer *real-time* di luar jam kerja malam yang memaksa pemain login tiap hari atau menghapus stok/uang saat berhenti.
2. **Tanpa *streak* harian yang hilang**: jika pemain melewatkan Shift Harian tanggal tertentu, rekor pribadi lama tetap tersimpan utuh dan tidak ada *login streak* yang putus.
3. **Tanpa FOMO / konten terkunci selamanya**: semua fragmen Kenangan tetap bisa dikejar lewat pembobotan perangkat di `DayScheduler`, seluruh Spesialisasi punya respec gratis kapan saja di Morning Prep, dan koleksi terbawa ke New Game+.
4. **Tanpa mata uang premium atau pelacakan jaringan**: 100% gratis, 100% offline/lokal. *Bintang Bengkel* dan *Telemetri Playtest* berjalan lokal; telemetri bersifat *opt-in*.
5. **Semua sistem baru opsional**: Tantangan Opsional bisa diabaikan tanpa penalti, Aliran hanya memberi bonus visual di Zen Mode, Kesulitan Adaptif dapat dimatikan kapan saja, dan cerita utama 14 hari tetap berjalan utuh apa adanya.
6. **Fail-forward (kegagalan selalu lunak)**: gagal tantangan tidak memotong bayaran, gagal sewa selalu punya jalur pinjaman atau bantuan kenalan, dan kesulitan adaptif membantu tanpa merendahkan pemain.

## 3. Aturan Kesulitan Adaptif Lembut
- **Kondisi Bantu (Bukan Penghukum)**: jika pemain mencatat `>= 2` hasil *Botched* berturut-turut **atau** kas berada jauh di bawah target menjelang hari sewa (`<= 50%` tagihan sewa pada Hari 6/7 atau Hari 13/14), peluang order yang lebih mudah (Tier 1–2) dan sedikit kelonggaran tip (+8%) aktif secara halus.
- **Kondisi Tantang**: jika kas pemain sudah sangat mapan (`>= 2.0×` target sewa berikutnya), kemunculan perangkat Tier 3 dan peluang Tantangan Opsional dinaikkan sedikit agar shift tetap menarik.
- **Transparansi & Kontrol**: mekanisme ini dijelaskan terbuka di menu Pengaturan dan dapat dimatikan (`adaptiveDifficulty: false`) kapan saja.

## 4. Aturan Etika Fase 7 (Dunia Hidup, Detektif Perbaikan & Proyek Rakitan)
1. **Wawancara & Tawar-Menawar Opsional**: tombol **Inspeksi Cepat** dan **Beli Cepat** lama selalu tersedia berdampingan dengan Wawancara Gejala serta Pasar Loak interaktif. Dugaan salah atau tawaran ditolak tidak pernah menghukum pemain atau mengunci transaksi.
2. **Barang Misterius Transparan & Berbatas**: setiap Barang Misterius menampilkan rentang peluang komponen biasa dan komponen langka secara terbuka, seeded tanpa microtransaction, serta dibatasi maksimal **3 kotak per sore** (`FLEA_MARKET_BALANCE.maxMysteryBoxesPerMorning`) untuk menghindari pengulangan kompulsif.
3. **Misi Pedagang & Kejadian Malam Tanpa Tenggat Keras**: misi kecil Pasar Loak boleh diselesaikan di hari mana pun saat pedagang terkait kembali berkunjung; kejadian yang terlewat tetap dapat muncul lagi di hari lain tanpa FOMO.
4. **Proyek Rakitan & Magang Bebas Eksploit**: penjualan lewat Rak Pajangan dibatasi maksimal **2 unit per malam** (`CRAFTING_BALANCE.maxDisplaySalesPerNight`) dengan harga jual mendekati nilai bahan, sedangkan Magang **Dimas** dapat dihentikan/diaktifkan kembali kapan pun tanpa merusak perangkat pelanggan.
5. **Musim Gang Tanpa Kunci Tanggal Nyata**: ketiga Musim Gang (7 malam per musim) dapat dimainkan setelah Hari 14 dalam urutan apa pun dan kapan pun tanpa batas kalender dunia nyata.

## 5. Aturan Etika Fase 8 (Pesanan Khusus, Mixtape Maker & Kotak Surat)
1. **Pesanan Khusus Opsional & Revisi Gratis**: pemain selalu boleh menolak tawaran Pesanan Khusus tanpa penalti reputasi, jumlah slot aktif dibatasi wajar (`<= 2` aktif, maksimal `1` tawaran baru per malam mulai Hari 5), keterlambatan hanya memangkas bonus tip, dan hasil `<= 2★` selalu mendapat **1x revisi gratis** dengan dampak reputasi lunak (`0` atau `-1` maksimal).
2. **Transparansi Rancangan Tanpa Tebak Buta**: bilah atribut (`DAYA`, `TAHAN`, `JELAS`, `MUDAH`, `GAYA`) ditampilkan langsung saat merancang, serta tersedia maksimal 2 pertanyaan klarifikasi untuk membuka angka target pelanggan.
3. **Mixtape Maker Bebas *Lockout* & *Offline-First***: pemain selalu mulai dengan preset dasar yang nyaman dan membuka pola/suara tambahan murni lewat progres bermain biasa. Kode berbagi `MSTAPE-...` (beserta kompatibilitas penuh `KKTAPE-...` lama) murni lokal (*string Base32* + *checksum* CRC-8) tanpa server, tanpa akun, dan gagal validasi tidak pernah melempar error ke pemain.
4. **Kotak Surat Tanpa Tekanan & Tanpa *FOMO***: surat di Kotak Surat **tidak pernah kedaluwarsa** atau terhapus, tidak ada notifikasi sistem di luar game, tidak ada angka penghitung merah yang mendesak (cukup titik kecil tenang dan tombol *"Baca semua nanti"*), serta pilihan balasan bersifat hangat/ekspresif tanpa opsi yang "salah".

## 6. Aturan Etika Fase 9 (Restorasi Pusaka, Malam Lain, Hantu Rekor & Penutup Malam)
1. **Restorasi Pusaka Tanpa Tenggat & Tanpa Eksploit Kas**: tahap Pusaka tidak pernah kedaluwarsa, tidak menggantikan slot pelanggan utama, tidak bisa gagal total (skor rendah hanya memengaruhi Kemilau akhir serta bisa diulang gratis 1× per malam), dan hadiahnya berupa koleksi Etalase, cerita asal-usul, Kenangan, dekorasi/kaset, plus buff Fokus awal berbatas total (`HEIRLOOM_BALANCE.maxPassiveFocusBonusTotal = +10`).
2. **Malam Lain Terisolasi Penuh (*Zero Save Pollution*)**: seluruh 24 skenario dijalankan dari sandbox terpisah tanpa mengubah kas/stok/reputasi save utama, selalu punya tombol **"Lihat Petunjuk"** gratis (tidak memotong bintang), tombol **"Coba Lagi"** instan dengan seed identik, serta bab terbuka tetap dapat dipilih bebas tanpa urutan paksa.
3. **Hantu Rekor 100% Kosmetik & Terpisah Storage**: rekaman kursor disimpan terpisah dari save utama dengan batas `200` hantu / `600 KB`, tidak pernah memengaruhi hasil atau bayaran mini-game, dapat dimatikan beserta jejaknya kapan saja, dan menghormati *Reduce Motion* dengan penanda statis + perbandingan angka.
4. **Penutup Malam Ringan & Selalu Bisa Dilewati**: ritual mematikan sakelar sebelum Rekap Malam berlangsung maksimal `7,5–8 detik`, dapat dilewati instan kapan saja (`Space`/klik/tombol Lewati), dan dapat dinonaktifkan permanen lewat Pengaturan (`closingRitualEnabled: false`).

## 7. Aturan Etika Fase 12 (Misteri, Rivalitas, Pameran, Foto & Paket Pemanis)
1. **Kasus Misteri *"Berkas Gang"* Opsional & Nol Jalan Buntu**: tawaran kasus boleh ditolak tanpa penalti, tidak pernah kedaluwarsa, tidak menggantikan slot cerita utama, memaafkan `<= 2` dugaan salah tanpa hukuman + memberi petunjuk lembut otomatis, dan selalu menyediakan jalur perbaikan *Trial & Error* biasa.
2. **Rivalitas Ramah Bang Jarot Tanpa Tekanan**: Lomba Servis 100% opsional tanpa taruhan uang, memakai profil *rubber-banding* adaptif (`85–105%`) yang adil, dan hasil kalah tetap memberi Teknik uji coba `"Saran dari Jarot"` + XP + dialog akrab (*fail-forward*). Karakter Jarot memakai `isMainCast: false` sehingga cerita utama & 3 ending tetap murni.
3. **Pameran Gang & Mode Foto Bebas Eksploit**: Pameran dapat digelar kapan pun lewat Persiapan Pagi tanpa batas tanggal kalender nyata, berhadiah Pita/XP/Kehangatan Gang (bukan sumber uang berulang), sedangkan penyimpanan citra foto terpisah menjaga kuota save cerita utama tetap aman.
4. **Paket Pemanis Ramah Kesehatan & Bebas Hukuman**: ke-8 *Peristiwa Langit* memakai pencahayaan statis/lembut tanpa kilatan keras; *Ritual Seduh `BREW`* bersifat opsional (tombol *Seduh Cepat* tetap tersedia); dan *Baut Berkembang* dilarang keras memiliki sistem lapar, sakit, pengabaian, ataupun kematian.

## 8. Aturan Etika Fase 13 (Siang Hari, Tata Ruang, Ujian & Jam Hantu)
1. **Keliling Gang 100% Opsional & Bebas Penalti**: tombol *"Langsung ke Sore"* dan togel Pengaturan `showDaytime` membiarkan pemain melewati siang sepenuhnya tanpa merugikan cerita, uang, maupun slot hari berikutnya (slot harian reset alami tanpa akumulasi/hukuman).
2. **Tata Ruang Bebas Buntu**: `LayoutEngine` menjaga jalur BFS pintu→konter→meja kerja, menyediakan tombol *Susun Otomatis* 1 klik, serta mengonversi kepemilikan dekorasi/upgrade lama pada migrasi Save v14 tanpa kehilangan barang.
3. **Ujian Sertifikasi Tanpa Tekanan**: 0 biaya daftar, pengulangan tak terbatas, *Latihan Ujian* berhantu gratis, serta togel *Ujian Ramah* (Assist diperbolehkan dengan penalti skala halus `×0.88`).
4. **Jam Hantu Pukul `02:00` Berkendali Penuh Pemain**: kunjungan langka bersifat opsional, aman dilewati, twist modul langsung mati saat Assist/Zen aktif, isyarat pukul `02:00` bebas kilatan cepat, dan togel *"Tanpa unsur supranatural"* mengganti seluruh sapaan ke teks pendatang realistis dengan nol kata mistis.

## 9. Aturan Etika Fase 14 (Riset, Festival Gang & Kelas Malam)
1. **Laboratorium Riset Bebas Penguncian & Bebas *Power Creep***: pemain dapat melakukan **Riset Ulang gratis `1×/hari`** tanpa kehilangan Skema tercetak maupun catatan *"Eureka!"*, simulasi menjamin semua simpul terjangkau tanpa jalan buntu, dan total efek dibatasi keras `<= +20%` (`RESEARCH_BALANCE.maxStatContributionCap`).
2. **Festival Gang Tanpa Rasa Bersalah & Tanpa Mengganggu Cerita**: siklus festival otomatis menunda hari cerita utama H1–H14, seluruh tema bersifat netral & inklusif, serta kontribusi sekecil `0%` (*"Ikut Sebisanya"*) tetap menutup festival secara hangat tanpa penalti reputasi ataupun FOMO.
3. **Kelas Malam 100% *Fail-Forward***: tidak ada murid yang dapat gagal, dikeluarkan, atau kehilangan progres saat pemain absen; seluruh 3 metode mengajar memberi progres setara menuju *Warga Terampil* dengan bonus pasif berbatas keras `<= +8%` (`NIGHT_CLASS_BALANCE.maxPassiveBonusCap`).
