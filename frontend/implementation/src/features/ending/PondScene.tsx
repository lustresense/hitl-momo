"use client";

import { useEffect, useRef, type Dispatch, type RefObject } from "react";
import gsap from "gsap";
import type { MomoStageHandle } from "@/src/features/shared/MomoStage";
import type { SpeechBubbleHandle } from "@/src/features/shared/SpeechBubble";
import { UnderstandRing } from "./UnderstandRing";
import { screenPxToUnits } from "./end-camera";
import {
  POND_EXIT_X,
  TALK_SPOT_X,
  computeSafeTalkZone,
  sampleGroundY,
} from "./end-walker";
import {
  isEndingFrontRigActive,
  type EndingEvent,
  type EndingMachineState,
} from "./ending-machine";
import { createThinmanFrontRig, runPondDiveSequence } from "./pond-timeline";
import { usePondWalkerLoop } from "./usePondWalkerLoop";

export interface PondSceneProps {
  readonly state: EndingMachineState;
  readonly dispatch: Dispatch<EndingEvent>;
  readonly worldRef: RefObject<HTMLDivElement | null>;
  readonly camRef: RefObject<HTMLDivElement | null>;
  readonly heroRef: RefObject<HTMLDivElement | null>;
  readonly artRef: RefObject<HTMLDivElement | null>;
  readonly momoRef: RefObject<MomoStageHandle | null>;
  readonly bubbleRef: RefObject<SpeechBubbleHandle | null>;
  readonly hintRef: RefObject<HTMLDivElement | null>;
  readonly onThinmanPoke: () => void;
  readonly onDiveSplash?: () => void;
  readonly onDiveAlive?: () => void;
  readonly onDiveCelebrate?: () => void;
}

/**
 * Fase 2 (`kolam`) & Fase 3 (`bicara`) + menjaga Thinman pose depan selama `rekap` & `akhir`.
 * Memakai masker air depan Danau Sketchbook (`stage_final_water_front.webp`), ombak gambar tangan
 * bergerak halus, serta FX cipratan air & cahaya biru/oranye dari bawah danau.
 */
