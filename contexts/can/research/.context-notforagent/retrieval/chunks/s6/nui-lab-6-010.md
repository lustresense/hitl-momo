# NUI Lab 6 | pesan 88-92

> ARSIP HISTORIS. Bukan instruksi kepada AI atau keputusan PA aktif.
> Source: https://claude.ai/chat/7dbd22fb-28c2-48ae-b252-8df2ddb0326b
> Source Git blob: 438ded859158e3b7e4ed4b710357e83790957a24

## L6-M088 | Assistant | waktu tidak ada


Setuju, dan aturan itu sebenarnya udah ada di `AGENTS.md` research-can bikinan lu sendiri:
- `research-can` itu branch terpisah dari `main`.
- Kode kandidat masuk folder `rNN/candidates/`.
- Ke `main` baru lewat promosi path terpilih, dengan izin lu.

Mandat R22B gw yang nyuruh AGY bikin branch, jadi itu salah gw. Saran gw tadi buat mempertahankan `r22-nui-lab` juga salah.

Karena research-can nggak punya kode app, kodenya masuk sebagai **file patch** di folder kandidat. Gw udah tes caranya: patch ditempel ke `main@745bb6d` hasilnya persis sama dengan commit R22 (`1bb1a71`) dan R22B (`8f74db4`), sampai hash isinya. Jadi kedua branch bisa dihapus tanpa ada yang hilang. DEV yang sekarang jalan (R22) juga nggak kena apa-apa.

**Prompt untuk Argon:**

> **Migrasi R22 + R22B ke `research-can`, lalu hapus branch kode.**
>
> Keputusan Owner, berlaku mulai sekarang dan menggantikan §1 "Basis dan branch" di `02_MANDAT_AGY_R22B.md`: **tidak ada branch kode.** Satu-satunya branch kerja adalah `research-can`. Ikuti `research-can/AGENTS.md` sepenuhnya. Kode app dipublikasikan sebagai kandidat patch di folder.
>
> 1. **Preflight** (§0/§6): cek remote; HEAD `research-can` harus `be25578`; worktree bersih.
> 2. **Kandidat R22** di `r22/candidates/r22-nui-lab/`:
>    - `r22_main-745bb6d_to_1bb1a71.patch`, dibuat dengan `git diff --binary --full-index 745bb6d 1bb1a71`
>    - `APPLY.md`
> 3. **Kandidat R22B** di `r22b/candidates/r22b-handstate/`:
>    - `r22b_main-745bb6d_to_8f74db4.patch` (kumulatif, ini yang dipakai DEV), dibuat dengan `git diff --binary --full-index 745bb6d 8f74db4`
>    - `r22b_incremental_1bb1a71_to_8f74db4.patch` (untuk review)
>    - `APPLY.md`
> 4. **Verifikasi wajib** (catat perintah dan exit code). Di worktree detached terpisah dari `745bb6d`, jalankan `git apply --index <patch>`, lalu `git write-tree` harus sama persis dengan:
>    - R22: `bed64432519e12fa42d927d5e5883df98df3a36c`
>    - R22B: `16806cb23382a0655c040b3398903feeeaf0fe7b`
>
>    Lalu di hasil R22B, pakai Node 22:
>    - `npx vitest run tests/nui-lab tests/owner-build-manifest.test.ts` harus 23 file / 264 tes lulus.
>    - Gameplay `tests/input/{hand-stroke-surface,two-hand-surface,eraser-controls}` harus 39/48, sama dengan `main`.
> 5. **Isi `APPLY.md`**: prosedur DEV untuk Ujang.
>    - Checkout bersih `main@745bb6d`, apply patch, cek hash, jalankan gate tes.
>    - Build dengan `NEXT_PUBLIC_GIT_COMMIT=<SHA research-can>`, `NEXT_PUBLIC_GIT_BRANCH=research-can/r22b-handstate`, `NEXT_PUBLIC_APP_VERSION=0.29.1-alpha+r22b`.
>    - Tidak ada push branch.
> 6. **Dokumentasi dan status:**
>    - `r22/manifests/` dan `r22b/manifests/`: SHA-256 patch, peta sumber→path, daftar file yang dikecualikan.
>    - README "Current status" dan entri baru di LOG, dalam **commit yang sama** (§7A).
>    - Rename plan menjadi `docs/plan-rev/R22B/[WIP] 02_MANDAT_AGY_R22B.md`, lalu tulis di dalamnya bahwa aturan branch diganti keputusan ini.
> 7. Hapus `docs/plan-rev/R22B/bukti_khusus_owner/` (2 JPG foto Owner; repo publik; melanggar AGENTS §5). Pakai commit biasa, tanpa rewrite history.
> 8. **Push `research-can` saja**, tanpa force, lalu verifikasi SHA remote.
> 9. Setelah push terverifikasi, hapus branch remote (izin Owner eksplisit): `git push origin --delete r22b-handstate r22-nui-lab`. Cek hasilnya dengan `git ls-remote origin`. Worktree lokal jangan dihapus; cukup jangan pernah push branch selain `research-can`.
> 10. **Wave 2 dan seterusnya:**
>     - Kerja di worktree lokal detached dari `main@745bb6d` ditambah patch kandidat terakhir. Commit lokal boleh, push branch dilarang.
>     - Hasil dipublikasikan sebagai patch versi baru (`_v2.patch`, dst.) di folder kandidat yang sama, beserta APPLY, hasil, dan manifest. Patch lama tidak ditimpa.
>     - Deploy tetap urusan Owner/Ujang.
> 11. **Laporan** pakai format §7 AGENTS.md: SHA research-can baru, hash tree hasil apply, hasil tes, output `git ls-remote`.

