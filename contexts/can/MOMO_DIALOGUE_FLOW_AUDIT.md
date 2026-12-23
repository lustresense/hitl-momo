# Audit Lengkap Interaksi & Kalimat Momo — Sketchbook Universe

Dokumen ini memetakan **seluruh kalimat aktif Momo**, **diagram alur `if/else` sesuai interaksi user**, **ekspresi Momo**, serta **daftar overlap, konflik prioritas, dan teks mati** yang saat ini hidup di repo aktif `ujang-monorepo/frontend/implementation/`.

Fokus dokumen ini khusus pada **kalimat & alur dialog** (audit animasi dipisah di tahap berikutnya).

---

## 1. Peta Global Layar & Override Tertinggi

Di seluruh aplikasi, komponen `<SpeechBubble>` (`src/features/shared/SpeechBubble.tsx`) memiliki **1 override global** yang selalu menang di atas kalimat layar mana pun jika mode kamera aktif dan tangan hilang selama `900 ms`.

```mermaid
flowchart TD
    A["Render SpeechBubble di layar mana pun"] --> B{"HandReacquireAlert aktif? (kamera ON + handNeedsOpenPose >= 900ms)"}
    B -- "Ya (Prioritas 0 — Global Hijack)" --> C["Momo pindah ke atas-tengah: 'Tangannya kurang jelas nih! Coba buka 5 jarimu menghadap kamera sebentar biar aku bisa lihat lagi, ya.'"]
    B -- "Tidak" --> D["Jalankan state machine kalimat milik layar aktif"]
    D --> E["1. Cover / Onboarding"]
    D --> F["2. Pilih Level"]
    D --> G["3. World (Level 1-3)"]
    D --> H["4. Canvas (Level 1-3)"]
    D --> I["5. Ending (Pusat Halaman)"]
    D --> J["6. Tutorial 3 Kartu (Legacy /onboarding/card)"]
```

---

## 2. Layar 1 — Cover & Onboarding (`src/domain/copy/cover.ts`)

```mermaid
flowchart TD
    S0["Masuk /onboarding (CoverScreen)"] --> S1{"Status Kamera & Gate"}
    S1 -- "Idle sebelum izin (mumble rotasi)" --> M1["mumbleLines[0..2]: Pilih cara mainmu (kamera / mouse & sentuh)"]
    S1 -- "Klik Lanjut sebelum centang" --> M2["flashUnchecked: 'Centang persetujuan dulu, ya.'"]
    S1 -- "Klik saklar sebelum klik Lanjut" --> M3["flashNeedContinue: 'Pencet Lanjut dulu, ya.'"]
    S1 -- "Kamera dimatikan saat gate terbuka" --> M4["cameraOffNudge: 'Aku belum bisa lihat kamu nih. Coba nyalakan kameranya, ya.'"]
    S1 -- "Izin kamera ditolak / gagal" --> M5["cameraDeniedMumble: 'Kameranya belum bisa nyala, nggak apa-apa! Kita tetap bisa lanjut pakai mouse atau sentuh.'"]
    S1 -- "Kamera siap ATAU klik Main pakai Mouse/Sentuh" --> I0{"Ada studentName?"}
    I0 -- "Ya" --> I1["Intro Line 0: 'Aku Momo, temanmu di dunia buku gambar ini, **Nama**!'"]
    I0 -- "Tidak" --> I2["Intro Line 0: 'Aku Momo, temanmu di dunia buku gambar ini!'"]
    I1 --> I3["Intro Line 1 -> 2 -> 3 (berurutan)"]
    I2 --> I3
    I3 --> I4["CTA: 'Ayo!' -> Masuk ke Level 1 / Pilih Level"]
```

