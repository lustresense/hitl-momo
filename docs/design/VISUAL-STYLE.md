# VISUAL-STYLE.md: Style 2.0 Sketchbook Universe

Panduan visual seluruh game. Satu-satunya gaya resmi game. Nama resminya **Style 2.0** (selector `[data-ui="style-2"]`). Karakter dan bubble chat Momo diatur di [MOMO.md](MOMO.md).

Kalau isi file ini beda dengan kode, **kode yang menang**, lalu file ini diperbarui.

## 1. Rasa visual

Buku sketsa dengan potongan kertas berwarna yang ditempel. Hangat, bersih, ramah untuk anak. Kedalaman dari bayangan lembut dan tekstur kertas, bukan dari garis tepi tebal.

- Permukaan UI (tombol, kartu): tanpa border terlihat, pakai bayangan.
- Bubble Momo: bergaris hijau tipis, ikuti MOMO.md bagian 14.
- Momo: tanpa outline sama sekali.
- Ilustrasi dunia (Thinman, tanah, awan gambar tangan): boleh bergaris, itu gambar di buku. Jangan diseragamkan dengan Momo.
- **Dua mode interaksi punya bahasa UI sendiri:** mode `pointer` memakai tombol web ringkas (pil putih, ikon opsional, teks biasa; aksi terakhir `Ayo` boleh pil oranye) kecuali aksi inti yang tetap ring; mode `cam` tidak memakai tombol web — aksi gestur memakai ring oranye besar dengan ikon cubit putih. Detail di MOMO.md bagian 15.

## 2. Warna (`app/styles/tokens.css`)

| Token | Nilai | Pakai untuk |
|---|---|---|
| `--nb-paper` | `#fffaf0` | kertas, teks di atas gelap |
| `--nb-bg` | `#f7f5ea` | latar |
| `--nb-ink` | `#111111` | teks utama |
| `--nb-orange` | `#ef7a37` | aksi utama |
| `--nb-orange-press` | `#df6930` | aksi utama saat ditekan |
| `--nb-orange-deep` | `#ba4c10` | aksen gelap |
| `--nb-green` | `#4a8c1f` | hijau utama |
| `--nb-green-press` | `#3e771a` | hijau ditekan |
| `--nb-leaf` | `#c8d9a4` | label, isian hijau |
| `--nb-leaf-soft` | `#eff3db` | isian lembut |
| `--nb-yellow` | `#f0d487` | cincin tahan |
| `--nb-sky` | `#a8c8d8` | langit |
| `--nb-danger` | `#d94336` | gagal atau hapus |
| `--lc-deep-green` | 70% `#3e771a` + 30% `#111111` (sekitar `#305817`) | judul cover, muka Momo |

Selalu pakai token. Jangan menulis hex baru di CSS fitur.

## 3. Huruf (`app/styles/fonts.css`)

| Token | Huruf | Pakai untuk |
|---|---|---|
| `--font-head` | Bowlby One | judul besar |
| `--font-body` | Hanken Grotesk (400 sampai 900) | semua teks dan tombol |

Huruf disimpan sendiri di `/fonts/`, jangan ambil dari CDN.

## 4. Bentuk dan bayangan (`app/styles/surfaces.css`)

