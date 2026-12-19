# Panduan Seni & Pixel Art — Midnight Solder

Dokumen ini menjadi acuan visual tunggal untuk seluruh sprite, latar belakang, UI, dan pencahayaan pada proyek **Midnight Solder** (gaya Hi-Bit Pixel Art, 100% aset prosedural/kode orisinal).

## 1. Resolusi Logis & Upscaling
- **Counter View**: `480 × 270` piksel logis (rasio 16:9).
- **Workbench View**: `480 × 270` piksel logis (rasio 16:9).
- Seluruh kanvas piksel dirender dengan `imageSmoothingEnabled = false` dan CSS `image-rendering: pixelated`.
- Di layar desktop standar (mis. 1280×720, 1440×900, 1920×1080), kanvas diperbesar dengan skala bilangan bulat bila muat (`2x`, `3x`, `4x`) disertai *letterbox* `#080B14` yang aman pada rasio berbeda.
- Seluruh teks HUD, dialog, modal, dan kontrol tetap dirender di lapisan DOM/Tailwind di atas kanvas agar selalu tajam dan mudah diskalakan (`100%–150%`).

## 2. Palet Resmi & Aturan Nilai
Palet dasar berasal dari 7 warna resmi di `src/art/palette.ts`, masing-masing dengan ramp 5 tingkat:
1. **Midnight Rain Indigo** (`#0F1423`) — bayangan utama, langit malam, latar belakang.
2. **Warm Amber Glow** (`#F5A623`) — lampu meja, lampu neon hangat, indikator penting.
3. **Cutting Mat Teal** (`#1A3B3A`) — alas meja kerja dan kisi milimeter.
4. **Classic Emerald PCB** (`#1E5631`) — papan sirkuit utama dan indikator siap.
5. **CRT Phosphor Cyan** (`#4EF0D0`) — osiloskop, neon kota, status aktif.
6. **Burnt Coral Red** (`#E05A47`) — korsleting, panas berlebih, peringatan.
7. **Soft Paper Cream** (`#EAE4D3`) — kertas catatan, teks terang, sorotan lampu.

### Aturan Hue-Shifting
- **Bayangan** selalu digeser ke arah dingin **Indigo (`#080B14` / `#0F1423`)**. Hindari abu-abu netral murni atau hitam pekat `#000000`.
- **Sorotan (Highlight)** selalu digeser ke arah hangat **Amber (`#FFE099`)** atau **Krem (`#FFFDF5`)**.

## 3. Arah Cahaya & Outline
- **Sumber cahaya utama**: kiri-atas (di Workbench) dan lampu gantung/meja **Warm Amber** di sisi kanan-atas/tengah konter (di Counter View).
- **Outline**: gunakan warna outline gelap bernada indigo (`#0B0F1A` atau `#102A22` pada PCB), ketebalan konsisten 1 piksel logis. Untuk elemen latar belakang jauh (siluet gedung di luar kaca), hindari outline agar pemisahan kedalaman (*depth*) tetap bersih.
- **Drop Shadow**: pada meja kerja, seluruh perangkat, alat, dan sekrup memiliki bayangan piksel konsisten ke arah kanan-bawah (`+2px, +2px`) dengan indigo transparan.

## 4. Ukuran Standar Sprite
- **Karakter Utama (Counter View)**: `48 × 64` px (sprite badan penuh tampak atas-pinggang/counter), mencakup tokoh utama, Bang Jarot, **Pak Haji Teguh**, **10 Tamu Pukul 02:00** ([teguhAndNightSprites.ts](../src/art/sprites/teguhAndNightSprites.ts)), **Bu Dokter Laras** ([larasSprites.ts](../src/art/sprites/larasSprites.ts)), serta **4 Peserta Kelas Malam** ([studentSprites.ts](../src/art/sprites/studentSprites.ts)).
- **Tugu Lampu Gang (Counter Window Landmark)**: dirender prosedural secara bertahap (`Tahap 0–6`) pada jendela `CounterSceneCanvas.tsx` bersama untai lampu hangat saat Festival Gang aktif tanpa kilatan agresif.
- **Potret Dialog**: `64 × 64` px (ekspresi: netral, senang, sedih/cemas).
- **Pelanggan Generik Modular**: disusun di atas kanvas `48 × 64` px (lapisan badan + baju + rambut + aksesori).
- **Kucing Kampung "Baut"**: `32 × 24` px (multi-state: tidur, duduk, meregang, menjilat, mengamati hujan, kaget, mendengkur, berjalan) plus variasi kostum kosmetik.
- **Latar Siang Hari (`LocationSceneCanvas`)**: kanvas `480 × 270` piksel siang hari hangat (`Cerah`, `Mendung`, `Gerimis`, `Hujan Deras`) untuk 9 simpul lokasi gang, menghormati `reduceMotion` & bersih `cancelAnimationFrame`.
- **Furnitur Denah (`LayoutEditorModal`) & Pemetaan Konter (`CounterSceneCanvas`)**: 44 item furnitur berfootprint `1×1..3×2` digambar prosedural dan dipetakan langsung ke jangkar Konter & Meja Kerja.
- **Perangkat Meja Kerja**: `160–240` px lebar/tinggi logis, wajib memiliki 2 state (*casing tertutup* dan *PCB terbuka*).
- **Alat Workbench & Komponen Laci**: `16 × 16` hingga `32 × 32` px.
- **Ikon HUD Kustom**: `16 × 16` px (di-render tajam via SVG/pixel grid).

## 5. Konvensi Penamaan Sprite
Format: `<kategori>_<nama>_<varian?>` (huruf kecil + garis bawah):
- `ui_icon_money`, `ui_icon_focus`, `tool_screwdriver`, `tool_soldering_iron`
- `cat_baut` (frame/state atau varian `default`, `blackout`)
- `char_hendra_neutral`, `char_hendra_happy`, `char_hendra_anxious`
- `device_senter_closed`, `device_senter_open`
- `part_resistor`, `part_capacitor`, `part_ic`

## 6. Validasi & Galeri Aset
- Semua definisi sprite berbasis string (`SpriteDefinition`) divalidasi otomatis melalui `npm test` (`tests/SpriteFactory.test.ts`).
- Untuk meninjau seluruh palet, sprite, animasi, dan varian selama pengembangan, buka `?gallery=1` di browser.
