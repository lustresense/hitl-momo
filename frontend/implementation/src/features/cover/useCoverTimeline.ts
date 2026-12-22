"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { MomoExpression } from "@/src/components/momo/momo-engine";
import { COVER_INTRO_COPY } from "@/src/domain/copy/cover";
import {
  applyCoverDomLayout,
  applySpotlightState,
  setMomoCenterPose,
  useCoverTimelineRefs,
  type CoverTimelineRefs,
} from "./cover-dom-layout";
import { computeCoverLayout, computeNameParkingPose } from "./cover-layout";
import type { CoverAction, CoverCameraStatus, CoverPhase, GateNudge, GateState } from "./cover-machine";
import {
  runBookCurlPhaseTimeline,
  runCameraRequestLaunch,
  runPointerSpringWakeTimeline,
  runWakePhaseTimeline,
  type CoverPhaseTimelineCallbacks,
} from "./cover-phase-timelines";

export type { CoverTimelineRefs };

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export interface UseCoverTimelineOptions {
  readonly phase: CoverPhase;
  readonly gateState?: GateState;
  readonly cameraStatus?: CoverCameraStatus;
  readonly fallbackMode?: boolean;
  readonly introLineIndex: number;
  readonly gateNudge: GateNudge;
  readonly dispatch: (action: CoverAction) => void;
  readonly onMomoMood: (mood: MomoExpression, opts?: { flap?: boolean; wave?: boolean }) => void;
}

export interface CoverTimelineState {
  readonly refs: CoverTimelineRefs;
  readonly viewportWidth: number;
  readonly pipMode: boolean;
  readonly morphing: boolean;
  readonly momoHeight: number;
  readonly bookRevealed: boolean;
}

const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Hook animasi GSAP & layout sampul r8.3 (`useIsoLayoutEffect` + `ctx.revert()`,
 * idempoten di StrictMode, 0 state React per frame).
 */
