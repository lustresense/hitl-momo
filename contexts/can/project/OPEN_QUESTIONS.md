# Open Questions (Can)

Daftar pertanyaan produk, evaluasi, dan teknis yang masih benar-benar terbuka pada baseline **Style 2.0** (`dev-can`).

## Produk & Evaluasi
- Detail konten/objek level lanjutan dan kalibrasi ambang confidence / kesulitan AI untuk uji siswa SMP.
- Uji lapangan perangkat fisik: webcam USB/laptop sekolah (cahaya rendah & *backlight*) dan jalur alternatif tablet/sentuh/mouse (`D-20261211-03`).
- Penyesuaian judul formal PA (bila disepakati bersama dosen pembimbing dan Dias).
- Desain evaluasi pengguna siswa SMP (bukan klaim pre/post tanpa rancangan evaluasi sah).
- Keputusan lanjutan login/identitas siswa (saat ini nama panggilan diketik di `DreamLoader`, tanpa STT; `D-20261126-03`).

## Koordinasi Kontrak & Backend (Bersama Dias)
- Persetujuan formal perubahan kontrak & keamanan sesi siswa (`docs/migration/UNRESOLVED.md`): masa berlaku sesi 8 jam, `prediction_id`, perlindungan `/predict`, dan hash token sesi guru/admin.
- Pengujian build image Docker (`docker compose up --build`) pada lingkungan ber-daemon Docker.