| Kondisi / Trigger | Sumber File | Kalimat Aktif Momo | Catatan Audit |
| :--- | :--- | :--- | :--- |
| Gate idle (rotasi 1) | `copy/cover.ts` | "Pilih cara mainmu: nyalakan kamera atau pakai mouse dan sentuh." | Sudah ramah mode mouse & kamera. |
| Gate idle (rotasi 2) | `copy/cover.ts` | "Siap! Klik tombol kamera atau main pakai mouse dan sentuh." | Aman, tapi 3 variasi mumble agak repetitif. |
| Gate idle (rotasi 3) | `copy/cover.ts` | "Geser saklar kamera di sebelah, atau langsung main pakai mouse dan sentuh." | Aman. |
| Belum centang setuju | `copy/cover.ts` | "Centang persetujuan dulu, ya." | Singkat & jelas. |
| Belum pencet Lanjut | `copy/cover.ts` | "Pencet Lanjut dulu, ya." | Singkat & jelas. |
| Kamera OFF nudge | `copy/cover.ts` | "Aku belum bisa lihat kamu nih. Coba nyalakan kameranya, ya." | Aman. |
| Kamera gagal / ditolak | `copy/cover.ts` | "Kameranya belum bisa nyala, nggak apa-apa! Kita tetap bisa lanjut pakai mouse atau sentuh." | Aman. |
| Intro 0 (bernama) | `copy/cover.ts` | "Aku Momo, temanmu di dunia buku gambar ini, **Nama**!" | Aman. |
| Intro 0 (anonim) | `copy/cover.ts` | "Aku Momo, temanmu di dunia buku gambar ini!" | Aman. |
| Intro 1 | `copy/cover.ts` | "Di dalam buku ini ada **Thinman** yang terjebak di halaman sobek." | Aman. |
| Intro 2 | `copy/cover.ts` | "Gambarmu bisa hidup jadi benda nyata buat bantu dia lewat!" | Aman. |
| Intro 3 | `copy/cover.ts` | "Siap masuk ke bukunya?" | Aman. |

---

## 3. Layar 2 — Pilih Level (`src/domain/copy/levels.ts`)

```mermaid
flowchart TD
    L0["Masuk /levels (LevelSelectScreen)"] --> L1{"freshStage baru terbuka?"}
    L1 -- "Ya" --> L2["'Level X sudah kebuka! Dekatkan tangan ke pitanya, lalu cubit dan tarik ke bawah.'"]
    L1 -- "Tidak" --> L3{"allDone (semua 3 level selesai)?"}
    L3 -- "Ya" --> L4["'Semua level sudah selesai. Hebat! Mau main lagi? Tarik salah satu pitanya.'"]
    L3 -- "Tidak" --> L5{"Ada studentName?"}
    L5 -- "Ya" --> L6["'Yuk **Nama**, tarik pita **Level X** ke bawah buat mulai!'"]
    L5 -- "Tidak" --> L7["'Tarik pita **Level X** ke bawah buat mulai, yuk!'"]
```

| Kondisi / Trigger | Sumber File | Kalimat Aktif Momo | Catatan Audit |
| :--- | :--- | :--- | :--- |
| Baru buka level baru (`freshStage`) | `copy/levels.ts` | "Level {N} sudah kebuka! Dekatkan tangan ke pitanya, lalu cubit dan tarik ke bawah." | **Overlap mode mouse:** Masih menyebut "Dekatkan tangan... cubit" walau user main pakai mouse. |
| Semua level selesai (`allDone`) | `copy/levels.ts` | "Semua level sudah selesai. Hebat! Mau main lagi? Tarik salah satu pitanya." | Aman (netral untuk mouse & kamera). |
| Default bernama | `copy/levels.ts` | "Yuk **Nama**, tarik pita **Level {N}** ke bawah buat mulai!" | Aman & ringkas. |
| Default anonim | `copy/levels.ts` | "Tarik pita **Level {N}** ke bawah buat mulai, yuk!" | Aman & ringkas. |

---

## 4. Layar 3 — World / Stage 1, 2, 3 (`src/domain/copy/world.ts` & `WorldScreen.tsx`)

### 4A. Diagram Alur `if/else` World Intro (`WorldIntroOverlay.tsx`)

```mermaid
flowchart TD
    W0["Masuk Level 1 / 2 / 3 (Intro Cerita)"] --> W1["Line 0: Cerita pembuka sesuai stage (focus: thinman)"]
    W1 --> W2["Line 1: Masalah rintangan sesuai stage (focus: ahead)"]
    W2 --> W3["Line 2 (nudge): Ajak naik ke kanvas langit"]
    W3 --> W4{"User klik/tahan 'Aku mengerti' atau 'Lewati cerita'"}
    W4 --> W5["Transisi naik ke Canvas Level N"]
```

