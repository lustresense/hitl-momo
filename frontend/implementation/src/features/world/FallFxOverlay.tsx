"use client";

import { useRef, type RefObject } from "react";
import gsap from "gsap";
import {
  FALL_BOUNCE_TWEEN,
  FALL_SHADOW_FADEOUT,
  FALL_SQUASH_TWEEN,
  computeFallSwayDeg,
  computeLandingShadow,
  computeShadowLayout,
  createDustSpecs,
  fallProgress,
  type FallBox,
} from "./fall-fx";
import { DEFAULT_WORLD_BOUNDS } from "./placement-controller";
import { prefersReducedMotion, useIsoLayoutEffect } from "./world-ui-helpers";

export interface FallFxOverlayProps {
  readonly phase: "falling" | "placing" | "gameplay";
  readonly canvasRef: RefObject<HTMLCanvasElement | null>;
}

function readBox(canvas: HTMLCanvasElement | null): FallBox | null {
  if (!canvas) return null;
  const x = Number(canvas.dataset.objectX);
  const y = Number(canvas.dataset.objectY);
  const w = Number(canvas.dataset.objectWidth);
  const h = Number(canvas.dataset.objectHeight);
  if (![x, y, w, h].every(Number.isFinite) || w <= 0 || h <= 0) return null;
  return { x, y, w, h };
}

function findRealPendingTarget(host: HTMLElement): HTMLElement | null {
  const scope = host.parentElement;
  if (!scope) return null;
  return (
    scope.querySelector<HTMLElement>(".r83-vec-creation.is-pending .r83-vec-creation__fx") ??
    scope.querySelector<HTMLElement>(".r83-vec-creation.is-pending")
  );
}

/**
 * Efek visual jatuh murni di atas `.actors` (port `fallfx.js`):
 * ayunan mereda, bayangan membesar di tempat mendarat, squash + pantulan, dan 6 debu `#fffaf0`.
 * Menganimasikan sketch asli `.r83-vec-creation.is-pending .r83-vec-creation__fx` (bukan div kosong).
 * Nol React state per frame; tidak mengubah koordinat fisika KAPLAY.
 */
