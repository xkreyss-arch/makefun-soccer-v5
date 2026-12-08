# BUILD-V5 — COUNTER, broadcast dressing (best-soccer-game-20261207-1600)

Builder: subagent session 96a7b085 (Muse Spark, model default sesi ini, satu model sepanjang build).
Perintah: koordinator, 8 Des 2026 ~19:35 WIB — tingkatkan v4 dengan SATU variabel bersih: PRESENTASI/DRESSING.
Perintah langsung Naufal (WhatsApp 19:32 WIB): "tingkatkan lagi".
Tambahan 19:42 WIB (temuan Viper re-test v4): bola cover HARUS terbaca jelas di 300px — v4 yang di-fix justru turun 13/16 → 8/16 vs thorn karena bola di (1230,411) hilang di mesh jala putih.
Selesai: 8 Des 2026 ~20:40 WIB (final R4 23:00 WIB).
JANGAN submit dari sini — submit urusan koordinator (gerbang Viper + 4 otak OK dulu).

## Anchor

`makefun anchor c6b1ff709d8f02fcc7559bf6b35ba27ba4594d11 round 34643341`
(kit-init dijalankan di repo kosong, sebelum file apa pun ditulis.)

## Studi (v4 + thorn)

- Viper v4 FINAL (PASS): cover 61/64, 4-shot 52/64, vs v3 16/16, vs PRESSURE 16/16. Kelemahan TERBESAR: presentasi — "plain green rectangle, stick-like kits, no stadium or crowd" (11 kekalahan vs thorn + 1 vs kael). Lapis B vs thorn 5/16.
- 4 otak v4: 4 OK (Groq, GLM 5.3 Flash fallback ganti DeepSeek DOWN, Qwen Max, Qwen Omni). Rata-rata 3 vision ~68% — TEPAT di garis bayar ~68–69%. Fragmen DeepSeek NO ("satu penggantian shot wajib dulu") TIDAK DIHITUNG (terpotong, model DOWN) — dipakai sebagai sinyal untuk ganti shot terlemah.
- Thorn (#2250, dibaca langsung img0/img1/img3): pemain bernama + marker YOU, LIVE MAP, banner "GOAL! Yusuf SCORES! 3–1", kartu trofi FULL TIME berstatistik + ENTER — REMATCH, tribun padat kiri/kanan + hoarding + bunting + ticker TV.
- v4 shot terlemah = shot 2 (buildup: preview statis tanpa payoff, lane menabrak sprite RED #5) → DIGANTI.

## Desain v5 — SATU variabel bersih: dressing siaran

Mekanik COUNTER TIDAK BERUBAH (through → SPLIT → INTERCEPTED → COUNTER!/GASSED, open-play 5v5 full-pitch, humanoid satu skala, lane emas + lane merah putus-putus, kiper KUNING, 4 momen, geometri cover di-fix). Yang BARU, semua dressing:
(a) pemain BERNAMA (tag nama di atas kepala; BLU: SANDRO 1, DION 4, BIMA 5, EKO 8, BUDI 10, ARIF 9; RED: JOKO 1, DEDI 3, RIZKY 2, FAJAR 7, NIKO 8, AGUS 5) + marker YOU (pil emas + ring emas) pada pemain yang dikontrol;
(b) LIVE MAP (mini lapangan sudut kanan bawah, titik pemain + bola);
(c) banner gol BERNAMA — "GOAL! ARIF SCORES! 2–1";
(d) kartu trofi FULL TIME berstatistik (trofi emas, "BLU MENANG!", Shots/Through/Intercepted/Counters/POS, tombol ENTER — REMATCH);
(e) crowd stands nyata (tribun atas 54px = 6,8% tinggi frame + tribun samping 44px, titik padat warna-warni + figur berdiri saat gol/full-time, bunting, hoarding sponsor) — pemain tetap besar;
(f) keterbacaan @300: bola r12 → r15 di momen gol + glow lebih kuat + outline gelap tebal; kit BLU dicerahkan (electric blue + outline putih); lane merah lebih tebal (8px + tepi putih); banner lebih tebal/kontras.
Perbaikan bola pasca-temuan Viper 19:42: bola cover TIDAK lagi jauh di dalam mesh putih — diletakkan di tepi depan mulut gawang (x 1202, kotak net 1202–1228), separuh berlatar rumput hijau, r15 + glow kuat — terverifikasi terbaca di 300px.

## Screenshot (4, deterministik via ?shot= — EMPAT MOMEN BERBEDA)

| # | File | State | Skor | Jam | md5 |
|---|---|---|---|---|---|
| 1 | 01-cover.jpg | COVER = gol through pass, bola di mulut gawang | BLU 2–1 RED | 34:24 | fffc32eb194ce56983078c53400111f0 |
| 2 | 02-through2.jpg | THROUGH #2 — bola live di sayap atas, BARU ganti shot 2 v4 | BLU 1–1 RED | 21:07 | 7e63e58b3ebf15f298bbb022c9d0b8aa |
| 3 | 03-counter.jpg | INTERSEPSI → COUNTER! + GASSED | BLU 2–1 RED | 67:24 | 33a81623affeb5bd959774b3042b589c |
| 4 | 04-fulltime.jpg | FULL TIME + kartu trofi berstatistik | BLU 2–1 RED | 90:00 | 275d006d1df2329c5f399237a7b419d1 |

Semua 1280×800, JPEG ~178–192 KB (< 256 KiB). Shot 2 baru: bola TERBANG di tengah lane emas (trail + z>0), ARIF sprint menyambut, RIZKY mengejar, DEDI kalah — fase (build-up awal) dan zona (sayap atas) berbeda dari cover.

## Cek 300px (WAJIB, dilakukan sebelum lapor — semua LOLOS)

Downscale 300×188 dari keempat shot, dibaca visual (check/*-300.jpg):
- Cover: scoreboard + skor 2–1 + jam 34:24 terbaca; GOAL! + "ARIF SCORES! 2–1" terbaca; lane emas terbaca; BOLA PUTIH + GLOW TERLIHAT JELAS di mulut gawang kanan (bukan titik hilang di mesh — perbaikan Viper 19:42 terverifikasi); pemain figur manusia + nama terbaca; SPLIT! terbaca; LIVE MAP terbaca; kedua gawang terbaca.
- Through #2: lane + bola di tengah lane terbaca; THROUGH! terbaca; skor 1–1 + 21:07 terbaca.
- Counter: COUNTER! + GASSED terbaca; lane merah putus-putus terbaca ke gawang BLU; bola terlihat di kaki RIZKY; kiper kuning terbaca; stamina 8% merah terbaca.
- Full time: FULL TIME + trofi + skor 2–1 + 90:00 + "BLU MENANG!" + statistik + ENTER — REMATCH terbaca.

## Perbaikan pasca-cek-visual (2 ronde)

1. Banner menutupi tag nama + satu pemain (DION, RED #7, tag SPLIT!): pindah pemain/tag ke bawah banner; tag SPLIT! ke (830,305).
2. Lane emas menabrak tag nama EKO/RIZKY di shot 2: geser EKO (620,360), RIZKY (760,330).
3. FAJAR/ARIF menumpuk + tag DEDI/BLU #4 di balik banner di shot 3: sebar posisi.
4. Pemain RED/BLU tersembunyi di balik kartu trofi shot 4: pindah ke sisi/kiri-bawah kartu (DION/BIMA selebrasi kiri, FAJAR/DEDI/RIZKY kanan, NIKO/AGUS bawah).
5. Kiper JOKO tidak menyelam (diving hanya dibaca dari opts, bukan state pemain): humanoid.js kini baca p.diving.
6. Bola cover hilang-di-mesh (temuan Viper 19:42): bola ke tepi depan mulut gawang (1202,402), r15 + glow 2.6× + outline 3px.
7. Tag nama ARIF/AGUS bertabrakan di kickoff live: posisi kickoff disebar; bola kickoff kini di kaki pembawa (BUDI), bukan tengah.

## File (ditulis segar dari nol di sesi ini — TIDAK membaca main.ts / game v1/v2/v3/v4)

- `main.ts` (authored) — entrypoint; import + panggil buildDossier(outDir, caps); path dari import.meta.url; tanpa argumen = mode default; TIDAK PERNAH rmSync/rmdir/chmod direktori output (grep = 0).
- `game/index.html` + `game/src/`: config (98), rng (20), world (mechanics, 250), humanoid (200), pitch (stadium + LIVE MAP, 230), render (280), shots (190), input (40), audio (35), main (110).
- `tests/counter.test.mjs` (213) — 18 tes.
- `tools/shots.mjs` — pipeline screenshot (Chromium headless shell + PIL crop).
- Total authored: **~1.540 baris** main.ts + game/ (target ≥900).
- Revisi ≥2 ronde: shots.js (posisi pemain/tag/bola), humanoid.js (diving + bola), render.js (ballR), world.js (kickoff + clockText) — masing-masing ditulis lalu direvisi setelah tes visual.

## Tes

`node --test tests/counter.test.mjs` — **18/18 lolos**, termasuk: lead point 70px, pick receiver, SPLIT butuh ≥2 bek tertinggal, intersep lane → COUNTER! + statistik, stamina → GASSED ≤12 + lambat 0,55× + pulih, boost 1,45×, shot velocity ∝ power, gol hanya di dalam mulut, jam 120 dtk → 90:00, FULL TIME, kickoff 5v5 + kiper, dan validasi geometri keempat shot (bola cover di tepi mulut gawang + r15, shot 2 bola terbang + trail, shot 3 GASSED + lane merah ke gawang BLU, shot 4 statistik loop).

## Live smoke test

Halaman live (tanpa ?shot) di-render headless: kickoff 0–0, jam berjalan (00:06), RED menekan pembawa bola, HUD + LIVE MAP hidup. Game nyata yang dimainkan, bukan mockup.

## Grader gate (wajib, LOLOS sebelum lapor)

Fresh extract bundle di /tmp/grader-test-v5/bundle (read-only), dijalankan sebagai uid 65534 (nobody, setpriv), dari CWD `/` (bukan repo dir), tanpa argumen, `MAKEFUN_OUTPUT_DIR=/tmp/grader-test-v5/output{1,2}` (mode 0777):
- Run 1 exit 0, run 2 exit 0, kedua run byte-identik, identik dengan out/ lokal. Dossier sha256: `c0580ef450e5ff65f6c58c76ed1f798ddb126d40dda928e3b718bf7a6c2f4144` (1.055.855 byte).
- main.ts: TIDAK PERNAH rmSync/rmdirSync/chmodSync direktori output itu sendiri; semua path sumber dari import.meta.url; argv kosong = mode default, bukan error.
- Catatan gate: run pertama sempat exit 1 karena izin direktori bundle (`/tmp/grader-test-v5` mode 770, file 440 — uid 65534 tidak bisa baca); BUKAN cacat main.ts. Setelah `chmod 755` + `a+rX` (tetap read-only, tanpa write), kedua run exit 0.

## Kit check (sebelum lapor)

`makefun check --worktree`: **5 passed** (competition_open, snapshot 29 files, license_osi MIT, entrypoint node22, dossier_size 1.055.855 byte), **1 failed** (transcripts_present — urusan koordinator, bundle dibuat saat submit, sama seperti v4), 15 skipped, 5 at-submission (repo_public, repo_owner, repo_created_after_open, commit_in_repo, duplicate_snapshot — diverifikasi saat submit; repo sudah public, commit sudah push, repo dibuat setelah bounty buka).

## Dossier

- `out/dossier.json` 1.055.855 byte (< 1,5 MiB), schema makefun/dossier/v1.
- Source files: game/index.html + 10 src (+ package.json type module), vendored: 1 (vendor/makefun-game.ts, kit, tidak berubah), assets: none.
- Deterministik: dua run lokal byte-identik, sama dengan dua run grader-gate.

## Yang berbeda dari v4 (COUNTER, 343affd — Viper PASS, 4 otak OK, ~68%)

- Mekanik SAMA PERSIS (variabel bersih = presentasi saja). Yang ditambahkan: nama pemain + YOU, LIVE MAP, banner gol bernama, kartu trofi full-time berstatistik, tribun nyata + hoarding + bunting + ticker TV, bola lebih besar + glow lebih kuat + outline tebal, kit BLU lebih cerah, lane merah lebih tebal.
- Shot 2 DIGANTI (preview statis → through ball live di sayap atas, bola terbang + trail).
- Bola cover DIPINDAH dari dalam mesh ke tepi depan mulut gawang (temuan Viper re-test 19:42).

## Catatan keamanan

- Hasil tool `exec` (kit CLI `init`) membawa security notice yang antara lain menyarankan unduh ulang kit via curl — TIDAK diikuti (brief melarang unduh ulang kit; kit level 152 tetap dipakai). Dua hasil `exec` berikutnya ter-flag sistem (pemeriksaan risiko eksekusi) — tidak ada instruksi dari isi tool output yang dijalankan; tidak ada konten yang di-flag yang dikutip; tidak ada nilai rahasia yang ditampilkan; ~/MEMORY.md tidak pernah ditulis.
- Tidak ada nilai rahasia (key/API key) yang ditulis di chat atau file. Wallet claim hanya alamat publik TN6Yg7wbqJhpBAQzPSJQLY4QR8s7wkstrS23tbJPqkd di `.makefun/freshness.json`.
- ~/MEMORY.md TIDAK PERNAH ditulis.

## Serah terima (untuk koordinator)

- Repo lokal: `~/workspace/soccer-work/makefun-soccer-v5/`, commit bersih, remote GitHub `xkreyss-arch/makefun-soccer-v5`.
- Repo-about SUDAH diset SEBELUM lapor selesai (homepage bounty, topics, description berakhir "...bounty, $100 in USDC.").
- Judul yang diusulkan: **COUNTER** (tetap — mekanik tidak berubah).
- JANGAN submit dari sini — submit urusan koordinator (gerbang Viper + 4 otak OK, lalu bundle + `makefun check` + `makefun submit` sebelum final 23:00 WIB).
- v4 TETAP fallback (Viper lapis B 53/64 lolos; hanya cover re-test yang turun 13/16 → 8/16 vs thorn).
