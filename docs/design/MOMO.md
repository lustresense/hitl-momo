# MOMO.md: fungsi, visual, dan animasi Momo

Acuan tunggal buat orang atau AI agent soal Momo. Berlaku untuk **Style 2.0** (`[data-ui="style-2"]`), satu-satunya gaya resmi. Aturan visual keseluruhan ada di [VISUAL-STYLE.md](VISUAL-STYLE.md).

## 0. Aturan wajib buat agent

1. **Momo cuma satu:** `frontend/implementation/src/components/momo/` (`MomoAvatar.tsx`, `momo-engine.ts`, `momo-art.ts`, `momo-wing.ts`). Jangan gambar ulang, jangan bikin salinan baru. Satu-satunya pengecualian yang sudah ada: SVG loader di `DreamLoader.tsx`, warnanya harus sama.
2. **Momo tidak punya outline.** Tidak ada tinta cokelat atau hitam di badan, sayap, ekor, atau muka.
3. **Warna ditanam di SVG.** Dilarang menimpa `fill` atau `stroke` Momo dari CSS, dan dilarang pakai `display: none` untuk menyembunyikan lapisan.
4. **CSS tampilan Momo cuma di `app/styles/momo-character.css`** (bayangan). `momo.css` hanya posisi, ukuran, dan balon.
5. **Nama class pembungkus: `s2-momo`.**
6. **Posisi diatur `MomoStage`, gerak badan dan muka diatur engine.**
7. **Lihat dulu, baru klaim selesai.** Screenshot, bandingkan dengan Momo di cover.

Penjaga otomatis: `tests/features/shared/momo-style-2.test.ts`.

## 1. Fungsi Momo di game

Momo adalah teman berbentuk layang-layang yang bicara lewat bubble teks. Di kode game tertulis jelas: ekspresinya **hanya visual**, dia tidak pernah mengambil keputusan dan tidak pernah membuat objek. Keputusan tetap di siswa (human in the loop).

| Layar | Peran Momo |
|---|---|
| Cover | tidur, dibangunkan siswa, menawarkan mode kamera (`/onboarding/cam`) atau pointer (`/onboarding/point`); keluar ke kanan saat buku dibuka |
| Tutorial | terbang ke objek yang dijelaskan, menunjuk dengan sayap |
| Pilih level | masuk dari kanan, memberi guide di tengah sesuai progres level, lalu diam di kiri |
| Canvas | menyampaikan tebakan AI dan menunggu siswa memilih |
| World | memberi konteks, bereaksi |
| Ending | pendamping rekap |
| Alert tangan hilang | Momo yang sama terbang ke atas tengah, tidak dibuat Momo kedua |

Kabut Penghapus (`setFog` 0 sampai 1) hanya efek visual di muka: di bawah 0,15 tidak ada, sedang lewat sesekali, mulai 0,7 menetap. Tidak boleh mengubah apa yang Momo katakan atau angka apa pun.

## 2. Karakter

Layang-layang hijau yang jadi gambar pertama yang hidup di dunia buku. Perannya teman yang nemenin, bukan guru yang menilai. Sifat: penasaran, ramah, gampang kaget, suka ngantuk.

Dua hal yang harus selalu terasa:
- **Dia benda ringan di udara.** Tidak pernah benar benar diam, dan tidak pernah berhenti mendadak.
- **Dia punya niat.** Mata atau badan bergerak duluan, baru pindah.

## 3. Visual style

Gaya resmi: **paper cutout tanpa outline**. Kedalaman cuma dari gradasi halus dan satu bayangan lembut. Warna ini tertanam di SVG, jadi Momo tetap benar walau dipasang di luar `[data-ui="style-2"]`.

| Bagian | Warna |
|---|---|
| Badan | gradasi `#e3f4d2, #bfe0a1, #9ccb78` |
| Sayap dan berlian | gradasi `#f0925a, #e4551b, #c9481a` |
| Mata, mulut, ekor, pita | `#305817` (hijau tua) |
| Kilau mata | `#FEFEFE` |
| Bayangan | `drop-shadow(0 6px 10px rgba(30,60,15,.28))` |
| Air mata dan keringat | `#CDEBF5` |

