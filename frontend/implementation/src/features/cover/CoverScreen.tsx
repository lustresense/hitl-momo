"use client";

import { useCallback, useEffect, useReducer, useRef, useState, type ReactNode } from "react";
import { MomoAvatar } from "@/src/components/momo/MomoAvatar";
import type { MomoExpression } from "@/src/components/momo/momo-engine";
import {
  COVER_GATE_COPY, COVER_HERO_COPY, COVER_INTRO_COPY,
  formatCoverIntroLine0,
} from "@/src/domain/copy/cover";
import { parseBubbleSegments, ScreenFrame } from "@/src/features/shared";
import { SkipBar } from "@/src/features/shared/SkipBar";
import { HandLegend, NuiProvider, useOptionalNui } from "@/src/nui";
import { AyoRing } from "./AyoRing";
import { BookCurlTransition } from "./BookCurlTransition";
import { CameraConsentGate } from "./CameraConsentGate";
import { CoverCameraCard } from "./CoverCameraCard";
import { CoverBrandLogo, CoverDoodles, CoverHero, CoverSpiralBinding } from "./CoverDecorations";
import { coverReducer, createInitialCoverState, isBookVisiblePhase, isNuiActivePhase, type CoverPhase } from "./cover-machine";
import { useCoverCamera, type CoverScreenCameraState } from "./useCoverCamera";
import { useCoverTimeline } from "./useCoverTimeline";
import "./cover.css";

export interface CoverCompleteResult { readonly studentName: string; readonly needsRuler: boolean; readonly demoName?: boolean }

export interface CoverScreenProps {
  readonly hasJoinToken: boolean;
  readonly onComplete: (result: CoverCompleteResult) => void;
  readonly onCameraToggle?: (
    nextOn: boolean,
    deviceId?: string,
  ) => Promise<boolean | "idle" | "requesting" | "live" | "denied" | "unavailable" | void> | boolean | "idle" | "requesting" | "live" | "denied" | "unavailable" | void;
  readonly onCameraDeviceChange?: (deviceId: string) => void;
  readonly cameraState?: CoverScreenCameraState;
  readonly nuiWarming?: boolean;
  readonly devTools?: boolean;
  /** Sembunyikan bilah "Lewati" (mis. saat sampul masih tertutup layar muat). */
  readonly hideSkipBar?: boolean;
  readonly cameraSlot?: ReactNode;
  readonly initialPhase?: CoverPhase;
  readonly initialStudentName?: string;
  readonly onPhaseChange?: (phase: CoverPhase) => void;
}

const STAGE_PHASE_MAP: Record<CoverPhase, string> = {
  sleep: "sleep", gate: "gate", "camera-on": "camera-on", wake: "launch", intro: "chat",
  ayo: "ready", "book-curl": "book", handoff: "inside",
};

/** Label adegan persis `sandbox-r8.3` (`onboarding/cam`, daftar `L`). */
function coverSkipLabel(phase: CoverPhase): string {
  if (phase === "sleep" || phase === "gate" || phase === "camera-on") return "Kamera · Momo tidur";
  if (phase === "wake" || phase === "intro" || phase === "ayo") return "Momo bangun";
  return "Buka buku";
}

