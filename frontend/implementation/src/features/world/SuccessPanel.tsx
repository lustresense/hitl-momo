"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import { WORLD_COPY, normalizeWorldStage } from "@/src/domain/copy/world";
import { BubbleDialogueFooter } from "@/src/features/shared/BubbleDialogueFooter";
import { useControlMode } from "@/src/features/shared/control-mode";
import type { SpeechBubbleHandle } from "@/src/features/shared/SpeechBubble";
import { getStageGeometry } from "@/src/game/stage-geometry";
import { HOLD_MS_DEFAULT } from "@/src/nui/core/constants";
import { NuiRing } from "@/src/nui";
import { DEFAULT_WORLD_BOUNDS } from "./placement-controller";
import { prefersReducedMotion, useIsoLayoutEffect, usePinnedRingPosition } from "./world-ui-helpers";

export interface SuccessFooterState {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly isFinalStep: boolean;
  readonly onNext: () => void;
}

export interface SuccessPanelProps {
  readonly stage: number;
  readonly characterDisplayName?: string | null;
  readonly bubbleRef: RefObject<SpeechBubbleHandle | null>;
  readonly onWin?: () => void;
  readonly onLineChange: (line: string) => void;
  readonly onFooterStateChange?: (footer: SuccessFooterState | null) => void;
  readonly onContinue: () => void;
}

const CONFETTI_COLORS = ["#ef7a37", "#f0d487", "#c8d9a4", "#4a8c1f", "#111"] as const;
const CONFETTI_COUNT = 30;
const WIN_RING_HOLD_MS = HOLD_MS_DEFAULT;
const WIN_HINT_CAM = "Cubit dan tahan di mana aja untuk lanjut";

/**
 * Panel menang r8.3: konfeti + chip "Level N+1 terbuka",
 * navigasi manual `Lanjut →` per baris (tanpa auto-pass), lalu ring oranye "Lanjut".
 */
export function SuccessPanel({
  stage,
  characterDisplayName,
  bubbleRef,
  onWin,
  onLineChange,
  onFooterStateChange,
  onContinue,
}: SuccessPanelProps) {
  const s = normalizeWorldStage(stage);
  const controlMode = useControlMode();
  const geometry = getStageGeometry(s);
  const lines = useMemo(
    () => WORLD_COPY.win.lines(s, characterDisplayName),
    [s, characterDisplayName],
  );

  const [stepIndex, setStepIndex] = useState(0);
  const isFinalStep = stepIndex >= Math.max(0, lines.length - 1);
  const ringVisible = isFinalStep;
  const actorsRef = useRef<HTMLDivElement | null>(null);
  const ringHostRef = useRef<HTMLDivElement | null>(null);
  const wonRef = useRef(false);
  const continuedRef = useRef(false);
  const onLineRef = useRef(onLineChange);
  onLineRef.current = onLineChange;
  const onContinueRef = useRef(onContinue);
  onContinueRef.current = onContinue;
  const onFooterRef = useRef(onFooterStateChange);
  onFooterRef.current = onFooterStateChange;

  useEffect(() => {
    if (wonRef.current) return;
    wonRef.current = true;
    onWin?.();
  }, [onWin]);

  const advanceStep = useCallback(() => {
    setStepIndex((prev) => Math.min(Math.max(0, lines.length - 1), prev + 1));
  }, [lines.length]);

  useEffect(() => {
    const line = lines[stepIndex] ?? lines[0] ?? "";
    onLineRef.current(line);
    onFooterRef.current?.({
      stepIndex,
      totalSteps: Math.max(1, lines.length),
      isFinalStep,
      onNext: advanceStep,
    });
  }, [stepIndex, lines, isFinalStep, advanceStep]);

  useEffect(() => {
    return () => {
      onFooterRef.current?.(null);
    };
  }, []);

  useIsoLayoutEffect(() => {
    const actors = actorsRef.current;
    if (!actors || prefersReducedMotion()) return;
    const goalX = ((geometry.goal.x + geometry.goal.w / 2) / DEFAULT_WORLD_BOUNDS.width) * 100;
    const goalY = ((geometry.goal.y + geometry.goal.h - 48) / DEFAULT_WORLD_BOUNDS.height) * 100;
    const sparks: HTMLElement[] = [];

    const ctx = gsap.context(() => {
      for (let k = 0; k < CONFETTI_COUNT; k++) {
        const sp = document.createElement("i");
        sp.className = "spark";
        sp.style.left = `${goalX}%`;
        sp.style.top = `${goalY}%`;
        sp.style.background = CONFETTI_COLORS[k % CONFETTI_COLORS.length]!;
        actors.appendChild(sp);
        sparks.push(sp);
        gsap.fromTo(
          sp,
          { x: 0, y: 0, opacity: 1, rotation: 0, scale: 1 },
          {
            x: (Math.random() - 0.5) * 360,
            y: -80 - Math.random() * 180,
            rotation: Math.random() * 540,
            opacity: 0,
            scale: 0.6,
            duration: 1.3 + Math.random() * 0.6,
            ease: "power2.out",
            delay: Math.random() * 0.3,
          },
        );
      }
    }, actors);

    return () => {
      ctx.revert();
      for (const sp of sparks) sp.remove();
    };
  }, [geometry.goal.h, geometry.goal.w, geometry.goal.x, geometry.goal.y]);

  const handleContinue = useCallback(() => {
    if (continuedRef.current) return;
    continuedRef.current = true;
    onContinueRef.current();
  }, []);

  const getBubbleRect = useCallback(() => bubbleRef.current?.rect() ?? null, [bubbleRef]);
  usePinnedRingPosition(ringHostRef, {
    enabled: ringVisible,
    side: "under",
    getAnchorRect: getBubbleRect,
    bubbleRef,
    anchorIsBubble: true,
  });

  return (
    <div data-testid="r83-success-panel">
      <div ref={actorsRef} className="actors" aria-hidden="true" />
      <div className="hud bc">
        <span className="k-chip good" data-testid="r83-win-unlocked">
          {WORLD_COPY.win.unlockedChip(s)}
        </span>
      </div>
      {!onFooterStateChange && lines.length > 1 ? (
        <BubbleDialogueFooter
          stepIndex={stepIndex}
          totalSteps={lines.length}
          isFinalStep={isFinalStep}
          onNext={advanceStep}
          testId="r83-win-next"
        />
      ) : null}
      {ringVisible ? (
        <div ref={ringHostRef} className="r83-ring-pinned">
          <NuiRing
            label={WORLD_COPY.win.continueRingLabel}
            holdMs={WIN_RING_HOLD_MS}
            mode="any"
            testId="r83-win-continue"
            onFire={handleContinue}
          />
        </div>
      ) : null}
      <div className="r83-hint" role="note" style={{ opacity: 1 }}>
        {controlMode === "cam" ? WIN_HINT_CAM : WORLD_COPY.win.hint}
      </div>
    </div>
  );
}
