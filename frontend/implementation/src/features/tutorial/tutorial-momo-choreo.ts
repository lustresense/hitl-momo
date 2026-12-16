import type { MomoExpression } from "@/src/components/momo/momo-engine";
import { TUTORIAL_COPY } from "@/src/domain/copy/tutorial";
import { clamp, type BubbleSide } from "@/src/features/shared/bubble-placement";
import type { CardIndex } from "./tutorial-machine";

export type TutorialMomoTarget =
  | "top-center"
  | "thinman"
  | "walk-mid"
  | "walk-jump"
  | "flag"
  | "safe-zone"
  | "danger-zone"
  | "neutral-zone"
  | "paper"
  | "tools"
  | "cta";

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
 * Koreografi terbang interaktif Momo mengelilingi kartu Paket 5 yang terpusat di tengah:
 * - Kiri kartu (`thinman`, `safe-zone`, `paper`): Momo terbang ke koridor kiri menunjuk objek di sisi kiri.
 * - Kanan kartu (`flag`, `danger-zone`, `tools`, `walk-jump`): Momo terbang menyebrang ke koridor kanan menunjuk sisi kanan.
 * - Bawah-kanan (`neutral-zone`, `walk-mid`): Momo swoop rendah dekat area bawah/strip Hiasan tanpa menutup isi kartu atau dock.
 * - Konfirmasi (`cta`): Momo terbang mantap di sisi kanan dengan bubble + ring pinch 0.37.0 bebas overlap kartu.
 */
export function computeMomoSpotForTarget(
  target: TutorialMomoTarget,
  cardEl: HTMLElement | null,
  vp: { w: number; h: number },
  focusEl?: HTMLElement | null,
): MomoTargetSpot {
  const vw = Math.max(320, vp.w);
  const vh = Math.max(360, vp.h);
  const wide = vw >= 1100;
  const scale = clamp(vh / 1140, 0.48, 0.60);

  if (target === "top-center") {
    return {
      x: vw * 0.5,
      y: clamp(vh * 0.14, 86, 132),
      s: scale,
      bubbleSide: "down",
      pointSide: "right",
      gazeEl: cardEl,
    };
  }

  const playEl = queryVisible(cardEl, ".tut-play");
  const pr = playEl?.getBoundingClientRect() ?? {
    left: wide ? vw * 0.18 : vw * 0.04,
    top: 48,
    right: wide ? vw * 0.82 : vw * 0.96,
    bottom: vh * 0.72,
    width: wide ? vw * 0.64 : vw * 0.92,
    height: vh * 0.65,
  };

  if (!wide) {
    const belowY = clamp(pr.bottom + 52, vh * 0.74, vh - 108);
    const leftX = clamp(vw * 0.22, 68, vw * 0.34);
    const rightX = clamp(vw * 0.78, vw * 0.66, vw - 68);
    const isLeft = target === "thinman" || target === "safe-zone" || target === "paper";
    return {
      x: target === "cta" ? vw * 0.5 : isLeft ? leftX : rightX,
      y: target === "cta" ? clamp(pr.bottom + 36, vh * 0.64, vh - 185) : belowY,
      s: scale,
      bubbleSide: target === "cta" ? "down" : isLeft ? "left" : "right",
      pointSide: isLeft ? "right" : "left",
      gazeEl: focusEl ?? playEl,
    };
  }

  // Kartu terpusat di tengah: koridor kiri (0..pr.left) & koridor kanan (pr.right..vw) keduanya >= 220px
  const leftCorridorX = clamp(pr.left / 2, 114, Math.max(114, pr.left - 114));
  const rightCorridorX = clamp((pr.right + vw) / 2, Math.min(vw - 114, pr.right + 114), vw - 114);
  const focusRect = focusEl?.getBoundingClientRect() ?? null;
  const focusAlignedY = focusRect
    ? clamp(focusRect.top + focusRect.height * 0.35, pr.top + 64, Math.min(pr.bottom - 90, vh - 210))
    : null;

  const leftTopY = clamp(pr.top + pr.height * 0.28, 128, Math.min(vh * 0.34, vh - 250));
  const rightTopY = clamp(pr.top + pr.height * 0.24, 118, vh * 0.30);
  const rightMidY = clamp(pr.top + pr.height * 0.42, 168, vh * 0.44);
  const lowRightX = clamp(pr.right + 48, pr.right + 32, vw - 86);
  const lowRightY = clamp(pr.bottom + 48, vh * 0.75, vh - 84);
  const ctaY = clamp(pr.top + 82, 114, vh * 0.26);

  switch (target) {
    case "thinman":
      return {
        x: leftCorridorX,
        y: leftTopY,
        s: scale,
        bubbleSide: "down",
        pointSide: "right",
        gazeEl: queryVisible(cardEl, ".tut-walk__man") ?? playEl,
      };
    case "walk-mid":
      return {
        x: lowRightX,
        y: lowRightY,
        s: scale,
        bubbleSide: "right",
        pointSide: "left",
        gazeEl: focusEl ?? queryVisible(cardEl, ".tut-walk__man") ?? playEl,
      };
    case "walk-jump":
      return {
        x: rightCorridorX,
        y: rightTopY,
        s: scale,
        bubbleSide: "down",
        pointSide: "left",
        gazeEl: focusEl ?? queryVisible(cardEl, ".tut-walk__man") ?? playEl,
      };
    case "flag":
      return {
        x: rightCorridorX,
        y: rightMidY,
        s: scale,
        bubbleSide: "down",
        pointSide: "left",
        gazeEl: queryVisible(cardEl, ".tut-walk__flag") ?? playEl,
      };
    case "safe-zone":
      return {
        x: leftCorridorX,
        y: leftTopY,
        s: scale,
        bubbleSide: "down",
        pointSide: "right",
        gazeEl: queryVisible(cardEl, ".tut-zone--safe") ?? playEl,
      };
    case "danger-zone":
      return {
        x: rightCorridorX,
        y: rightTopY,
        s: scale,
        bubbleSide: "down",
        pointSide: "left",
        gazeEl: queryVisible(cardEl, ".tut-zone--danger") ?? playEl,
      };
    case "neutral-zone":
      return {
        x: lowRightX,
        y: lowRightY,
        s: scale,
        bubbleSide: "right",
        pointSide: "left",
        gazeEl: queryVisible(cardEl, ".tut-zone--neutral") ?? playEl,
      };
    case "paper":
      return {
        x: leftCorridorX,
        y: leftTopY,
        s: scale,
        bubbleSide: "down",
        pointSide: "right",
        gazeEl: queryVisible(cardEl, ".tut-draw__paper") ?? playEl,
      };
    case "tools":
      return {
        x: rightCorridorX,
        y: focusAlignedY ?? rightMidY,
        s: scale,
        bubbleSide: "down",
        pointSide: "left",
        gazeEl: focusEl ?? queryVisible(cardEl, ".tut-tools") ?? playEl,
      };
    case "cta":
      return {
        x: rightCorridorX,
        y: ctaY,
        s: scale,
        bubbleSide: "down",
        pointSide: "left",
        gazeEl: playEl,
      };
  }
}
