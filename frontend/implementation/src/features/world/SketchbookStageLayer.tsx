"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SketchbookSmokeCanvas } from "@/src/features/shared/SketchbookSmokeCanvas";

export interface SketchbookStageLayerProps {
  readonly stage: 1 | 2 | 3;
  readonly paused?: boolean;
}

const STAGE_ART_SRC: Record<1 | 2 | 3, string> = {
  1: "/assets/stages/stage_1_cutout.webp",
  2: "/assets/stages/stage_2_cutout.webp",
  3: "/assets/stages/stage_3_cutout.webp",
};

const STAGE_ALT: Record<1 | 2 | 3, string> = {
  1: "Stage 1 Sketchbook: Jurang Duri",
  2: "Stage 2 Sketchbook: Pilar Bertingkat",
  3: "Stage 3 Sketchbook: Menara Cerobong Asap",
};

interface CloudSpec {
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

/** All clouds drift consistently RIGHT -> LEFT to match Stage 3 leftward chimney wind. */
const CLOUD_SPECS: readonly CloudSpec[] = [
  { id: "c1", src: "/assets/stages/cloud_1.webp", width: 181, height: 85, topPct: 7, widthPct: 14.5, opacity: 0.9, dur: 46, startProg: 0.72, bobY: 8, bobDur: 4.4 },
  { id: "c2", src: "/assets/stages/cloud_2.webp", width: 217, height: 102, topPct: 15, widthPct: 16.5, opacity: 0.85, dur: 58, startProg: 0.36, bobY: 6, bobDur: 5.2 },
  { id: "c3", src: "/assets/stages/cloud_3.webp", width: 210, height: 114, topPct: 10, widthPct: 15.5, opacity: 0.88, dur: 39, startProg: 0.16, bobY: 9, bobDur: 3.9 },
  { id: "c4", src: "/assets/stages/cloud_4.webp", width: 221, height: 59, topPct: 22, widthPct: 14.0, opacity: 0.8, dur: 52, startProg: 0.58, bobY: 5, bobDur: 4.8 },
];

/**
 * Style 2.0 Sketchbook Stage Backdrop (Stages 1-3):
 * - Layer 1: Leftward-drifting WebP clouds (matching Stage 3 wind direction)
 * - Layer 2 (Stage 3 only): Organic charcoal-pencil chimney smoke tucked behind chimney mouth
 * - Layer 3: Crisp 16:9 paper-cutout WebP stage terrain & signposts
 */
export function SketchbookStageLayer({ stage, paused = false }: SketchbookStageLayerProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const cloudRefs = useRef<Array<HTMLImageElement | null>>([]);
  const tweensRef = useRef<gsap.core.Tween[]>([]);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === "undefined") return;

    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const setupClouds = () => {
      for (const tw of tweensRef.current) tw.kill();
      tweensRef.current = [];

      const rect = root.getBoundingClientRect();
      const w = Math.max(800, rect.width || 1000);

      CLOUD_SPECS.forEach((spec, idx) => {
        const el = cloudRefs.current[idx];
        if (!el) return;
        const xFrom = w * 1.12;
        const xTo = -w * 0.24;
        if (reduced) {
          const restX = xFrom + (xTo - xFrom) * spec.startProg;
          gsap.set(el, { x: restX, y: 0 });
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
        if (pausedRef.current) {
          drift.pause();
          bob.pause();
        }
        tweensRef.current.push(drift, bob);
      });
    };

    setupClouds();
    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(setupClouds);
      ro.observe(root);
    }

    return () => {
      if (ro) ro.disconnect();
      for (const tw of tweensRef.current) tw.kill();
      tweensRef.current = [];
    };
  }, []);

  useEffect(() => {
    for (const tw of tweensRef.current) {
      if (paused) tw.pause();
      else tw.play();
    }
  }, [paused]);

  return (
    <div
      ref={rootRef}
      className="sb-stage-layer"
      data-testid="sb-stage-layer"
      data-stage={stage}
    >
      <div className="sb-clouds-layer" aria-hidden="true">
        {CLOUD_SPECS.map((spec, idx) => (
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
            fetchPriority="low"
            className="sb-cloud-img"
            style={{
              top: `${spec.topPct}%`,
              width: `${spec.widthPct}%`,
              opacity: spec.opacity,
            }}
            draggable={false}
          />
        ))}
      </div>

      {stage === 3 ? (
        <SketchbookSmokeCanvas
          mode="stage3"
          active
          paused={paused}
          className="sb-smoke-layer--stage3"
          testId="sb-stage3-chimney-smoke"
        />
      ) : null}

      <img
        src={STAGE_ART_SRC[stage]}
        alt={STAGE_ALT[stage]}
        width={1200}
        height={675}
        decoding="async"
        fetchPriority="high"
        className="sb-stage-cutout"
        data-testid="sb-stage-cutout"
        draggable={false}
      />
    </div>
  );
}
