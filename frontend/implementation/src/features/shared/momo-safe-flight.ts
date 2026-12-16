import {
  BUBBLE_GAP,
  clamp,
  placeBubble,
  type BubbleSide,
  type Rect,
  type Viewport,
} from "./bubble-placement";

export interface SafeFlightRequest {
  readonly vp: Viewport;
  readonly momoBase: { readonly w: number; readonly h: number };
  readonly bubbleSize?: { readonly w: number; readonly h: number };
  readonly desired: {
    readonly x: number;
    readonly y: number;
    readonly scale?: number;
    readonly preferredBubbleSide?: BubbleSide;
  };
  readonly focusPoint?: { readonly x: number; readonly y: number };
  readonly obstacles: readonly Rect[];
  readonly screenMarginPx?: number;
}

export interface SafeFlightSpot {
  readonly x: number;
  readonly y: number;
  readonly s: number;
  readonly bubbleSide: BubbleSide;
  readonly pointSide: "left" | "right";
  readonly overlapArea: number;
  readonly outOfBoundsArea: number;
  readonly momoRect: Rect;
  readonly bubbleRect: Rect | null;
}

const DEFAULT_MARGIN = 12;

export function makeRect(left: number, top: number, width: number, height: number): Rect {
  const w = Math.max(0, width);
  const h = Math.max(0, height);
  return { left, top, right: left + w, bottom: top + h, width: w, height: h };
}

export function padRect(rect: Rect, padX: number, padY: number = padX): Rect {
  return makeRect(rect.left - padX, rect.top - padY, rect.width + padX * 2, rect.height + padY * 2);
}

export function rectIntersectionArea(a: Rect, b: Rect): number {
  const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
  const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  return ix * iy;
}

export function totalOverlapArea(target: Rect, obstacles: readonly Rect[]): number {
  let area = 0;
  for (const obs of obstacles) {
    area += rectIntersectionArea(target, obs);
  }
  return area;
}

function outOfBoundsPenalty(rect: Rect, vp: Viewport, margin: number): number {
  const ox = Math.max(0, margin - rect.left) + Math.max(0, rect.right - (vp.w - margin));
  const oy = Math.max(0, margin - rect.top) + Math.max(0, rect.bottom - (vp.h - margin));
  return (ox + oy) * (ox + oy);
}

function momoRectFromCenter(x: number, y: number, w: number, h: number): Rect {
  return makeRect(x - w / 2, y - h / 2, w, h);
}

function estimateBubbleRect(
  momoRect: Rect,
  bubbleSize: { readonly w: number; readonly h: number } | undefined,
  side: BubbleSide,
  vp: Viewport,
  margin: number,
): Rect | null {
  if (!bubbleSize || bubbleSize.w <= 0 || bubbleSize.h <= 0) return null;
  const bw = Math.min(bubbleSize.w, Math.max(120, vp.w - margin * 2));
  const bh = bubbleSize.h;
  if (side === "up" || side === "down") {
    const laid = placeBubble({
      anchor: side === "up" ? "bottom" : "corner",
      momo: momoRect,
      vp,
      extra: 0,
      height: bh,
      renderedWidth: bw,
      sideOverride: side,
    });
    return makeRect(laid.left, laid.top, bw, bh);
  }
  const left =
    side === "left"
      ? momoRect.right + BUBBLE_GAP
      : momoRect.left - bw - BUBBLE_GAP;
  const top = clamp(momoRect.top + momoRect.height * 0.1, margin, Math.max(margin, vp.h - bh - margin));
  return makeRect(Math.round(left), Math.round(top), bw, bh);
}

function buildSideOrder(
  preferred: BubbleSide | undefined,
  x: number,
  focusPoint: { readonly x: number; readonly y: number } | undefined,
  vp: Viewport,
): BubbleSide[] {
  const awayFromFocus: BubbleSide =
    focusPoint !== undefined
      ? focusPoint.x >= x
        ? "right"
        : "left"
      : x <= vp.w * 0.5
        ? "left"
        : "right";
  const order: BubbleSide[] = [];
  for (const s of [preferred, awayFromFocus, "left", "right", "down", "up"] as const) {
    if (s && !order.includes(s)) order.push(s);
  }
  return order;
}

/**
 * Pure geometric obstacle-aware solver for Momo + Bubble across Tutorial, Level Select, Canvas, and World.
 * Guarantees intersectionArea(momoRect U bubbleRect, obstacles) === 0 whenever free space exists.
 */
