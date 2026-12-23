/**
 * Copy kanvas, 5 alat, ring "Tebak Gambarku", panel Top-3, stiker, misi bohlam, dan error provider r8.3.
 * Memakai istilah "Level" (O-8, bukan "Bab") dan provenance Mock tanpa kata "Demo".
 */
function capitalize(s: string): string {
  return s ? s[0]!.toUpperCase() + s.slice(1) : s;
}

export const CANVAS_COPY = {
  screenLabel: (stage: number) => `Level ${stage} · Canvas`,
  hint: "Cubit, tahan, geser di kertas = gambar · alat: tunjuk lalu cubit · Tebak Gambarku: tunjuk, cubit, tahan sebentar",
  canvasAriaLabel: "Kanvas menggambar",
  toolbarAriaLabel: "Alat menggambar",
  tools: {
    pencil: { label: "Pensil", ariaLabel: "Pensil", title: "Pensil" },
    eraser: { label: "Hapus", ariaLabel: "Hapus", title: "Hapus sebagian goresan" },
    undo: { label: "Mundur", ariaLabel: "Mundur", title: "Mundur satu langkah" },
    redo: { label: "Maju", ariaLabel: "Maju", title: "Maju satu langkah" },
    clear: { label: "Bersihkan", ariaLabel: "Bersihkan", title: "Bersihkan kertas" },
  },
  momo: {
    cue: "Gambar bendamu di kertas: cubit, tahan, lalu geser.",
    recommendIntro: (stage: number) =>
      `Buat **Level ${stage}**, kamu bisa gambar salah satu benda ini.`,
    recommend: (stage: number) =>
      stage === 1
        ? `Selamat datang di kanvas pertamamu! Yuk coba alat gambar di kanan buat bikin jembatan pijakan untuk **Level 1**!`
        : `Untuk **Level ${stage}**, aku saranin kamu gambar ini ya! Langsung cubit dan geser di kertas.`,
    empty: "Kanvasnya masih kosong. Gambar sesuatu dulu, ya.",
    emptyAlert: "Gambar dulu sebelum menebak.",
    askIdle: "Sudah selesai? Tunjuk **Tebak Gambarku**, lalu cubit dan tahan.",
    predicting: "Hmm... ini gambar apa, ya?",
    guessRingLabel: "Tebak Gambarku",
  },
  level1Guide: {
    steps: {
      pencil: "Yuk mulai dengan **Pensil** — goreskan garis di kertas buat bantu jalan pertama!",
      eraser: "Keren! Kalau ada garis melenceng, coba tombol **Hapus** di sebelah kanan.",
      undo: "Mantap! Salah hapus atau mau balik selangkah? Cobain tombol **Mundur**.",
      redo: "Mau balikin lagi goresan yang barusan di-undo? Klik **Maju**!",
      clear: "Terakhir, tombol **Bersihkan** buat kosongin kertas kalau mau mulai dari nol. Coba klik sekali!",
    },
    done: "Sip, semua alat sudah kamu coba! Sekarang gambar pijakan terbaikmu, lalu tekan **Tebak Gambarku**!",
  },
  guess: {
    title: "Tebakan Momo",
    groupAriaLabel: "Tiga tebakan Momo dan keputusanmu",
    listAriaLabel: "Tiga tebakan teratas",
    predictingPlaceholder: "Momo lagi menebak…",
    acceptVerb: "Terima",
    correctVerb: "Pakai",
    otherCta: "Bukan ini, pilih lainnya",
    backCta: "Kembali",
    redrawCta: "Gambar lagi",
    otherHeading: "Benda lain di level ini:",
    otherEmpty: "Tidak ada benda lain di level ini.",
    compareReminder: "Persen bukan jaminan benar. Kamu yang memutuskan.",
    pickInstruction: "Arahkan tangan ke jawabanmu, lalu cubit dan tahan.",
    otherPrompt: "Arahkan tangan ke benda yang kamu gambar, lalu cubit dan tahan.",
    backPrompt: "Balik ke tebakanku. Pilih yang paling pas, ya.",
    provenance: {
      mock: "Mode Mock: tebakan simulasi",
      partner: "Model partner",
    },
    errorAriaLabel: "Kendala prediksi AI",
    errorTitle: "Momo belum bisa menebak",
    errorMomoLine: "Hmm, gambarmu belum terbaca. Mau tebak ulang atau gambar baru?",
    errorFallbackDetail: "Terjadi kesalahan pada layanan prediksi.",
    retryCta: "Tebak ulang",
    redrawErrorCta: "Gambar lagi",
  },
  sticker: {
    ariaLabel: "Stiker hasil gambar",
    throwLabel: "Lempar",
    redrawLabel: "Gambar lagi",
    alt: (label: string) => `Stiker ${label}`,
    line: (label: string) =>
      `${label} siap! Sentil atas atau tahan **Lempar** di atas. Mau ulang? Tahan **Gambar lagi** di bawah.`,
    reactionLine: (label: string, behavior: "solid" | "neutral" | "danger") => {
      if (behavior === "danger") {
        return `Lah, **danger:${label}** ini mah **danger:bahaya**! Kertasnya bisa sobek kena Thinman. Yakin mau **Lempar** atau **Gambar lagi**?`;
      }
      if (behavior === "neutral") {
        return `Eh, **neutral:${label}** itu cuma **neutral:hiasan** lho, nanti tembus kalau diinjek Thinman. Tetap mau **Lempar** atau **Gambar lagi**?`;
      }
      return `Sip! **safe:${label}** ini **safe:aman dipijak**, Thinman bisa lewat di atasnya. Yuk **Lempar** ke panggung!`;
    },
  },
  mission: {
    buttonAriaLabel: "Rekomendasi benda",
    buttonTitle: "Rekomendasi benda",
    dialogAriaLabel: "Rekomendasi benda untuk digambar",
    heading: "Contoh gambar di level ini:",
    examplesPrefix: "Contoh:",
    levelKicker: (stage: number) => `Level ${stage}`,
    formatTitle: (title: string) => title.replace(/^Bab\b/i, "Level"),
  },
} as const;

/** Pertanyaan Momo saat menampilkan Top-3 (store.js:51-57), persentase selalu dari provider asli. */
export function guessQuestionLine(stage: number, label: string, pct: number, second?: string): string {
  if (stage === 1) {
    return `Gampang! Ini pasti ${label}, ${pct}%. Bener gak?`;
  }
  if (stage === 2) {
    return second
      ? `${capitalize(label)}? Eh, atau ${second}? Kok aku jadi bingung. ${capitalize(label)} ${pct}%, bener gak?`
      : `${capitalize(label)}? Kok aku jadi bingung. ${pct}%, bener gak?`;
  }
  return `Aku nggak bisa lihat jelas... mungkin ${label}, ${pct}%. Terserah kamu ya. Kamu yang lebih tahu.`;
}