Bentuk:
- `viewBox="0 0 1389 2058"`, rasio sekitar 2 : 3. Ukuran dasar di `MomoStage` 176 × 261 px, lalu diskalakan per posisi. Jangan digepengkan.
- Isinya badan belah ketupat, dua sayap pita di kiri kanan, simpul pita di bawah, ekor tiga ruas.
- Muka: dua mata berkilau, alis (hanya muncul di ekspresi tertentu), mulut.
- Tanpa garis tepi, tanpa efek neon atau 3D.

Momo di dalam logo Sketchverse adalah versi ikon satu warna. Jangan dipakai sebagai karakter, dan sebaliknya.

## 4. Anatomi rig

Urutan lapisan dari belakang ke depan: ekor (`tA` > `tB` > `tC`), `bow`, sayap `fL` `fR`, badan, hiasan, muka.

| Grup | Isi | Titik putar (koordinat art) |
|---|---|---|
| `root` | seluruh badan | 695, 640 |
| `tA` `tB` `tC` | ruas ekor berantai | 696,1388 lalu 747,1600 lalu 952,1830 |
| `bow` | simpul pita | 690, 1350 |
| `fL` `fR` | sayap | dibengkokkan dengan matriks shear (`wingTransform`) |
| `eL` `eR` | mata | 522,565 dan 867,565 |
| mulut | `mS` senyum, `mF` datar, `mK` cemberut, `mW` menggerutu, `mO` bulat, `mY` menguap, `mD` tertawa | 695, 705 |

Saluran angka di engine:
- `P`: gerak sesaat (`x`, `y`, `r`, `sx`, `sy`, `fl`, `fr`, `bf` kepak, `wv` sayap kiri untuk dadah, `wvR` sayap kanan untuk menunjuk).
- `F`: muka (kelopak `el` `er`, arah mata `dx` `dy`, alis, pilihan mulut).
- `mo`: watak gerak (`amp` seberapa besar, `spd` seberapa cepat, `flut` kibasan sayap, `sway` ayunan ekor).

Satuan `x` dan `y` di `P` adalah satuan art, bukan piksel. Tinggi art 2058 satuan, jadi 1 px = 2058 dibagi tinggi host dalam px. `y` negatif berarti naik. `r` positif berarti miring ke kanan (searah jarum jam).

## 5. Fisika

### 5.1 Melayang saat diam
Tiga gelombang dengan periode yang tidak kelipatan, supaya tidak terasa mengulang:

| Gerak | Rumus | Periode |
|---|---|---|
| Naik turun | `amp * 55 * sin` | 4,2 detik |
| Miring | `amp * 1,5 deg * sin` | 6,1 detik |
| Geser samping | `amp * 14 * sin` | 9,1 detik |

### 5.2 Bagian lentur mengikuti, bukan memimpin
Sayap, ekor, dan pita memakai pegas teredam (dasar `k = 70`, `c = 6,2`; ruas ekor memakai `k` 0,55 sampai 0,8 kalinya):

`v += (k * (target - a) - c * v) * dt` lalu `a += v * dt`

- Sayap terdorong kebalikan gerak vertikal: `drag = clamp(-vy * 0,0255, -30, 30)`.
- Ekor ruas pertama melawan kemiringan badan: `-0,65 * R` ditambah pengaruh kecepatan samping.
- Ruas kedua dan ketiga mengikuti ruas sebelumnya (`x 0,85`) dengan jeda fase. Ini yang bikin ekor mengalir.

### 5.3 Terbang seperti layang-layang
- Miring ke arah tujuan **sebelum dan selama** bergerak. Tidak boleh pindah dalam keadaan tegak.
- Lintasan selalu lengkung (kurva Bezier), tidak garis lurus.
- Ambil ancang ancang: mundur sedikit dan miring berlawanan dulu.
- Sampai di tujuan, miringnya mengecil sambil berayun, baru tegak 0 derajat.
- Makin jauh dari penonton, makin kecil.

## 6. Prinsip animasi yang dipakai

| Prinsip | Penerapan di Momo |
|---|---|
| Ancang ancang | jongkok sebelum lompat, miring balik sebelum terbang |
| Squash dan stretch | volume dijaga: `sy` naik maka `sx` turun (contoh 1,07 dan 0,96) |
| Slow in, slow out | berangkat `sine.in`, mendarat `sine.out`. `linear` dilarang |
| Lengkung | semua perpindahan lewat kurva |
| Follow through | ekor dan sayap berhenti belakangan |
| Overshoot | `back.out(1.4 sampai 1.7)` atau `elastic.out(1, 0.5)`, hanya untuk reaksi senang atau kaget |
| Timing | kaget cepat (0,3 dtk), ngantuk lambat (0,68 sampai 1,45 dtk) |
| Staging | saat bicara Momo di tengah dan paling besar, latar diredupkan |