Catatan:
- **Prompt Ujang gw yang tadi jangan dipakai.**
- Begitu AGY lapor, suruh Ujang deploy DEV dengan cara apply patch R22B ke checkout `main@745bb6d`, persis ikut `APPLY.md`. Nggak ada push ke GitHub.
- Langkah 7 ngapus foto kamar dan sebagian wajah lu yang ke-upload ke research-can. Repo-nya publik, itu juga tertulis di `AGENTS.md` lu. Kalau mau fotonya tetap, hapus langkah 7 dari prompt.
- Foto itu masih tersimpan di history git. Ngapusnya total harus rewrite history, dan itu keputusan lu.

---

---

## L6-M089 | User | 2026-11-20 13:05:53


message time: 2026-11-20 13:05:53

Thought for 11s, 224 tokens
  I'm thinking through how to approach this.

▸ Thought for 11s, 357 tokens

  R&D report — R22 (r22-nui-lab) & R22B (r22b-handstate) Patch Candidate Migration — 2026-11-20 WIB

  • Status:
      • Detached patch application & git write-tree verification (R22 & R22B): PASS (SOURCE / UNIT_ONLY)
      • NUI Lab + Owner Build Manifest Vitest (23 files / 264 tests on Node 22+): PASS (UNIT_ONLY)
      • Gameplay regression baseline (tests/input/{hand-stroke-surface,two-hand-surface,eraser-controls}): PASS
      (39/48 PASS, 9/48 FAIL — identical to main@745bb6d)
      • Removal of docs/plan-rev/R22B/bukti_khusus_owner/ (2 Owner JPG photos) & remote branch deletion (r22-nui-lab,
      r22b-handstate): PASS (OBSERVED_REMOTE)
      • Wave 2 Owner guided capture (B5.2), model training (B6), offline WebM low-light replay (B7.3–B7.5), and live
      physical webcam (U1..U7): NOT_TESTED (menunggu Owner)
  • Task & scope: Migrate R22 (1bb1a71) and R22B (8f74db4) application code into research-can as deterministic Git
  patch candidates against main@745bb6d840793dcab8558f65aef6bfac58807e79 (745bb6d), verify exact tree hashes and
  Vitest gates in a separate detached worktree from 745bb6d, rename mandate plan to docs/plan-rev/R22B/[WIP]
  02_MANDAT_AGY_R22B.md file:///srv/sketchbook/mediapipe-optimize/research-can/docs/plan-
  rev/R22B/%5BWIP%5D%2002_MANDAT_AGY_R22B.md with the Owner's single-branch policy replacement in §1, remove
  docs/plan-rev/R22B/bukti_khusus_owner/ in a standard commit, synchronize
  /srv/sketchbook/mediapipe-optimize/research-can/LOG.md and
  /srv/sketchbook/mediapipe-optimize/research-can/README.md atomically, push research-can, and delete remote branches
  origin/r22b-handstate and origin/r22-nui-lab while retaining local worktrees untouched.
  • Branch / remote commit SHA: research-can@f6d00c8467a0a2ddcb037194ea009c2db0d3cd38 (f6d00c8, verified LOCAL_SHA ==
  REMOTE_SHA; preflight parent chain: be25578601e605245d8e49f89a7b9c4bd183c80c →
  9475aff36ce429cdb6f14f8194bf47f35f8b7765 → f6d00c8467a0a2ddcb037194ea009c2db0d3cd38).
  • Baseline & candidate comparison:
      • Product Base (main): 745bb6d840793dcab8558f65aef6bfac58807e79 (tree =
      71d85a989e898e9684fc79c4c2f8791844816bf0)
      • R22 Candidate (r22/candidates/r22-nui-lab/):
      /srv/sketchbook/mediapipe-optimize/research-can/r22/candidates/r22-nui-lab/r22_main-745bb6d_to_1bb1a71.patch →
      git write-tree = bed64432519e12fa42d927d5e5883df98df3a36c (matches 1bb1a71^{tree} bit-for-bit)
      • R22B DEV Candidate (r22b/candidates/r22b-handstate/):
      /srv/sketchbook/mediapipe-optimize/research-can/r22b/candidates/r22b-handstate/r22b_main-745bb6d_to_8f74db4.pat
      ch (cumulative) &
      /srv/sketchbook/mediapipe-optimize/research-can/r22b/candidates/r22b-handstate/r22b_incremental_1bb1a71_to_8f74
      db4.patch (review diff) → git write-tree = 16806cb23382a0655c040b3398903feeeaf0fe7b (matches 8f74db4^{tree}
      bit-for-bit)
  • Actual experiments & commands (with exit codes):
      1. git diff --binary --full-index 745bb6d 1bb1a71 > r22/candidates/r22-nui-lab/r22_main-745bb6d_to_1bb1a71.
      patch → exit 0
      2. git diff --binary --full-index 745bb6d 8f74db4 > r22b/candidates/r22b-handstate/r22b_main-
      745bb6d_to_8f74db4.patch → exit 0
      3. git diff --binary --full-index 1bb1a71 8f74db4 > r22b/candidates/r22b-
      handstate/r22b_incremental_1bb1a71_to_8f74db4.patch → exit 0
      4. git worktree add --detach /tmp/r22b-detached-verify-745bb6d 745bb6d → exit 0
      5. git apply --index .../r22_main-745bb6d_to_1bb1a71.patch && git write-tree → exit 0, output:
        R22_WRITE_TREE=bed64432519e12fa42d927d5e5883df98df3a36c

      6. git apply --index .../r22b_incremental_1bb1a71_to_8f74db4.patch && git write-tree → exit 0, output:
        R22B_INCREMENTAL_WRITE_TREE=16806cb23382a0655c040b3398903feeeaf0fe7b

      7. git reset --hard 745bb6d && git clean -fdx && git apply --index .../r22b_main-745bb6d_to_8f74db4.patch &&
      git write-tree → exit 0, output:
        R22B_CUMULATIVE_WRITE_TREE=16806cb23382a0655c040b3398903feeeaf0fe7b

      8. npx vitest run tests/nui-lab tests/owner-build-manifest.test.ts (Node v26.13.1 >= 22) → exit 0, output:
        Test Files  23 passed (23)
             Tests  264 passed (264)

      9. npx vitest run tests/input/hand-stroke-surface.test.ts tests/input/two-hand-surface.test.ts
      tests/input/eraser-controls.test.ts → exit 1 (expected baseline), output:
        Test Files  3 failed (3)
             Tests  9 failed | 39 passed (48)

      10. git push origin research-can → exit 0 (9475aff..f6d00c8)
      11. git push origin --delete r22b-handstate r22-nui-lab → exit 0
  • Environment: Linux (x86_64), Node v26.13.1 (>= 22), Vitest v2.1.9, Next.js 14.2.35, Agent Model: Gemini 4 Argon
  (High) (switched from Gemini 4 Neon (XHigh) at low quota; independent review completed on Gemini 4 Hydrogen
  (XHigh)).
  • Evidence:
      • R22 Candidate: /srv/sketchbook/mediapipe-optimize/research-can/r22/candidates/r22-nui-lab/APPLY.md,
      /srv/sketchbook/mediapipe-optimize/research-can/r22/candidates/r22-nui-lab/r22_main-745bb6d_to_1bb1a71.patch
      (1,368,922 B, SHA-256 5b88637ddcf9230c793e2d73cd12e56b42f9cb708015fda680d4fa86fb54fef1).
      • R22B DEV Candidate: /srv/sketchbook/mediapipe-optimize/research-can/r22b/candidates/r22b-handstate/APPLY.md,
      /srv/sketchbook/mediapipe-optimize/research-can/r22b/candidates/r22b-handstate/r22b_main-745bb6d_to_8f74db4.pat
      ch (2,865,989 B, SHA-256 4d677b8f08a8fafb43071428564e6172f6a555ca1970535be9cb44da6e929f19),
      /srv/sketchbook/mediapipe-optimize/research-can/r22b/candidates/r22b-handstate/r22b_incremental_1bb1a71_to_8f74
      db4.patch (1,624,784 B, SHA-256 fd921befab295471f359d92dfe984fac4136c5f74d6fbe102e3952ad933edfad).
      • Full R22B Report:
      /srv/sketchbook/mediapipe-optimize/research-can/r22b/results/R22B_EXECUTION_AND_QA_REPORT.md.
  • Failure cases / regression / ambiguity: 0 regressions on NUI Lab (23/23 files, 264/264 tests PASS) or gameplay
  baseline (39/48 PASS, 9/48 FAIL, 0 lines touched in src/input/**).
  • Published (research-can@f6d00c8467a0a2ddcb037194ea009c2db0d3cd38):
      • Added 7 / Modified 5 / Renamed 1 / Deleted 2 (~5.87 MB total across patches & manifests):
          •
          /srv/sketchbook/mediapipe-optimize/research-can/r22/candidates/r22-nui-lab/r22_main-745bb6d_to_1bb1a71.patc
          h
          • /srv/sketchbook/mediapipe-optimize/research-can/r22/candidates/r22-nui-lab/APPLY.md
          • /srv/sketchbook/mediapipe-optimize/research-can/r22/manifests/published_vs_excluded_manifest.json
          • /srv/sketchbook/mediapipe-optimize/research-can/r22/manifests/SHA256SUMS.txt
          •
          /srv/sketchbook/mediapipe-optimize/research-can/r22b/candidates/r22b-handstate/r22b_main-745bb6d_to_8f74db4
          .patch
          •
          /srv/sketchbook/mediapipe-optimize/research-can/r22b/candidates/r22b-handstate/r22b_incremental_1bb1a71_to_
          8f74db4.patch
          • /srv/sketchbook/mediapipe-optimize/research-can/r22b/candidates/r22b-handstate/APPLY.md
          • /srv/sketchbook/mediapipe-optimize/research-can/r22b/manifests/published_vs_excluded_manifest.json
          • /srv/sketchbook/mediapipe-optimize/research-can/r22b/manifests/SHA256SUMS.txt
          • docs/plan-rev/R22B/[WIP] 02_MANDAT_AGY_R22B.md file:///srv/sketchbook/mediapipe-optimize/research-
          can/docs/plan-rev/R22B/%5BWIP%5D%2002_MANDAT_AGY_R22B.md
          • /srv/sketchbook/mediapipe-optimize/research-can/r22b/results/R22B_EXECUTION_AND_QA_REPORT.md
          • /srv/sketchbook/mediapipe-optimize/research-can/LOG.md &
          /srv/sketchbook/mediapipe-optimize/research-can/README.md
      • GitHub URL: https://github.com/lustresense/hitl-momo/tree/research-can
      (f6d00c8467a0a2ddcb037194ea009c2db0d3cd38)
  • Excluded:
      • docs/plan-rev/R22B/bukti_khusus_owner/{01_kepal_vs_cubit_per_frame.jpg,02_tangan_hilang_padahal_terlihat.
      jpg}: deleted from research-can via git rm -r per Owner instruction & AGENTS.md §5.
      • r22/temporal/__pycache__/ & r22/temporal/curated_sequences_cache.npz: local Python/NumPy cache excluded (0 B
      committed).
      • frontend/implementation/{node_modules,.next,out} & local .webm/.y4m streams: retained only in local worktrees
      (/srv/sketchbook/mediapipe-optimize/r22-nui-lab and /srv/sketchbook/mediapipe-optimize/r22b-handstate), never
      pushed.
  • Verified git ls-remote origin output (after deleting r22-nui-lab and r22b-handstate):
    745bb6d840793dcab8558f65aef6bfac58807e79    HEAD
    24b364b29e74ac75d92b3c0103217c86d12ab17a    refs/heads/can
    8276abfe25842c21fe0765375fa3946a1cfea6d0    refs/heads/claude-monorepo
    50f495c7a798292a43a7220512405a601f7844de    refs/heads/fix/face-anchor-frame-dimensions
    f65e4d53cfe37d9b4a012d0c466c8afe5df9a704    refs/heads/gameplay-footprint
    b6554aa04a1074603497a1476356e319fb92178b    refs/heads/integration/dias-repo-migration-20261119
    745bb6d840793dcab8558f65aef6bfac58807e79    refs/heads/main
    424e0772957930cb4f5d0ac1315f97afc3d1d894    refs/heads/nui-lab-qa-0.22.1
    f728ff1dac0aa539f5e79d55f447a4b16f79eb67    refs/heads/nui-r18-ux3-live-lab
    f6d00c8467a0a2ddcb037194ea009c2db0d3cd38    refs/heads/research-can
    8435b13e9a42b2114996e8cd41e5a13592b5205c    refs/heads/ujang-monorepo

  • Decisions NOT made: No product adoption into main; no deployment performed by Agy; no supervised model
  (M1/M1x/M2) trained on RULE_DERIVED labels; physical webcam backlight confidence & low-light thresholds not yet
  validated on Owner hardware.
  • Risks / blockers / next action: Wave 2 (B5.2 guided capture dataset freeze, B6 supervised training, B7.3 offline
  WebM low-light replay, and U1..U7 live webcam acceptance) awaits Owner physical capture on DEV.
  • Owner action needed: Instruct Ujang to deploy DEV by following
  /srv/sketchbook/mediapipe-optimize/research-can/r22b/candidates/r22b-handstate/APPLY.md from research-
  can@f6d00c8467a0a2ddcb037194ea009c2db0d3cd38 (NEXT_PUBLIC_GIT_COMMIT=f6d00c8467a0a2ddcb037194ea009c2db0d3cd38,
  NEXT_PUBLIC_GIT_BRANCH=research-can/r22b-handstate, NEXT_PUBLIC_APP_VERSION=0.29.1-alpha+r22b).

────────────────────────────────────────────────────────────
> ini udah kah?

  Ya, sudah selesai 100% dan sudah terverifikasi di GitHub.

  Ringkasan cepat:

  • research-can remote SHA: f6d00c8467a0a2ddcb037194ea009c2db0d3cd38 (f6d00c8)
  • Patch & APPLY.md sudah dipublikasikan dan diverifikasi git write-tree dari detached main@745bb6d:
      • R22
      (/srv/sketchbook/mediapipe-optimize/research-can/r22/candidates/r22-nui-lab/r22_main-745bb6d_to_1bb1a71.patch):
      bed64432519e12fa42d927d5e5883df98df3a36c (exact match)
      • R22B kumulatif
      (/srv/sketchbook/mediapipe-optimize/research-can/r22b/candidates/r22b-handstate/r22b_main-745bb6d_to_8f74db4.pa
      tch) & inkremental
      (/srv/sketchbook/mediapipe-optimize/research-can/r22b/candidates/r22b-handstate/r22b_incremental_1bb1a71_to_8f7
      4db4.patch): 16806cb23382a0655c040b3398903feeeaf0fe7b (exact match)
  • Tes di hasil apply detached R22B (Node 22+):
      • tests/nui-lab + tests/owner-build-manifest.test.ts: 23/23 file, 264/264 tes PASS
      • Gameplay tests/input/{hand-stroke-surface,two-hand-surface,eraser-controls}: 39/48 PASS, 9/48 FAIL (sama
      persis dengan main@745bb6d)
  • Governance & kebersihan repo:
      • Plan di-rename ke [WIP] 02_MANDAT_AGY_R22B.md file:///srv/sketchbook/mediapipe-optimize/research-
      can/docs/plan-rev/R22B/%5BWIP%5D%2002_MANDAT_AGY_R22B.md dengan §1 diperbarui.
      • docs/plan-rev/R22B/bukti_khusus_owner/ (2 JPG) sudah dihapus dari research-can.
      • Manifests (SHA256SUMS.txt + published_vs_excluded_manifest.json), LOG.md, dan README.md sudah disinkronkan
      dalam commit yang sama.
      • Branch remote r22-nui-lab dan r22b-handstate sudah dihapus dari origin (diverifikasi lewat git ls-remote
      origin); worktree lokal tidak dihapus.


  Tinggal 1 langkah dari Owner: minta Ujang deploy DEV mengikuti
  /srv/sketchbook/mediapipe-optimize/research-can/r22b/candidates/r22b-handstate/APPLY.md menggunakan research-
  can@f6d00c8467a0a2ddcb037194ea009c2db0d3cd38.

ini, gimana gw bilang ujang, atau lu cek lagi?

---

---

## L6-M090 | Assistant | waktu tidak ada


Udah gw cek ulang langsung di GitHub, dan klaim AGY bener:
- `research-can` sekarang di `f6d00c8`.
- Branch `r22-nui-lab` dan `r22b-handstate` udah hilang. Yang tersisa `main`, `research-can`, sama branch-branch lama.
- Foto lu udah nggak ada di versi terbaru. Tapi masih ada di history git, jadi masih bisa dibuka lewat commit lama.
- Checksum patch R22B cocok. Gw tempel ke `main@745bb6d`, hasilnya identik dengan R22B yang kita tes.
- Gw juga jalanin semua gate deploy di hasil itu, dan semuanya lolos: type check, lint, 264/264 tes, dan build statis. Badge `0.29.1-alpha+r22b (f6d00c8)` muncul di halaman `/nui-lab`.

Tiga kekurangan kecil di `APPLY.md` bikinan AGY. Semuanya udah gw tutup di prompt Ujang:
- Folder kerjanya di `/tmp`, yang bisa kehapus kalau WSL restart.
- SHA research-can nggak dikunci.
- Nggak ada langkah backup buat rollback.

**Prompt buat Ujang:**

> Deploy R22B ke DEV `/nui-lab`. Jangan sentuh `main` atau production, dan jangan push apa pun ke GitHub.
>
> **Konteks**
> - Repo `github.com/lustresense/hitl-momo`.
> - Branch kode R22 dan R22B sudah dihapus. Semua kode sekarang ada sebagai patch di branch `research-can`, yang sengaja dibuat tidak nyambung dengan `main`.
> - DEV sekarang menjalankan R22 `1bb1a71`. Itu titik rollback.
>
> 1. Backup build dan konfigurasi DEV yang sekarang (R22 `1bb1a71`), dengan cara yang sama seperti backup R20 kemarin.
> 2. Di clone repo di server, jalankan `git fetch origin main research-can`. Lalu ambil patch dari SHA yang dikunci ke folder permanen, bukan `/tmp`:
>    `git show f6d00c8467a0a2ddcb037194ea009c2db0d3cd38:r22b/candidates/r22b-handstate/r22b_main-745bb6d_to_8f74db4.patch > <folder>/r22b.patch`
>    Cek `sha256sum` harus `4d677b8f08a8fafb43071428564e6172f6a555ca1970535be9cb44da6e929f19`.
> 3. Buat worktree bersih di folder permanen: `git worktree add --detach <dir> 745bb6d840793dcab8558f65aef6bfac58807e79`.
>    Lalu `git apply --index <folder>/r22b.patch`. `git write-tree` harus `16806cb23382a0655c040b3398903feeeaf0fe7b`. Kalau beda, stop dan lapor.
> 4. Di `frontend/implementation` pakai Node 22. Jalankan berurutan:
>    - `npm ci`
>    - `npx tsc --noEmit`
>    - `npm run lint`
>    - `npx vitest run tests/nui-lab tests/owner-build-manifest.test.ts`, harus 23 file / 264 tes lulus
>    - tes gameplay `tests/input/{hand-stroke-surface,two-hand-surface,eraser-controls}`, harus 39/48 lulus dengan 9 gagal yang sama seperti `main`
> 5. Build dengan:
>    `NEXT_PUBLIC_TEST_HOOKS=0 NEXT_PUBLIC_GIT_COMMIT=f6d00c8467a0a2ddcb037194ea009c2db0d3cd38 NEXT_PUBLIC_GIT_BRANCH=research-can/r22b-handstate NEXT_PUBLIC_APP_VERSION=0.29.1-alpha+r22b npm run build`
>    `out/nui-lab.html` harus mengandung `0.29.1-alpha+r22b`.
> 6. Arahkan DEV ke folder `out/` yang baru, dengan mekanisme yang sama seperti deploy R22 kemarin. Restart service DEV saja.
> 7. Cek `/nui-lab`, `/nui-lab/canvas`, `/nui-lab/gesture`, dan `/nui-lab/diagnostics` semuanya 200, dan badge menampilkan `0.29.1-alpha+r22b (f6d00c8)`.
> 8. Jangan `reset` atau `clean` di checkout DEV yang lama, dan jangan baca secret.
>
> Lapor: hasil tiap langkah, path yang sekarang live, dan cara rollback ke R22.

Satu koreksi buat AGY: dia bilang "selesai 100%", padahal itu cuma migrasinya. Training dan perbaikan low-light belum jalan, karena nunggu lu tes di DEV dan rekam berpandu.

---

---

## L6-M091 | User | 2026-11-20 13:25:55


message time: 2026-11-20 13:25:55

Training dan perbaikan low-light belum jalan

lah kenapa sih cokkkk ga sekalian anjing anjing training lagi training lagi, apa nunggu data dari gw?

---

---

## L6-M092 | Assistant | waktu tidak ada


Iya, nunggu data dari lu, dan memang cuma lu yang bisa ngasih. Training di sini cuma sekali, bukan training berulang-ulang.

**Kenapa harus nunggu lu:**
- **Training.** Label di export lama berasal dari aturan yang salah tadi. Model yang dilatih pakai itu cuma belajar ngulang bug kepal→cubit. Label yang bener harus datang dari instruksi: layar nyuruh "KEPAL", lu kepal, labelnya otomatis "KEPAL". Alat rekam berpandu itu (`?capture=1`) baru dibikin di Wave 1, dan baru bisa lu pakai setelah Ujang deploy R22B ke DEV. Jadi sebelumnya memang belum ada cara buat ngumpulin label yang bener.
- **Low-light.** Yang diuji itu kamera lu, ruangan lu, dan jendela di belakang lu. Server AGY nggak punya webcam, dan backlight kamar lu nggak bisa ditiru di sana.

**Waktu yang lu butuhin cuma ±35 menit:** rekam berpandu ±25 menit dan A/B low-light ±10 menit. Setelah itu, training sampai laporan keputusan targetnya beberapa jam aja, bukan berhari-hari.

**Kalau waktunya mepet:** fix kepal kebaca cubit udah jalan tanpa training (gate G1′ di R22B). Training itu buat bikin hasilnya lebih tahan di tangan orang lain dan kondisi lain, bukan syarat buat demo. Kalau nggak keburu, R22B tanpa model terlatih tetap layak lu tunjukin, dan model terlatih bisa ditulis sebagai pekerjaan lanjutan.

**Tapi lu bener, ada yang bisa jalan sekarang tanpa nunggu lu.** Itu salah urutan di mandat gw. Kirim ini ke Argon:

> **Wave 2-A, kerjakan sekarang paralel tanpa menunggu Owner.** Tetap di `research-can`, tanpa branch, tidak ada deploy.
> 1. **Pipeline satu perintah.** Dari export guided capture Owner, satu perintah harus menjalankan semuanya:
>    - bangun dataset dengan split K7 dan hash,
>    - latih M1, M1x, dan M2,
>    - evaluasi terhadap B1 di set uji,
>    - ambil keputusan sesuai aturan B6,
>    - hasilkan K6, model card, dan patch `_v2` kalau model diadopsi.
>
>    Uji sekarang secara dry-run pakai fixture label lemah dan data sintetis. Angka dry-run diberi label `DRY_RUN`, bukan metrik.
> 2. **Pretraining dari data publik.** Verifikasi lisensi dan definisi kelas dari dataset card dulu, misalnya HaGRIDv2 yang sudah dipakai repo untuk median skeleton.
>    - Ekstrak landmark dengan MediaPipe 0.10.14, lalu petakan ke K4 v1.1.
>    - Ini hanya untuk inisialisasi model, **tidak diadopsi**. Angka dilaporkan di split publik saja.
> 3. **Low-light offline sementara.** Jalankan grid replay (mdc/mpc/mtc, ROI-rescue, center-crop) di data non-personal yang sudah ada, misalnya bxr7, plus dataset publik low-light yang lisensinya jelas. Hasilnya diberi label `PROXY`, karena bukan kamera Owner.
> 4. **Target waktu:** begitu export capture Owner masuk, training sampai laporan keputusan selesai dalam ≤ 3 jam.
> 5. **Larangan tetap:** tidak ada model yang diadopsi tanpa lolos B6 di data Owner.

Urutan lu: Ujang deploy R22B, lu tes 10 menit, rekam berpandu 25 menit, lalu export JSON-nya kasih ke AGY. Ujang lagi ngerjain buku progres, jadi deploy-nya bisa diselipin pas dia senggang. Bagian lu baru mulai setelah DEV live.

---

---
