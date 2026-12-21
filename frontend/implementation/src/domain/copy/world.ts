import { formatCharacterText } from "@/src/config/character-tokens";

export type WorldStageNumber = 1 | 2 | 3;
export type WorldIntroFocus = "thinman" | "ahead";
export type WorldFailKind = "fall" | "spike" | "danger";

export interface WorldLevelCopyEntry {
  readonly title: string;
  readonly name: string;
  readonly signpostNextLabel?: string;
  readonly story: readonly string[];
  readonly focus: readonly WorldIntroFocus[];
  readonly nudge: readonly string[];
  readonly win: readonly string[];
}

export function normalizeWorldStage(stage: number): WorldStageNumber {
  return stage === 2 || stage === 3 ? stage : 1;
}

const TO_SKY_LINE = "Yuk naik ke langit buat gambar pijakannya!";

export const WORLD_LEVEL_COPY: Record<WorldStageNumber, WorldLevelCopyEntry> = {
  1: {
    title: "Level 1 · Jembatan Pertama",
    name: "Halaman yang Sobek",
    signpostNextLabel: "Level 2",
    story: [
      "Halo! Ini halaman pertama buku sketsa — **{character}** mau melangkah ke papan petunjuk di seberang.",
      "Waduh, kertasnya sobek lebar banget di depan! Tanpa pijakan, dia nggak bisa lewat.",
    ],
    focus: ["thinman", "ahead"],
    nudge: ["Yuk naik ke kanvas langit! Aku temani coba semua alat gambar buat bikin jembatan pertamamu."],
    win: [
      "Kamu berhasil membuat jalur untuk {character} menyeberangi celah!",
      "AI hanya menebak. Kamu yang memutuskan.",
    ],
  },
  2: {
    title: "Level 2 · Menara Lipatan",
    name: "Menara Lipatan",
    signpostNextLabel: "Level 3",
    story: [
      "Keren, kita sampai di **Menara Lipatan**! **{character}** harus memanjat sampai dataran paling atas.",
      "Tebing kertasnya terlalu tinggi dan belum ada tangga atau pijakan di depan!",
    ],
    focus: ["thinman", "ahead"],
    nudge: ["Yuk naik ke kanvas langit buat gambar pijakan atau tangga biar {character} bisa naik!"],
    win: [
      "Kamu berhasil menemukan jalan ke halaman atas!",
      "Bandingkan ketiga tebakan. Persen tinggi belum tentu benar.",
    ],
  },
  3: {
    title: "Level 3 · Lorong Kabut Penghapus",
    name: "Lorong Kabut Penghapus",
    story: [
      "Hati-hati... asap penghapus mulai menyelimuti lorong terakhir dan lantainya penuh duri tajam!",
      "Ayo bantu **{character}** melintas dengan aman sampai papan petunjuk terakhir menuju danau!",
    ],
    focus: ["thinman", "ahead"],
    nudge: ["Yuk naik ke kanvas langit! Pilih gambar yang benar-benar aman buat {character}."],
    win: [
      "Kamu berhasil keluar dari Lorong Kabut!",
      "Persen tinggi tidak menjamin benar. Periksa gambar dan akibatnya.",
    ],
  },
};

const FAIL_REASONS: Record<WorldFailKind, string> = {
  fall: "{character} belum sampai ke seberang. Coba geser posisinya atau tambah pijakan baru.",
  spike: "{character} menyentuh duri. Coba bikin jalur aman di atasnya.",
  danger: "Benda ini bikin {character} celaka. Bisa jadi tebakan AI tadi kurang pas. Yuk cek lagi atau gambar ulang!",
};

export function classifyWorldFailReason(rawReason?: string | null): WorldFailKind {
  const normalized = (rawReason ?? "").toLowerCase();
  if (normalized.includes("duri") || normalized.includes("spike")) return "spike";
  if (normalized.includes("berbahaya") || normalized.includes("bahaya") || normalized.includes("danger")) {
    return "danger";
  }
  return "fall";
}

export function formatWorldFailReason(
  rawReason?: string | null,
  characterDisplayName?: string | null,
): string {
  const kind = classifyWorldFailReason(rawReason);
  return formatCharacterText(FAIL_REASONS[kind], characterDisplayName);
}