## 7. Ekspresi (22)

Panggil `momo.set("Nama")`. Jangan menyetel muka manual.

| Kelompok | Nama |
|---|---|
| Sehari hari | `Tenang` (default), `Senang`, `Semangat`, `Bangga`, `Kedip` |
| Berpikir | `Penasaran`, `Berpikir`, `Bingung` |
| Emosi | `Kaget`, `Terkejut`, `Sedih`, `Khawatir`, `Malu` |
| Tidur dan bangun | `Ngantuk`, `Ngelindur`, `Grumbel`, `Datar`, `Menguap`, `SetengahBangun`, `MelekDikit`, `SenyumMulai` |
| Aksi | `Tarik` |

## 8. Perintah engine

| Perintah | Hasil |
|---|---|
| `set(nama, instan)` | ganti ekspresi, reaksinya berulang tiap 4 sampai 7,5 detik |
| `sleep()` | tidur: napas 1,5 persen, melayang 7 px, sayap turun pelan |
| `wake(nama)` | kedip buka tutup dua kali (810 ms), baru ekspresi |
| `flap()` | kepak sekali |
| `wave()` | dadah dengan ujung sayap kiri |
| `point("left" atau "right")` | badan condong, ujung sayap menunjuk |
| `setGaze({x, y})` atau `null` | mata mengikuti target |
| `setExternalVelocity(vx, vy)` | ekor dan sayap tertinggal sesuai gerak di layar (px per detik), butuh `trackMotion` |
| `setHostHeight(h)` | tinggi host dalam px, supaya engine tidak mengukur layout |
| `setFog(0..1)` | Kabut Penghapus |
| `destroy()` | wajib dipanggil saat komponen dilepas |

Di React pakai `MomoAvatar` (props `expression`, `sleeping`, `flapKey`, `waveKey`, `pointKey`, `fog`, `trackMotion`) atau `MomoStage` kalau Momo harus berpindah tempat.

`prefers-reduced-motion`: gerak dikecilkan ke 35 persen (tidur 60 persen), tidak dimatikan.

## 9. Berpindah tempat (MomoStage)

| Anchor | Posisi | Skala |
|---|---|---|
| `corner` | kiri atas | 0,62 |
| `side` | 16% dari kiri, tengah vertikal | 1 |
| `mid` | tengah, berpasangan dengan balon | 0,55 sampai 1 |
| `bottom` | tengah bawah | 0,5 sampai 1 |
| `strip` | kanan bawah | 0,55 |
| `ending` | di samping Thinman | 0,5 sampai 0,85 |

- `moveTo(anchor, 900 ms, tilt)` dan `flyToPoint(titik, 680 ms)`. Lintasan Hermite 3 titik: awal, tengah yang terangkat 26 px, tujuan dengan rotasi 0.
- Miring dari lintasan dibatasi 9 derajat, ditambah banking dari kecepatan maksimal 14 derajat.
- `squash()` saat mendarat: `scaleX 1,03`, `scaleY 0,95`, lalu `elastic.out(1, 0.5)`.

**Catatan perbedaan:** angka itu untuk pindah antar anchor di dalam layar. Untuk adegan lintas layar (keluar dan masuk halaman), pakai resep bagian 10 yang miringnya sekitar 50 derajat.

## 10. Resep adegan

### 10.1 Menyapa (maju lalu dadah)
1. Momo lepas dari elemen tempat dia bertengger. `flap()`.
2. Terbang ke tengah 1,8 dtk, `sine.inOut`, lintasan terangkat, membesar ke skala 1,42. Kemiringan `sin(2 * PI * p) * 30 deg * arah`.
3. **Setelah sampai** (1,6 sampai 1,8 dtk), baru balon chat muncul dan `wave()`.
4. Ulangi `wave()` selama chat pertama, berhenti waktu chat kedua tampil.

Jangan pernah dadah saat dia masih menempel di kartu atau tombol. Resep 10.1 sampai 10.3 berasal dari prototipe v20; 10.2 dan 10.3 kini dipakai untuk transisi cover → `/levels` (keluar ke kanan lalu masuk dari kanan).