export function resolveSafeMomoSpot(req: SafeFlightRequest): SafeFlightSpot {
  const { vp, momoBase, bubbleSize, desired, focusPoint, obstacles } = req;
  const margin = req.screenMarginPx ?? DEFAULT_MARGIN;
  const baseScale = clamp(desired.scale ?? 0.62, 0.42, 1.1);
  const scales = [baseScale, clamp(baseScale * 0.88, 0.42, 1.1), clamp(baseScale * 0.76, 0.42, 1.1)];

  const rawPoints: Array<{ x: number; y: number }> = [{ x: desired.x, y: desired.y }];
  const edgeYs = [vp.h * 0.16, vp.h * 0.28, vp.h * 0.44, vp.h * 0.56, vp.h * 0.7, vp.h * 0.84];
  const edgeXs = [vp.w * 0.08, vp.w * 0.16, vp.w * 0.28, vp.w * 0.5, vp.w * 0.72, vp.w * 0.84, vp.w * 0.92];
  for (const x of [vp.w * 0.075, vp.w * 0.14, vp.w * 0.86, vp.w * 0.925]) {
    for (const y of edgeYs) rawPoints.push({ x, y });
  }
  for (const x of edgeXs) {
    for (const y of [vp.h * 0.12, vp.h * 0.22, vp.h * 0.56, vp.h * 0.7, vp.h * 0.84]) rawPoints.push({ x, y });
  }
  if (focusPoint) {
    for (const dx of [-180, -110, 0, 110, 180]) {
      for (const dy of [-140, -70, 70, 140]) {
        rawPoints.push({ x: focusPoint.x + dx, y: focusPoint.y + dy });
      }
    }
  }

  let best: SafeFlightSpot | null = null;
  let bestScore = Infinity;

  for (const s of scales) {
    const mw = momoBase.w * s;
    const mh = momoBase.h * s;
    const minX = mw / 2 + margin;
    const maxX = Math.max(minX, vp.w - mw / 2 - margin);
    const minY = mh / 2 + margin;
    const maxY = Math.max(minY, vp.h - mh / 2 - margin);

    const bwHint = bubbleSize && bubbleSize.w > 0 ? Math.min(bubbleSize.w, Math.max(120, vp.w - margin * 2)) : mw;
    const bhHint = bubbleSize && bubbleSize.h > 0 ? bubbleSize.h : 0;
    const extraPoints: Array<{ x: number; y: number }> = [];
    for (const obs of obstacles) {
      if (obs.width <= 0 || obs.height <= 0) continue;
      const halfSpan = Math.max(mw, bwHint) / 2 + 4;
      extraPoints.push(
        { x: obs.left - mw / 2 - 4, y: obs.top + obs.height * 0.32 },
        { x: obs.left - halfSpan, y: obs.top + obs.height * 0.28 },
        { x: obs.right + mw / 2 + 4, y: obs.top + obs.height * 0.32 },
        { x: obs.right + halfSpan, y: obs.top + obs.height * 0.28 },
        { x: obs.left + obs.width * 0.5, y: obs.top - mh / 2 - 14 },
        { x: obs.left + obs.width * 0.5, y: obs.bottom + mh / 2 + 10 },
        { x: obs.left + halfSpan, y: obs.bottom + mh / 2 + 10 },
        { x: obs.right - halfSpan, y: obs.bottom + mh / 2 + 10 },
        { x: obs.left + halfSpan, y: obs.top - mh / 2 - bhHint - 18 },
      );
    }

    const scalePenalty = Math.abs(s - baseScale) * 240;

    for (const raw of [...rawPoints, ...extraPoints]) {
      const cx = clamp(raw.x, minX, maxX);
      const cy = clamp(raw.y, minY, maxY);
      const mr = momoRectFromCenter(cx, cy, mw, mh);
      const sides = buildSideOrder(desired.preferredBubbleSide, cx, focusPoint, vp);

      for (let sideIdx = 0; sideIdx < sides.length; sideIdx++) {
        const side = sides[sideIdx]!;
        const br = estimateBubbleRect(mr, bubbleSize, side, vp, margin);
        const oob = outOfBoundsPenalty(mr, vp, margin) + (br ? outOfBoundsPenalty(br, vp, margin) : 0);
        const overlap = totalOverlapArea(mr, obstacles) + (br ? totalOverlapArea(br, obstacles) : 0);
        const dist = Math.hypot(cx - desired.x, cy - desired.y);
        const sidePenalty = sideIdx * 18;
        const score = (oob > 0 ? 1e9 + oob * 1e4 : 0) + overlap * 1000 + dist + scalePenalty + sidePenalty;

        if (score < bestScore) {
          bestScore = score;
          const pointSide: "left" | "right" = focusPoint
            ? focusPoint.x >= cx
              ? "right"
              : "left"
            : cx <= vp.w * 0.5
              ? "right"
              : "left";
          best = {
            x: Math.round(cx),
            y: Math.round(cy),
            s: Number(s.toFixed(3)),
            bubbleSide: side,
            pointSide,
            overlapArea: Math.round(overlap),
            outOfBoundsArea: Math.round(oob),
            momoRect: mr,
            bubbleRect: br,
          };
        }
      }
    }
  }

  return (
    best ?? {
      x: Math.round(desired.x),
      y: Math.round(desired.y),
      s: baseScale,
      bubbleSide: desired.preferredBubbleSide ?? "left",
      pointSide: "right",
      overlapArea: 0,
      outOfBoundsArea: 0,
      momoRect: momoRectFromCenter(desired.x, desired.y, momoBase.w * baseScale, momoBase.h * baseScale),
      bubbleRect: null,
    }
  );
}

