# Prinsip Desain & Etika — Korslet Kenangan (v1.0-beta)

Dokumen ini menjadi pegangan desain seluruh sistem **Fase 5 (Replayability & "Satu Malam Lagi")** agar permainan tetap hangat, cozy, bebas *dark pattern*, dan menghormati waktu pemain.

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
