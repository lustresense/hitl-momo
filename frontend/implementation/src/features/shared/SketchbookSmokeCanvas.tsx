"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { createSmokeEngine, type SmokeCanvasMode } from "./sketchbook-smoke-engine";

export type { SmokeCanvasMode } from "./sketchbook-smoke-engine";

export interface SketchbookSmokeCanvasProps {
  /** `"stage3"` emits organic chimney smoke drifting leftward toward Momo; `"canvas"` emits a light left-edge ribbon for Level 3 drawing. */
  readonly mode: SmokeCanvasMode;
  readonly active?: boolean;
  readonly paused?: boolean;
  readonly className?: string;
  readonly testId?: string;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

/**
 * Organic charcoal-pencil fluid smoke canvas (Style 2.0 Sketchbook).
 * Thin React + GSAP ticker wrapper delegating physics & offscreen brushes to `sketchbook-smoke-engine.ts`.
 */
export function SketchbookSmokeCanvas({
  mode,
  active = true,
  paused = false,
  className,
  testId,
}: SketchbookSmokeCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas || !active || typeof window === "undefined") return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const w = Math.max(640, Math.round(rect.width || 1000));
      const h = Math.max(360, Math.round(rect.height || 562));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    resize();

    const engine = createSmokeEngine(canvas, ctx, mode);
    if (!engine) return;

    if (prefersReducedMotion()) {
      engine.drawFrame(0.016, false);
      return () => {
        engine.clear();
      };
    }

    const tick = (_t: number, ms: number) => {
      if (pausedRef.current) return;
      const dt = Math.max(0.001, Math.min(ms, 50) / 1000);
      engine.drawFrame(dt, true);
    };

    gsap.ticker.add(tick);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(resize);
      ro.observe(host);
    } else {
      window.addEventListener("resize", resize);
    }

    return () => {
      gsap.ticker.remove(tick);
      if (ro) ro.disconnect();
      else window.removeEventListener("resize", resize);
      engine.clear();
    };
  }, [mode, active]);

  if (!active) return null;

  return (
    <div
      ref={hostRef}
      className={className ? `sb-smoke-layer ${className}` : "sb-smoke-layer"}
      data-smoke-mode={mode}
      data-testid={testId}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="sb-smoke-canvas" />
    </div>
  );
}
