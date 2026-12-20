"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export type SmokeCanvasMode = "stage3" | "canvas";

export interface SketchbookSmokeCanvasProps {
  /** `"stage3"` emits organic chimney smoke drifting leftward toward Momo; `"canvas"` emits a light left-edge ribbon for Level 3 drawing. */
  readonly mode: SmokeCanvasMode;
  readonly active?: boolean;
  readonly paused?: boolean;
  readonly className?: string;
  readonly testId?: string;
}

interface SmokeParticle {
  x: number;
  y: number;
  age: number;
  maxLife: number;
  vx: number;
  vy: number;
  windTarget: number;
  baseR: number;
  growRate: number;
  rot: number;
  vRot: number;
  phase: number;
  brushIndex: number;
  peakAlpha: number;
  isCanvasSky: boolean;
}

function makeSmokeBrush(seed: number, toneRgb: string): HTMLCanvasElement | null {
  if (typeof document === "undefined") return null;
  const size = 160;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const cx = size / 2;
  const cy = size / 2;
  const lobes = 7;
  for (let i = 0; i < lobes; i++) {
    const ang = seed * 1.7 + (i / lobes) * Math.PI * 2;
    const dist = i === 0 ? 0 : 12 + ((i * 19 + seed * 11) % 18);
    const lx = cx + Math.cos(ang) * dist;
    const ly = cy + Math.sin(ang) * dist * 0.82;
    const rad = i === 0 ? 54 : 34 + ((i * 13 + seed * 7) % 20);
    const g = ctx.createRadialGradient(lx, ly, rad * 0.08, lx, ly, rad);
    g.addColorStop(0, `rgba(${toneRgb}, 0.24)`);
    g.addColorStop(0.45, `rgba(${toneRgb}, 0.13)`);
    g.addColorStop(0.78, `rgba(${toneRgb}, 0.04)`);
    g.addColorStop(1, `rgba(${toneRgb}, 0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
    : false;
}

/**
 * Organic charcoal-pencil fluid smoke canvas (Style 2.0 Sketchbook).
 * - `mode="stage3"`: tucked behind Stage 3 chimney mouth (53.25%, 46.4%), drifting leftward toward Momo.
 * - `mode="canvas"`: lightweight vertical-left ribbon entering off-screen bottom-left (17.5%, 105%) toward Momo,
 *   keeping 80%+ of the student drawing canvas clean white.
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

    const brushes = [
      makeSmokeBrush(1, "74, 68, 61"),
      makeSmokeBrush(4, "104, 98, 90"),
      makeSmokeBrush(9, "134, 128, 118"),
    ].filter((b): b is HTMLCanvasElement => b !== null);
    if (brushes.length === 0) return;

    let time = 0;
    const isCanvasSky = mode === "canvas";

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

    const stepParticle = (p: SmokeParticle, dt: number) => {
      p.age += dt;
      const u = Math.min(1, p.age / p.maxLife);
      if (p.isCanvasSky) {
        const h = canvas.height;
        p.vx += (p.windTarget - p.vx) * (1.1 * dt);
        const targetVy = -(h * 0.165) + Math.sin(time * 1.15 + p.phase + u * 4.0) * 10;
        p.vy += (targetVy - p.vy) * (1.4 * dt);
      } else {
        const windBlend = Math.min(1, u * 2.2);
        p.vx += (p.windTarget - p.vx) * (1.5 * dt) * windBlend;
        const targetVy = -34 * (1 - u * 0.48) + Math.sin(time * 1.4 + p.phase + u * 4.5) * 12;
        p.vy += (targetVy - p.vy) * (1.8 * dt);
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;
    };

    const spawnParticle = (prewarmAge = 0): SmokeParticle => {
      const w = canvas.width;
      const h = canvas.height;
      let ox: number;
      let oy: number;
      let vx: number;
      let vy: number;
      let windTarget: number;
      let baseR: number;
      let growRate: number;
      let maxLife: number;
      let peakAlpha: number;

      if (isCanvasSky) {
        ox = w * (0.175 + (Math.random() - 0.5) * 0.028);
        oy = h * 1.05;
        maxLife = 6.8 + Math.random() * 1.4;
        vx = -(w * (0.018 + Math.random() * 0.006));
        vy = -(h * (0.165 + Math.random() * 0.025));
        windTarget = -(w * (0.021 + Math.random() * 0.006));
        baseR = w * 0.016 + Math.random() * (w * 0.007);
        growRate = w * 0.0075 + Math.random() * (w * 0.0045);
        peakAlpha = 0.23 + Math.random() * 0.1;
      } else {
        ox = w * 0.5325 + (Math.random() - 0.5) * 4;
        oy = h * 0.464;
        maxLife = 4.8 + Math.random() * 2.0;
        vx = -10 - Math.random() * 12;
        vy = -58 - Math.random() * 22;
        windTarget = -(w * (0.108 + Math.random() * 0.042));
        baseR = w * 0.011 + Math.random() * (w * 0.006);
        growRate = w * 0.017 + Math.random() * (w * 0.011);
        peakAlpha = 0.44 + Math.random() * 0.2;
      }

      const p: SmokeParticle = {
        x: ox,
        y: oy,
        age: 0,
        maxLife,
        vx,
        vy,
        windTarget,
        baseR,
        growRate,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.42,
        phase: Math.random() * Math.PI * 2,
        brushIndex: Math.floor(Math.random() * brushes.length),
        peakAlpha,
        isCanvasSky,
      };
      if (prewarmAge > 0) {
        const steps = Math.ceil(prewarmAge / 0.05);
        const stepDt = prewarmAge / steps;
        for (let s = 0; s < steps; s++) stepParticle(p, stepDt);
      }
      return p;
    };

    const count = isCanvasSky ? 44 : 96;
    const span = isCanvasSky ? 6.8 : 5.6;
    const particles: SmokeParticle[] = [];
    for (let i = 0; i < count; i++) {
      particles.push(spawnParticle((i / count) * span));
    }

    const drawFrame = (dt: number, advance: boolean) => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        let p = particles[i]!;
        if (advance) {
          stepParticle(p, dt);
          if (p.age >= p.maxLife || p.x < -180 || p.y < -180) {
            p = spawnParticle(0);
            particles[i] = p;
          }
        }
        const u = p.age / p.maxLife;
        const fadeIn = Math.min(1, u / (p.isCanvasSky ? 0.14 : 0.08));
        const fadeOut = Math.pow(1 - u, 1.25);
        const alpha = p.peakAlpha * fadeIn * fadeOut;
        if (alpha <= 0.005) continue;

        const rad = p.baseR + p.growRate * Math.pow(u, 0.78) * p.maxLife * 0.55;
        const brush = brushes[p.brushIndex] ?? brushes[0]!;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1 + u * (p.isCanvasSky ? 0.45 : 0.35), 1 - u * 0.1);
        ctx.drawImage(brush, -rad, -rad, rad * 2, rad * 2);
        ctx.restore();
      }
    };

    if (prefersReducedMotion()) {
      drawFrame(0.016, false);
      return () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      };
    }

    const tick = (_t: number, ms: number) => {
      if (pausedRef.current) return;
      const dt = Math.max(0.001, Math.min(ms, 50) / 1000);
      time += dt;
      drawFrame(dt, true);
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
      ctx.clearRect(0, 0, canvas.width, canvas.height);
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