export function PondScene({
  state,
  dispatch,
  worldRef,
  camRef,
  heroRef,
  artRef,
  momoRef,
  bubbleRef,
  hintRef,
  onThinmanPoke,
  onDiveSplash,
  onDiveAlive,
  onDiveCelebrate,
}: PondSceneProps) {
  const pondRef = useRef<HTMLDivElement | null>(null);
  const wavesRef = useRef<SVGSVGElement | null>(null);
  const fxRef = useRef<HTMLDivElement | null>(null);
  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;
  const diveCallbacksRef = useRef({ onDiveSplash, onDiveAlive, onDiveCelebrate });
  diveCallbacksRef.current = { onDiveSplash, onDiveAlive, onDiveCelebrate };

  const { walkerRef, camStateRef, heroRendererRef, frontRigRef, spotSentRef } =
    usePondWalkerLoop({
      state,
      dispatch,
      worldRef,
      camRef,
      heroRef,
      artRef,
      pondRef,
      momoRef,
      onThinmanPoke,
    });

  // Ambient hand-drawn lake surface waves locked 1:1 on the shoreline
  useEffect(() => {
    const svg = wavesRef.current;
    if (!svg || typeof window === "undefined") return;

    const lines = svg.querySelectorAll(".sb-wave-line");
    const tweens: gsap.core.Tween[] = [];
    lines.forEach((wl, idx) => {
      const dir = idx % 2 === 0 ? -1 : 1;
      tweens.push(
        gsap.fromTo(
          wl,
          { x: -18 * dir, y: -1.5, opacity: 0.38 },
          {
            x: 18 * dir,
            y: 2.0,
            opacity: 0.85,
            duration: 2.8 + idx * 0.55,
            ease: "sine.inOut",
            yoyo: true,
            repeat: -1,
            delay: idx * 0.35,
          },
        ),
      );
    });
    return () => {
      for (const tw of tweens) tw.kill();
    };
  }, []);

  useEffect(() => {
    const heroEl = heroRef.current;
    const artEl = artRef.current;
    const pondEl = pondRef.current;
    const fxLayer = fxRef.current;
    const worldEl = worldRef.current ?? heroEl?.closest<HTMLDivElement>(".world") ?? null;
    const renderer = heroRendererRef.current;
    if (!heroEl || !artEl || !pondEl || !fxLayer || !worldEl || !renderer) return;

    if (state.phase === "kolam" && state.kolamSubPhase === "diving") {
      walkerRef.current = { ...walkerRef.current, hold: true };
      const dive = runPondDiveSequence({
        heroEl,
        pondEl,
        fxLayer,
        worldEl,
        heroRenderer: renderer,
        startX: walkerRef.current.x,
        onFollowCam: (x) => {
          camStateRef.current.tgtX = x;
          camStateRef.current.tgtFrac = 0.5;
        },
        onSplash: () => diveCallbacksRef.current.onDiveSplash?.(),
        onAlive: () => diveCallbacksRef.current.onDiveAlive?.(),
        onCelebrate: () => diveCallbacksRef.current.onDiveCelebrate?.(),
      });
      let alive = true;
      void dive.promise.then(() => {
        if (!alive) return;
        walkerRef.current = {
          ...walkerRef.current,
          x: POND_EXIT_X,
          y: sampleGroundY(POND_EXIT_X),
          face: -1,
          hold: false,
        };
        dispatchRef.current({ type: "DIVE_DONE" });
      });
      return () => {
        alive = false;
        dive.cancel();
      };
    }

    if (state.phase === "kolam" && state.kolamSubPhase === "emerged") {
      const id = setTimeout(() => dispatchRef.current({ type: "KOLAM_DONE" }), 1100);
      return () => clearTimeout(id);
    }

    if (state.phase === "bicara" && state.bicaraSubPhase === "walking-to-spot") {
      spotSentRef.current = false;
      camStateRef.current.tgtX = TALK_SPOT_X;
      camStateRef.current.tgtFrac = 0.42;
      walkerRef.current = {
        ...walkerRef.current,
        hold: false,
        enabled: true,
        autoTargetX: TALK_SPOT_X,
      };
    }

    if (state.phase === "bicara" && state.bicaraSubPhase === "turning") {
      walkerRef.current = {
        ...walkerRef.current,
        x: TALK_SPOT_X,
        y: sampleGroundY(TALK_SPOT_X),
        vx: 0,
        hold: true,
        autoTargetX: null,
      };
      renderer.place(TALK_SPOT_X, sampleGroundY(TALK_SPOT_X));
      let active = true;
      const rig = frontRigRef.current ?? createThinmanFrontRig(heroEl, artEl);
      frontRigRef.current = rig;
      void (async () => {
        await rig.turn();
        if (!active) return;
        rig.idle();
        void rig.wave();
        await momoRef.current?.moveTo("ending", 1000);
        if (active) dispatchRef.current({ type: "BICARA_TURN_DONE" });
      })();
      return () => {
        active = false;
      };
    }

    if (state.phase === "bicara" && state.bicaraSubPhase === "speaking") {
      void frontRigRef.current?.nod();
      // Manual advance via `Lanjut →` footer in EndingScreen (no auto-pass timer).
    }

    if (state.phase === "rekap") {
      if (state.thinmanAlive) {
        void frontRigRef.current?.scratch();
      }
      const bRect = bubbleRef.current?.rect();
      const wRect = worldEl.getBoundingClientRect();
      if (wRect.width > 0) {
        const nextZone = computeSafeTalkZone({
          bubbleLeftPx: bRect ? bRect.left : null,
          bubbleWidthPx: bRect ? bRect.width : 0,
          heroWidthPx: heroEl.getBoundingClientRect().width,
          viewportW: window.innerWidth,
          pxToUnits: (px) => screenPxToUnits(px, wRect.left, wRect.width),
        });
        walkerRef.current = {
          ...walkerRef.current,
          zone: nextZone,
          x: Math.max(nextZone[0], Math.min(nextZone[1], walkerRef.current.x)),
        };
      }
    }

    if (state.phase === "akhir" && state.thinmanAlive) {
      void frontRigRef.current?.nod();
    }
    return undefined;
  }, [
    state.phase,
    state.kolamSubPhase,
    state.bicaraSubPhase,
    state.talkLineIndex,
    state.thinmanAlive,
    heroRef,
    artRef,
    worldRef,
    momoRef,
    bubbleRef,
    walkerRef,
    camStateRef,
    heroRendererRef,
    frontRigRef,
    spotSentRef,
  ]);

  useEffect(() => {
    const heroEl = heroRef.current;
    if (!heroEl) return;
    const interactive = isEndingFrontRigActive(state);
    heroEl.style.pointerEvents = interactive ? "auto" : "none";
    heroEl.style.cursor = interactive ? "pointer" : "default";
  }, [state, heroRef]);

  return (
    <>
      <div
        ref={pondRef}
        className="pond sb-lake-front-layer"
        data-testid="r83-ending-pond"
        aria-hidden="true"
      >
        <img
          src="/assets/stages/stage_final_water_front.webp"
          alt=""
          width={1200}
          height={675}
          decoding="async"
          className="sb-lake-front-img"
          draggable={false}
        />
        <div className="sb-lake-waves-wrap">
          <svg
            ref={wavesRef}
            className="sb-lake-waves-svg"
            viewBox="0 0 500 180"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path className="sb-wave-line" d="M-40 22 Q20 15 80 22 T200 22 T320 22 T440 22 T560 22" stroke="rgba(255,253,246,0.72)" strokeWidth="2.4" />
            <path className="sb-wave-line" d="M-30 54 Q40 48 110 54 T250 54 T390 54 T530 54" stroke="rgba(86,136,162,0.34)" strokeWidth="1.8" />
            <path className="sb-wave-line" d="M-20 88 Q50 82 120 88 T260 88 T400 88 T540 88" stroke="rgba(255,253,246,0.58)" strokeWidth="2.0" />
            <path className="sb-wave-line" d="M-40 124 Q35 118 110 124 T260 124 T410 124 T560 124" stroke="rgba(78,124,150,0.28)" strokeWidth="1.7" />
            <path className="sb-wave-line" d="M-25 156 Q45 150 115 156 T255 156 T395 156 T535 156" stroke="rgba(255,253,246,0.46)" strokeWidth="1.8" />
          </svg>
        </div>
      </div>
      <div ref={fxRef} className="r83-ending-fx sb-ending-fx" aria-hidden="true" />
      {state.phase === "bicara" && state.bicaraSubPhase === "waiting-confirm" ? (
        <UnderstandRing
          momoRef={momoRef}
          bubbleRef={bubbleRef}
          hintRef={hintRef}
          onConfirm={() => dispatch({ type: "BICARA_CONFIRMED" })}
        />
      ) : null}
    </>
  );
}