### 4B. Diagram Alur `if/else` World Aktif (`WorldScreen.tsx`)

Urutan `if/else` di bawah ini adalah **urutan prioritas persis di kode** (`WorldScreen.tsx` baris 185–238):

```mermaid
flowchart TD
    A0["WorldScreen aktif"] --> A1{"postPlaceMode === 'rising'?"}
    A1 -- "Ya (Prioritas 1)" --> B1["Anchor: corner | 'Satu benda lagi. Yuk ke langit!' (bubble hilang pas transisi selesai)"]
    A1 -- "Tidak" --> A2{"runtime.outcome === 'fail'?"}
    A2 -- "Ya (Prioritas 2)" --> B2["Anchor: mid | Mood: Berpikir | Cek failReason: fall / spike / danger + FailPanel"]
    A2 -- "Tidak" --> A3{"runtime.outcome === 'success'?"}
    A3 -- "Ya (Prioritas 3)" --> B3["Anchor: side | Mood: Bangga | Sequence 3 kalimat win (gameplay -> literacy -> unlockedLine)"]
    A3 -- "Tidak" --> A4{"phase === 'falling'?"}
    A4 -- "Ya (Prioritas 4)" --> B4["Anchor: corner | Mood: Semangat | 'Wah, bendanya jatuh dari langit!'"]
    A4 -- "Tidak" --> A5{"phase === 'placing'?"}
    A5 -- "Ya (Prioritas 5)" --> B5["Anchor: corner | Mood: Semangat | 'Sudah mendarat! Cubit lalu geser posisinya, lalu tahan diam sampai **Taruh di sini** penuh.'"]
    A5 -- "Tidak" --> A6{"postPlaceMode !== 'none'?"}
    A6 -- "need-more (Prioritas 6a)" --> B6a["'Thinman masih butuh X benda lagi buat lewat/naik. Cubit dan tahan di mana aja buat gambar.'"]
    A6 -- "ready-play (Prioritas 6b)" --> B6b["'Sudah pas! Cubit dan tahan di mana aja untuk mulai jalan.'"]
    A6 -- "reposition-ready (Prioritas 6c)" --> B6c["'Sudah pas? Cubit dan tahan buat mencoba lagi.'"]
    A6 -- "Tidak" --> A7{"runtime.stuck === true? (3.5 detik tak bergerak)"}
    A7 -- "Ya (Prioritas 7)" --> B7["Anchor: corner (kanan) | Mood: Berpikir | 'Kayaknya Thinman terjepit! Ketuk **Geser benda** atau **Gambar lagi** di kanan atas.'"]
    A7 -- "Tidak (Prioritas 8 — Default Gameplay)" --> B8["Anchor: corner | Mood: Semangat | 'Antar Thinman ke papan petunjuk: pakai tombol arah atau cubit-geser, cubit cepat buat lompat.'"]
```

### 4C. Tabel Kalimat World per Stage & Kondisi