### 10.2 Keluar layar ke kanan
- Durasi 1,8 dtk, `sine.in`, lintasan Bezier.
- `rot = -16 * bump * (1 - blend) + 52 * smooth01((t - 0,08) / 0,55)`, dengan `bump` sebagai ancang ancang di seperempat awal.
- Mengecil sekitar 18% dan memudar di 16% terakhir.

### 10.3 Masuk dari kanan dan mendarat
- Durasi 2,4 dtk, `sine.out`. Skala 0,72 ke 1.
- `s = smooth01((t - 0,45) / 0,55)`, lalu `rot = -52 * (1 - s) + 18 * sin(2 * PI * s) * (1 - s)`.
- Setelah berhenti: `set("Senang")`, `wave()`, baru balon chat.

`smooth01(t)` = batasi t ke 0..1, lalu `t * t * (3 - 2 * t)`.

### 10.4 Reaksi saat user mengisi atau memilih
`flap()` saja, sama untuk semua jawaban. Di kuesioner Momo tidak boleh senang atau sedih tergantung pilihan, supaya tidak menggiring jawaban.

### 10.5 Menemani di pojok
Skala kecil, `Senang` atau `Tenang`, tidak menutupi tombol atau teks. Dadah hanya saat pertama muncul.

## 11. Kesalahan yang sudah pernah terjadi

| Salah | Yang benar |
|---|---|
| Engine menggambar outline, lalu ditambal CSS di tiga selector. Di luar selector itu outline muncul lagi | warna ditanam di SVG, tidak ada tambalan |
| Dua file CSS memberi bayangan berbeda ke Momo | satu file: `momo-character.css` |
| Loader punya salinan Momo yang masih pakai tinta lama | kalau engine berubah, cek juga `DreamLoader.tsx` |
| `id` gradasi bentrok dengan `id` clipPath, ekor jadi dobel | pakai akhiran unik (`gb`, `gw`) |
| Variabel CSS tidak terdefinisi, muka jadi hitam | warna hex langsung di SVG |
| Agent baru menyalin gaya lama dari riwayat atau prototipe | baca bagian 0 file ini |

## 12. Cek sebelum diserahkan

- [ ] Screenshot dibandingkan dengan Momo di cover
- [ ] Tidak ada `#2E0D06` atau `#380C02` di sumber Momo
- [ ] Tidak ada CSS baru yang menyentuh `fill`, `stroke`, atau `filter` Momo di luar `momo-character.css`
- [ ] `npm run typecheck`, `npm test`, `npm run build` dijalankan, hasilnya dilaporkan apa adanya
- [ ] Gerakan ditonton, bukan cuma dibaca kodenya

## 13. Cara nyuruh agent

> Baca `docs/design/MOMO.md` dan `docs/design/VISUAL-STYLE.md` dulu. Pakai komponen Momo yang ada, jangan gambar ulang dan jangan menambal warna lewat CSS. Sebelum ngoding, tulis urutan adegan per detik. Sesudahnya kirim screenshot di 4 titik waktu.

## 14. Bubble chat Momo (satu gaya untuk semua layar)

Acuannya bubble intro "Halo, aku Momo" dari prototipe v20 (`.intro-bubble`), disetujui Can. Token `--momo-bubble-*` ada di `app/styles/momo.css`. Berlaku untuk **semua** bubble Momo: cover, kartu kamera, intro, tutorial, level, world, canvas. Simpan nilainya di satu tempat (token), layar lain hanya mengatur ukuran dan posisi.

```css
--momo-bubble-bg: linear-gradient(180deg, #d3e9bc 0%, #c3dfa6 100%);
--momo-bubble-edge: rgba(47, 85, 22, .28);
--momo-bubble-ink: #213712;
--momo-bubble-accent: #c9481a;
--momo-bubble-shadow: 0 16px 34px rgba(18, 24, 12, .28), inset 0 1.5px 0 rgba(255, 255, 255, .65);
```

### 14.1 Badan
| Properti | Nilai |
|---|---|
| Latar | `linear-gradient(180deg, #d3e9bc, #c3dfa6)` |
| Garis tepi | `2.5px solid rgba(47,85,22,.28)` |
| Radius | 22px |
| Lebar | `min(410px, calc(100vw - 32px))` (visual total; menyempit hanya jika ruang layar terbatas, mis. kartu tutorial) |
| Padding | `16px 20px 15px` |
| Bayangan | `0 16px 34px rgba(18,24,12,.28), inset 0 1.5px 0 rgba(255,255,255,.65)` |
| Teks | Hanken Grotesk 15.5px, tebal 700, baris 1.5, `#213712`, rata kiri |
| Ekor | kotak 18px diputar 45 derajat, warna dan garis sama dengan badan, menghadap Momo |

