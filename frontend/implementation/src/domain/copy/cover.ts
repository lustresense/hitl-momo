import { CAMERA_MESSAGES, type CameraFailureReason } from "@/src/camera/messages";

/**
 * Copy layar Sampul, Gerbang Kamera+Mik, Intro Momo, Buka Buku, dan Nama (r8.3).
 * Disalin 1:1 dari proto-html/r83/index.html & onboarding/cam/index.html.
 * Aturan Owner:
 * - O-8: gunakan "Level", bukan "Bab".
 * - O-4 / O-15: tanpa nama contoh "Bima" di copy produksi; fallback ketik guru tanpa dead-end.
 */

export const COVER_HERO_COPY = {
  stageAriaLabel: "Sampul Sketchbook Universe",
  wordmarkTop: "SKETCHBOOK",
  wordmarkBottom: "UNIVERSE",
  taglineLine1: "Di dunia buku gambar ini, kamu yang pegang kendali.",
  taglineLine2: "Cukup gerakin tangan di depan layar buat bantu Momo.",
  momoSleepAriaLabel: "Momo tidur tegak dengan bagian bawah di belakang kartu kamera",
  momoAwakeAriaLabel: "Momo",
  bookAriaLabel: "Transisi buka buku dari cover ke halaman dalam",
} as const;

/** proto-html/r83/index.html:452-459, 500-506, 824, 850-853, 1086-1088 */
export const COVER_GATE_COPY = {
  gateAriaLabel: "Izin kamera",
  speakerName: "Momo",
  mumbleLines: [
    "Pilih cara mainmu: nyalakan kamera atau pakai mouse dan sentuh.",
    "Siap! Klik tombol kamera atau main pakai mouse dan sentuh.",
    "Geser saklar kamera di sebelah, atau langsung main pakai mouse dan sentuh.",
  ] as const,
  flashUnchecked: "Centang persetujuan dulu, ya.",
  flashNeedContinue: "Pencet Lanjut dulu, ya.",
  noteTitle: "Soal kamera",
  noteBody:
    "Kamera dipakai buat baca gerakan tanganmu. Videonya nggak direkam dan diproses langsung di browser.",
  checkLabel: "Aku ngerti dan setuju kameranya dinyalakan.",
  goLabel: "Lanjut",
  startCameraLabel: "Mulai pakai Kamera",
  retryCameraLabel: "Coba lagi kamera",
  doneLabel: "Sudah",
  cameraCardLabel: "Kamera",
  cameraCardAriaLabel: "Kartu kamera Sketchbook Universe",
  cameraPreviewLabel: "Pratinjau kamera",
  cameraOpeningLabel: "Membuka kamera…",
  cameraReadyLabel: "Kamera siap!",
  cameraSimLegend: "SIMULASI PRATINJAU",
  cameraSelectDefault: "Kamera depan",
  cameraSelectAriaLabel: "Pilih kamera",
  toggleOnLabel: "Nyalakan kamera",
  toggleOffLabel: "Matikan kamera",
  toggleLockedTitle: "Centang dan pencet Lanjut dulu",
  cameraOffNudge: "Aku belum bisa lihat kamu nih. Coba nyalakan kameranya, ya.",
  cameraDeniedMumble: "Kameranya belum bisa nyala, nggak apa-apa! Kita tetap bisa lanjut pakai mouse atau sentuh.",
  cameraFallbackButton: "Main pakai Mouse / Sentuh",
  logoAriaLabel: "Sketchbook Universe",
} as const;

/** Pesan error kamera singkat dalam Bahasa Indonesia (sumber tunggal dari src/camera/messages.ts). */
export const COVER_CAMERA_ERROR_COPY: Readonly<Record<CameraFailureReason, string>> = CAMERA_MESSAGES;

/** proto-html/r83/index.html:793-798, 507 */
export const COVER_INTRO_COPY = {
  lines: [
    "Aku Momo, temanmu di dunia buku gambar ini!",
    "Di dalam buku ini ada **Thinman** yang terjebak di halaman sobek.",
    "Gambarmu bisa hidup jadi benda nyata buat bantu dia lewat!",
    "Siap masuk ke bukunya?",
  ] as const,
  ayoLabel: "Ayo!",
  ayoAriaLabel: "Ayo, cubit dan tahan",
} as const;

export function formatCoverIntroLine0(studentName?: string): string {
  const trimmed = studentName?.trim() ?? "";
  if (!trimmed) return COVER_INTRO_COPY.lines[0];
  return `Aku Momo, temanmu di dunia buku gambar ini, **${trimmed}**!`;
}
