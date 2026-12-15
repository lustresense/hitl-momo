import type { Point } from "./types";

export const TOOLBAR_MAGNET_LEFT_PX = 44;
export const TOOLBAR_MAGNET_RIGHT_PX = 28;
export const TOOLBAR_MAGNET_Y_PX = 18;
export const TOOLBAR_SNAP_HYSTERESIS_PX = 6;

const TOOLBAR_SELECTOR = '.draw-tools, .tut-tools, [data-testid="r83-toolbar"], [data-testid="r83-draw-toolbar"], [data-testid="r83-tut-toolbar"]';

export interface ToolbarSnapResult {
  readonly toolbarEl: HTMLElement;
  readonly buttonEl: HTMLButtonElement;
  readonly toolId: string;
  readonly slotIndex: number;
  readonly slotCount: number;
  readonly snapPoint: Point;
}

function isToolbarVisible(el: HTMLElement): boolean {
  if (el.classList.contains("is-hidden")) return false;
  if (el.getAttribute("aria-hidden") === "true") return false;
  const r = el.getBoundingClientRect();
  return r.width >= 10 && r.height >= 10;
}

/**
 * Mengunci kursor NUI ke kolom 5 pita alat di toolbar kanan (`Pensil`, `Hapus`, `Mundur`, `Maju`, `Bersihkan`)
 * agar pengguna cukup menggeser tangan naik/turun lalu mencubit tanpa membidik ikon kecil.
 */
export function resolveToolbarSnap(
  x: number,
  y: number,
  prevSlot: number | null = null,
): ToolbarSnapResult | null {
  if (typeof document === "undefined") return null;
  const toolbars = document.querySelectorAll<HTMLElement>(TOOLBAR_SELECTOR);
  const vw = typeof window !== "undefined" ? window.innerWidth : 0;

  for (const toolbarEl of toolbars) {
    if (!isToolbarVisible(toolbarEl)) continue;
    const tb = toolbarEl.getBoundingClientRect();
    const isFloatingRight = toolbarEl.classList.contains("draw-tools");
    const leftBound = tb.left - (isFloatingRight ? TOOLBAR_MAGNET_LEFT_PX : 26);
    const rightBound = isFloatingRight ? Math.max(vw, tb.right) + 200 : tb.right + TOOLBAR_MAGNET_RIGHT_PX;
    const topBound = tb.top - TOOLBAR_MAGNET_Y_PX;
    const bottomBound = tb.bottom + TOOLBAR_MAGNET_Y_PX;

    if (x < leftBound || x > rightBound || y < topBound || y > bottomBound) continue;

    const buttons = Array.from(toolbarEl.querySelectorAll<HTMLButtonElement>("button[data-t]")).filter((btn) => {
      const r = btn.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    if (buttons.length === 0) continue;

    const vertical = tb.height >= tb.width;
    buttons.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      return vertical ? ra.top - rb.top : ra.left - rb.left;
    });

    const count = buttons.length;
    const spanStart = vertical ? tb.top : tb.left;
    const spanSize = Math.max(1, vertical ? tb.height : tb.width);
    const axisCoord = vertical ? y : x;
    const bandSize = spanSize / count;

    let slotIndex = Math.min(count - 1, Math.max(0, Math.floor((axisCoord - spanStart) / bandSize)));
    if (prevSlot !== null && prevSlot >= 0 && prevSlot < count && prevSlot !== slotIndex) {
      const prevStart = spanStart + prevSlot * bandSize;
      const prevEnd = prevStart + bandSize;
      if (axisCoord >= prevStart - TOOLBAR_SNAP_HYSTERESIS_PX && axisCoord <= prevEnd + TOOLBAR_SNAP_HYSTERESIS_PX) {
        slotIndex = prevSlot;
      }
    }

    const buttonEl = buttons[slotIndex]!;
    const toolId = buttonEl.dataset.t ?? "";
    const br = buttonEl.getBoundingClientRect();
    return {
      toolbarEl,
      buttonEl,
      toolId,
      slotIndex,
      slotCount: count,
      snapPoint: {
        x: br.left + br.width / 2,
        y: br.top + br.height / 2,
      },
    };
  }
  return null;
}
