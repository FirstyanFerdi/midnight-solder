# Keamanan Repositori — Midnight Solder

Proyek ini 100% berjalan di browser (client-side) tanpa backend, API key, maupun akun pengguna.

## Perlindungan Commit & File Sensitif

1. **`.gitignore`** mengabaikan:
   - Dependensi & hasil build (`node_modules/`, `dist/`, `*.tsbuildinfo`, `coverage/`).
   - File environment & konfigurasi lokal (`.env`, `.env.*`, `.npmrc`).
   - Kunci privat, sertifikat, & kredensial (`*.pem`, `*.key`, `*credentials*.json`, `secrets/`).
   - File ekspor save pemain (`midnight-solder-save*.json`, `korslet-kenangan-save*.json`) dan file sementara OS/IDE.

2. **Pre-Commit Secret Scanner (`scripts/check-secrets.mjs`)**:
   - Terhubung ke `.githooks/pre-commit` (diaktifkan lewat `git config core.hooksPath .githooks`).
   - Memeriksa file yang masuk staging sebelum commit terhadap nama file terlarang serta pola token/private key (`AIza...`, `sk-...`, `ghp_...`, `AKIA...`, `BEGIN PRIVATE KEY`).
   - Jalankan manual kapan saja: `corepack.cmd pnpm run check:secrets -- --all`.

3. **Keamanan Data Save di Runtime**:
   - Impor save `.json` divalidasi ketat di `src/engine/SaveManager.ts` (`parseAndValidateSave`) untuk menolak JSON rusak, versi tidak valid, dan tipe field yang menyimpang.
   - Seluruh render UI menggunakan React JSX escaping standar tanpa `dangerouslySetInnerHTML`.
