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
    "Zzz… pilih dulu modenya, pakai **kamera** atau langsung **pointer** aja ya… zzz",
    "Hmm… kameranya cuma buat baca gerakan tanganmu, nggak direkam kok. Boleh dinyalain?",
    "Nah, kamera lagi dibuka… tunggu sebentar, ya!",
  ] as const,
  flashUnchecked: "Klik tombol **Kamera** dulu, ya.",
  flashNeedContinue: "Centang dan klik **Setuju** dulu biar kameranya nyala, ya.",
  noteTitle: "Soal kamera",
  noteBody:
    "Kamera dipakai buat baca gerakan tanganmu. Videonya nggak direkam dan diproses langsung di browser.",
  plangPrivacyNote: "Kamera lokal di browser · tidak direkam",
  checkLabel: "Aku ngerti dan setuju kameranya dinyalakan.",
  goLabel: "Setuju",
  backToModeLabel: "Kembali",
  startCameraLabel: "Kamera",
  retryCameraLabel: "Coba lagi",
  doneLabel: "Sudah",
  cameraCardLabel: "Kamera",
  cameraCardAriaLabel: "Papan pilihan mode dan kartu kamera Sketchbook Universe",
  cameraPreviewLabel: "Pratinjau kamera",
  cameraOpeningLabel: "Membuka kamera…",
  cameraReadyLabel: "Kamera siap!",
  cameraSimLegend: "SIMULASI PRATINJAU",
  cameraSelectDefault: "Kamera depan",
  cameraSelectAriaLabel: "Pilih kamera",
  toggleOnLabel: "Nyalakan kamera",
  toggleOffLabel: "Matikan kamera",
  toggleLockedTitle: "Centang dan pencet Setuju dulu",
  cameraOffNudge: "Aku belum bisa lihat kamu nih. Coba nyalakan kameranya, ya.",
  cameraDeniedMumble: "Kameranya belum bisa nyala, nggak apa-apa! Kita tetap bisa lanjut pakai pointer.",
  cameraFallbackButton: "Pointer",
  logoAriaLabel: "Sketchbook Universe",
  wakeKagetCamera: "Waaah!",
  wakeKagetPointer: "Aduh!",
  wakeGrumbel: "Hmm… siapa sih…",
  wakeMelek: "Eh, ada orang…",
} as const;

/** Pesan error kamera singkat dalam Bahasa Indonesia (sumber tunggal dari src/camera/messages.ts). */
export const COVER_CAMERA_ERROR_COPY: Readonly<Record<CameraFailureReason, string>> = CAMERA_MESSAGES;

/** v18.4:3425-3431 — 5 baris intro fokus tengah Momo + gelembung pikiran Thinman/Danau Ajaib */
export const COVER_INTRO_COPY = {
  lines: [
    "Halo, aku **Momo**! Aku gambar pertama yang hidup di dunia buku ini.",
    "Tadi aku nemu **Thinman**, matanya doang yang kedip, kayaknya dia bisa hidup juga!",
    "Yuk bantu dia nyebrangin halaman yang sobek sampai ke **Danau Ajaib** biar dia hidup kayak aku!",
    "Gambarmu nanti bisa berubah jadi benda nyata buat bantu dia lewat.",
    "Siap masuk ke bukunya?",
  ] as const,
  nextLabel: "Lanjut →",
  ayoLabel: "Ayo!",
  ayoSubLabel: "Klik atau tahan buat buka buku",
  ayoAriaLabel: "Ayo, masuk ke buku gambar",
} as const;

export function formatCoverIntroLine0(studentName?: string): string {
  const trimmed = studentName?.trim() ?? "";
  if (!trimmed) return COVER_INTRO_COPY.lines[0];
  return `Halo **${trimmed}**, aku **Momo**! Aku gambar pertama yang hidup di dunia buku ini.`;
}