| Stage / Fase | Ekspresi | Kalimat Aktif Momo | Catatan Audit |
| :--- | :--- | :--- | :--- |
| **Level 1 Intro 1** | Senang / Semangat | "Halo! Ini halaman pertama buku sketsa — **Thinman** mau melangkah ke papan petunjuk di seberang." | Aman. |
| **Level 1 Intro 2** | Khawatir | "Waduh, kertasnya sobek lebar banget di depan! Tanpa pijakan, dia nggak bisa lewat." | Aman. |
| **Level 1 Nudge** | Semangat | "Yuk naik ke kanvas langit! Aku temani coba semua alat gambar buat bikin jembatan pertamamu." | **Overlap:** Di Canvas L1 Momo langsung nyambut lagi dengan kalimat pengenalan alat, jadi agak dobel. |
| **Level 2 Intro 1** | Semangat | "Keren, kita sampai di **Menara Lipatan**! **Thinman** harus memanjat sampai dataran paling atas." | Aman. |
| **Level 2 Intro 2** | Khawatir | "Tebing kertasnya terlalu tinggi dan belum ada tangga atau pijakan di depan!" | Aman. |
| **Level 2 Nudge** | Semangat | "Yuk naik ke kanvas langit buat gambar pijakan atau tangga biar Thinman bisa naik!" | Aman. |
| **Level 3 Intro 1** | Khawatir | "Hati-hati... asap penghapus mulai menyelimuti lorong terakhir dan lantainya penuh duri tajam!" | Aman. |
| **Level 3 Intro 2** | Semangat | "Ayo bantu **Thinman** melintas dengan aman sampai papan petunjuk terakhir menuju danau!" | Aman. |
| **Level 3 Nudge** | Semangat | "Yuk naik ke kanvas langit! Pilih gambar yang benar-benar aman buat Thinman." | Aman. |
| **Falling** | Semangat | "Wah, bendanya jatuh dari langit!" | Aman, singkat. |
| **Placing** | Semangat | "Sudah mendarat! Cubit lalu geser posisinya, lalu tahan diam sampai **Taruh di sini** penuh." | **Overlap mode mouse:** Tidak ada versi kalimat untuk klik-geser mouse. |
| **Illegal Placement** | — (chip error) | "Posisi ini menyentuh batas panggung atau benda lain. Geser sedikit, ya." | Muncul di chip error, bukan bubble Momo. |
| **Post-Place: need-more** | Semangat | "Thinman masih butuh {N} benda lagi buat {lewat/naik}. Cubit dan tahan di mana aja buat gambar." | **Overlap mode mouse:** Masih hardcoded "Cubit dan tahan". |
| **Post-Place: ready-play** | Semangat | "Sudah pas! Cubit dan tahan di mana aja untuk mulai jalan." | **Overlap mode mouse:** Masih hardcoded "Cubit dan tahan". |
| **Post-Place: reposition-ready** | Semangat | "Sudah pas? Cubit dan tahan buat mencoba lagi." | **Overlap mode mouse:** Masih hardcoded "Cubit dan tahan". |
| **Rising** | Semangat | "Satu benda lagi. Yuk ke langit!" | Aman, singkat. |
| **Gameplay (default)** | Semangat | "Antar Thinman ke papan petunjuk: pakai tombol arah atau cubit-geser, cubit cepat buat lompat." | Agak panjang untuk bubble sambil main. |
| **Gameplay (stuck 3.5 dtk)** | Berpikir | "Kayaknya Thinman terjepit! Ketuk **Geser benda** atau **Gambar lagi** di kanan atas." | Bagus & actionable. |
| **Fail: fall** | Berpikir | "Thinman belum sampai ke seberang. Coba geser posisinya atau tambah pijakan baru." | Aman. |
| **Fail: spike** | Berpikir | "Thinman menyentuh duri. Coba bikin jalur aman di atasnya." | Aman. |
| **Fail: danger** | Berpikir | "Benda ini bikin Thinman celaka. Bisa jadi tebakan AI tadi kurang pas. Yuk cek lagi atau gambar ulang!" | Bagus, nyambung ke HITL. |
| **Win L1 (3 baris)** | Bangga | 1) "Kamu berhasil membuat jalur untuk Thinman menyeberangi celah!" 2) "AI hanya menebak. Kamu yang memutuskan." 3) "Level 2 sudah kebuka!" | Aman. |
| **Win L2 (3 baris)** | Bangga | 1) "Kamu berhasil menemukan jalan ke halaman atas!" 2) "Bandingkan ketiga tebakan. Persen tinggi belum tentu benar." 3) "Level 3 sudah kebuka!" | Aman. |
| **Win L3 (3 baris)** | Bangga | 1) "Kamu berhasil keluar dari Lorong Kabut!" 2) "Persen tinggi tidak menjamin benar. Periksa gambar dan akibatnya." 3) "Semua level selesai!" | Aman. |

---

## 5. Layar 4 — Canvas (`CanvasScreen.tsx`, `useCanvasBridge.ts`, `useLevel1ToolGuide.ts`, `copy/canvas.ts`)

Ini area dengan **tumpukan kondisi `if/else` terbanyak** dan sumber utama overlap teks yang bikin bingung.

### 5A. Diagram Prioritas `if/else` di `<SpeechBubble>` Canvas (`CanvasScreen.tsx` baris 459–464)