export const WORLD_COPY = {
  toSky: TO_SKY_LINE,
  intro: {
    sceneLabel: (stage: number): string => `Level ${normalizeWorldStage(stage)} · Cerita`,
    hint: "Baca dulu · setelah Momo selesai, cubit dan tahan di mana aja",
    understandRingLabel: "Aku mengerti",
    skipLabel: "Lewati cerita",
  },
  drop: {
    sceneLabel: (stage: number): string => `Level ${normalizeWorldStage(stage)} · Lempar`,
  },
  rise: {
    sceneLabel: (stage: number): string => `Level ${normalizeWorldStage(stage)} · Ke langit`,
    bubble: "Satu benda lagi. Yuk ke langit!",
  },
  placement: {
    sceneLabel: (stage: number): string => `Level ${normalizeWorldStage(stage)} · Taruh`,
    hint: "Cubit dan geser = pindah · tahan diam = Taruh di sini · R = putar",
    fallingBubble: "Wah, bendanya jatuh dari langit!",
    landedBubble:
      "Sudah mendarat! Cubit lalu geser posisinya, lalu tahan diam sampai **Taruh di sini** penuh.",
    placeRingLabel: "Taruh di sini",
    illegalPlacement: "Posisi ini menyentuh batas panggung atau benda lain. Geser sedikit, ya.",
    needMoreObjectsBubble: (remaining: number, stage: number, characterDisplayName?: string | null): string =>
      formatCharacterText(
        `{character} masih butuh ${remaining} benda lagi buat ${normalizeWorldStage(stage) === 2 ? "naik" : "lewat"}. Cubit dan tahan di mana aja buat gambar.`,
        characterDisplayName,
      ),
    needMoreRingLabel: "Gambar lagi",
    readyPlayBubble: "Sudah pas! Cubit dan tahan di mana aja untuk mulai jalan.",
    readyPlayRingLabel: "Mulai",
    repositionReadyBubble: "Sudah pas? Cubit dan tahan buat mencoba lagi.",
  },
  gameplay: {
    sceneLabel: (stage: number): string => `Level ${normalizeWorldStage(stage)} · Bermain`,
    hint: "Tombol arah · cubit dan geser · panah dan Spasi",
    goalChip: "Jalan ke papan petunjuk",
    goalReachedChip: "Sampai!",
    playBubble: (characterDisplayName?: string | null): string =>
      formatCharacterText(
        "Antar {character} ke papan petunjuk: pakai tombol arah atau cubit-geser, cubit cepat buat lompat.",
        characterDisplayName,
      ),
    stuckBubble: (characterDisplayName?: string | null): string =>
      formatCharacterText(
        "Kayaknya {character} terjepit! Ketuk **Geser benda** atau **Gambar lagi** di kanan atas.",
        characterDisplayName,
      ),
    exitLabel: "Keluar",
    exitAriaLabel: "Kembali ke pilih level",
    repositionLabel: "Geser benda",
    redrawLabel: "Gambar lagi",
    rotateLabel: "Putar",
  },
  fail: {
    kicker: "Belum berhasil",
    title: "Mau coba apa?",
    prompt: "Geser tanganmu ke tombol pilihan, lalu cubit dan tahan.",
    reasons: FAIL_REASONS,
    actions: {
      retry: "Ulangi jalan",
      place: "Geser benda",
      draw: "Gambar lagi",
    },
  },
  win: {
    sceneLabel: (stage: number): string => `Level ${normalizeWorldStage(stage)} · Selesai`,
    hint: "Cubit dan tahan di mana aja, atau tahan Enter",
    unlockedChip: (stage: number): string => {
      const s = normalizeWorldStage(stage);
      return s < 3 ? `Level ${s + 1} terbuka` : "Pusat Halaman terbuka";
    },
    unlockedLine: (stage: number): string => {
      const s = normalizeWorldStage(stage);
      return s < 3 ? `Level ${s + 1} sudah kebuka!` : "Semua level selesai!";
    },
    continueRingLabel: "Lanjut",
    lines: (stage: number, characterDisplayName?: string | null): string[] => {
      const s = normalizeWorldStage(stage);
      return [
        ...WORLD_LEVEL_COPY[s].win.map((line) => formatCharacterText(line, characterDisplayName)),
        WORLD_COPY.win.unlockedLine(s),
      ];
    },
  },
} as const;
