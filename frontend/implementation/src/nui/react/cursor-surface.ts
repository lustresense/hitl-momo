export type CursorSurfaceKind = "light" | "green-light" | "green-dark" | "orange" | "dark";

interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

const RGB_RE = /rgba?\(\s*(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)[\s,]+(\d+(?:\.\d+)?)(?:[\s,/]+(\d+(?:\.\d+)?))?\s*\)/i;
const SRGB_RE = /color\(\s*srgb\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?\s*\)/i;

function parseRgb(raw: string | null | undefined): Rgba | null {
  if (!raw || raw === "none" || raw === "transparent") return null;
  const mSrgb = raw.match(SRGB_RE);
  if (mSrgb) {
    const a = mSrgb[4] === undefined ? 1 : Number(mSrgb[4]);
    if (!Number.isFinite(a) || a <= 0.25) return null;
    return {
      r: Number(mSrgb[1]) * 255,
      g: Number(mSrgb[2]) * 255,
      b: Number(mSrgb[3]) * 255,
      a,
    };
  }
  const m = raw.match(RGB_RE);
  if (!m) return null;
  const r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
  const a = m[4] === undefined ? 1 : Number(m[4]);
  if (!Number.isFinite(a) || a <= 0.25) return null;
  return { r, g, b, a };
}

function linearChannel(v: number): number {
  const c = Math.max(0, Math.min(255, v)) / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(r: number, g: number, b: number): number {
  return 0.2126 * linearChannel(r) + 0.7152 * linearChannel(g) + 0.0722 * linearChannel(b);
}

export function classifySurfaceRgb(r: number, g: number, b: number): CursorSurfaceKind {
  // Orange buttons, active Pensil, Level 1 ribbon, camera card (#ef7a37, #df6930, #e4551b)
  if (r >= 185 && g >= 60 && g <= 168 && b <= 115) return "orange";
  // True WCAG relative luminance so mid/deep greens (#4a8c1f, L~0.20) flip to crisp light cursor.
  const lum = relativeLuminance(r, g, b);
  const isGreen = g > r + 10 && g >= b + 15;
  if (lum < 0.28) return isGreen ? "green-dark" : "dark";
  if (isGreen) return "green-light";
  return "light";
}

function readElementVisualRgb(el: Element): Rgba | null {
  if (typeof window === "undefined" || typeof window.getComputedStyle !== "function") return null;
  const cs = window.getComputedStyle(el);
  const bg = parseRgb(cs.backgroundColor);
  if (bg) return bg;
  if (cs.backgroundImage && cs.backgroundImage !== "none") {
    const grad = parseRgb(cs.backgroundImage);
    if (grad) return grad;
  }
  if (el instanceof SVGElement && el.tagName.toLowerCase() !== "svg") {
    const fill = parseRgb(cs.fill);
    if (fill) return fill;
  }
  return null;
}

/**
 * Inspects the rendered surface color under `(x, y)` so the hand cursor adapts cleanly
 * across paper, green toolbars/bubbles, orange ribbons/tools, and dark camera PIP without heavy shadows.
 */
/** `#cam-pip` uses `pointer-events: none`, so `elementFromPoint` passes through to paper behind it. */
export function getCamPipRect(): DOMRect | null {
  if (typeof document === "undefined") return null;
  const pip = document.getElementById("cam-pip");
  if (!pip || typeof pip.getBoundingClientRect !== "function") return null;
  const rect = pip.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 ? rect : null;
}

export function isPointInRect(x: number, y: number, rect: DOMRect | null): boolean {
  if (!rect || rect.width <= 0 || rect.height <= 0) return false;
  return x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
}

export function isPointInCamPip(x: number, y: number): boolean {
  return isPointInRect(x, y, getCamPipRect());
}

export function detectCursorSurfaceFromElement(hit: Element | null, inCamPip = false): CursorSurfaceKind {
  if (inCamPip) return "dark";
  if (!hit) return "light";
  if (hit.closest("#cam-pip")) return "dark";

  let cur: Element | null = hit;
  for (let depth = 0; cur && depth < 12; depth++) {
    const rgb = readElementVisualRgb(cur);
    if (rgb) return classifySurfaceRgb(rgb.r, rgb.g, rgb.b);
    cur = cur.parentElement;
  }
  return "light";
}

export function detectCursorSurface(x: number, y: number): CursorSurfaceKind {
  if (isPointInCamPip(x, y)) return "dark";
  if (typeof document === "undefined" || typeof document.elementFromPoint !== "function") return "light";
  return detectCursorSurfaceFromElement(document.elementFromPoint(x, y), false);
}
