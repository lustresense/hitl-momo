"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { MomoExpression } from "@/src/components/momo/momo-engine";
import {
  applyCoverDomLayout,
  applyGateDomLayout,
  applySpotlightState,
  computePreWakePerch,
  setMomoCenterPose,
  useCoverTimelineRefs,
  type CoverTimelineRefs,
} from "./cover-dom-layout";
import { computeCoverLayout, computeNameParkingPose, INTRO_MOMO_SCALE } from "./cover-layout";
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

const smooth01 = (t: number): number => {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
};

export interface UseCoverTimelineOptions {
  readonly phase: CoverPhase;
  readonly gateState?: GateState;
  readonly gateContentKey?: string;
  readonly cameraStatus?: CoverCameraStatus;
  readonly fallbackMode?: boolean;
  readonly introLineIndex: number;
  readonly gateNudge: GateNudge;
  readonly dispatch: (action: CoverAction) => void;
  readonly onMomoMood: (mood: MomoExpression, opts?: { flap?: boolean; wave?: boolean }) => void;
  readonly onWakeBubble?: (text: string | null) => void;
}

export interface CoverTimelineState {
  readonly refs: CoverTimelineRefs;
  readonly viewportWidth: number;
  readonly pipMode: boolean;
  readonly morphing: boolean;
  readonly momoHeight: number;
  readonly bookRevealed: boolean;
}

const prefersReducedMotion = (): boolean => false;

/**
 * Hook animasi GSAP & layout sampul `v18.4` 1:1 (`useIsoLayoutEffect` + `ctx.revert()`,
 * idempoten di StrictMode, 0 state React per frame).
 */
