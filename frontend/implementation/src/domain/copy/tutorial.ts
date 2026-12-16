/**
 * Copy layar Tutorial Tiga Kartu (r8.3):
 * Kartu murni visual + headline singkat tanpa paragraf panjang; seluruh penjelasan dibawakan langsung oleh Momo sambil terbang interaktif.
 */
import type { CardIndex } from "@/src/components/onboarding/tutorial-card-gate";

export interface TutorialCardCopy {
  readonly id: "walk" | "safety" | "draw";
  readonly index: CardIndex;
  readonly title: string;
  readonly copy: string;
  readonly cta: string;
  readonly label: string;
  readonly hint: string;
  readonly gestureIcon: "pinch" | "bulb";
  readonly gestureLabel: string;
  readonly unlockedHint: string;
}

export function getTutorialCards(characterName: string): readonly TutorialCardCopy[] {
  return [
    {
      id: "walk",
      index: 0,
      title: `Kenalin ${characterName}`,
      copy: "",
      cta: "Lanjut",
      label: `Kartu 1 · Kenalin ${characterName}`,
      hint: "Cubit lalu geser kanan = jalan · cubit cepat atau sentil atas = lompat",
      gestureIcon: "pinch",
      gestureLabel: "Cubit lalu geser kanan buat jalan.",
      unlockedHint: "Cubit dan tahan di mana aja untuk lanjut.",
    },
    {
      id: "safety",
      index: 1,
      title: "Aman atau bahaya",
      copy: "",
      cta: "Lanjut",
      label: "Kartu 2 · Aman atau bahaya",
      hint: "Aman = pijakan kuat · Sobek = bahaya · Bawah = hiasan",
      gestureIcon: "bulb",
      gestureLabel: "Lihat contoh benda aman dan bahaya.",
      unlockedHint: "Cubit dan tahan di mana aja untuk lanjut.",
    },
    {
      id: "draw",
      index: 2,
      title: "Latihan alat",
      copy: "",
      cta: "Pilih level",
      label: "Kartu 3 · Latihan alat",
      hint: "Cubit dan geser di kertas = gambar · geser ke alat kanan = pilih alat",
      gestureIcon: "pinch",
      gestureLabel: "Gambar di kertas lalu coba alat di kanan.",
      unlockedHint: "Cubit dan tahan di mana aja untuk memilih level.",
    },
  ] as const;
}

export const TUTORIAL_COPY = {
  screenAriaLabel: "Tutorial tiga kartu",
  cardAriaLabel: (num: number) => `Kartu tutorial ${num}`,
  walkSceneAriaLabel: (pct: number) => `Latihan jalan ${pct}% menuju bendera`,
  safeBadge: "Aman",
  objectsAriaLabel: "Daftar benda yang dikenal Momo",
  neutralBadge: "Hiasan",
  neutralNote: "Nggak bantu, nggak bahaya",
  dangerBadge: "Sobek",
  practiceCanvasAriaLabel: "Kanvas latihan",
  lockedRingAriaLabel: "Coba dulu, ya",
  lockedRingLabel: "Coba dulu, ya",
  unlockedRingAriaLabel: "Cubit",
  introNamed: (studentName: string, _charName: string) =>
    `Nah, **${studentName}**, sebelum berpetualang kita pemanasan lewat 3 kartu singkat ini, yuk!`,
  introAnon: (_charName: string) =>
    "Sebelum berpetualang, kita pemanasan lewat 3 kartu singkat ini, yuk!",
  dealStartLine: "Kartu pertama: cara gerakin **Thinman**!",
  walkEncourageLine: "Asyik, terus geser ke kanan sampai bendera!",
  walkJumpLine: "Wih, lompatnya mantap! Lanjut ke bendera, ya.",
  toolFeedback: {
    pencil: "Keren! Sekarang geser ke kanan buat coba alat lainnya.",
    eraser: "Sip, **Hapus** udah dicoba!",
    undo: "Mantap, **Mundur** berhasil!",
    redo: "Asyik, **Maju** juga kamu coba!",
    clear: "Beres, kertasnya bersih lagi!",
  },
  cardMomoLines: (index: CardIndex, charName: string): { mood: "Semangat" | "Berpikir" | "Senang"; lines: readonly string[] } => {
    if (index === 0) {
      return {
        mood: "Semangat",
        lines: [
          `Ini **${charName}**! Cubit lalu geser ke **kanan** buat jalan.`,
          "Cubit cepat buat **lompat**. Yuk antar dia sampai bendera!",
        ],
      };
    }
    if (index === 1) {
      return {
        mood: "Berpikir",
        lines: [
          "Sisi **Aman** ini kuat dipijak buat jadi jembatan atau pijakan.",
          `Sisi **Sobek** ini berbahaya, jangan sampai kena **${charName}**!`,
          "Kalau **Hiasan** di bawah cuma dekorasi. Aku kenal 20 benda ini!",
        ],
      };
    }
    return {
      mood: "Semangat",
      lines: [
        "Di kertas ini, cubit lalu geser buat **menggambar**!",
        "Geser ke kanan buat kunci pilihan alat, lalu cubit. Cobain alatnya, ya!",
      ],
    };
  },
  card1UnlockedLine: "Udah kebayang kan? Yuk lanjut ke kartu terakhir!",
  cardDoneMomoLines: (index: CardIndex, charName: string): readonly string[] => {
    if (index === 0) {
      return [`Yeay, **${charName}** sampai! Cubit dan tahan di mana aja buat **Lanjut**.`];
    }
    if (index === 2) {
      return ["Mantap, semua siap! Yuk masuk ke **Pilih level**."];
    }
    return [];
  },
} as const;
