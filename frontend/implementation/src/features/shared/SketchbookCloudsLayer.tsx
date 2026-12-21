"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export interface SketchbookCloudSpec {
  readonly id: string;
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly topPct: number;
  readonly widthPct: number;
  readonly opacity: number;
  readonly dur: number;
  readonly startProg: number;
  readonly bobY: number;
  readonly bobDur: number;
}

/** Default leftward-drifting WebP clouds matching Stage 3 chimney wind. */
export const STAGE_CLOUD_SPECS: readonly SketchbookCloudSpec[] = [
  { id: "c1", src: "/assets/stages/cloud_1.webp", width: 181, height: 85, topPct: 7, widthPct: 14.5, opacity: 0.9, dur: 24, startProg: 0.72, bobY: 9, bobDur: 3.6 },
  { id: "c2", src: "/assets/stages/cloud_2.webp", width: 217, height: 102, topPct: 15, widthPct: 16.5, opacity: 0.85, dur: 32, startProg: 0.36, bobY: 7, bobDur: 4.3 },
  { id: "c3", src: "/assets/stages/cloud_3.webp", width: 210, height: 114, topPct: 10, widthPct: 15.5, opacity: 0.88, dur: 21, startProg: 0.16, bobY: 10, bobDur: 3.2 },
  { id: "c4", src: "/assets/stages/cloud_4.webp", width: 221, height: 59, topPct: 22, widthPct: 14.0, opacity: 0.8, dur: 28, startProg: 0.58, bobY: 6, bobDur: 4.0 },
];

/** Ending Danau leftward-drifting WebP clouds (matching Stage 1-3 wind direction). */
export const ENDING_CLOUD_SPECS: readonly SketchbookCloudSpec[] = [
  { id: "ec1", src: "/assets/stages/cloud_1.webp", width: 181, height: 85, topPct: 6, widthPct: 14, opacity: 0.88, dur: 26, startProg: 0.72, bobY: 8, bobDur: 3.8 },
  { id: "ec2", src: "/assets/stages/cloud_2.webp", width: 217, height: 102, topPct: 14, widthPct: 16, opacity: 0.82, dur: 34, startProg: 0.34, bobY: 7, bobDur: 4.4 },
  { id: "ec3", src: "/assets/stages/cloud_3.webp", width: 210, height: 114, topPct: 10, widthPct: 15, opacity: 0.85, dur: 22, startProg: 0.15, bobY: 9, bobDur: 3.4 },
  { id: "ec4", src: "/assets/stages/cloud_4.webp", width: 221, height: 59, topPct: 21, widthPct: 13.5, opacity: 0.78, dur: 29, startProg: 0.56, bobY: 6, bobDur: 4.1 },
];

export interface SketchbookCloudsLayerProps {
  readonly specs?: readonly SketchbookCloudSpec[];
  readonly paused?: boolean;
  readonly layerClassName?: string;
  readonly imgClassName?: string;
}

/**
 * Shared leftward-drifting WebP clouds layer (GSAP + ResizeObserver width-change guard).
 * Used across Stage 1-3 (`SketchbookStageLayer`) and Ending Danau (`CenterArt`).
 */
export function SketchbookCloudsLayer({
  specs = STAGE_CLOUD_SPECS,
  paused = false,
  layerClassName = "sb-clouds-layer",
  imgClassName = "sb-cloud-img",
}: SketchbookCloudsLayerProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const cloudRefs = useRef<Array<HTMLImageElement | null>>([]);
  const tweensRef = useRef<gsap.core.Tween[]>([]);
  const lastWidthRef = useRef<number>(0);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;

    const setupClouds = (force = false) => {
      const rect = root.getBoundingClientRect();
      const w = Math.max(800, rect.width || 1000);
      if (!force && lastWidthRef.current > 0 && Math.abs(w - lastWidthRef.current) < 16) {
        return;
      }
      lastWidthRef.current = w;

      for (const tw of tweensRef.current) tw.kill();
      tweensRef.current = [];

      specs.forEach((spec, idx) => {
        const el = cloudRefs.current[idx];
        if (!el) return;
        const xFrom = w * 1.12;
        const xTo = -w * 0.24;
        const drift = gsap.fromTo(
          el,
          { x: xFrom },
          { x: xTo, duration: spec.dur, ease: "none", repeat: -1 },
        );
        drift.progress(spec.startProg);
        const bob = gsap.to(el, {
          y: spec.bobY,
          duration: spec.bobDur,
          ease: "sine.inOut",
          yoyo: true,
          repeat: -1,
        });
        if (pausedRef.current) {
          drift.pause();
          bob.pause();
        }
        tweensRef.current.push(drift, bob);
      });
    };

    setupClouds(true);
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => setupClouds(false));
      ro.observe(root);
    }

    return () => {
      if (ro) ro.disconnect();
      for (const tw of tweensRef.current) tw.kill();
      tweensRef.current = [];
      lastWidthRef.current = 0;
    };
  }, [specs]);

  useEffect(() => {
    for (const tw of tweensRef.current) {
      if (paused) tw.pause();
      else tw.play();
    }
  }, [paused]);

  return (
    <div ref={rootRef} className={layerClassName} aria-hidden="true">
      {specs.map((spec, idx) => (
        <img
          key={spec.id}
          ref={(el) => {
            cloudRefs.current[idx] = el;
          }}
          src={spec.src}
          alt=""
          width={spec.width}
          height={spec.height}
          decoding="async"
          className={imgClassName}
          style={{
            top: `${spec.topPct}%`,
            width: `${spec.widthPct}%`,
            opacity: spec.opacity,
          }}
          draggable={false}
        />
      ))}
    </div>
  );
}