function CoverScreenInner({
  hasJoinToken, onComplete, onCameraToggle, onCameraDeviceChange,
  cameraState, nuiWarming = false, devTools = false, hideSkipBar = false, cameraSlot,
  initialPhase = "sleep", initialStudentName, onPhaseChange,
}: CoverScreenProps) {
  const [state, dispatch] = useReducer(
    coverReducer,
    { hasJoinToken, initialPhase, initialStudentName },
    (init) => createInitialCoverState(init),
  );

  useEffect(() => {
    if (initialStudentName !== undefined) {
      dispatch({ type: "SYNC_IDENTITY", studentName: initialStudentName });
    }
  }, [initialStudentName]);
  const [momoMood, setMomoMood] = useState<MomoExpression>("Ngantuk");
  const [flapKey, setFlapKey] = useState(0);
  const [waveKey, setWaveKey] = useState(0);
  const bookFrontCoverRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  const onMomoMood = useCallback((mood: MomoExpression, opts?: { flap?: boolean; wave?: boolean }) => {
    setMomoMood(mood);
    if (opts?.flap) setFlapKey((k) => k + 1);
    if (opts?.wave) setWaveKey((k) => k + 1);
  }, []);

  const effectiveCameraStatus = cameraState?.status ?? state.cameraStatus;
  const isRequestLaunching = state.phase === "camera-on" && effectiveCameraStatus === "requesting";

  const timeline = useCoverTimeline({
    phase: state.phase, gateState: state.gateState, cameraStatus: effectiveCameraStatus,
    fallbackMode: state.fallbackMode,
    introLineIndex: state.introLineIndex, gateNudge: state.gateNudge,
    dispatch, onMomoMood,
  });
  const { refs } = timeline;

  const cam = useCoverCamera({
    phase: state.phase, gateState: state.gateState, pipMode: timeline.pipMode,
    cameraStatus: effectiveCameraStatus,
    dispatch, cameraState, onCameraToggle, onCameraDeviceChange,
  });

  useEffect(() => {
    onPhaseChange?.(state.phase);
    if (state.phase === "sleep" || state.phase === "gate") completedRef.current = false;
    if (state.phase === "handoff" && !completedRef.current) {
      completedRef.current = true;
      onComplete({
        studentName: state.studentName,
        needsRuler: false,
        ...(state.demoName ? { demoName: true } : {}),
      });
    }
  }, [state.phase, state.studentName, state.demoName, onComplete, onPhaseChange]);

  const gateVisible = state.phase === "sleep" || state.phase === "gate" || state.phase === "camera-on";
  const momoSleeping = gateVisible && !isRequestLaunching;
  const avatarSleeping = state.phase === "sleep" && state.gateState === 0;
  const effectiveMood: MomoExpression = isRequestLaunching
    ? "Kaget"
    : gateVisible
      ? state.gateState === 0
        ? "Ngantuk"
        : state.gateState === 1
          ? "Ngelindur"
          : "SetengahBangun"
      : momoMood;
  const zzzOpacity = isRequestLaunching ? 0 : state.gateState === 0 ? 1 : state.gateState === 1 ? 0.55 : 0.2;
  const activeIntroLine =
    state.introLineIndex === 0
      ? formatCoverIntroLine0(state.studentName)
      : (COVER_INTRO_COPY.lines[state.introLineIndex] ?? COVER_INTRO_COPY.lines[0]);
  const dialogSegments = parseBubbleSegments(activeIntroLine);

  return (
    <ScreenFrame variant="cover" className="r83-cover-root" testId="r83-cover-screen" ariaLabel={COVER_HERO_COPY.stageAriaLabel}>
      <div ref={refs.root} id="stage" className="camera-prototype-root" data-phase={STAGE_PHASE_MAP[state.phase]} data-machine-phase={state.phase}>
        <CoverSpiralBinding viewportWidth={timeline.viewportWidth} />
        <CoverBrandLogo slotRef={refs.logoSlot} />
        <CoverDoodles containerRef={refs.doodles} bookRef={refs.doodleBook} pencilRef={refs.doodlePencil} />
        <div ref={refs.shadow} id="perch-shadow" aria-hidden="true" />
        <div ref={refs.shade} id="shade" aria-hidden="true" />
        <div ref={refs.spot} id="spot" aria-hidden="true" />
        <CoverHero heroRef={refs.hero} />

        <CameraConsentGate
          gateRef={refs.gate} gateState={state.gateState} gateNudge={state.gateNudge}
          cameraStatus={effectiveCameraStatus} cameraError={state.cameraError} visible={gateVisible && !isRequestLaunching}
          onToggleCheck={(checked) => dispatch({ type: "GATE_CHECK", checked })}
          onConfirmGo={() => dispatch({ type: "GATE_CONFIRM" })}
          onStartCamera={() => void cam.startCameraDirect()}
          onFallbackContinue={() => {
            void onCameraToggle?.(false);
            dispatch({ type: "CONTINUE_WITHOUT_CAMERA" });
          }}
        />

        <CoverCameraCard
          cardRef={refs.camera} gateState={state.gateState} cameraStatus={effectiveCameraStatus}
          cameraError={state.cameraError} pipMode={timeline.pipMode} morphing={timeline.morphing}
          nuiActive={isNuiActivePhase(state.phase) && state.phase !== "wake"} warming={nuiWarming} fallbackMode={state.fallbackMode} devTools={devTools}
          showModePicker={(state.phase === "sleep" && state.gateState === 0 && !isRequestLaunching) || state.fallbackMode}
          onPickCamera={() => dispatch({ type: "GATE_CHECK", checked: true })}
          onPickPointer={() => {
            void onCameraToggle?.(false);
            dispatch({ type: "CONTINUE_WITHOUT_CAMERA" });
          }}
          stream={cam.stream}
          devices={cam.devices} selectedDeviceId={cam.selectedDeviceId}
          onDeviceChange={cam.changeDevice}
          onToggleCamera={() => {
            if (state.gateState < 2) {
              dispatch({ type: "CAMERA_TOGGLE_LOCKED" });
              return;
            }
            void cam.toggleCamera();
          }}
          cameraSlot={cameraSlot}
        />

        <div ref={refs.momo} id="momo" className={momoSleeping ? "sleeping" : "awake"} data-testid="r83-cover-momo">
          <MomoAvatar
            expression={effectiveMood} height={timeline.momoHeight} trackMotion sleeping={avatarSleeping}
            flapKey={flapKey} waveKey={waveKey}
            label={momoSleeping ? COVER_HERO_COPY.momoSleepAriaLabel : COVER_HERO_COPY.momoAwakeAriaLabel}
          />
          <div id="sleep-zzz" aria-hidden="true" style={{ opacity: zzzOpacity, display: isRequestLaunching ? "none" : undefined }}><span className="snore">Z</span><span className="snore">z</span><span className="snore">z</span></div>
        </div>

        <div ref={refs.bubble} id="bubble" aria-live="polite" role="status" data-testid="r83-cover-bubble">
          <div className="speaker">{COVER_GATE_COPY.speakerName}</div>
          <div id="dialog">{dialogSegments.map((seg, i) => (seg.bold ? <strong key={i}>{seg.text}</strong> : seg.text))}</div>
        </div>

        {isNuiActivePhase(state.phase) && !state.fallbackMode ? <HandLegend /> : null}

        <AyoRing hostRef={refs.confirm} visible={state.phase === "ayo"} onConfirm={() => dispatch({ type: "AYO_CONFIRMED" })} />

        <BookCurlTransition
          ref={refs.bookCurl}
          visible={
            (isBookVisiblePhase(state.phase) && timeline.bookRevealed) ||
            (state.phase === "handoff" && timeline.bookRevealed)
          }
          viewportWidth={timeline.viewportWidth}
          rulerPageRef={refs.rulerPage}
          bookFrontCoverRef={bookFrontCoverRef}
        />

        {hideSkipBar || state.phase === "handoff" ? null : (
          <SkipBar visible={devTools} label={coverSkipLabel(state.phase)} onSkip={() => dispatch({ type: "SKIP_STEP" })} />
        )}
      </div>
    </ScreenFrame>
  );
}

/** Layar Sampul, Kamera, Buka Buku 3D Curl, dan Alur Nama r8.3 (`/` dan `/onboarding/cam`). */
export function CoverScreen(props: CoverScreenProps) {
  const existingNui = useOptionalNui();
  if (existingNui) return <CoverScreenInner {...props} />;
  return <NuiProvider devTools={Boolean(props.devTools)}><CoverScreenInner {...props} /></NuiProvider>;
}