export function useCoverTimeline({
  phase,
  gateState,
  gateContentKey,
  cameraStatus = "idle",
  fallbackMode = false,
  introLineIndex,
  gateNudge,
  dispatch,
  onMomoMood,
  onWakeBubble,
}: UseCoverTimelineOptions): CoverTimelineState {
  const refs = useCoverTimelineRefs();
  const [viewportWidth, setViewportWidth] = useState(1024);
  const [pipMode, setPipMode] = useState(
    () => phase !== "sleep" && phase !== "gate" && phase !== "camera-on" && phase !== "wake",
  );
  const [morphing, setMorphing] = useState(false);
  const [bookRevealed, setBookRevealed] = useState(() => phase === "handoff");
  const [momoHeight, setMomoHeight] = useState(() => computeCoverLayout(1024, 768).mH);

  const isRequestLaunching = phase === "camera-on" && cameraStatus === "requesting";
  const phaseRef = useRef(phase);
  const prevPhaseRef = useRef<CoverPhase | null>(null);
  phaseRef.current = phase;
  const isRequestLaunchingRef = useRef(isRequestLaunching);
  isRequestLaunchingRef.current = isRequestLaunching;
  const requestLaunchAtRef = useRef<number | null>(null);
  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;
  const moodRef = useRef(onMomoMood);
  moodRef.current = onMomoMood;
  const wakeBubbleRef = useRef(onWakeBubble);
  wakeBubbleRef.current = onWakeBubble;
  const curlObjRef = useRef({ progress: 0 });
  const hoverTweenRef = useRef<gsap.core.Tween | null>(null);
  const glidingFromWakeRef = useRef(false);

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
      if (!isRequestLaunchingRef.current && phaseRef.current !== "wake") {
        // intro/ayo own Momo's pose through the glide/hover tween; a layout pass here would snap it.
        const keepMomoPose = phaseRef.current === "intro" || phaseRef.current === "ayo";
        applyCoverDomLayout(refs, phaseRef.current, layout, { keepMomoPose });
      } else if (phaseRef.current === "wake" || isRequestLaunchingRef.current) {
        // Direct `/onboarding/point` mounts in wake+fallback without a prior sleep/gate layout pass;
        // reuse the pre-wake layout so `#camera`/hero match the click-Pointer flow.
        if (phaseRef.current === "wake" && !refs.camera.current?.style.left) {
          applyCoverDomLayout(refs, "sleep", layout);
        }
        applyGateDomLayout(refs, layout);
      }
      refs.bookCurl.current?.resize();
    };
    syncAll();
    const raf = window.requestAnimationFrame(syncAll);
    const fonts =
      typeof document !== "undefined" ? (document as { readonly fonts?: FontFaceSet }).fonts : undefined;
    if (fonts?.ready) void fonts.ready.then(syncAll).catch(() => undefined);
    window.addEventListener("resize", syncAll);
    return () => {
      active = false;
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", syncAll);
    };
  }, [phase, gateState, gateContentKey, isRequestLaunching, refs]);

  useIsoLayoutEffect(() => {
    if (!gateNudge || prefersReducedMotion() || typeof window === "undefined") return;
    const targets = [refs.gate.current, refs.camera.current].filter(Boolean);
    if (!targets.length) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { x: 0 },
        {
          keyframes: [{ x: -8 }, { x: 7 }, { x: -5 }, { x: 3 }, { x: 0 }],
          duration: 0.42,
          ease: "power1.out",
        },
      );
    }, refs.root);
    return () => ctx.revert();
  }, [gateNudge, refs]);

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const w = window.innerWidth || 1024;
    const h = window.innerHeight || 768;
    const layout = computeCoverLayout(w, h);
    const reduced = prefersReducedMotion();
    const prevPhase = prevPhaseRef.current;
    prevPhaseRef.current = phase;

    const callbacks: CoverPhaseTimelineCallbacks = {
      reduced,
      dispatch: (action) => dispatchRef.current(action),
      onMomoMood: (mood, opts) => moodRef.current(mood, opts),
      onWakeBubble: (text) => wakeBubbleRef.current?.(text),
      setPipMode,
      setMorphing,
      setBookRevealed,
      curlObj: curlObjRef.current,
    };

    let phaseCleanup: (() => void) | void = undefined;
    const ctx = gsap.context(() => {
      if (hoverTweenRef.current) {
        hoverTweenRef.current.kill();
        hoverTweenRef.current = null;
      }

      if (phase === "sleep" || phase === "gate" || phase === "camera-on") {
        setPipMode(false);
        setMorphing(false);
        setBookRevealed(false);
        curlObjRef.current.progress = 0;
        applySpotlightState(refs, 0, 0, 0);
        if (refs.hero.current) gsap.set(refs.hero.current, { opacity: 1 });
        if (refs.shadow.current) gsap.set(refs.shadow.current, { opacity: 0.12 });
        if (isRequestLaunching) {
          if (requestLaunchAtRef.current === null) requestLaunchAtRef.current = performance.now();
          runCameraRequestLaunch(refs, layout, (mood, opts) => moodRef.current(mood, opts));
        } else {
          requestLaunchAtRef.current = null;
          wakeBubbleRef.current?.(null);
        }
        return;
      }

      if (phase === "wake") {
        setBookRevealed(false);
        if (fallbackMode) {
          phaseCleanup = runPointerSpringWakeTimeline(refs, layout, callbacks);
          return;
        }
        wakeBubbleRef.current?.(null);
        const offsetSec =
          requestLaunchAtRef.current !== null
            ? Math.max(0, (performance.now() - requestLaunchAtRef.current) / 1000)
            : 0;
        runWakePhaseTimeline(refs, layout, callbacks, offsetSec);
        return;
      }

      requestLaunchAtRef.current = null;
      wakeBubbleRef.current?.(null);

      if (phase === "intro") {
        setPipMode(true);
        setMorphing(false);
        setBookRevealed(false);
        if (refs.bubble.current) gsap.set(refs.bubble.current, { opacity: 1, y: 0, scale: 1 });
        // Mode kamera: wake sudah menetapkan Momo di midCX/midCY/finalScale (selaras `origin/main`).
        // Mode pointer/fallback: wake berakhir di perch kartu, lalu glide kite-arc ke tengah.
        const camFlow = !fallbackMode;
        const centerCX = camFlow ? layout.midCX : w * 0.5;
        const centerCY = camFlow ? layout.midCY : h * 0.355;
        const centerScale = camFlow ? layout.finalScale : INTRO_MOMO_SCALE;

        // Clear inline hero/shadow opacity set during pre-wake so CSS dissolve runs smoothly
        if (refs.hero.current) gsap.set(refs.hero.current, { clearProps: "opacity,transform" });
        if (refs.shadow.current) gsap.set(refs.shadow.current, { clearProps: "opacity,transform" });
        if (refs.momo.current) {
          refs.momo.current.style.zIndex = "35";
          if (!camFlow && prevPhase === "wake" && !reduced) {
            glidingFromWakeRef.current = true;
            const perch = computePreWakePerch(layout);
            const startX = perch.momoCX;
            const startY = perch.momoCY;
            const startScale = perch.momoScale;
            const arcLift = Math.min(58, Math.max(28, Math.abs(centerCX - startX) * 0.24));
            const bankDir = centerCX >= startX ? 1 : -1;
            const flightProxy = { t: 0 };
            moodRef.current("Senang", { flap: true });
            gsap.to(flightProxy, {
              t: 1,
              duration: 1.55,
              ease: "power2.inOut",
              onUpdate: () => {
                const p = flightProxy.t;
                const lift = Math.sin(Math.PI * p) * arcLift;
                const bank = Math.sin(Math.PI * p) * 24 * bankDir;
                const cx = startX + (centerCX - startX) * p;
                const cy = startY + (centerCY - startY) * p - lift;
                const cs = startScale + (INTRO_MOMO_SCALE - startScale) * smooth01(p);
                setMomoCenterPose(refs.momo.current, cx, cy, cs, bank, layout);
              },
              onComplete: () => {
                glidingFromWakeRef.current = false;
                moodRef.current("Senang", { wave: true });
                const hp = { y: centerCY };
                hoverTweenRef.current = gsap.to(hp, {
                  y: centerCY - 10,
                  duration: 2.1,
                  yoyo: true,
                  repeat: -1,
                  ease: "sine.inOut",
                  onUpdate: () =>
                    setMomoCenterPose(refs.momo.current, centerCX, hp.y, INTRO_MOMO_SCALE, 0, layout),
                });
              },
            });
          } else {
            glidingFromWakeRef.current = false;
            setMomoCenterPose(refs.momo.current, centerCX, centerCY, centerScale, 0, layout);
            if (!reduced) {
              const hp = { y: centerCY };
              hoverTweenRef.current = gsap.to(hp, {
                y: centerCY - 10,
                duration: 2.1,
                yoyo: true,
                repeat: -1,
                ease: "sine.inOut",
                onUpdate: () =>
                  setMomoCenterPose(refs.momo.current, centerCX, hp.y, centerScale, 0, layout),
              });
            }
          }
        }

        if (refs.introDock.current) {
          gsap.fromTo(
            refs.introDock.current,
            { opacity: 0, y: 20, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: reduced || prevPhase !== "wake" ? 0.34 : 0.65,
              delay: reduced || prevPhase !== "wake" ? 0 : 1.05,
              ease: "power3.out",
            },
          );
        }
        return;
      }

      if (phase === "ayo") {
        setPipMode(true);
        setMorphing(false);
        setBookRevealed(false);
        moodRef.current("Senang", { wave: true });
        const camFlow = !fallbackMode;
        const centerCX = camFlow ? layout.midCX : w * 0.5;
        const centerCY = camFlow ? layout.midCY : h * 0.355;
        const centerScale = camFlow ? layout.finalScale : INTRO_MOMO_SCALE;
        if (refs.momo.current) {
          refs.momo.current.style.zIndex = "35";
          setMomoCenterPose(refs.momo.current, centerCX, centerCY, centerScale, 0, layout);
          if (!reduced) {
            const hp = { y: centerCY };
            hoverTweenRef.current = gsap.to(hp, {
              y: centerCY - 10,
              duration: 2.1,
              yoyo: true,
              repeat: -1,
              ease: "sine.inOut",
              onUpdate: () =>
                setMomoCenterPose(refs.momo.current, centerCX, hp.y, centerScale, 0, layout),
            });
          }
        }
        const dockTargets = [refs.introDock.current, refs.bubble.current].filter(Boolean);
        if (dockTargets.length) {
          gsap.set(dockTargets, { opacity: 1, y: 0, scale: 1 });
        }
        if (refs.confirm.current) {
          gsap.fromTo(
            refs.confirm.current,
            { opacity: 0, y: 12, scale: 0.82 },
            { opacity: 1, y: 0, scale: 1, duration: reduced ? 0.01 : 0.42, ease: "back.out(1.8)" },
          );
        }
        return;
      }

      if (phase === "book-curl") {
        runBookCurlPhaseTimeline(refs, layout, callbacks);
        return;
      }

      if (phase === "handoff") {
        setPipMode(true);
        setMorphing(false);
        setBookRevealed(true);
        if (refs.momo.current) {
          refs.momo.current.style.zIndex = "38";
          const park = computeNameParkingPose(layout);
          setMomoCenterPose(refs.momo.current, park.x, park.y, park.s, 0, layout);
        }
        refs.bookCurl.current?.resize();
        refs.bookCurl.current?.applyProgress(1);
      }
    }, refs.root);

    return () => {
      if (hoverTweenRef.current) {
        hoverTweenRef.current.kill();
        hoverTweenRef.current = null;
      }
      glidingFromWakeRef.current = false;
      ctx.revert();
      if (typeof phaseCleanup === "function") phaseCleanup();
    };
  }, [phase, isRequestLaunching, fallbackMode, refs]);

  // Update Momo's mood strictly per manual intro line (NO premature auto-advance!)
  useIsoLayoutEffect(() => {
    if (phase !== "intro" || typeof window === "undefined") return;
    if (introLineIndex === 0) {
      if (!glidingFromWakeRef.current) moodRef.current("Senang", { wave: true });
    } else if (introLineIndex === 1) moodRef.current("Berpikir");
    else if (introLineIndex === 2) moodRef.current("Semangat", { flap: true });
    else if (introLineIndex === 3) moodRef.current("Senang");
    else moodRef.current("Senang", { wave: true });
  }, [phase, introLineIndex]);

  return { refs, viewportWidth, pipMode, morphing, momoHeight, bookRevealed };
}
