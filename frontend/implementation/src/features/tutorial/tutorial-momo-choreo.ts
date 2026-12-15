import type { MomoExpression } from "@/src/components/momo/momo-engine";
import { TUTORIAL_COPY } from "@/src/domain/copy/tutorial";
import { clamp, type BubbleSide } from "@/src/features/shared/bubble-placement";
import type { CardIndex } from "./tutorial-machine";

export type TutorialMomoTarget =
  | "thinman"
  | "flag"
  | "safe-zone"
  | "danger-zone"
  | "neutral-zone"
  | "paper"
  | "tools"
  | "cta"
  | "top-center";

export interface TutorialMomoBeat {
  readonly target: TutorialMomoTarget;
  readonly mood: MomoExpression;
  readonly action: "point" | "flap" | "wave";
  readonly line: string;
}

export interface MomoTargetSpot {
  readonly x: number;
  readonly y: number;
  readonly s: number;
  readonly bubbleSide: BubbleSide;
  readonly pointSide: "left" | "right";
  readonly gazeEl: HTMLElement | null;
}

export function getTutorialCardBeats(index: CardIndex, charName: string): readonly TutorialMomoBeat[] {
  const { lines } = TUTORIAL_COPY.cardMomoLines(index, charName);
  if (index === 0) {
    return [
      { target: "thinman", mood: "Semangat", action: "point", line: lines[0] ?? "" },
      { target: "flag", mood: "Senang", action: "flap", line: lines[1] ?? "" },
    ];
  }
  if (index === 1) {
    return [
      { target: "safe-zone", mood: "Senang", action: "point", line: lines[0] ?? "" },
      { target: "danger-zone", mood: "Khawatir", action: "flap", line: lines[1] ?? "" },
      { target: "neutral-zone", mood: "Berpikir", action: "point", line: lines[2] ?? "" },
    ];
  }
  return [
    { target: "paper", mood: "Semangat", action: "point", line: lines[0] ?? "" },
    { target: "tools", mood: "Senang", action: "flap", line: lines[1] ?? "" },
  ];
}

function queryVisible(root: HTMLElement | null, selector: string): HTMLElement | null {
  if (!root) return null;
  const el = root.querySelector<HTMLElement>(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 ? el : null;
}

/**
 * Menempatkan Momo di zona kosong SEBELAH brosur (daun kiri .tut-back atau bawah-kanan di luar .tut-play)
 * sehingga Momo terbang dinamis lintas sisi tanpa pernah menutup kanvas gambar, alat, Thinman, atau 20 benda.
 */
export function computeMomoSpotForTarget(
  target: TutorialMomoTarget,
  cardEl: HTMLElement | null,
  vp: { w: number; h: number },
): MomoTargetSpot {
  const vw = Math.max(320, vp.w);
  const vh = Math.max(360, vp.h);
  const scale = clamp(vh / 1140, 0.54, 0.64);

  if (target === "top-center") {
    return {
      x: vw * 0.42,
      y: clamp(vh * 0.16, 108, 152),
      s: scale,
      bubbleSide: "left",
      pointSide: "right",
      gazeEl: cardEl,
    };
  }

  const backEl = queryVisible(cardEl, ".tut-back");
  const playEl = queryVisible(cardEl, ".tut-play");
  const br = backEl?.getBoundingClientRect() ?? {
    left: vw * 0.11,
    top: 46,
    right: vw * 0.41,
    bottom: vh * 0.75,
    width: vw * 0.3,
    height: vh * 0.69,
  };
  const pr = playEl?.getBoundingClientRect() ?? {
    left: vw * 0.41,
    top: 46,
    right: vw * 0.89,
    bottom: vh * 0.75,
    width: vw * 0.48,
    height: vh * 0.69,
  };

  // Zona A: sisi kiri daun .tut-back (bubble berada tepat di ruang kosong tengah daun kiri, 0% menyentuh .tut-play)
  const leftLeafX = clamp(br.left - 16, 56, Math.max(56, br.left + 12));
  const leftLeafY = clamp(br.top + br.height * 0.48, 220, vh * 0.52);

  // Zona B: sisi kanan-bawah tepat di luar .tut-play (bubble membentang di bawah brosur kanan mini-card, 0% menutup .tut-play)
  const rightOuterX = clamp(pr.right + 22, vw * 0.78, vw - 60);
  const belowPlayY = clamp(pr.bottom + 56, vh * 0.74, vh - 68);

  switch (target) {
    case "thinman":
      return {
        x: leftLeafX,
        y: leftLeafY,
        s: scale,
        bubbleSide: "left",
        pointSide: "right",
        gazeEl: queryVisible(cardEl, ".tut-walk__man") ?? playEl,
      };
    case "flag":
      return {
        x: rightOuterX,
        y: belowPlayY,
        s: scale,
        bubbleSide: "right",
        pointSide: "left",
        gazeEl: queryVisible(cardEl, ".tut-walk__flag") ?? playEl,
      };
    case "safe-zone":
      return {
        x: leftLeafX,
        y: leftLeafY,
        s: scale,
        bubbleSide: "left",
        pointSide: "right",
        gazeEl: queryVisible(cardEl, ".tut-zone--safe") ?? playEl,
      };
    case "danger-zone":
      return {
        x: rightOuterX,
        y: belowPlayY,
        s: scale,
        bubbleSide: "right",
        pointSide: "left",
        gazeEl: queryVisible(cardEl, ".tut-zone--danger") ?? playEl,
      };
    case "neutral-zone":
      return {
        x: clamp(pr.right - 24, vw * 0.74, vw - 64),
        y: belowPlayY,
        s: scale,
        bubbleSide: "right",
        pointSide: "left",
        gazeEl: queryVisible(cardEl, ".tut-zone--neutral") ?? playEl,
      };
    case "paper":
      return {
        x: leftLeafX,
        y: leftLeafY,
        s: scale,
        bubbleSide: "left",
        pointSide: "right",
        gazeEl: queryVisible(cardEl, ".tut-draw__paper") ?? playEl,
      };
    case "tools":
      return {
        x: rightOuterX,
        y: belowPlayY,
        s: scale,
        bubbleSide: "right",
        pointSide: "left",
        gazeEl: queryVisible(cardEl, ".tut-tools") ?? playEl,
      };
    case "cta":
      return {
        x: leftLeafX,
        y: clamp(br.top + br.height * 0.5, 225, vh * 0.54),
        s: scale,
        bubbleSide: "left",
        pointSide: "right",
        gazeEl: queryVisible(cardEl, '[data-testid="r83-tut-thumb"]') ?? backEl,
      };
  }
}