| Elemen | Aturan |
|---|---|
| Tombol `.nb-btn` | radius 14px, tinggi minimal 46px, tebal 800, huruf kapital, `--lc-sh-sm` |
| Tombol `.primary` | latar `--nb-orange` |
| Tombol `.ghost` | latar `--lc-tone`, tanpa bayangan |
| Balon Momo | lihat MOMO.md bagian 14 (lebar visual `min(410px, calc(100vw - 32px))`, padding `16px 20px 15px`, garis hijau tipis `2.5px` `rgba(47,85,22,.28)`) |
| Tombol pointer ringkas `.r83-nui-btn` | pil radius 999px, tinggi minimal 44px, latar `--lc-pill`/putih, tebal 800 14px, `--lc-sh-sm`; ikon opsional `--nb-orange-deep` |
| Ring gestur kamera `.r83-pointer-ring__btn` / `.thumb-confirm__face` | lingkaran 104px, gradasi oranye `#c2410c → #a83808`, ikon dan teks `#fffaf0` (kontras AA), bayangan hangat |
| Kartu kamera mode pointer | oranye polos tanpa toggle/select/video; mode cam memakai kartu kamera lengkap (toggle, pilih kamera, pratinjau) |
| Stiker (kanvas dan world) | latar putih, radius 18px, `--lc-sh` |
| Selotip | kuning `rgba(240,212,135,.92)`, `--lc-sh-sm` |
| Bayangan `--lc-sh` | `0 1px 2px rgba(55,31,13,.10), 0 12px 24px -12px rgba(55,31,13,.34)` |
| Bayangan `--lc-sh-sm` | `0 1px 2px rgba(55,31,13,.10), 0 7px 14px -9px rgba(55,31,13,.32)` |
| Tekstur kertas | `--su-paper-texture` |

Tombol: hover naik 1px, ditekan turun 1px dan mengecil 0,985. Fokus keyboard harus tetap kelihatan.

## 5. Gerak

- Pegas halus untuk elemen yang muncul: `--nb-ease-pop` = `cubic-bezier(.34, 1.56, .64, 1)`.
- Gerakan menjawab aksi pengguna. Jangan menganimasikan semua hal sekaligus.
- Hormati `prefers-reduced-motion` untuk animasi dekoratif. Pengecualian keputusan `D-20261231-01`: koreografi cover (bangun Momo, buka buku) dan `/levels` (masuk kanan, guide, pita) tidak boleh di-skip oleh setelan OS agar alur tidak patah.
- Kontinuitas antar layar: Momo keluar ke kanan saat cover ditutup, lalu masuk dari kanan di `/levels`, guide di tengah, lalu diam di kiri. Jangan ada cut/teleport atau flash latar; background ikuti ukuran viewport.

Layar yang harus konsisten: cover, loader, onboarding, tutorial, pilih level, canvas, world, ending.

## 6. Peta file

| Isi | File |
|---|---|
| Urutan import | `app/globals.css` |
| Token | `app/styles/tokens.css` |
| Huruf | `app/styles/fonts.css` |
| Permukaan bersama | `app/styles/surfaces.css` |
| Posisi Momo dan balon | `app/styles/momo.css` |
| Tampilan Momo | `app/styles/momo-character.css` |
| NUI, Thinman | `app/styles/nui.css`, `thinman.css` |
| Gaya per layar | di folder fitur masing-masing (`src/features/...`; mis. `cover/cover.css`, `level-select/level-select.css`) |

Semua selector diawali `[data-ui="style-2"]`.

## 7. Aturan ubah

- **Ganti di tempat, jangan ditumpuk.** Tidak ada file override, tidak ada feature flag gaya.
- Satu urusan satu pemilik. Kalau butuh mengubah tampilan sesuatu, ubah di filenya, bukan menimpa dari file lain.
- Perubahan arah visual butuh persetujuan Can.
- Jangan menyalin gaya dari riwayat (`docs/history/`) atau prototipe lama.

## 8. Dokumen terkait

- Karakter dan animasi Momo: [MOMO.md](MOMO.md)
- Ringkasan arsitektur frontend: [`ARCHITECTURE_ACTUAL.md`](../../frontend/implementation/docs/execution/ARCHITECTURE_ACTUAL.md)
- Aturan agen & routing: [`AGENTS.md`](../../AGENTS.md), [`contexts/can/AGENTS.md`](../../contexts/can/AGENTS.md), dan [`frontend/implementation/AGENTS.md`](../../frontend/implementation/AGENTS.md)
- Penjaga otomatis Momo: [`tests/features/shared/momo-style-2.test.ts`](../../frontend/implementation/tests/features/shared/momo-style-2.test.ts)