export function FallFxOverlay({ phase, canvasRef }: FallFxOverlayProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLElement | null>(null);
  const swayRef = useRef<HTMLDivElement | null>(null);
  const prevPhaseRef = useRef(phase);
  const startYRef = useRef<number | null>(null);
  const endYRef = useRef<number | null>(null);
  const lastBoxRef = useRef<FallBox | null>(null);

  useIsoLayoutEffect(() => {
    const prevPhase = prevPhaseRef.current;
    prevPhaseRef.current = phase;
    const host = hostRef.current;
    const shadow = shadowRef.current;
    const sway = swayRef.current;
    if (!host || !shadow || !sway || typeof window === "undefined") return;

    const realTarget = findRealPendingTarget(host);
    const reduced = prefersReducedMotion();

    if (phase === "falling") {
      startYRef.current = null;
      endYRef.current = null;
      const t0 = performance.now();
      let raf = 0;

      const tick = (now: number) => {
        const box = readBox(canvasRef.current);
        if (box) {
          lastBoxRef.current = box;
          if (startYRef.current === null) startYRef.current = box.y;
          const datasetTargetY = Number(canvasRef.current?.dataset.objectTargetY);
          const endY = Number.isFinite(datasetTargetY)
            ? datasetTargetY
            : Math.max(endYRef.current ?? box.y + 120, box.y);
          endYRef.current = endY;
          const prog = fallProgress(box.y, startYRef.current, endY);
          const layout = computeShadowLayout({ ...box, y: endY }, DEFAULT_WORLD_BOUNDS);
          shadow.style.display = "block";
          shadow.style.left = `${layout.leftPct}%`;
          shadow.style.top = `${layout.topPct}%`;
          shadow.style.width = `${layout.widthPct}%`;
          const sh = computeLandingShadow(prog);
          shadow.style.opacity = String(sh.opacity);
          shadow.style.transform = `translate(-50%, -50%) scale(${sh.scale.toFixed(3)})`;

          const deg = reduced ? 0 : computeFallSwayDeg(now - t0, prog);
          const activeTarget = findRealPendingTarget(host);
          if (activeTarget) {
            activeTarget.style.transformOrigin = "50% 50%";
            activeTarget.style.transform = `rotate(${deg.toFixed(2)}deg)`;
          }
          sway.style.display = "none";
        }
        raf = window.requestAnimationFrame(tick);
      };
      raf = window.requestAnimationFrame(tick);
      return () => {
        window.cancelAnimationFrame(raf);
        const activeTarget = findRealPendingTarget(host);
        if (activeTarget) activeTarget.style.transform = "";
      };
    }

    if (prevPhase === "falling" && phase === "placing") {
      const box = readBox(canvasRef.current) ?? lastBoxRef.current;
      sway.style.display = "none";
      if (!box) {
        shadow.style.display = "none";
        if (realTarget) gsap.set(realTarget, { clearProps: "transform" });
        return;
      }
      const spawnedDust: HTMLElement[] = [];
      const ctx = gsap.context(() => {
        gsap.to(shadow, {
          ...FALL_SHADOW_FADEOUT,
          onComplete: () => {
            shadow.style.display = "none";
          },
        });
        if (!reduced) {
          if (realTarget) {
            gsap.set(realTarget, { rotation: 0, transformOrigin: "50% 100%" });
            gsap.fromTo(
              realTarget,
              { scaleX: FALL_SQUASH_TWEEN.fromScaleX, scaleY: FALL_SQUASH_TWEEN.fromScaleY },
              {
                scaleX: FALL_SQUASH_TWEEN.toScaleX,
                scaleY: FALL_SQUASH_TWEEN.toScaleY,
                duration: FALL_SQUASH_TWEEN.duration,
                ease: FALL_SQUASH_TWEEN.ease,
              },
            );
            gsap.fromTo(
              realTarget,
              { y: FALL_BOUNCE_TWEEN.fromY },
              {
                y: FALL_BOUNCE_TWEEN.toY,
                duration: FALL_BOUNCE_TWEEN.duration,
                yoyo: FALL_BOUNCE_TWEEN.yoyo,
                repeat: FALL_BOUNCE_TWEEN.repeat,
                ease: FALL_BOUNCE_TWEEN.ease,
                overwrite: false,
                onComplete: () => {
                  gsap.set(realTarget, { clearProps: "transform" });
                },
              },
            );
          }
          for (const spec of createDustSpecs(box, DEFAULT_WORLD_BOUNDS)) {
            const dot = document.createElement("i");
            dot.className = "dust";
            dot.style.left = `${spec.leftPct}%`;
            dot.style.top = `${spec.topPct}%`;
            host.appendChild(dot);
            spawnedDust.push(dot);
            gsap.set(dot, { xPercent: -50, yPercent: -50, scale: spec.initialScale });
            gsap.to(dot, {
              x: spec.targetX,
              y: spec.targetY,
              scale: spec.targetScale,
              opacity: 0,
              duration: spec.durationS,
              ease: "power2.out",
              onComplete: () => dot.remove(),
            });
          }
        } else if (realTarget) {
          gsap.set(realTarget, { clearProps: "transform" });
        }
      }, host);

      return () => {
        ctx.revert();
        if (realTarget) gsap.set(realTarget, { clearProps: "transform" });
        for (const dot of spawnedDust) dot.remove();
      };
    }

    shadow.style.display = "none";
    sway.style.display = "none";
    if (realTarget) realTarget.style.transform = "";
  }, [phase, canvasRef]);

  return (
    <div ref={hostRef} className="actors" data-testid="r83-fall-fx" aria-hidden="true">
      <i ref={shadowRef} className="land-shadow" style={{ display: "none" }} />
      <div ref={swayRef} className="r83-fall-sway" style={{ display: "none" }} />
    </div>
  );
}
