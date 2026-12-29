"use client";

import { useEffect } from "react";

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
 * Matches `v18.4:1229-1285` so every narrative bubble across Cover, Stage Intro,
 * Stage Win, and Ending requires manual confirmation instead of auto-passing.
 */
export function BubbleDialogueFooter({
  stepIndex,
  totalSteps,
  isFinalStep,
  nextLabel = "Lanjut →",
  onNext,
  testId = "r83-dialogue-next",
}: BubbleDialogueFooterProps) {
  useEffect(() => {
    if (isFinalStep || typeof window === "undefined") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        onNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFinalStep, onNext]);

  const safeTotal = Math.max(1, totalSteps);
  const clampedIdx = Math.max(0, Math.min(safeTotal - 1, stepIndex));

  return (
    <div className={`r83-dialogue-foot${isFinalStep ? " is-final" : ""}`}>
      <span className="r83-dialogue-dots" aria-hidden="true">
        {Array.from({ length: safeTotal }, (_, idx) => (
          <i key={idx} className={idx === clampedIdx ? "is-on" : undefined} />
        ))}
      </span>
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
