"use client";
import { useEffect } from "react";
import { HOLD_MS_DEFAULT } from "@/src/nui/core/constants";
import { NuiRing } from "@/src/nui/react";
import { useControlMode } from "./control-mode";
export interface BubbleDialogueFooterProps {
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly isFinalStep: boolean;
  readonly nextLabel?: string;
  readonly onNext: () => void;
  readonly testId?: string;
}
/**
 * Shared Cover-style dialogue footer (dots + deep-green `Lanjut →` button).
 * Pointer mode uses the web footer; camera mode swaps it for a gesture ring
 * (`NuiRing`) so the camera UI stays gesture-driven (no web buttons).
 */
export function BubbleDialogueFooter({
  stepIndex,
  totalSteps,
  isFinalStep,
  nextLabel = "Lanjut →",
  onNext,
  testId = "r83-dialogue-next",
}: BubbleDialogueFooterProps) {
  const controlMode = useControlMode();
  const safeTotal = Math.max(1, totalSteps);
  const clampedIdx = Math.max(0, Math.min(safeTotal - 1, stepIndex));
  const dots = (
    <span className="r83-dialogue-dots" aria-hidden="true">
      {Array.from({ length: safeTotal }, (_, idx) => (
        <i key={idx} className={idx === clampedIdx ? "is-on" : undefined} />
      ))}
    </span>
  );
  useEffect(() => {
    if (controlMode === "cam" || isFinalStep || typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [controlMode, isFinalStep, onNext]);
  if (controlMode === "cam") {
    if (isFinalStep) return null;
    return (
      <div className="r83-dialogue-foot is-gesture">
        {dots}
        <NuiRing
          label={nextLabel.replace(/\s*→$/, "")}
          holdMs={HOLD_MS_DEFAULT}
          mode="any"
          autoResetMs={0}
          onFire={onNext}
          testId={testId}
        />
      </div>
    );
  }
  return (
    <div className={`r83-dialogue-foot${isFinalStep ? " is-final" : ""}`}>
      {dots}
      <button
        type="button"
        className={`r83-dialogue-next${isFinalStep ? " is-hidden" : ""}`}
        data-nui-off="true"
        data-testid={testId}
        onClick={(e) => {
          e.stopPropagation();
          onNext();
        }}
      >
        {nextLabel}
      </button>
    </div>
  );
}
