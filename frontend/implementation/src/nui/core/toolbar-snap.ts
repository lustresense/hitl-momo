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

interface CachedToolbarButton {
  readonly buttonEl: HTMLButtonElement;
  readonly toolId: string;
  readonly rect: DOMRect;
}

interface CachedToolbar {
  readonly toolbarEl: HTMLElement;
  readonly tb: DOMRect;
  readonly isFloatingRight: boolean;
  readonly vertical: boolean;
  readonly buttons: readonly CachedToolbarButton[];
}

const TOOLBAR_CACHE_TTL_MS = 100;
let cachedToolbars: CachedToolbar[] | null = null;
let cachedAtMs = 0;
let cachedVw = 0;
let cacheListenersBound = false;

export function invalidateToolbarSnapCache(): void {
  cachedToolbars = null;
  cachedAtMs = 0;
}

function ensureCacheListeners(): void {
  if (cacheListenersBound || typeof window === "undefined") return;
  cacheListenersBound = true;
  window.addEventListener("resize", invalidateToolbarSnapCache, { passive: true });
  window.addEventListener("scroll", invalidateToolbarSnapCache, { passive: true, capture: true });
}

function readVisibleToolbars(): CachedToolbar[] {
  if (typeof document === "undefined") return [];
  const toolbars = document.querySelectorAll<HTMLElement>(TOOLBAR_SELECTOR);
  const out: CachedToolbar[] = [];

  for (const toolbarEl of toolbars) {
    if (toolbarEl.classList.contains("is-hidden")) continue;
    if (toolbarEl.getAttribute("aria-hidden") === "true") continue;
    const tb = toolbarEl.getBoundingClientRect();
    if (tb.width < 10 || tb.height < 10) continue;

    const buttons: CachedToolbarButton[] = [];
    for (const buttonEl of toolbarEl.querySelectorAll<HTMLButtonElement>("button[data-t]")) {
      const rect = buttonEl.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        buttons.push({ buttonEl, toolId: buttonEl.dataset.t ?? "", rect });
      }
    }
    if (buttons.length === 0) continue;

    const vertical = tb.height >= tb.width;
    buttons.sort((a, b) => (vertical ? a.rect.top - b.rect.top : a.rect.left - b.rect.left));
    out.push({
      toolbarEl,
      tb,
      isFloatingRight: toolbarEl.classList.contains("draw-tools"),
      vertical,
      buttons,
    });
  }
  return out;
}

function matchToolbarSnap(
  toolbars: readonly CachedToolbar[],
  vw: number,
  x: number,
  y: number,
  prevSlot: number | null,
): ToolbarSnapResult | null {
  for (const entry of toolbars) {
    const { toolbarEl, tb, isFloatingRight, vertical, buttons } = entry;
    const leftBound = tb.left - (isFloatingRight ? TOOLBAR_MAGNET_LEFT_PX : 26);
    const rightBound = isFloatingRight ? Math.max(vw, tb.right) + 200 : tb.right + TOOLBAR_MAGNET_RIGHT_PX;
    const topBound = tb.top - TOOLBAR_MAGNET_Y_PX;
    const bottomBound = tb.bottom + TOOLBAR_MAGNET_Y_PX;

    if (x < leftBound || x > rightBound || y < topBound || y > bottomBound) continue;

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

    const picked = buttons[slotIndex]!;
    return {
      toolbarEl,
      buttonEl: picked.buttonEl,
      toolId: picked.toolId,
      slotIndex,
      slotCount: count,
      snapPoint: {
        x: picked.rect.left + picked.rect.width / 2,
        y: picked.rect.top + picked.rect.height / 2,
      },
    };
  }
  return null;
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
  const vw = typeof window !== "undefined" ? window.innerWidth : 0;
  return matchToolbarSnap(readVisibleToolbars(), vw, x, y, prevSlot);
}

/**
 * Cached variant for the 60fps cursor loop: avoids repeated forced synchronous layouts per frame.
 */
export function resolveToolbarSnapCached(
  x: number,
  y: number,
  prevSlot: number | null = null,
  maxAgeMs = TOOLBAR_CACHE_TTL_MS,
): ToolbarSnapResult | null {
  if (typeof document === "undefined") return null;
  ensureCacheListeners();
  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  const vw = typeof window !== "undefined" ? window.innerWidth : 0;
  const stale =
    cachedToolbars === null ||
    now - cachedAtMs > maxAgeMs ||
    vw !== cachedVw ||
    cachedToolbars.some((entry) => !entry.toolbarEl.isConnected);
  if (stale) {
    cachedToolbars = readVisibleToolbars();
    cachedAtMs = now;
    cachedVw = vw;
  }
  return matchToolbarSnap(cachedToolbars!, cachedVw, x, y, prevSlot);
}
