"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { OwnerIcon } from "@/src/components/ui/owner-icons";
import { TUTORIAL_COPY } from "@/src/domain/copy/tutorial";
import { HOLD_MS_DEFAULT, RING_SVG_RADIUS_PX } from "@/src/nui/core/constants";
import { NuiRing, useNuiStatus, useOptionalNui } from "@/src/nui/react";
import { useControlMode, isGestureUi } from "@/src/features/shared/control-mode";

export interface TutorialThumbRingProps {
  readonly reading?: boolean;
  readonly unlocked: boolean;
  readonly ctaLabel: string;
  readonly holdMs?: number;
  readonly onReadComplete?: () => void;
  readonly onConfirm: () => void;
}

function NuiTutorialRingInner({
  ctaLabel,
  holdMs,
  onConfirm,
}: {
  readonly ctaLabel: string;
  readonly holdMs: number;
  readonly onConfirm: () => void;
}) {
  const status = useNuiStatus();
  const controlMode = useControlMode();
  const gestureUi = isGestureUi(controlMode, status.simOn || status.handAttached || status.activeSource === "hand");
  const canClickFallback = !gestureUi;

  return (
    <div onClick={canClickFallback ? onConfirm : undefined}>
      <NuiRing
        label={ctaLabel}
        holdMs={holdMs}
        mode="any"
        onFire={onConfirm}
        testId="r83-tut-thumb"
      />
    </div>
  );
}

/**
 * Ring konfirmasi kartu tutorial bergaya game R8.3 (identik dengan ring "Tebak Gambarku" / 0.37.0):
 * muncul di luar kartu tepat di dekat bubble Momo setelah kartu selesai dicoba.
 */
export function TutorialThumbRing({
  unlocked,
  ctaLabel,
  holdMs = HOLD_MS_DEFAULT,
  onConfirm,
}: TutorialThumbRingProps) {
  const hasNui = useOptionalNui() !== null;
  const hostRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = hostRef.current;
    if (!unlocked || !el) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { scale: 0.85, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.42, ease: "back.out(2.1)" });
    }, el);
    return () => ctx.revert();
  }, [unlocked]);

  if (!unlocked) return null;

  return (
    <div ref={hostRef} className="tut-thumb-slot" data-locked="false">
      {hasNui ? (
        <NuiTutorialRingInner ctaLabel={ctaLabel} holdMs={holdMs} onConfirm={onConfirm} />
      ) : (
        <button
          type="button"
          className="thumb-confirm tut-thumb"
          aria-label={`${ctaLabel}, ${TUTORIAL_COPY.unlockedRingAriaLabel}`}
          data-testid="r83-tut-thumb"
          onClick={onConfirm}
          onContextMenu={(e) => e.preventDefault()}
        >
          <span className="thumb-confirm__face">
            <svg className="thumb-confirm__ring" viewBox="0 0 72 72" aria-hidden="true">
              <circle className="thumb-confirm__track" cx="36" cy="36" r={RING_SVG_RADIUS_PX} />
              <circle className="thumb-confirm__fill" cx="36" cy="36" r={RING_SVG_RADIUS_PX} />
            </svg>
            <span className="thumb-confirm__thumb">
              <OwnerIcon name="gesture-pinch" size={30} />
            </span>
          </span>
          <span className="thumb-confirm__label">{ctaLabel}</span>
        </button>
      )}
    </div>
  );
}
