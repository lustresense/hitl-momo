"use client";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import gsap from "gsap";
import {
  clamp, parseBubbleSegments, placeBubble, poseRect,
  type AnchorName, type Base, type BubbleLayout, type BubbleSide, type Pose, type Rect,
} from "./bubble-placement";
import { useHandReacquireAlert } from "./HandReacquireAlert";
import type { MomoStageHandle } from "./MomoStage";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface SpeechBubbleHandle {
  element(): HTMLDivElement | null;
  rect(): Rect | null;
  side(): BubbleSide;
  reposition(): void;
}

export interface SpeechBubbleProps {
  text: string;
  visible?: boolean;
  anchor?: AnchorName;
  momoRef?: RefObject<MomoStageHandle | null>;
  getMomoRect?: () => Rect | null;
  getMomoPose?: () => Readonly<Pose> | null;
  side?: BubbleSide;
  maxWidth?: number;
  extra?: ReactNode;
  children?: ReactNode;
  className?: string;
  ariaLive?: "polite" | "assertive" | "off";
  onClick?: () => void;
  onLayout?: (layout: BubbleLayout) => void;
}

export const SpeechBubble = forwardRef<SpeechBubbleHandle, SpeechBubbleProps>(function SpeechBubble(
  { text, visible = true, anchor = "corner", momoRef, getMomoRect, getMomoPose, side, maxWidth, extra, children, className, ariaLive = "polite", onClick, onLayout },
  ref,
) {
  const handAlert = useHandReacquireAlert();
  const alertActive = handAlert.active;
  const activeText = alertActive ? handAlert.message : text;
  const activeVisible = alertActive ? true : visible;
  const activeSide = alertActive ? "down" : side;

  const bubbleRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const activeSideRef = useRef<BubbleSide>(activeSide ?? "left");
  const wasVisibleRef = useRef(false);
  const rawHasExtra = Boolean(extra) || Boolean(children);
  const hasExtra = !alertActive && rawHasExtra;

  const cfgRef = useRef({
    visible: activeVisible, anchor, momoRef, getMomoRect, getMomoPose,
    side: activeSide, maxWidth, textLength: activeText.length, hasExtra, onLayout, alertActive,
  });
  cfgRef.current = {
    visible: activeVisible, anchor, momoRef, getMomoRect, getMomoPose,
    side: activeSide, maxWidth, textLength: activeText.length, hasExtra, onLayout, alertActive,
  };

  const segments = useMemo(() => parseBubbleSegments(activeText), [activeText]);

  /** Cached DOM box of the bubble; only refreshed on text/extra/viewport change or ResizeObserver (R12 PERF-1). */
  const boxRef = useRef<{ width: number; height: number; extra: number; renderedWidth: number } | null>(null);
  const widthRef = useRef(0);

  /** The only function allowed to read bubble layout: writes width, then reads offsetWidth/offsetHeight. */
  const measureBox = useCallback((mr: Rect) => {
    const el = bubbleRef.current, cfg = cfgRef.current;
    if (!el || !cfg.visible || typeof window === "undefined") return;
    const vp = { w: window.innerWidth, h: window.innerHeight };
    const isVertical = cfg.side === "up" || cfg.side === "down" || (!cfg.side && cfg.anchor === "bottom");
    if (isVertical) {
      const bwCap = cfg.maxWidth ? Math.min(cfg.maxWidth, vp.w - 24) : clamp(vp.w * 0.42, 360, 600);
      const bw0 = Math.min(bwCap, vp.w - 24);
      el.style.width = `${bw0}px`;
      widthRef.current = bw0;
      const h = el.offsetHeight;
      boxRef.current = { width: bw0, height: h, extra: 0, renderedWidth: el.offsetWidth || bw0 };
      return;
    }
    const maxH = cfg.maxWidth ?? 420;
    const bw0 = Math.min(clamp(vp.w * 0.24, Math.min(300, maxH), maxH), vp.w - 24);
    el.style.width = `${bw0}px`;
    const borderPad = Math.max(0, el.offsetWidth - bw0);
    const draft = placeBubble({ anchor: cfg.anchor, momo: mr, vp, extra: borderPad, height: 0, sideOverride: cfg.side });
    const fitW = cfg.maxWidth
      ? Math.max(150, Math.min(cfg.maxWidth - borderPad, vp.w - 24 - borderPad))
      : draft.width;
    el.style.width = `${fitW}px`;
    widthRef.current = fitW;
    boxRef.current = {
      width: fitW,
      height: el.offsetHeight,
      extra: borderPad,
      renderedWidth: el.offsetWidth || fitW,
    };
  }, []);

  /** Momo's rect from pose math (0 layout reads) or the provided getter as a fallback. */
  const momoRect = useCallback((): Rect | null => {
    const cfg = cfgRef.current;
    const direct = cfg.getMomoRect?.();
    if (direct) return direct;
    const handle = cfg.momoRef?.current;
    if (!handle) return null;
    const pose = cfg.getMomoPose?.() ?? handle.pose();
    const base: Readonly<Base> | undefined = handle.base?.();
    if (pose && base && base.w > 0 && base.h > 0) return poseRect(pose, base);
    const r = handle.rect();
    return r && (r.width > 0 || r.height > 0) ? r : null;
  }, []);

  /**
   * Frame placement is pure math over the cached box + pose rect, then a single compositor-only
   * `transform: translate3d(...)` write. No layout read, no layout write (R12 PERF-1).
   */
  const placeNow = useCallback(() => {
    const el = bubbleRef.current, cfg = cfgRef.current;
    if (!el || !cfg.visible || typeof window === "undefined") return;
    const mr = momoRect();
    if (!mr) return;
    if (!boxRef.current) measureBox(mr);
    const box = boxRef.current;
    if (!box) return;
    const vp = { w: window.innerWidth, h: window.innerHeight };
    const layout = placeBubble({
      anchor: cfg.anchor, momo: mr, vp, extra: box.extra,
      height: box.height, renderedWidth: box.renderedWidth, sideOverride: cfg.side,
    });
    const nextWidth = cfg.maxWidth ? Math.min(layout.width, box.width) : layout.width;
    if (widthRef.current !== nextWidth) {
      widthRef.current = nextWidth;
      el.style.width = `${nextWidth}px`;
    }
    el.style.transform = `translate3d(${layout.left}px,${layout.top}px,0)`;
    el.dataset.side = layout.side;
    activeSideRef.current = layout.side;
    if (layout.tailX !== undefined) {
      el.style.setProperty("--tail-x", `${layout.tailX}px`);
      el.style.removeProperty("--tail-y");
    } else if (layout.tailY !== undefined) {
      el.style.setProperty("--tail-y", `${layout.tailY}px`);
      el.style.removeProperty("--tail-x");
    }
    cfg.onLayout?.(layout);
  }, [measureBox, momoRect]);

  useImperativeHandle(ref, () => ({
    element: () => bubbleRef.current,
    rect: () => {
      if (!cfgRef.current.visible) return null;
      const r = bubbleRef.current?.getBoundingClientRect();
      return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null;
    },
    side: () => activeSideRef.current,
    reposition: () => placeNow(),
  }), [placeNow]);

  /**
   * Measurement effect: the only place that touches layout, re-run on text / extra / side / viewport change and by
   * ResizeObserver. Placement itself is pure math afterwards.
   */
  useIsoLayoutEffect(() => {
    const el = bubbleRef.current;
    if (!el || !activeVisible || typeof window === "undefined") return;
    const mr = momoRect();
    if (mr) measureBox(mr);
    placeNow();
    const remeasure = () => { const m = momoRect(); if (m) measureBox(m); else boxRef.current = null; placeNow(); };
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(remeasure) : null;
    ro?.observe(el);
    const onResize = remeasure;
    window.addEventListener("resize", onResize);
    return () => { ro?.disconnect(); window.removeEventListener("resize", onResize); };
  }, [activeVisible, activeText, hasExtra, activeSide, maxWidth, anchor, measureBox, momoRect, placeNow]);

  /** Per-frame follow: pure math + one transform write, no layout access at all (R12 PERF-1). */
  useIsoLayoutEffect(() => {
    if (!activeVisible || typeof window === "undefined") return;
    let raf = 0;
    let lastKey = "";
    const tick = () => {
      const handle = cfgRef.current.momoRef?.current;
      const pose = cfgRef.current.getMomoPose?.() ?? handle?.pose() ?? null;
      const key = pose
        ? `${pose.x.toFixed(1)},${pose.y.toFixed(1)},${pose.s.toFixed(3)},${cfgRef.current.side ?? ""}`
        : "no-pose";
      if (key !== lastKey) { lastKey = key; placeNow(); }
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [activeVisible, placeNow]);

  useIsoLayoutEffect(() => {
    const el = bubbleRef.current, txt = textRef.current;
    if (!el || !txt) return;
    if (!activeVisible) {
      if (wasVisibleRef.current) {
        wasVisibleRef.current = false;
        gsap.killTweensOf(el);
        gsap.to(el, { opacity: 0, duration: 0.2 });
      } else {
        gsap.set(el, { opacity: 0 });
      }
      return;
    }
    const first = !wasVisibleRef.current;
    wasVisibleRef.current = true;
    placeNow();
    gsap.killTweensOf([el, txt]);
    if (first) {
      gsap.fromTo(
        el,
        { opacity: 0 },
        { opacity: 1, duration: 0.32, ease: "power2.out", clearProps: "opacity" }
      );
      gsap.fromTo(
        txt,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.32, ease: "power2.out", clearProps: "opacity,transform" }
      );
    } else {
      gsap.set(el, { opacity: 1, clearProps: "opacity" });
      gsap.fromTo(
        txt,
        { opacity: 0, y: 5 },
        { opacity: 1, y: 0, duration: 0.24, ease: "power2.out", clearProps: "opacity,transform" }
      );
    }
  }, [activeVisible, activeText, alertActive, placeNow]);

  useIsoLayoutEffect(() => {
    const el = bubbleRef.current, txt = textRef.current;
    return () => {
      if (el && txt) gsap.killTweensOf([el, txt]);
      wasVisibleRef.current = false;
    };
  }, []);

  const rootClass = `r83-bubble${hasExtra ? " has-extra" : ""}${activeVisible ? " is-visible" : ""}${className ? ` ${className}` : ""}`;
  return (
    <div
      ref={bubbleRef}
      className={rootClass}
      role="status"
      aria-live={ariaLive}
      aria-hidden={!activeVisible || undefined}
      onClick={onClick}
      data-side={activeSide ?? "left"}
      data-anchor={alertActive ? "top" : anchor}
      data-hand-alert={alertActive ? "true" : undefined}
      style={{ position: "fixed", zIndex: alertActive ? 63 : 49, pointerEvents: activeVisible && hasExtra ? "auto" : "none" }}
    >
      <div ref={textRef} className="r83-bubble__text">
        {segments.map((seg, idx) =>
          seg.bold ? (
            <strong key={idx} data-tone={seg.tone}>
              {seg.text}
            </strong>
          ) : (
            seg.text
          ),
        )}
      </div>
      {rawHasExtra ? (
        <div className="r83-bubble__extra" style={alertActive ? { display: "none" } : undefined}>
          {extra}
          {children}
        </div>
      ) : null}
    </div>
  );
});
