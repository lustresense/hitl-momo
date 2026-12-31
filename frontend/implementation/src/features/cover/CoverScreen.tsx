"use client";

import gsap from "gsap";
import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { MomoAvatar } from "@/src/components/momo/MomoAvatar";
import type { MomoExpression } from "@/src/components/momo/momo-engine";
import {
  COVER_GATE_COPY,
  COVER_HERO_COPY,
  COVER_INTRO_COPY,
  formatCoverIntroLine0,
} from "@/src/domain/copy/cover";
import { parseBubbleSegments, ScreenFrame, useControlMode, type ControlMode } from "@/src/features/shared";
import { SkipBar } from "@/src/features/shared/SkipBar";
import { HOLD_MS_DEFAULT, HandLegend, NuiProvider, NuiRing, useOptionalNui } from "@/src/nui";
import { AyoRing } from "./AyoRing";
import { BookCurlTransition } from "./BookCurlTransition";
import { CameraConsentGate } from "./CameraConsentGate";
import { CoverCameraCard } from "./CoverCameraCard";
import { CoverBrandLogo, CoverHero, CoverSceneryBackdrop, CoverSpiralBinding } from "./CoverDecorations";
import { CoverStickers } from "./CoverStickers";
import { IntroThoughtBubble, type IntroThoughtKind } from "./IntroThoughtBubble";
import {
  coverReducer,
  createInitialCoverState,
  isBookVisiblePhase,
  isNuiActivePhase,
  type CoverPhase,
} from "./cover-machine";
import { recoilMomoFromSlap, triggerBurstAt } from "./cover-phase-timelines";
import { useCoverCamera, type CoverScreenCameraState } from "./useCoverCamera";
import { useCoverTimeline } from "./useCoverTimeline";
import "./cover.css";

export interface CoverCompleteResult {
  readonly studentName: string;
  readonly needsRuler: boolean;
  readonly demoName?: boolean;
}

export interface CoverScreenProps {
  readonly hasJoinToken: boolean;
  readonly onComplete: (result: CoverCompleteResult) => void;
  readonly onCameraToggle?: (
    nextOn: boolean,
    deviceId?: string,
  ) =>
    | Promise<boolean | "idle" | "requesting" | "live" | "denied" | "unavailable" | void>
    | boolean
    | "idle"
    | "requesting"
    | "live"
    | "denied"
    | "unavailable"
    | void;
  readonly onCameraDeviceChange?: (deviceId: string) => void;
  readonly cameraState?: CoverScreenCameraState;
  readonly nuiWarming?: boolean;
  readonly devTools?: boolean;
  /** Sembunyikan bilah "Lewati" (mis. saat sampul masih tertutup layar muat). */
  readonly hideSkipBar?: boolean;
  /** Teruskan ke PaperOverlay di ScreenFrame (false saat tertutup DreamLoader). */
  readonly showGrain?: boolean;
  readonly cameraSlot?: ReactNode;
  readonly initialPhase?: CoverPhase;
  readonly initialStudentName?: string;
  readonly initialFallbackMode?: boolean;
  /** Control mode encoded by `/onboarding/cam` or `/onboarding/point` (null on the chooser `/onboarding`). */
  readonly routeMode?: ControlMode | null;
  readonly onSelectControlMode?: (mode: ControlMode) => void;
  readonly onBackToChoose?: () => void;
  readonly onPhaseChange?: (phase: CoverPhase) => void;
}

const STAGE_PHASE_MAP: Record<CoverPhase, string> = {
  sleep: "sleep",
  gate: "gate",
  "camera-on": "camera-on",
  wake: "launch",
  intro: "chat",
  ayo: "ready",
  "book-curl": "book",
  handoff: "inside",
};

/** Label adegan persis `sandbox-r8.3` (`onboarding/cam`, daftar `L`). */
function coverSkipLabel(phase: CoverPhase): string {
  if (phase === "sleep" || phase === "gate" || phase === "camera-on") return "Kamera · Momo tidur";
  if (phase === "wake" || phase === "intro" || phase === "ayo") return "Momo bangun";
  return "Buka buku";
}

