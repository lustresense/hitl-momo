"use client";

import type { RefObject } from "react";
import { COVER_GATE_COPY } from "@/src/domain/copy/cover";
import { parseBubbleSegments } from "@/src/features/shared";
import type { CoverCameraStatus, GateNudge, GateState } from "./cover-machine";

export interface CameraConsentGateProps {
  readonly gateState: GateState;
  readonly gateNudge: GateNudge;
  readonly cameraStatus: CoverCameraStatus;
  readonly cameraError: string | null;
  readonly visible: boolean;
  readonly gateRef?: RefObject<HTMLDivElement>;
  readonly onToggleCheck?: (checked: boolean) => void;
  readonly onConfirmGo?: () => void;
  readonly onStartCamera?: () => void;
  readonly onFallbackContinue: () => void;
}

/**
 * Gelembung chat tidur Momo di kiri papan:
 * - gateState 0 (sleep): gelembung bersih menyuruh pilih mode di papan oranye (Kamera / Pointer).
 * - gateState 1 (ngigau): Momo minta persetujuan izin kamera dulu + tombol Setuju / Kembali.
 * - gateState 2 (setuju): saklar kamera di papan sebelah sudah terbuka dan berdenyut!
 */
export function CameraConsentGate({
  gateState,
  gateNudge,
  cameraStatus,
  cameraError,
  visible,
  gateRef,
  onToggleCheck,
  onConfirmGo,
  onFallbackContinue,
}: CameraConsentGateProps) {
  const cameraFailed = cameraStatus === "denied" || cameraStatus === "unavailable";
  const bubbleOnly = gateState === 0 && !cameraFailed;
  const mumbleText = cameraFailed
    ? `${cameraError ? `${cameraError} ` : ""}${COVER_GATE_COPY.cameraDeniedMumble}`
    : gateNudge === "unchecked"
      ? COVER_GATE_COPY.flashUnchecked
      : gateNudge === "need-go"
        ? COVER_GATE_COPY.flashNeedContinue
        : COVER_GATE_COPY.mumbleLines[gateState];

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

      {gateState === 1 && !cameraFailed ? (
        <>
          <div className="gate-note-collapse">
            <div className="gate-note-collapse__inner">
              <div className="gate-note">
                <div className="gate-note__title">{COVER_GATE_COPY.noteTitle}</div>
                <p>{COVER_GATE_COPY.noteBody}</p>
              </div>
            </div>
          </div>

          <button
            type="button"
            id="gate-go"
            className="nb-btn primary gate-go"
            data-icon="check"
            data-nui-off="true"
            data-testid="r83-gate-accept"
            onClick={() => onConfirmGo?.()}
          >
            {COVER_GATE_COPY.goLabel}
          </button>

          <button
            type="button"
            className="nb-btn ghost gate-fallback"
            data-nui-off="true"
            data-testid="r83-gate-back"
            onClick={() => onToggleCheck?.(false)}
          >
            {COVER_GATE_COPY.backToModeLabel}
          </button>
        </>
      ) : null}

      {cameraFailed ? (
        <button
          type="button"
          className="nb-btn gate-fallback"
          data-icon="pointer"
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
