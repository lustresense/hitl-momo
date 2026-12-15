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
      hint: "Hijau = aman dipijak · Merah = kertas sobek · Bawah = hiasan",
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
  safeBadge: "Aman dipijak",
  objectsAriaLabel: "Daftar benda yang dikenal Momo",
  neutralBadge: "Hiasan",
  neutralNote: "Nggak bantu, nggak bahaya",
  dangerBadge: "Kertas sobek",
  practiceCanvasAriaLabel: "Kanvas latihan",
  lockedRingAriaLabel: "Coba dulu, ya",
  lockedRingLabel: "Coba dulu, ya",
  unlockedRingAriaLabel: "Cubit",
  introNamed: (studentName: string, charName: string) =>
    `Halo, **${studentName}**! Aku Momo, sini aku tunjukin cara bantu **${charName}** lewat 3 kartu ini.`,
  introAnon: (charName: string) =>
    `Aku Momo! Sini aku tunjukin cara bantu **${charName}** lewat 3 kartu ini.`,
  dealStartLine: "Kita mulai dari kartu pertama, ya!",
  walkEncourageLine: "Asyik, terus geser ke kanan sampai bendera!",
  walkJumpLine: "Wih, lompatnya mantap! Lanjut ke bendera, ya.",
  toolFeedback: {
    pencil: "Keren! Sekarang geser ke kanan buat coba alat lainnya.",
    eraser: "Sip, **Hapus** udah dicoba!",
    undo: "Mantap, **Mundur** berhasil!",
    redo: "Asyik, **Maju** juga kamu coba!",
    clear: "Beres, **Bersihkan** jalan!",
  },
  cardMomoLines: (index: CardIndex, charName: string): { mood: "Semangat" | "Berpikir" | "Senang"; lines: readonly string[] } => {
    if (index === 0) {
      return {
        mood: "Semangat",
        lines: [
          `Kenalin, ini **${charName}**! Yuk antar dia sampai bendera.`,
          "Cubit lalu geser ke **kanan** buat jalan. Cubit cepat buat **lompat**!",
        ],
      };
    }
    if (index === 1) {
      return {
        mood: "Berpikir",
        lines: [
          "Yang **hijau** ini aman dipijak, kayak tangga atau bangku.",
          "Kalau yang **merah** bikin kertas sobek, hindari ya!",
          "Aku kenal 20 benda ini. Gambar simpel aja udah kebaca!",
        ],
      };
    }
    return {
      mood: "Semangat",
      lines: [
        "Di kertas, tanganmu jadi **pensil**. Cubit dan geser buat nyoret!",
        "Geser ke kanan buat pilih alat, lalu cubit. Coba **Pensil, Hapus, Mundur, Bersihkan**!",
      ],
    };
  },
  card1UnlockedLine: "Sudah paham? Cubit dan tahan di mana aja buat **Lanjut**!",
  cardDoneMomoLines: (index: CardIndex, charName: string): readonly string[] => {
    if (index === 0) {
      return [`Yeay, **${charName}** sampai! Cubit dan tahan di mana aja buat **Lanjut**.`];
    }
    if (index === 2) {
      return ["Mantap, kamu sudah siap! Cubit dan tahan buat **Pilih level**."];
    }
    return [];
  },
} as const;
