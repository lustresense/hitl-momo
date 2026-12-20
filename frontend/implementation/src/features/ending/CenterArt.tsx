"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ENDING_COPY } from "@/src/domain/copy/ending";

export interface CenterArtProps {
  readonly className?: string;
}

const ENDING_CLOUDS = [
  { id: "ec1", src: "/assets/stages/cloud_1.webp", topPct: 6, widthPct: 14, opacity: 0.88, dur: 48, startProg: 0.72, bobY: 7, bobDur: 4.5 },
  { id: "ec2", src: "/assets/stages/cloud_2.webp", topPct: 14, widthPct: 16, opacity: 0.82, dur: 58, startProg: 0.34, bobY: 6, bobDur: 5.2 },
  { id: "ec3", src: "/assets/stages/cloud_3.webp", topPct: 10, widthPct: 15, opacity: 0.85, dur: 41, startProg: 0.15, bobY: 8, bobDur: 4.0 },
  { id: "ec4", src: "/assets/stages/cloud_4.webp", topPct: 21, widthPct: 13.5, opacity: 0.78, dur: 53, startProg: 0.56, bobY: 5, bobDur: 4.8 },
] as const;

/**
 * Ilustrasi Style 2.0 Pusat Halaman (Danau Sketchbook):
 * - Awan WebP bergerak konsisten ke kiri (selaras arah angin Stage 1-3)
 * - Latar pulau rumput & danau kertas (`stage_final_lake_cutout.webp`)
 */
export function CenterArt({ className }: CenterArtProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const cloudRefs = useRef<Array<HTMLImageElement | null>>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tweens: gsap.core.Tween[] = [];

    const w = Math.max(800, root.getBoundingClientRect().width || 1000);
    ENDING_CLOUDS.forEach((spec, idx) => {
      const el = cloudRefs.current[idx];
      if (!el) return;
      const xFrom = w * 1.12;
      const xTo = -w * 0.24;
      if (reduced) {
        gsap.set(el, { x: xFrom + (xTo - xFrom) * spec.startProg, y: 0 });
        return;
      }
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
      tweens.push(drift, bob);
    });

    return () => {
      for (const tw of tweens) tw.kill();
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={className ? `sb-ending-art ${className}` : "sb-ending-art"}
      role="img"
      aria-label={ENDING_COPY.centerArt.ariaLabel}
      data-testid="r83-ending-center-art"
    >
      <div className="sb-ending-clouds" aria-hidden="true">
        {ENDING_CLOUDS.map((spec, idx) => (
          <img
            key={spec.id}
            ref={(el) => {
              cloudRefs.current[idx] = el;
            }}
            src={spec.src}
            alt=""
            className="sb-ending-cloud-img"
            style={{
              top: `${spec.topPct}%`,
              width: `${spec.widthPct}%`,
              opacity: spec.opacity,
            }}
            draggable={false}
          />
        ))}
      </div>
      <img
        src="/assets/stages/stage_final_lake_cutout.webp"
        alt=""
        className="sb-ending-lake-bg"
        draggable={false}
      />
    </div>
  );
}
