"use client";

import { useCallback, useMemo, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import type { MomoStageHandle } from "@/src/features/shared/MomoStage";
import type { PathPoint } from "@/src/features/shared/bubble-placement";
import type { WorldIntroFocus } from "@/src/domain/copy/world";
import { SKY_TRANSITION_DURATIONS } from "./sky-transition";
import { useIsoLayoutEffect } from "./world-ui-helpers";
import {
  buildIntroBeats,
  computeLitIntroSpot,
  computeMomoIntroSpot,
  type IntroPhase,
} from "./intro-beats";

const SCENE_ENTER_DELAY_MS = 220;
const FLY_IN_MS = 900;
const GLIDE_MS = 750;
const SPOT_S = 0.75;
const BOOK_OPEN_PAUSE_MS = 160;
const INTRO_RISE_DURATION_S = SKY_TRANSITION_DURATIONS.nextRiseS;
const RISE_FINISH_MS =
  Math.round(SKY_TRANSITION_DURATIONS.nextRiseS * 1000) + SKY_TRANSITION_DURATIONS.skyRisePauseMs;
/** "Lewati" sandbox mempercepat adegan 7x (`ui.js` `globalTimeline.timeScale(7)`). */
const SKIP_SPEED = 7;

export interface IntroStep {
  readonly kind: "story" | "nudge";
  readonly focus: WorldIntroFocus;
  readonly text: string;
}

export interface UseIntroTimelineOptions {
  readonly stage: number;
  readonly characterDisplayName?: string | null;
  readonly rootRef: RefObject<HTMLDivElement | null>;
  readonly cameraRef: RefObject<HTMLDivElement | null>;
  readonly nearRef: RefObject<HTMLDivElement | null>;
  readonly dimRef: RefObject<HTMLDivElement | null>;
  readonly spotElRef?: RefObject<HTMLDivElement | null>;
  readonly chipRef: RefObject<HTMLDivElement | null>;
  readonly thinmanRef: RefObject<HTMLDivElement | null>;
  readonly momoRef: RefObject<MomoStageHandle | null>;
  readonly onReveal?: () => void;
  readonly onFinish: () => void;
}

export interface IntroTimelineState {
  readonly phase: IntroPhase;
  readonly bubbleText: string;
  readonly bubbleVisible: boolean;
  readonly mood: string;
  readonly flapKey: number;
  readonly ringVisible: boolean;
  readonly stepIndex: number;
  readonly totalSteps: number;
  readonly isFinalStep: boolean;
  readonly advanceStep: () => void;
  readonly triggerRise: () => void;
  readonly skip: () => void;
}

export function useIntroTimeline(options: UseIntroTimelineOptions): IntroTimelineState {
  const { stage, characterDisplayName, rootRef, cameraRef, nearRef, dimRef, spotElRef, chipRef, thinmanRef, momoRef } = options;
  const finishRef = useRef(options.onFinish);
  finishRef.current = options.onFinish;
  const revealRef = useRef(options.onReveal);
  revealRef.current = options.onReveal;

  const steps = useMemo<IntroStep[]>(() => {
    const beats = buildIntroBeats(stage, characterDisplayName);
    return beats.flatMap((beat) =>
      beat.lines.map((text) => ({ kind: beat.kind, focus: beat.focus, text })),
    );
  }, [stage, characterDisplayName]);

  const [phase, setPhase] = useState<IntroPhase>("drop");
  const [stepIndex, setStepIndex] = useState(0);
  const [bubbleText, setBubbleText] = useState("");
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [mood, setMood] = useState("Semangat");
  const [flapKey, setFlapKey] = useState(0);
  const [ringVisible, setRingVisible] = useState(false);

  const doneRef = useRef(false);
  const risingRef = useRef(false);
  const stepIndexRef = useRef(0);
  const focusRef = useRef<WorldIntroFocus>("thinman");
  const spotRef = useRef({ x: 0, y: 0, r: 0 });
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());
  const ctxRef = useRef<gsap.Context | null>(null);

  const clearTimers = useCallback(() => {
    for (const t of timersRef.current) clearTimeout(t);
    timersRef.current.clear();
  }, []);

  const sleep = useCallback(
    (ms: number) =>
      new Promise<void>((resolve) => {
        const id = setTimeout(() => {
          timersRef.current.delete(id);
          resolve();
        }, ms);
        timersRef.current.add(id);
      }),
    [],
  );

  const finishNow = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    clearTimers();
    ctxRef.current?.revert();
    revealRef.current?.();
    finishRef.current();
  }, [clearTimers]);

  const paintSpot = useCallback(() => {
    const spotEl = spotElRef?.current ?? dimRef.current?.firstElementChild as HTMLDivElement | null;
    if (spotEl) {
      const { x, y, r } = spotRef.current;
      const sc = r <= 0 ? 0.01 : Math.max(0.05, r / 140);
      spotEl.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sc.toFixed(3)})`;
    }
  }, [dimRef, spotElRef]);

  const spotFor = useCallback(
    (focus: WorldIntroFocus) => {
      const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
      const vh = typeof window !== "undefined" ? window.innerHeight : 720;
      const rect = momoRef.current?.rect();
      const s = momoRef.current?.pose().s ?? 1;
      const base = rect && rect.width > 0 ? { w: rect.width / Math.max(0.2, s), h: rect.height / Math.max(0.2, s) } : { w: 176, h: 261 };
      return computeMomoIntroSpot(focus, { w: vw, h: vh }, base, thinmanRef.current?.getBoundingClientRect());
    },
    [momoRef, thinmanRef],
  );

  const litFor = useCallback(
    (focus: WorldIntroFocus) => {
      const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
      const vh = typeof window !== "undefined" ? window.innerHeight : 720;
      return computeLitIntroSpot(focus, { w: vw, h: vh }, thinmanRef.current?.getBoundingClientRect());
    },
    [thinmanRef],
  );

  const advanceStep = useCallback(() => {
    if (risingRef.current || doneRef.current) return;
    const prevIdx = stepIndexRef.current;
    const nextIdx = prevIdx + 1;
    if (nextIdx >= steps.length) return;
    const nextStep = steps[nextIdx]!;
    const prevFocus = focusRef.current;
    stepIndexRef.current = nextIdx;
    focusRef.current = nextStep.focus;

    setStepIndex(nextIdx);
    setBubbleText(nextStep.text);
    setBubbleVisible(true);
    setPhase(nextStep.kind === "nudge" ? "nudge" : "story");
    setMood(nextStep.kind === "nudge" ? "Penasaran" : nextStep.focus === "ahead" ? "Berpikir" : "Senang");

    if (nextStep.focus !== prevFocus) {
      const nextSpot = litFor(nextStep.focus);
      ctxRef.current?.add(() => {
        gsap.killTweensOf(spotRef.current);
        gsap.to(spotRef.current, { ...nextSpot, duration: SPOT_S, ease: "power2.inOut", onUpdate: paintSpot });
      });
      const sp = spotFor(nextStep.focus);
      const cur = momoRef.current?.pose() ?? { x: sp.x, y: sp.y, s: sp.s, r: 0 };
      const glidePts: PathPoint[] = [
        { t: 0, x: cur.x, y: cur.y, s: cur.s, r: cur.r },
        { t: 0.5, x: (cur.x + sp.x) / 2, y: Math.min(cur.y, sp.y) - 34, s: (cur.s + sp.s) / 2, r: cur.x <= sp.x ? 8 : -8 },
        { t: 1, x: sp.x, y: sp.y, s: sp.s, r: 0 },
      ];
      setFlapKey((k) => k + 1);
      void momoRef.current?.moveAlong(glidePts, GLIDE_MS);
    }

    if (nextIdx === steps.length - 1) {
      setRingVisible(true);
    }
  }, [litFor, momoRef, paintSpot, spotFor, steps]);

  const startRise = useCallback((speed: number) => {
    if (risingRef.current || doneRef.current) return;
    risingRef.current = true;
    clearTimers();
    setRingVisible(false);
    setBubbleVisible(false);
    setPhase("rise");
    setMood("Semangat");
    setFlapKey((k) => k + 1);

    const root = rootRef.current;
    const cam = cameraRef.current;
    const near = nearRef.current;
    const chip = chipRef.current;
    if (root && cam) {
      gsap.killTweensOf(spotRef.current);
      const play = () => {
        const dur = INTRO_RISE_DURATION_S;
        const vh = typeof window !== "undefined" ? window.innerHeight || 720 : 720;
        const tl = gsap.timeline();
        tl.to(cam, { y: 0, yPercent: 0, duration: dur, ease: "power3.inOut", force3D: true }, 0);
        if (near) {
          gsap.set(near, { y: -vh * 1.1, opacity: 0 });
          tl.to(near, { y: vh * 1.1, duration: dur, ease: "power2.inOut" }, 0)
            .to(near, {
              keyframes: [
                { opacity: 0.9, duration: dur * 0.22, ease: "power2.out" },
                { opacity: 0.85, duration: dur * 0.5, ease: "none" },
                { opacity: 0, duration: dur * 0.28, ease: "power2.in" },
              ],
            }, 0);
        }
        tl.to(spotRef.current, { r: 0, duration: 0.42, ease: "power2.inOut", onUpdate: paintSpot }, 0);
        if (chip) tl.to(chip, { opacity: 0, y: -10, duration: 0.3, ease: "power2.in" }, 0);
        tl.timeScale(speed);
      };
      if (speed !== 1 && ctxRef.current) {
        // "Lewati": keep the context, so the fast rise starts from the pose on screen.
        ctxRef.current.add(play);
      } else {
        ctxRef.current?.revert();
        ctxRef.current = gsap.context(play, root);
      }
    }

    void momoRef.current?.moveTo("corner", Math.round((INTRO_RISE_DURATION_S * 1000) / speed));
    const id = setTimeout(() => {
      timersRef.current.delete(id);
      setPhase("sky");
      finishNow();
    }, Math.round(RISE_FINISH_MS / speed));
    timersRef.current.add(id);
  }, [cameraRef, chipRef, clearTimers, finishNow, momoRef, nearRef, paintSpot, rootRef]);

  const triggerRise = useCallback(() => startRise(1), [startRise]);

  /** "Lewati": cerita berhenti, kamera tetap naik (dipercepat). Tekanan kedua saat naik langsung selesai. */
  const skip = useCallback(() => {
    if (risingRef.current) {
      finishNow();
      return;
    }
    startRise(SKIP_SPEED);
  }, [finishNow, startRise]);

  useIsoLayoutEffect(() => {
    let cancelled = false;
    doneRef.current = false;
    risingRef.current = false;
    stepIndexRef.current = 0;
    const firstStep = steps[0];
    focusRef.current = firstStep?.focus ?? "thinman";
    setStepIndex(0);
    setBubbleVisible(false);
    setRingVisible(false);

    const root = rootRef.current;
    const cam = cameraRef.current;
    const chip = chipRef.current;
    if (!root || !cam) return;

    const vw = typeof window !== "undefined" ? window.innerWidth : 1280;
    const vh = typeof window !== "undefined" ? window.innerHeight : 720;

    ctxRef.current = gsap.context(() => {
      gsap.set(cam, { yPercent: 0, y: -vh * 2, force3D: true });
      gsap.fromTo(cam, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: "power2.out" });
      if (chip) gsap.from(chip, { opacity: 0, y: -14, duration: 0.45, delay: 0.2 });
    }, root);

    spotRef.current = litFor(focusRef.current);
    paintSpot();

    const run = async () => {
      await sleep(SCENE_ENTER_DELAY_MS + BOOK_OPEN_PAUSE_MS);
      if (cancelled || risingRef.current) return;
      const first = spotFor(focusRef.current);
      const startX = vw + 96;
      const startY = vh * 0.24;
      const flyPts: PathPoint[] = [
        { t: 0, x: startX, y: startY, s: 0.78, r: -24 },
        { t: 0.52, x: (startX + first.x) / 2, y: Math.min(startY, first.y) - 36, s: (0.78 + first.s) / 2, r: -14 },
        { t: 1, x: first.x, y: first.y, s: first.s, r: 0 },
      ];
      setFlapKey((k) => k + 1);
      await momoRef.current?.moveAlong(flyPts, FLY_IN_MS);
      if (cancelled || risingRef.current) return;

      momoRef.current?.squash();
      spotRef.current = litFor(focusRef.current);
      paintSpot();
      setPhase(firstStep?.kind === "nudge" ? "nudge" : "story");
      setMood("Senang");
      if (firstStep) {
        setBubbleText(firstStep.text);
        setBubbleVisible(true);
        if (steps.length <= 1) setRingVisible(true);
      }
      // Manual advance only — zero auto-pass timer!
    };

    void run();

    return () => {
      cancelled = true;
      clearTimers();
      gsap.killTweensOf(spotRef.current);
      ctxRef.current?.revert();
    };
  }, [cameraRef, chipRef, clearTimers, litFor, momoRef, paintSpot, rootRef, sleep, spotFor, steps]);

  const totalSteps = Math.max(1, steps.length);
  const isFinalStep = stepIndex >= totalSteps - 1;

  return {
    phase,
    bubbleText,
    bubbleVisible,
    mood,
    flapKey,
    ringVisible,
    stepIndex,
    totalSteps,
    isFinalStep,
    advanceStep,
    triggerRise,
    skip,
  };
}