export function useCoverTimeline({
  phase,
  gateState,
  cameraStatus = "idle",
  fallbackMode = false,
  introLineIndex,
  gateNudge,
  dispatch,
  onMomoMood,
}: UseCoverTimelineOptions): CoverTimelineState {
  const refs = useCoverTimelineRefs();
  const [viewportWidth, setViewportWidth] = useState(1024);
  const [pipMode, setPipMode] = useState(() => phase !== "sleep" && phase !== "gate" && phase !== "camera-on" && phase !== "wake");
  const [morphing, setMorphing] = useState(false);
  const [bookRevealed, setBookRevealed] = useState(() => phase === "handoff");
  const [momoHeight, setMomoHeight] = useState(() => computeCoverLayout(1024, 768).mH);

  const isRequestLaunching = phase === "camera-on" && cameraStatus === "requesting";
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const isRequestLaunchingRef = useRef(isRequestLaunching);
  isRequestLaunchingRef.current = isRequestLaunching;
  const requestLaunchAtRef = useRef<number | null>(null);
  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;
  const moodRef = useRef(onMomoMood);
  moodRef.current = onMomoMood;
  const curlObjRef = useRef({ progress: 0 });

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return;
    let active = true;
    const syncAll = () => {
      if (!active) return;
      const w = window.innerWidth || 1024;
      const h = window.innerHeight || 768;
      const layout = computeCoverLayout(w, h);
      setViewportWidth(w);
      setMomoHeight(layout.mH);
      if (!isRequestLaunchingRef.current) {
        applyCoverDomLayout(refs, phaseRef.current, layout);
      }
      refs.bookCurl.current?.resize();
    };
    syncAll();
    const raf = window.requestAnimationFrame(syncAll);
    const fonts = typeof document !== "undefined" ? (document as { readonly fonts?: FontFaceSet }).fonts : undefined;
    if (fonts?.ready) void fonts.ready.then(syncAll).catch(() => undefined);
    window.addEventListener("resize", syncAll);
    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncAll);
    };
  }, [phase, gateState, isRequestLaunching, refs]);

  useIsoLayoutEffect(() => {
    if (!gateNudge || prefersReducedMotion() || typeof window === "undefined") return;
    const targets = [refs.gate.current, refs.camera.current].filter(Boolean);
    if (!targets.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(targets, { x: 0 }, { keyframes: [{ x: -8 }, { x: 7 }, { x: -5 }, { x: 3 }, { x: 0 }], duration: 0.42, ease: "power1.out" });
    }, refs.root);
    return () => ctx.revert();
  }, [gateNudge, refs]);

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const w = window.innerWidth || 1024;
    const h = window.innerHeight || 768;
    const layout = computeCoverLayout(w, h);

    const callbacks: CoverPhaseTimelineCallbacks = {
      reduced: false,
      dispatch: (action) => dispatchRef.current(action),
      onMomoMood: (mood, opts) => moodRef.current(mood, opts),
      setPipMode,
      setMorphing,
      setBookRevealed,
      curlObj: curlObjRef.current,
    };

    const ctx = gsap.context(() => {
      if (phase === "sleep" || phase === "gate" || phase === "camera-on") {
        setPipMode(false); setMorphing(false); setBookRevealed(false);
        curlObjRef.current.progress = 0;
        applySpotlightState(refs, 0, 0, 0);
        if (refs.hero.current) gsap.set(refs.hero.current, { opacity: 1 });
        if (refs.shadow.current) gsap.set(refs.shadow.current, { opacity: 0.12 });
        if (isRequestLaunching) {
          if (requestLaunchAtRef.current === null) requestLaunchAtRef.current = performance.now();
          runCameraRequestLaunch(refs, layout, (mood, opts) => moodRef.current(mood, opts));
        } else {
          requestLaunchAtRef.current = null;
        }
        return;
      }

      if (phase === "wake") {
        setBookRevealed(false);
        if (fallbackMode) {
          runPointerSpringWakeTimeline(refs, layout, callbacks);
          return;
        }
        const offsetSec =
          requestLaunchAtRef.current !== null
            ? Math.max(0, (performance.now() - requestLaunchAtRef.current) / 1000)
            : 0;
        runWakePhaseTimeline(refs, layout, callbacks, offsetSec);
        return;
      }

      requestLaunchAtRef.current = null;

      if (phase === "intro") {
        setPipMode(true); setMorphing(false); setBookRevealed(false);
        if (refs.shade.current) gsap.to(refs.shade.current, { opacity: 0.92, duration: 1.0 });
        if (refs.spot.current) gsap.to(refs.spot.current, { opacity: 1, duration: 1.0 });
        if (refs.bubble.current) {
          gsap.fromTo(
            refs.bubble.current,
            { opacity: 0, y: 8, scale: 0.99 },
            { opacity: 1, y: 0, scale: 1, duration: 0.54 },
          );
        }
        return;
      }

      if (phase === "ayo") {
        setPipMode(true); setMorphing(false); setBookRevealed(false);
        moodRef.current("Senang");
        applySpotlightState(refs, 0.92, 1, 1);
        if (refs.confirm.current) {
          gsap.fromTo(
            refs.confirm.current,
            { opacity: 0, y: 8, scale: 0.9 },
            { opacity: 1, y: 0, scale: 1, duration: 0.58, ease: "back.out(1.7)" },
          );
        }
        return;
      }

      if (phase === "book-curl") { runBookCurlPhaseTimeline(refs, layout, callbacks); return; }

      if (phase === "handoff") {
        setPipMode(true); setMorphing(false); setBookRevealed(true);
        if (refs.momo.current) {
          refs.momo.current.style.zIndex = "38";
          const park = computeNameParkingPose(layout);
          setMomoCenterPose(refs.momo.current, park.x, park.y, park.s, 0, layout);
        }
        refs.bookCurl.current?.resize(); refs.bookCurl.current?.applyProgress(1);
      }
    }, refs.root);
    return () => ctx.revert();
  }, [phase, isRequestLaunching, fallbackMode, refs]);

  useIsoLayoutEffect(() => {
    if (phase !== "intro" || typeof window === "undefined") return;
    const line = COVER_INTRO_COPY.lines[introLineIndex];
    if (!line) return;
    const durationSec = Math.max(2.0, Math.min(3.6, line.length * 0.056));
    const layout = computeCoverLayout(window.innerWidth || 1024, window.innerHeight || 768);
    const hops: readonly number[] =
      introLineIndex === 0 ? [18] : introLineIndex === 1 ? [28] : introLineIndex === 2 ? [] : [22, 16];
    const ctx = gsap.context(() => {
      if (introLineIndex === 0) moodRef.current("Bangga", { flap: true });
      else if (introLineIndex === 1) {
        moodRef.current("Terkejut", { flap: true });
        gsap.delayedCall(0.7, () => moodRef.current("Senang"));
      } else if (introLineIndex === 2) moodRef.current("Berpikir");
      else moodRef.current("Semangat", { flap: true });

      if (hops.length > 0 && refs.momo.current) {
        const hopTl = gsap.timeline();
        for (const px of hops) {
          const hopProxy = { p: 0 };
          hopTl.to(hopProxy, {
            p: 1,
            duration: 0.36,
            ease: "none",
            onUpdate: () => {
              const y = layout.midCY - Math.sin(Math.PI * hopProxy.p) * px;
              setMomoCenterPose(refs.momo.current, layout.midCX, y, layout.finalScale, 0, layout);
            },
            onComplete: () => {
              setMomoCenterPose(refs.momo.current, layout.midCX, layout.midCY, layout.finalScale, 0, layout);
            },
          });
        }
      }

      gsap.delayedCall(durationSec, () => dispatchRef.current({ type: "INTRO_NEXT" }));
    }, refs.root);
    return () => ctx.revert();
  }, [phase, introLineIndex, refs]);

  return { refs, viewportWidth, pipMode, morphing, momoHeight, bookRevealed };
}
