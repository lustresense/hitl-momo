"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { COVER_GATE_COPY } from "@/src/domain/copy/cover";
import { parseBubbleSegments } from "@/src/features/shared";
import type { CoverCameraStatus, CoverPhase, GateNudge, GateState } from "./cover-machine";

export interface CameraConsentGateProps {
  readonly gateState: GateState;
  readonly gateNudge: GateNudge;
  readonly cameraStatus: CoverCameraStatus;
  readonly cameraError: string | null;
  readonly visible: boolean;
  readonly phase?: CoverPhase;
  readonly fallbackMode?: boolean;
  readonly overrideText?: string | null;
  readonly gateRef?: RefObject<HTMLDivElement>;
  readonly onToggleCheck?: (checked: boolean) => void;
  readonly onConfirmGo?: () => void;
  readonly onStartCamera?: () => void;
  readonly onFallbackContinue: () => void;
}

/**
 * Gelembung chat tidur Momo di kiri papan (1:1 v18.4:269-439):
 * - gateState 0 (sleep): gelembung bersih menyuruh pilih mode di papan oranye (Kamera / Pointer).
 * - gateState 1 (ngigau): Momo minta persetujuan izin kamera + `#gate-checkbox` + tombol Setuju (auto-start kamera!) / Kembali.
 * - gateState 2 (setuju): gelembung sinkron saat kamera dibuka / Momo bangun.
 */
export function CameraConsentGate({
  gateState,
  gateNudge,
  cameraStatus,
  cameraError,
  visible,
  phase,
  fallbackMode = false,
  overrideText = null,
  gateRef,
  onToggleCheck,
  onConfirmGo,
  onStartCamera,
  onFallbackContinue,
}: CameraConsentGateProps) {
  const [consentChecked, setConsentChecked] = useState(false);
  const lastMumbleRef = useRef<string>(COVER_GATE_COPY.mumbleLines[0]);

  useEffect(() => {
    if (gateState !== 1) setConsentChecked(false);
  }, [gateState]);

  const cameraFailed = cameraStatus === "denied" || cameraStatus === "unavailable";
  const inGatePhase =
    phase === undefined || phase === "sleep" || phase === "gate" || phase === "camera-on";
  // Override bubbles (wake/boop) and post-gate phases are text-only: never show controls there.
  const bubbleOnly = Boolean(overrideText) || (gateState !== 1 && !cameraFailed);
  const showCameraFallback = cameraFailed && !overrideText && inGatePhase;
  const mumbleText = overrideText
    ? overrideText
    : cameraFailed
      ? `${cameraError ? `${cameraError} ` : ""}${COVER_GATE_COPY.cameraDeniedMumble}`
      : gateNudge === "unchecked"
        ? COVER_GATE_COPY.flashUnchecked
        : gateNudge === "need-go"
          ? COVER_GATE_COPY.flashNeedContinue
          : gateState === 2 && (fallbackMode || phase === "wake" || !visible)
            ? lastMumbleRef.current
            : COVER_GATE_COPY.mumbleLines[gateState];

  if (visible && mumbleText) {
    lastMumbleRef.current = mumbleText;
  }

  return (
    <div
      ref={gateRef}
      id="gate"
      className={[visible ? "show" : "", bubbleOnly ? "is-bubble-only" : ""].filter(Boolean).join(" ")}
      role="group"
      aria-label={COVER_GATE_COPY.gateAriaLabel}
      aria-hidden={!visible || undefined}
      data-state={String(gateState)}
      data-side="left"
      data-nui-off="true"
      data-testid="r83-camera-gate"
    >
      <div className="speaker">{COVER_GATE_COPY.speakerName}</div>
      <div id="gate-mumble" aria-live="polite" data-testid="r83-gate-mumble">
        {parseBubbleSegments(mumbleText).map((seg, idx) =>
          seg.bold ? <strong key={idx}>{seg.text}</strong> : seg.text,
        )}
      </div>

      {gateState === 1 && !cameraFailed && !overrideText ? (
        <div className="gate-body">
          <label className="gate-check" htmlFor="gate-checkbox">
            <input
              type="checkbox"
              id="gate-checkbox"
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              data-testid="r83-gate-checkbox"
            />
            <span className="box" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="#fffaf0" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </span>
            <span>{COVER_GATE_COPY.checkLabel}</span>
          </label>

          <div className="gate-actions">
            <button
              type="button"
              id="gate-go"
              className="gate-go"
              data-nui-off="true"
              data-testid="r83-gate-accept"
              disabled={!consentChecked}
              onClick={() => {
                if (!consentChecked) return;
                onConfirmGo?.();
                onStartCamera?.();
              }}
            >
              {COVER_GATE_COPY.goLabel}
            </button>

            <button
              type="button"
              className="gate-back"
              data-nui-off="true"
              data-testid="r83-gate-back"
              onClick={() => onToggleCheck?.(false)}
            >
              {COVER_GATE_COPY.backToModeLabel}
            </button>
          </div>
        </div>
      ) : null}

      {showCameraFallback ? (
        <button
          type="button"
          className="gate-go gate-fallback"
          data-nui-off="true"
          data-testid="r83-camera-fallback-btn"
          onClick={onFallbackContinue}
        >
          {COVER_GATE_COPY.cameraFallbackButton}
        </button>
      ) : null}
    </div>
  );
}
