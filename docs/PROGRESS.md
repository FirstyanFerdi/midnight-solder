# Progress Log — Fase 12 (`v1.7`: Misteri, Rivalitas & Pameran)

- **[Selesai] M1**: Menulis Kontrak Fitur A–D & jadwal `M1–M12` di [PLAN.md](PLAN.md); menambahkan tipe domain Fase 12 (`types/game.ts`), angka keseimbangan (`balance.ts`), `STORY_FLAGS` Bang Jarot/Kasus Dingin, titik Peta Gang ke-9 `bengkel_jarot` (`neighborhood.ts`), serta migrasi berantai **Save `v13`** (`SaveManager.ts`) yang terverifikasi `pnpm run build` (`6,73s`) & `73/73` file / `297/297` test lulus.
- **[Selesai] M2**: Mengimplementasikan `src/engine/CaseEngine.ts` (constraint solver tunggal anti-kontradiksi & anti-spoiler, 5 alat penyelidikan, bonus *Pembaca Gejala* & *Telinga Multimeter*, jalur efisien vs *Trial & Error* lunak, penawaran seeded per kehangatan gang), `src/data/cases/audioLibrary.ts` (6 profil bunyi & bau), format & 4 contoh kasus lintas tier/dingin di `src/data/cases/index.ts`, serta `tests/CaseEngine.test.ts` (`build` `5,96s`; `74/74` file / `301/301` test lulus).
- **[Berjalan] M3**: Membangun antarmuka Papan Bukti (*keyboard-only*), audio sintetis Telinga & Hidung (`SoundEngine`), integrasi Wawancara & modul varian Skema, serta koneksi awal ke store.
- **[Tertunda] M4–M12**: Dijadwalkan berurutan sesuai rincian milestone di [PLAN.md](PLAN.md).

---

## Arsip Fase 11 (`v1.6`) — SELESAI
- Seluruh 12 slice Fase 11 (*Audit Menyeluruh & Penyempurnaan*) selesai pada commit `442f511` (`73/73` file test / `296/296` test lulus, `dist/` `1.953.800 byte` / 42 berkas, `sim:economy 200` seimbang).
