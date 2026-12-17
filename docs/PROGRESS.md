# Progress Log — Fase 12 (`v1.7`: Misteri, Rivalitas & Pameran)

- **[Selesai] M1**: Menulis Kontrak Fitur A–D & jadwal `M1–M12` di [PLAN.md](PLAN.md); menambahkan tipe domain Fase 12 (`types/game.ts`), angka keseimbangan (`balance.ts`), `STORY_FLAGS` Bang Jarot/Kasus Dingin, titik Peta Gang ke-9 `bengkel_jarot` (`neighborhood.ts`), serta migrasi berantai **Save `v13`** (`SaveManager.ts`) yang terverifikasi `pnpm run build` (`6,73s`) & `73/73` file / `297/297` test lulus.
- **[Berjalan] M2**: Merancang `CaseEngine.ts` + solver kendala deterministik + format data kasus + unit test validasi.
- **[Tertunda] M3–M12**: Dijadwalkan berurutan sesuai rincian milestone di [PLAN.md](PLAN.md).

---

## Arsip Fase 11 (`v1.6`) — SELESAI
- Seluruh 12 slice Fase 11 (*Audit Menyeluruh & Penyempurnaan*) selesai pada commit `442f511` (`73/73` file test / `296/296` test lulus, `dist/` `1.953.800 byte` / 42 berkas, `sim:economy 200` seimbang).