```mermaid
flowchart TD
    C0["CanvasScreen render SpeechBubble"] --> C1{"hideForThrow || quietWhileDrawing (>1.2s aktif coret)?"}
    C1 -- "Ya" --> HIDE["Bubble disembunyikan sementara"]
    C1 -- "Tidak" --> P1{"1. correctionRelief aktif? (2.3 detik pas koreksi pertama kali di sesi)"}
    P1 -- "Ya (OVERLAP BUG!)" --> R1["3 beat: 'Oh... aku salah ya?' -> 'Makasih udah benerin aku.' -> 'Ternyata nggak apa-apa salah.' (MENIMPA reaksi bahaya/hiasan stiker!)"]
    P1 -- "Tidak" --> P2{"2. introDrawLocked (1350ms awal) && showFirstRecommendation?"}
    P2 -- "Ya" --> R2["'Buat **Level N**, kamu bisa gambar salah satu benda ini.' + chips rekomendasi"]
    P2 -- "Tidak" --> P3{"3. toolGuide.prompt !== null? (Level 1 + siklus 0 + user sudah klik minimal 1 alat)"}
    P3 -- "Ya" --> R3["Panduan alat berikutnya: pencil -> eraser -> undo -> redo -> clear -> done"]
    P3 -- "Tidak" --> P4["4. Fallback ke resolveCanvasMomoVisual()"]
```

### 5B. Diagram `if/else` di dalam `resolveCanvasMomoVisual()` (`useCanvasBridge.ts`)

```mermaid
flowchart TD
    V0["resolveCanvasMomoVisual()"] --> V1{"stamp !== null? (Baru selesai pilih tebakan)"}
    V1 -- "danger (8 benda)" --> S_D["Mood: Kaget | 'Lah, **danger:Label** ini mah **danger:bahaya**! Kertasnya bisa sobek kena Thinman. Yakin mau **Lempar** atau **Gambar lagi**?'"]
    V1 -- "neutral (6 benda)" --> S_N["Mood: Bingung | 'Eh, **neutral:Label** itu cuma **neutral:hiasan** lho, nanti tembus kalau diinjek Thinman. Tetap mau **Lempar** atau **Gambar lagi**?'"]
    V1 -- "solid (6 benda)" --> S_S["Mood: Bangga | 'Sip! **safe:Label** ini **safe:aman dipijak**, Thinman bisa lewat di atasnya. Yuk **Lempar** ke panggung!'"]
    V1 -- "Tidak ada stamp" --> V2{"phase === 'predicting'?"}
    V2 -- "Ya" --> VP["Mood: L1 Semangat / L2 Bingung / L3 Khawatir | 'Hmm... ini gambar apa, ya?'"]
    V2 -- "Tidak" --> V3{"phase === 'prediction-error'?"}
    V3 -- "Ya" --> VE["Mood: Khawatir | 'Hmm, gambarmu belum terbaca. Mau tebak ulang atau gambar baru?'"]
    V3 -- "Tidak" --> V4{"phase === 'evaluating' && prediction?"}
    V4 -- "subMode === 'other'" --> VG1["'Arahkan tangan ke benda yang kamu gambar, lalu cubit dan tahan.'"]
    V4 -- "returnedToTop3 === true" --> VG2["'Balik ke tebakanku. Pilih yang paling pas, ya.'"]
    V4 -- "Default Top-3" --> VG3["guessQuestionLine(stage, rank1, pct, rank2) + 'Persen bukan jaminan benar. Kamu yang memutuskan.'"]
    V4 -- "Tidak" --> V5{"feedback === 'empty-drawing'?"}
    V5 -- "Ya" --> VEM["Mood: Bingung | 'Kanvasnya masih kosong. Gambar sesuatu dulu, ya.'"]
    V5 -- "Tidak" --> V6{"ctrlState.idleReady && ctrlState.hasInk?"}
    V6 -- "Ya" --> VI["Mood: Senang | 'Sudah selesai? Tunjuk **Tebak Gambarku**, lalu cubit dan tahan.'"]
    V6 -- "Tidak" --> V7{"showFirstRecommendation?"}
    V7 -- "Ya" --> VR["Mood: Senang | L1: 'Selamat datang di kanvas pertamamu! Yuk coba alat gambar...' / L2-3: 'Untuk **Level N**, aku saranin kamu gambar ini ya!...'"]
    V7 -- "Tidak (Default Drawing)" --> VD["Mood: Tenang | 'Gambar bendamu di kertas: cubit, tahan, lalu geser.'"]
```