interface InlineDrag {
  readonly pointerId: number;
  readonly el: HTMLDivElement;
  readonly startX: number;
  readonly startY: number;
  lastX: number;
  lastY: number;
  lastT: number;
  vx: number;
  vy: number;
  readonly origDx: number;
  readonly origDy: number;
  moved: boolean;
  hitMomo: boolean;
}

function clampVal(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function rectsOverlap(a: DOMRect, b: DOMRect): boolean {
  return !(a.right < b.left || a.left > b.right || a.bottom < b.top || a.top > b.bottom);
}

function CoverScreenInner({
  hasJoinToken,
  onComplete,
  onCameraToggle,
  onCameraDeviceChange,
  cameraState,
  nuiWarming = false,
  devTools = false,
  hideSkipBar = false,
  showGrain = true,
  cameraSlot,
  initialPhase = "sleep",
  initialStudentName,
  initialFallbackMode = false,
  routeMode = null,
  onSelectControlMode,
  onBackToChoose,
  onPhaseChange,
}: CoverScreenProps) {
  const contextControlMode = useControlMode();
  const isCamUi = routeMode === "cam" || (routeMode === null && contextControlMode === "cam");
  const [state, dispatch] = useReducer(
    coverReducer,
    { hasJoinToken, initialPhase, initialStudentName, initialFallbackMode },
    (init) => createInitialCoverState(init),
  );
  // Pointer/web mode: kartu kamera oranye polos tanpa kontrol web (toggle/select/video).
  const isPointerPlainCard = !isCamUi && (routeMode === "pointer" || state.fallbackMode);

  useEffect(() => {
    if (initialStudentName !== undefined) {
      dispatch({ type: "SYNC_IDENTITY", studentName: initialStudentName });
    }
  }, [initialStudentName]);

  const [momoMood, setMomoMood] = useState<MomoExpression>("Ngantuk");
  const [boopMood, setBoopMood] = useState<MomoExpression | null>(null);
  const [wakeBubbleText, setWakeBubbleText] = useState<string | null>(null);
  const [boopBubbleText, setBoopBubbleText] = useState<string | null>(null);
  const [flapKey, setFlapKey] = useState(0);
  const [waveKey, setWaveKey] = useState(0);
  const bookFrontCoverRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);
  const boopTimersRef = useRef<number[]>([]);
  const resleepTimerRef = useRef<number | null>(null);
  const lastBoopAtRef = useRef(0);
  const inlineDragRef = useRef<InlineDrag | null>(null);
  const inlineGlideTweensRef = useRef<Map<HTMLElement, gsap.core.Tween>>(new Map());

  useEffect(() => {
    const tweens = inlineGlideTweensRef.current;
    return () => {
      tweens.forEach((tw) => tw.kill());
      tweens.clear();
    };
  }, []);

  const clearBoopTimers = useCallback(() => {
    for (const id of boopTimersRef.current) window.clearTimeout(id);
    boopTimersRef.current = [];
    if (resleepTimerRef.current !== null) {
      window.clearTimeout(resleepTimerRef.current);
      resleepTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearBoopTimers, [clearBoopTimers]);

  const onMomoMood = useCallback((mood: MomoExpression, opts?: { flap?: boolean; wave?: boolean }) => {
    setMomoMood(mood);
    if (opts?.flap) setFlapKey((k) => k + 1);
    if (opts?.wave) setWaveKey((k) => k + 1);
  }, []);

  const effectiveCameraStatus = cameraState?.status ?? state.cameraStatus;
  const isRequestLaunching = state.phase === "camera-on" && effectiveCameraStatus === "requesting";
  const isIntroFocus = state.phase === "intro" || state.phase === "ayo";
  const gateVisible =
    state.phase === "sleep" ||
    state.phase === "gate" ||
    state.phase === "camera-on" ||
    (state.phase === "wake" && Boolean(wakeBubbleText));
  const momoSleeping =
    (state.phase === "sleep" || state.phase === "gate" || state.phase === "camera-on") &&
    !isRequestLaunching;
  const avatarSleeping = state.phase === "sleep" && state.gateState === 0 && !boopMood;
  const effectiveGateOverride = state.phase === "wake" ? wakeBubbleText : boopBubbleText;
  const gateContentKey = `${state.gateState}:${effectiveGateOverride ?? ""}:${gateVisible ? 1 : 0}:${effectiveCameraStatus}:${state.gateNudge ?? ""}`;

  const timeline = useCoverTimeline({
    phase: state.phase,
    gateState: state.gateState,
    gateContentKey,
    cameraStatus: effectiveCameraStatus,
    fallbackMode: state.fallbackMode,
    introLineIndex: state.introLineIndex,
    gateNudge: state.gateNudge,
    dispatch,
    onMomoMood,
    onWakeBubble: setWakeBubbleText,
  });
  const { refs } = timeline;

  useEffect(() => {
    return () => {
      gsap.killTweensOf(refs.boopBurst.current);
      if (refs.boopBurst.current) gsap.set(refs.boopBurst.current, { opacity: 0 });
      const momoArt = refs.momo.current?.querySelector<HTMLElement>(".momo-art") ?? null;
      if (momoArt) {
        gsap.killTweensOf(momoArt);
        gsap.set(momoArt, { clearProps: "transform" });
      }
    };
  }, [refs]);
  const cam = useCoverCamera({
    phase: state.phase,
    gateState: state.gateState,
    pipMode: timeline.pipMode,
    cameraStatus: effectiveCameraStatus,
    dispatch,
    cameraState,
    onCameraToggle,
    onCameraDeviceChange,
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

  useEffect(() => {
    if (!momoSleeping) {
      clearBoopTimers();
      setBoopMood(null);
      setBoopBubbleText(null);
    }
  }, [momoSleeping, clearBoopTimers]);

  /**
   * Easter Egg Boop (`v18.4:2969-3024, 3260-3410`):
   * Klik Momo tidur ATAU seret salah satu dari 12 stiker ke Momo tidur ->
   * `#boop-burst`, `recoilMomoFromSlap(dirX)`, `"Aduh!"`, wake progression,
   * `800ms` debounce, dan `22s` auto-re-sleep timer!
   */
  const handleBoopSleepingMomo = useCallback(
    (dirX = 1) => {
      if (!momoSleeping) return;
      const now = Date.now();
      if (now - lastBoopAtRef.current < 800) return;
      lastBoopAtRef.current = now;
      clearBoopTimers();

      const mEl = refs.momo.current;
      if (mEl) {
        const mr = mEl.getBoundingClientRect();
        triggerBurstAt(refs.boopBurst.current, mr.left + mr.width * 0.5, mr.top + mr.height * 0.34);
        recoilMomoFromSlap(mEl, dirX);
      }

      setBoopMood("Kaget");
      setBoopBubbleText(COVER_GATE_COPY.wakeKagetPointer);
      onMomoMood("Kaget", { flap: true });

      const push = (ms: number, fn: () => void) => {
        boopTimersRef.current.push(window.setTimeout(fn, ms));
      };
      push(1850, () => {
        setBoopMood("Grumbel");
        setBoopBubbleText(COVER_GATE_COPY.wakeGrumbel);
      });
      push(3750, () => setBoopMood("Datar"));
      push(5350, () => {
        setBoopMood("Menguap");
        setBoopBubbleText(null);
      });
      push(7950, () => setBoopMood("MelekDikit"));
      push(8500, () => setBoopBubbleText(COVER_GATE_COPY.wakeMelek));
      push(10050, () => setBoopMood("SenyumMulai"));
      push(11250, () => {
        setBoopMood("Senang");
        setBoopBubbleText(null);
        onMomoMood("Senang", { wave: true });
      });

      if (state.gateState === 0) {
        resleepTimerRef.current = window.setTimeout(() => {
          resleepTimerRef.current = null;
          setBoopMood(null);
          setBoopBubbleText(null);
          onMomoMood("Ngantuk");
        }, 22000);
      }
    },
    [momoSleeping, clearBoopTimers, refs.momo, refs.boopBurst, onMomoMood, state.gateState],
  );

  // Keyboard navigation (Space/Enter) for manual intro advance (pointer mode only)
  useEffect(() => {
    if (state.phase !== "intro" || isCamUi) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        dispatch({ type: "INTRO_NEXT" });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [state.phase, isCamUi]);
  const canDragStickers =
    state.phase === "sleep" ||
    state.phase === "gate" ||
    state.phase === "camera-on" ||
    state.phase === "wake";

  // Inline title stickers (.st-title-notebook & .st-title-pencil) drag + inertia + boop handlers
  const handleInlineDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!canDragStickers || e.button !== 0) return;
    const el = e.currentTarget;
    e.preventDefault();
    const prevTween = inlineGlideTweensRef.current.get(el);
    if (prevTween) {
      prevTween.kill();
      inlineGlideTweensRef.current.delete(el);
    }
    gsap.killTweensOf(el);
    el.style.zIndex = "32";
    const origDx = parseFloat(el.dataset.dx || "0") || 0;
    const origDy = parseFloat(el.dataset.dy || "0") || 0;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    inlineDragRef.current = {
      pointerId: e.pointerId,
      el,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      lastT: now,
      vx: 0,
      vy: 0,
      origDx,
      origDy,
      moved: false,
      hitMomo: false,
    };
  };

  const handleInlineMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = inlineDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId || drag.el !== e.currentTarget) return;
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const dt = Math.max(8, now - drag.lastT);
    drag.vx = (e.clientX - drag.lastX) / dt;
    drag.vy = (e.clientY - drag.lastY) / dt;
    drag.lastX = e.clientX;
    drag.lastY = e.clientY;
    drag.lastT = now;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 3) {
      drag.moved = true;
      drag.el.classList.add("is-dragging");
    }
    const nx = drag.origDx + dx;
    const ny = drag.origDy + dy;
    drag.el.dataset.dx = nx.toFixed(1);
    drag.el.dataset.dy = ny.toFixed(1);
    drag.el.style.transform = `translate3d(${nx.toFixed(1)}px, ${ny.toFixed(1)}px, 0)`;

    if (momoSleeping && refs.momo.current) {
      const touching = rectsOverlap(drag.el.getBoundingClientRect(), refs.momo.current.getBoundingClientRect());
      if (touching && !drag.hitMomo) {
        drag.hitMomo = true;
        handleBoopSleepingMomo(dx >= 0 ? 1 : -1);
      } else if (!touching) {
        drag.hitMomo = false;
      }
    }
  };

  const handleInlineEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = inlineDragRef.current;
    if (!drag || drag.pointerId !== e.pointerId || drag.el !== e.currentTarget) return;
    const { el, moved, vx, vy } = drag;
    let hitDuringGlide = drag.hitMomo;
    el.classList.remove("is-dragging");
    inlineDragRef.current = null;

    if (!moved) return;

    const speed = Math.hypot(vx, vy);
    if (e.type === "pointerup" && speed > 0.4) {
      const curDx = parseFloat(el.dataset.dx || "0") || 0;
      const curDy = parseFloat(el.dataset.dy || "0") || 0;
      const glideX = clampVal(vx * 110, -180, 180);
      const glideY = clampVal(vy * 110, -140, 140);
      const proxy = { x: curDx, y: curDy };
      const tween = gsap.to(proxy, {
        x: curDx + glideX,
        y: curDy + glideY,
        duration: 0.36,
        ease: "power3.out",
        onUpdate: () => {
          el.dataset.dx = proxy.x.toFixed(1);
          el.dataset.dy = proxy.y.toFixed(1);
          el.style.transform = `translate3d(${proxy.x.toFixed(1)}px, ${proxy.y.toFixed(1)}px, 0)`;
          if (!hitDuringGlide && momoSleeping && refs.momo.current) {
            if (rectsOverlap(el.getBoundingClientRect(), refs.momo.current.getBoundingClientRect())) {
              hitDuringGlide = true;
              handleBoopSleepingMomo(vx >= 0 ? 1 : -1);
            }
          }
        },
        onComplete: () => {
          inlineGlideTweensRef.current.delete(el);
        },
      });
      inlineGlideTweensRef.current.set(el, tween);
    } else if (!hitDuringGlide && momoSleeping && refs.momo.current) {
      if (rectsOverlap(el.getBoundingClientRect(), refs.momo.current.getBoundingClientRect())) {
        handleBoopSleepingMomo(vx >= 0 ? 1 : -1);
      }
    }
  };

  const effectiveMood: MomoExpression = isRequestLaunching
    ? "Kaget"
    : state.phase === "sleep" || state.phase === "gate" || state.phase === "camera-on"
      ? boopMood
        ? boopMood
        : state.gateState === 0
          ? "Ngantuk"
          : state.gateState === 1
            ? "Ngelindur"
            : "SetengahBangun"
      : momoMood;

  const zzzOpacity = isRequestLaunching || boopMood ? 0 : state.gateState === 0 ? 1 : state.gateState === 1 ? 0.55 : 0.2;
  const activeIntroLine =
    state.introLineIndex === 0
      ? formatCoverIntroLine0(state.studentName)
      : (COVER_INTRO_COPY.lines[state.introLineIndex] ?? COVER_INTRO_COPY.lines[0]);
  const dialogSegments = parseBubbleSegments(activeIntroLine);
  const thoughtKind: IntroThoughtKind =
    state.phase === "intro" && state.introLineIndex === 1
      ? "thinman"
      : state.phase === "intro" && state.introLineIndex === 2
        ? "danau"
        : null;
  const isFinalIntroStep = state.phase === "ayo";

  return (
    <ScreenFrame
      variant="cover"
      className="r83-cover-root"
      testId="r83-cover-screen"
      showGrain={showGrain}
      ariaLabel={COVER_HERO_COPY.stageAriaLabel}
    >
      <div
        ref={refs.root}
        id="stage"
        className={`camera-prototype-root${isIntroFocus ? " is-intro-focus" : ""}${isCamUi ? " is-cam-mode" : ""}`}
        data-phase={STAGE_PHASE_MAP[state.phase]}
        data-machine-phase={state.phase}
        data-book-revealed={timeline.bookRevealed ? "true" : "false"}
      >
        <CoverSceneryBackdrop />
        <CoverStickers
          visible={
            state.phase === "sleep" ||
            state.phase === "gate" ||
            state.phase === "camera-on" ||
            state.phase === "wake" ||
            isIntroFocus ||
            (state.phase === "book-curl" && !timeline.bookRevealed)
          }
          momoRef={refs.momo}
          momoSleeping={momoSleeping}
          onBoopSleepingMomo={() => handleBoopSleepingMomo(1)}
        />
        <CoverSpiralBinding viewportWidth={timeline.viewportWidth} />
        <CoverBrandLogo slotRef={refs.logoSlot} />
        <div ref={refs.shadow} id="perch-shadow" aria-hidden="true" />
        {/* Soft v18.4 radial intro scrim behind Momo (z-index 26) */}
        <div className="intro-scrim" id="intro-scrim" aria-hidden="true" />
        <div ref={refs.shade} id="shade" aria-hidden="true" />
        <div ref={refs.spot} id="spot" aria-hidden="true" />
        <CoverHero
          heroRef={refs.hero}
          bookRef={refs.doodleBook}
          pencilRef={refs.doodlePencil}
          onStickerPointerDown={handleInlineDown}
          onStickerPointerMove={handleInlineMove}
          onStickerPointerUp={handleInlineEnd}
          onStickerPointerCancel={handleInlineEnd}
        />

        <CameraConsentGate
          gateRef={refs.gate}
          gateState={state.gateState}
          gateNudge={state.gateNudge}
          cameraStatus={effectiveCameraStatus}
          cameraError={state.cameraError}
          visible={gateVisible && !isRequestLaunching}
          phase={state.phase}
          fallbackMode={state.fallbackMode}
          overrideText={effectiveGateOverride}
          onToggleCheck={(checked) => {
            if (!checked && routeMode === "cam") onBackToChoose?.();
            dispatch({ type: "GATE_CHECK", checked });
          }}
          onConfirmGo={() => dispatch({ type: "GATE_CONFIRM" })}
          onStartCamera={() => void cam.startCameraDirect()}
          onFallbackContinue={() => {
            void onCameraToggle?.(false);
            onSelectControlMode?.("pointer");
            dispatch({ type: "CONTINUE_WITHOUT_CAMERA" });
          }}
        />

        <CoverCameraCard
          cardRef={refs.camera}
          gateState={state.gateState}
          cameraStatus={effectiveCameraStatus}
          cameraError={state.cameraError}
          pipMode={timeline.pipMode}
          morphing={timeline.morphing}
          nuiActive={isNuiActivePhase(state.phase) && state.phase !== "wake"}
          warming={nuiWarming}
          fallbackMode={state.fallbackMode}
          plainOrange={isPointerPlainCard}
          devTools={devTools}
          showModePicker={
            routeMode === null &&
            (state.phase === "sleep" || state.phase === "gate") &&
            !isRequestLaunching &&
            !state.fallbackMode
          }
          onPickCamera={() => {
            dispatch({ type: "GATE_CHECK", checked: true });
            onSelectControlMode?.("cam");
          }}
          onPickPointer={() => {
            void onCameraToggle?.(false);
            onSelectControlMode?.("pointer");
            dispatch({ type: "CONTINUE_WITHOUT_CAMERA" });
          }}
          stream={cam.stream}
          devices={cam.devices}
          selectedDeviceId={cam.selectedDeviceId}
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

        <div
          ref={refs.momo}
          id="momo"
          className={momoSleeping ? "sleeping" : "awake"}
          data-testid="r83-cover-momo"
          onClick={() => {
            if (momoSleeping) handleBoopSleepingMomo(1);
          }}
        >
          <MomoAvatar
            expression={effectiveMood}
            height={timeline.momoHeight}
            trackMotion
            sleeping={avatarSleeping}
            flapKey={flapKey}
            waveKey={waveKey}
            label={momoSleeping ? COVER_HERO_COPY.momoSleepAriaLabel : COVER_HERO_COPY.momoAwakeAriaLabel}
          />
          <div
            id="sleep-zzz"
            aria-hidden="true"
            style={{ opacity: zzzOpacity, display: isRequestLaunching || boopMood ? "none" : undefined }}
          >
            <span className="snore">Z</span>
            <span className="snore">z</span>
            <span className="snore">z</span>
          </div>
        </div>

        <IntroThoughtBubble kind={thoughtKind} />

        {/* Centered v18.4 Intro Chat Dock (5 lines, 5 dots, manual Lanjut -> + Ayo! ring on line 5) */}
        <div
          ref={refs.introDock}
          className={`intro-chat-dock${isIntroFocus ? " is-active" : ""}${isCamUi ? " is-cam-gesture" : ""}`}
          id="intro-chat-dock"
          aria-live="polite"
        >
          <div
            ref={refs.bubble}
            id="bubble"
            className={`intro-bubble${isFinalIntroStep ? " is-final-step" : ""}`}
            role={isCamUi ? undefined : "button"}
            tabIndex={isCamUi ? undefined : isIntroFocus ? 0 : -1}
            aria-label="Dialog pengantar Momo"
            data-testid="r83-cover-bubble"
            onClick={
              isCamUi
                ? undefined
                : () => {
                    if (state.phase === "intro") dispatch({ type: "INTRO_NEXT" });
                  }
            }
            onKeyDown={
              isCamUi
                ? undefined
                : (e) => {
                    if (state.phase === "intro" && (e.key === " " || e.key === "Enter")) {
                      e.preventDefault();
                      dispatch({ type: "INTRO_NEXT" });
                    }
                  }
            }
          >
            <div className="intro-line-text" id="dialog">
              {dialogSegments.map((seg, i) => (seg.bold ? <strong key={i}>{seg.text}</strong> : seg.text))}
            </div>
            {isCamUi ? (
              state.phase === "intro" && !isFinalIntroStep ? (
                <div className="intro-bubble-foot r83-dialogue-foot is-gesture">
                  <span className="intro-dots" id="intro-dots" aria-hidden="true">
                    {COVER_INTRO_COPY.lines.map((_, idx) => (
                      <i key={idx} className={idx === state.introLineIndex ? "is-on" : undefined} />
                    ))}
                  </span>
                  <NuiRing
                    label={COVER_INTRO_COPY.nextLabel}
                    holdMs={HOLD_MS_DEFAULT}
                    mode="any"
                    autoResetMs={0}
                    onFire={() => dispatch({ type: "INTRO_NEXT" })}
                    testId="r83-intro-next-ring"
                  />
                </div>
              ) : null
            ) : (
              <div className="intro-bubble-foot">
                <span className="intro-dots" id="intro-dots" aria-hidden="true">
                  {COVER_INTRO_COPY.lines.map((_, idx) => (
                    <i key={idx} className={idx === state.introLineIndex ? "is-on" : undefined} />
                  ))}
                </span>
                <button
                  type="button"
                  id="intro-next-btn"
                  className={`intro-next-btn${isFinalIntroStep ? " is-hidden" : ""}`}
                  data-testid="r83-intro-next"
                  onClick={(e) => {
                    e.stopPropagation();
                    dispatch({ type: "INTRO_NEXT" });
                  }}
                >
                  {COVER_INTRO_COPY.nextLabel}
                </button>
              </div>
            )}
          </div>
          <AyoRing
            hostRef={refs.confirm}
            visible={isFinalIntroStep}
            controlMode={isCamUi ? "cam" : "pointer"}
            onConfirm={() => dispatch({ type: "AYO_CONFIRMED" })}
          />
        </div>

        {/* Impact burst ring when pencil/sticker boops Momo */}
        <div ref={refs.boopBurst} className="boop-burst" id="boop-burst" aria-hidden="true" />

        {isNuiActivePhase(state.phase) && (isCamUi || !state.fallbackMode) ? <HandLegend /> : null}

        <BookCurlTransition
          ref={refs.bookCurl}
          visible={
            (isBookVisiblePhase(state.phase) && timeline.bookRevealed) ||
            (state.phase === "handoff" && timeline.bookRevealed)
          }
          viewportWidth={timeline.viewportWidth}
          rulerPageRef={refs.rulerPage}
          bookFrontCoverRef={bookFrontCoverRef}
          transparentUnderlay={isBookVisiblePhase(state.phase) || state.phase === "handoff"}
        />

        {hideSkipBar || state.phase === "handoff" ? null : (
          <SkipBar
            visible={devTools}
            label={coverSkipLabel(state.phase)}
            onSkip={() => dispatch({ type: "SKIP_STEP" })}
          />
        )}
        <footer className="cover-copyright" aria-label="Hak cipta">
          &copy; 2027 Sketchbook Universe
        </footer>
      </div>
    </ScreenFrame>
  );
}

/** Layar Sampul, Kamera, Buka Buku 3D Curl, dan Alur Nama r8.3 (`/` dan `/onboarding/cam`). */
export function CoverScreen(props: CoverScreenProps) {
  const existingNui = useOptionalNui();
  if (existingNui) return <CoverScreenInner {...props} />;
  return (
    <NuiProvider devTools={Boolean(props.devTools)}>
      <CoverScreenInner {...props} />
    </NuiProvider>
  );
}