### 14.2 Kata penting
Teks berwarna, **tanpa blok latar**: `color: #c9481a; font-weight: 900; background: none; padding: 0`.
Usulan untuk nada lain (belum disetujui Can), juga hanya warna teks: aman `#2f5516`, netral `#4b515c`, bahaya `#a8231b`.
Maksimal dua kata penting per bubble.

Catatan kontras: `#c9481a` di atas hijau ini sekitar 3,3:1, di bawah 4,5:1 (WCAG AA teks biasa). Can memilih warna ini. Cadangan yang lolos AA: `#9c3408`.

### 14.3 Kaki bubble (hanya kalau dialog bertahap)
- Pemisah `1.5px solid rgba(47,85,22,.14)`, jarak atas 13px dan 11px.
- Kiri: titik 8px `rgba(47,85,22,.25)`; titik aktif jadi 24px `#2f5516` (5 dots di intro cover, 3 dots di dialog tutorial/world/ending sesuai jumlah langkah).
- Kanan mode `pointer`: tombol "Lanjut →" bentuk pil, latar `#2f5516`, teks `#fffaf0`, 13px tebal 800, padding `7px 17px`, area sentuh minimal 46px.
- Kanan mode `cam`: `NuiRing` oranye (ring cubit) di samping dots; label teks ring disembunyikan di footer gestur, dots tetap tampil. Langkah terakhir (`isFinalStep`) menyembunyikan footer; aksi akhir di cover memakai ring "Ayo" oranye.

Bubble satu kalimat (cover, komentar) tidak pakai kaki.

### 14.4 Jangan
- Blok hitam atau blok warna di belakang kata penting.
- Bubble krem atau gaya sendiri di layar tertentu.
- Menghapus cara lanjut yang sudah ada (tahan jempol, cubit) saat menambah tombol "Lanjut".

## 15. Mode kamera vs pointer (UI interaksi, `D-20261231-01`)

Cover dan onboarding punya dua mode yang dipilih pengguna:

| | Mode `cam` (`/onboarding/cam`) | Mode `pointer` (`/onboarding/point`) |
|---|---|---|
| Kartu kamera | lengkap: toggle, pilih kamera, pratinjau | oranye polos tanpa kontrol web |
| Ring/aksi gestur | `NuiRing` oranye besar (`#c2410c → #a83808`) dengan ikon cubit putih `#fffaf0`; muncul di cover, intro, tutorial, dan dialog world/ending | tombol web ringkas `.r83-nui-btn` (pil putih); aksi terakhir `Ayo` memakai pil oranye |
| Footer bubble | dots progres + ring cubit (`is-gesture`); tanpa label "Lanjut"/"cubit di sini" | dots progres + tombol "Lanjut →" hijau tua |
| Gestur tangan aktif | tetap `NuiRing` (cubit-tahan) di mana pun posisinya | tidak dipakai |

Aturan ring kamera:
- Ring dibagi dua jalur di `NuiRing`: `GestureRing` (kamera/tangan) dan tombol pointer ringkas. Ring kamera tidak memakai tombol web.
- `autoResetMs={0}` mereset target sinkron setelah `onFire`, jadi cubit-tahan berulang di dialog bertahap tidak terkunci.
- Ikon ring kamera putih di atas oranye; label teks tidak ditampilkan di footer gestur agar tidak menumpuk dengan dots.

## 16. Dokumen terkait

- Sistem visual Style 2.0: [VISUAL-STYLE.md](VISUAL-STYLE.md)
- Ringkasan arsitektur frontend: [`ARCHITECTURE_ACTUAL.md`](../../frontend/implementation/docs/execution/ARCHITECTURE_ACTUAL.md)
- Aturan agen & routing: [`AGENTS.md`](../../AGENTS.md), [`contexts/can/AGENTS.md`](../../contexts/can/AGENTS.md), dan [`frontend/implementation/AGENTS.md`](../../frontend/implementation/AGENTS.md)
- Penjaga otomatis: [`tests/features/shared/momo-style-2.test.ts`](../../frontend/implementation/tests/features/shared/momo-style-2.test.ts)