### 5C. Tabel Kalimat Canvas & Temuan Overlap Spesifik

| Kondisi / Trigger | Ekspresi | Kalimat Aktif Momo | Catatan Audit |
| :--- | :--- | :--- | :--- |
| **Intro Lock (1350ms)** | Senang | "Buat **Level {N}**, kamu bisa gambar salah satu benda ini." | **Overlap:** Setelah 1.35 detik langsung ketimpa `recommend(stage)` sebelum user sempat coret apa-apa (teks loncat sendiri). |
| **First Recommendation L1** | Senang | "Selamat datang di kanvas pertamamu! Yuk coba alat gambar di kanan buat bikin jembatan pijakan untuk **Level 1**!" | **Overlap:** Dobel dengan `introDrawLocked` dan `WORLD_LEVEL_COPY[1].nudge`. |
| **First Recommendation L2/L3** | Senang | "Untuk **Level {N}**, aku saranin kamu gambar ini ya! Langsung cubit dan geser di kertas." | **Overlap mode mouse:** Masih bilang "cubit dan geser". |
| **Level 1 Tool Guide (5 langkah + done)** | Senang / Tenang | `pencil`: "Yuk mulai dengan **Pensil**..." / `eraser`: "...tombol **Hapus**..." / `undo`: "...tombol **Mundur**." / `redo`: "...Klik **Maju**!" / `clear`: "...tombol **Bersihkan**..." / `done`: "Sip, semua alat sudah kamu coba!..." | **Aneh:** Hanya jalan kalau user klik tombol toolbar dulu (`engaged = true`), jadi kalau user langsung coret pakai pensil lalu klik Tebak, panduan ini tidak pernah muncul sama sekali; tapi kalau user klik Hapus, tiba-tiba keluar langkah berurutan yang menimpa `askIdle`. |
| **Drawing default (`cue`)** | Tenang | "Gambar bendamu di kertas: cubit, tahan, lalu geser." | **Overlap mode mouse:** Harusnya beda saat mode mouse. |
| **Idle ready (`askIdle`)** | Senang | "Sudah selesai? Tunjuk **Tebak Gambarku**, lalu cubit dan tahan." | **Overlap mode mouse:** Di mode mouse harusnya "Sudah selesai? Klik **Tebak Gambarku**." |
| **Empty drawing** | Bingung | "Kanvasnya masih kosong. Gambar sesuatu dulu, ya." | Aman. |
| **Predicting** | L1 Semangat / L2 Bingung / L3 Khawatir | "Hmm... ini gambar apa, ya?" | Aman. |
| **Top-3 Evaluating (L1)** | Semangat | "Gampang! Ini pasti {label}, {pct}%. Bener gak? Persen bukan jaminan benar. Kamu yang memutuskan." | **Teks terlalu panjang** di dalam bubble + `momoLines[2]` (`pickInstruction`) dibuang diam-diam. |
| **Top-3 Evaluating (L2)** | Bingung (fog 0.4) | "{Label}? Eh, atau {second}? Kok aku jadi bingung. {Label} {pct}%, bener gak? Persen bukan jaminan benar. Kamu yang memutuskan." | Sama, 2 kalimat digabung jadi agak padat. |
| **Top-3 Evaluating (L3)** | Khawatir (fog 0.9) | "Aku nggak bisa lihat jelas... mungkin {label}, {pct}%. Terserah kamu ya. Kamu yang lebih tahu. Persen bukan jaminan benar. Kamu yang memutuskan." | Sangat panjang (4 kalimat sekaligus di atas panel Top-3). |
| **SubMode: Other** | Sesuai level | "Arahkan tangan ke benda yang kamu gambar, lalu cubit dan tahan." | **Overlap mode mouse:** Masih "Arahkan tangan... cubit dan tahan". |
| **SubMode: Back to Top-3** | Sesuai level | "Balik ke tebakanku. Pilih yang paling pas, ya." | Aman. |
| **Prediction Error** | Khawatir | "Hmm, gambarmu belum terbaca. Mau tebak ulang atau gambar baru?" | Aman. |
| **First Correction Relief (sekali/sesi)** | Kaget -> Malu -> Senang | 1) "Oh... aku salah ya?" 2) "Makasih udah benerin aku." 3) "Ternyata nggak apa-apa salah." | **BUG OVERLAP KRITIS:** Menimpa kalimat reaksi `Bahaya` / `Hiasan` / `Aman` selama 2.3 detik pasca-tebak! |
| **Post-Guess Sticker: Solid (6 benda)** | Bangga | "Sip! **safe:{Label}** ini **safe:aman dipijak**, Thinman bisa lewat di atasnya. Yuk **Lempar** ke panggung!" | Baru diterapkan (bersih + highlight hijau inline). |
| **Post-Guess Sticker: Neutral (6 benda)** | Bingung | "Eh, **neutral:{Label}** itu cuma **neutral:hiasan** lho, nanti tembus kalau diinjek Thinman. Tetap mau **Lempar** atau **Gambar lagi**?" | Baru diterapkan (bersih + highlight abu inline). |
| **Post-Guess Sticker: Danger (8 benda)** | Kaget | "Lah, **danger:{Label}** ini mah **danger:bahaya**! Kertasnya bisa sobek kena Thinman. Yakin mau **Lempar** atau **Gambar lagi**?" | Baru diterapkan (bersih + highlight merah inline). |