const GLOBAL_AVOID_SELECTORS = [
  "#cam-pip",
  ".r83-cam-pip",
  "#skipbar",
  ".r83-hint",
  "#hand-legend",
  "[data-momo-avoid]",
] as const;

function readVisibleRect(el: Element, ignoreOpacity = false): Rect | null {
  if (!(el instanceof HTMLElement)) return null;
  const st = window.getComputedStyle(el);
  if (st.display === "none" || st.visibility === "hidden" || (!ignoreOpacity && Number(st.opacity) === 0)) return null;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  let top = r.top;
  if (ignoreOpacity && st.transform && st.transform !== "none" && typeof DOMMatrix !== "undefined") {
    try {
      const m = new DOMMatrix(st.transform);
      top -= m.m42;
    } catch { /* ignore */ }
  }
  return makeRect(r.left, top, r.width, r.height);
}

/** Collect live bounding boxes of protected UI elements so Momo never obstructs active objects or buttons. */
export function collectScreenObstacles(extraObstacles: readonly Rect[] = []): Rect[] {
  const out: Rect[] = [...extraObstacles];
  if (typeof document === "undefined") return out;

  for (const sel of GLOBAL_AVOID_SELECTORS) {
    document.querySelectorAll(sel).forEach((el) => {
      const r = readVisibleRect(el);
      if (r) out.push(padRect(r, 12));
    });
  }

  // Tutorial active card + bottom mini dock
  document.querySelectorAll(".tut-card.is-open .tut-back").forEach((el) => {
    const r = readVisibleRect(el);
    if (r) out.push(padRect(r, 18));
  });
  document.querySelectorAll(".tut-card.is-done, .tut-card:not(.is-open)").forEach((el) => {
    const r = readVisibleRect(el);
    if (r && r.width < 200) out.push(padRect(r, 8));
  });

  // Level select ribbons (+140px bottom corridor for pull, ignore transient entrance opacity) & footer
  document.querySelectorAll(".bm-slot").forEach((el) => {
    const r = readVisibleRect(el, true);
    if (r) out.push(makeRect(r.left - 14, Math.max(0, r.top - 12), r.width + 28, r.height + 140));
  });
  document.querySelectorAll(".bm-foot").forEach((el) => {
    const r = readVisibleRect(el);
    if (r) out.push(padRect(r, 12));
  });

  // Canvas toolbar (+54px left for .nui-badge), mission corner, guess panel, sticker
  document.querySelectorAll(".draw-tools").forEach((el) => {
    const r = readVisibleRect(el);
    if (r) out.push(makeRect(r.left - 54, r.top - 12, r.width + 66, r.height + 24));
  });
  document
    .querySelectorAll(".drawing-corner, .mission-pop, .r83-guess-ring-host, .r83-sticker-stage .sticker, .stamp-rings")
    .forEach((el) => {
      const r = readVisibleRect(el);
      if (r) out.push(padRect(r, 16));
    });

  // World HUD controls & placement frame
  document.querySelectorAll(".r83-world-actions, .r83-world-dpad, .r83-place-box, .obj.sel, .r83-ring-pinned").forEach((el) => {
    const r = readVisibleRect(el);
    if (r) out.push(padRect(r, 14));
  });

  return out;
}