---

## 6. Layar 5 — Ending / Pusat Halaman (`src/domain/copy/ending.ts`)

```mermaid
flowchart TD
    E0["Masuk /ending (5 Fase Berurutan)"] --> E1["Fase 1: payung (Terjun Payung)"]
    E1 --> E1a["Launch: 'Selamat! Thinman sudah keluar dari lorong.'"]
    E1a --> E1b["Landed: 'Thinman mendarat dengan selamat.' -> 'Ini Pusat Halaman.'"]
    E1b --> E2["Fase 2: kolam (Kolam Tinta)"]
    E2 --> E2a["Prompt: 'Itu kolam tinta ajaib! Antar Thinman ke sana: cubit, lalu geser tanganmu ke **kanan**.'"]
    E2a --> E2b["Thinman masuk kolam -> Reaction: 'Eh! Kamu... hidup?'"]
    E2b --> E3["Fase 3: bicara (Penjelasan AI — 3 baris)"]
    E3 --> E3a["1. Berpikir: 'Aku ini gambaran dari AI, bukan AI yang sebenarnya.'"]
    E3a --> E3b["2. Penasaran: 'Aku menebak dari pola goresan yang pernah kulihat, jadi tebakanku bisa salah.'"]
    E3b --> E3c["3. Senang: 'Kamu yang memutuskan benda apa yang masuk ke dunia ini.' -> CTA 'Aku mengerti'"]
    E3c --> E4["Fase 4: rekap (Rekap Sesi)"]
    E4 --> E4a["'Ini semua yang kamu gambar dan pilih tadi.' + ringkasan dinamis (accept/correct/override/redraw) -> CTA 'Lanjut'"]
    E4a --> E5["Fase 5: akhir (Selesai)"]
    E5 --> E5a["'Thinman sekarang sudah bisa jalan sendiri.' -> 'Terima kasih sudah ikut bermain.' -> CTA 'Kembali ke sampul'"]
```

Catatan audit Ending:
- Fase `kolam` (`promptLine`) masih hardcoded `"cubit, lalu geser tanganmu ke **kanan**"` walaupun user main pakai mouse/tombol arah.
- Fase `bicara`, `rekap`, dan `akhir` sudah sangat bersih, tidak ada overlap.

---

## 7. Layar 6 — Tutorial 3 Kartu Legacy (`src/domain/copy/tutorial.ts`, route `/onboarding/card`)

Saat ini route default onboarding sudah langsung masuk ke **Level 1**, tapi file `tutorial.ts` dan `TutorialScreen.tsx` masih ada di repo sebagai route legacy `/onboarding/card`:
- **Intro:** `"Nah, **Nama**, sebelum berpetualang kita pemanasan lewat 3 kartu singkat ini, yuk!"` (atau versi anonim).
- **Kartu 1 (Jalan):** `"Ini **Thinman**! Cubit lalu geser ke **kanan** buat jalan."` -> `"Cubit cepat buat **lompat**..."` -> `"Asyik, terus geser ke kanan sampai bendera!"` -> `"Wih, lompatnya mantap!..."` -> `"Yeay, **Thinman** sampai!..."`
- **Kartu 2 (Aman/Bahaya/Hiasan):** `"Sisi **Aman** ini kuat dipijak..."` -> `"Sisi **Sobek** ini berbahaya..."` -> `"Kalau **Hiasan** di bawah cuma dekorasi. Aku kenal 20 benda ini!"` -> `"Udah kebayang kan? Yuk lanjut ke kartu terakhir!"`
- **Kartu 3 (Latihan Alat):** `"Di kertas ini, cubit lalu geser buat **menggambar**!"` + 5 kalimat `toolFeedback` (`pencil`, `eraser`, `undo`, `redo`, `clear`) -> `"Mantap, semua siap! Yuk masuk ke **Pilih level**."`

---

## 8. Ringkasan 6 Masalah Utama (Overlap, Konflik, & Teks Mati) yang Perlu Diberesin

| No | Jenis Masalah | Lokasi Kode | Dampak ke User | Saran Perbaikan Cepat |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Konflik Prioritas (Kritis)** | `CanvasScreen.tsx:460` (`correctionRelief` vs `stamp`) | Saat user pertama kali mengoreksi tebakan ke benda `Bahaya` atau `Hiasan`, kalimat `"Oh... aku salah ya?"` menimpa peringatan `"Lah, Kaktus ini mah bahaya!"` selama 2.3 detik. | Gabungkan / pindahkan `correctionRelief` hanya saat user memilih benda **aman**, atau hapus 3-beat timer agar reaksi kategori langsung terbaca instan. |
| **2** | **Loncatan Teks 1.35 Detik** | `CanvasScreen.tsx:461` (`introDrawLocked`) vs `useCanvasBridge.ts` (`recommend`) | Baru masuk kanvas, Momo ngomong `recommendIntro` lalu 1.35 detik kemudian teksnya langsung ketimpa `recommend` tanpa interaksi user. | Satukan jadi **1 kalimat tunggal** saat pertama masuk kanvas per level. |
| **3** | **Panduan Alat L1 Tanggung** | `useLevel1ToolGuide.ts` vs `useCanvasBridge.ts` | Panduan 5 alat L1 baru nyala kalau user klik tombol toolbar, lalu menimpa `askIdle`. Kalau user langsung gambar, tidak muncul sama sekali. | Putuskan apakah panduan 5 alat L1 mau dihapus (karena sudah ada ikon + label jelas di toolbar) atau dibuat pasif tanpa menimpa `askIdle`. |
| **4** | **Instruksi Gestur Bocor ke Mode Mouse** | `levels.ts`, `world.ts`, `canvas.ts`, `ending.ts` | User yang pilih **Main pakai Mouse / Sentuh** tetap disuruh `"cubit dan tahan"`, `"dekatkan tangan"`, `"sentil atas"` di hampir semua layar. | Tambahkan parameter `inputMode: "camera" | "mouse"` pada helper kalimat aksi agar otomatis ganti ke `"klik"` / `"geser"`. |
| **5** | **Kalimat Top-3 Kepanjangan** | `useCanvasBridge.ts:164` + `guess-model.ts:126` | Di Level 2 & 3, Momo menggabungkan 3–4 kalimat sekaligus di atas panel Top-3, sementara `momoLines[2]` (`pickInstruction`) dibuang diam-diam. | Potong jadi **1 kalimat pendek** sesuai nada level (L1 pede, L2 ragu, L3 kabut), buang kalimat pengisi `"Persen bukan jaminan benar..."` dari bubble. |
| **6** | **File Copy Legacy / Duplikat** | `src/domain/momo-script.ts` (`LINES`, `momoGuessQuestion`, `momoGuessMumble`) & `CANVAS_COPY.sticker.line` | Ada 2 sumber kalimat paralel (`momo-script.ts` masih pakai istilah `"Bab"` lama & kalimat placeholder yang tidak dipakai layar utama). | Hapus dictionary `LINES` / fungsi mati yang sudah digantikan `src/domain/copy/*` setelah kamu kunci naskah final dari dokumen ini. |
