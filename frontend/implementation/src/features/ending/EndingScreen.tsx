"use client";

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import gsap from "gsap";
import type { CenterOfPageProps } from "@/src/features/shared/screen-types";
import { ENDING_COPY, ENDING_AI_TALK_LINES, ENDING_FINISH_LINES } from "@/src/domain/copy/ending";
import { BubbleDialogueFooter } from "@/src/features/shared/BubbleDialogueFooter";
import { useControlMode } from "@/src/features/shared/control-mode";
import { MomoStage, type MomoStageHandle } from "@/src/features/shared/MomoStage";
import { SpeechBubble, type SpeechBubbleHandle } from "@/src/features/shared/SpeechBubble";
import { SkipBar } from "@/src/features/shared/SkipBar";
import { ScreenFrame } from "@/src/features/shared/ScreenFrame";
import type { EndingTarget } from "@/src/features/shared/bubble-placement";
import { HandLegend, NuiProvider, useOptionalNui } from "@/src/nui";
import { BackToCoverRing } from "./BackToCoverRing";
import { BookCloseCurlOverlay, type BookCloseCurlHandle } from "./BookCloseCurlOverlay";
import { CenterArt } from "./CenterArt";
import { ParachuteScene } from "./ParachuteScene";
import { PondScene } from "./PondScene";
import { RecapChat } from "./RecapChat";
import { worldPercentW } from "./end-camera";
import { getEndingDisplay } from "./ending-display";
import {
  createInitialEndingState,
  endingReducer,
  sortRecapsByLevel,
  type EndingPhase,
} from "./ending-machine";
import "./ending.css";

export interface EndingScreenProps extends CenterOfPageProps {
  /** Nama siswa opsional dari sesi sampul. */
  readonly studentName?: string;
  /** Fase awal opsional (untuk pengujian & capture paritas). */
  readonly initialPhase?: EndingPhase;
  /** Aktifkan alat dev NUI (default false). */
  readonly devTools?: boolean;
}

/** Label adegan persis `sandbox-r8.3` (`shared/end/end.js`). */
const ENDING_SKIP_LABELS: Record<EndingPhase, string> = {
  payung: "Terjun payung",
  kolam: "Kolam tinta",
  bicara: "Penjelasan Momo",
  rekap: "Rekap",
  akhir: "Akhir",
};

function EndingScreenContent({ recaps, onChoose, initialPhase = "payung", devTools = false }: EndingScreenProps) {
  const sortedRecaps = useMemo(() => sortRecapsByLevel(recaps), [recaps]);
  const [state, dispatch] = useReducer(
    endingReducer,
    { recapCount: sortedRecaps.length, initialPhase },
    createInitialEndingState,
  );
  const [payungLineStep, setPayungLineStep] = useState<0 | 1 | 2>(0);
  const [pokeShock, setPokeShock] = useState(false);
  const [momoFlapKey, setMomoFlapKey] = useState(0);
  const [isClosingBook, setIsClosingBook] = useState(false);
  const [isCurlActive, setIsCurlActive] = useState(false);
  const [diveAlive, setDiveAlive] = useState(false);
  const [diveMood, setDiveMood] = useState<"Kaget" | "Semangat" | null>(null);

  const appRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const camRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLDivElement | null>(null);
  const heroArtRef = useRef<HTMLDivElement | null>(null);
  const momoRef = useRef<MomoStageHandle | null>(null);
  const bubbleRef = useRef<SpeechBubbleHandle | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const closeCurlRef = useRef<BookCloseCurlHandle | null>(null);
  const pokeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pokeTweenRef = useRef<gsap.core.Tween | null>(null);
  const closeTlRef = useRef<gsap.core.Timeline | null>(null);
  const chooseSentRef = useRef(false);

  useEffect(() => {
    dispatch({ type: "SYNC_RECAP_COUNT", recapCount: sortedRecaps.length });
  }, [sortedRecaps.length]);

  useEffect(() => {
    if (state.phase === "payung") {
      setDiveAlive(false);
      setDiveMood(null);
      if (state.payungSubPhase === "falling") setPayungLineStep(0);
    } else if (state.phase !== "kolam" && diveMood !== null) {
      setDiveMood(null);
    }
  }, [state.phase, state.payungSubPhase, diveMood]);

  // Manual advance only (no auto-pass timer) for Ending `akhir` lines.

  useEffect(() => () => {
    if (pokeTimerRef.current) clearTimeout(pokeTimerRef.current);
    pokeTweenRef.current?.kill();
    pokeTweenRef.current = null;
    closeTlRef.current?.kill();
    closeTlRef.current = null;
  }, []);

  const readEndingTarget = useCallback((): EndingTarget | null => {
    const r = heroRef.current?.getBoundingClientRect();
    return r && r.height > 0 ? { right: r.right, top: r.top, height: r.height } : null;
  }, []);

  const readHeroGazeRect = useCallback(() => {
    const r = heroRef.current?.getBoundingClientRect();
    return r && r.width > 0 && r.height > 0
      ? { left: r.left, top: r.top, width: r.width, height: r.height }
      : null;
  }, []);

  const handleThinmanPoke = useCallback(() => {
    if (pokeTimerRef.current) return;
    setPokeShock(true);
    const momo = momoRef.current;
    if (momo) {
      const baseY = momo.pose().y;
      const proxy = { y: baseY };
      pokeTweenRef.current?.kill();
      pokeTweenRef.current = gsap.to(proxy, {
        y: baseY - 12,
        duration: 0.35,
        yoyo: true,
        repeat: 1,
        ease: "sine.inOut",
        onUpdate: () => {
          const cur = momoRef.current?.pose();
          if (cur) momoRef.current?.setPose({ ...cur, y: proxy.y });
        },
        onComplete: () => {
          pokeTweenRef.current = null;
        },
      });
    }
    pokeTimerRef.current = setTimeout(() => { setPokeShock(false); pokeTimerRef.current = null; }, 900);
  }, []);

  const handleConfirmBack = useCallback(() => {
    if (chooseSentRef.current) return;
    chooseSentRef.current = true;
    dispatch({ type: "AKHIR_CONFIRMED" });

    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      onChoose("finish");
      return;
    }

    pokeTweenRef.current?.kill();
    pokeTweenRef.current = null;
    setMomoFlapKey((k) => k + 1);
    setIsClosingBook(true);

    const vw = typeof window !== "undefined" ? window.innerWidth || 1280 : 1280;
    const momo = momoRef.current;
    const momoEl = momo?.element() ?? null;
    const bubbleEl = appRef.current?.querySelector<HTMLElement>(".r83-bubble") ?? null;

    closeTlRef.current?.kill();
    const flyTl = gsap.timeline({
      onComplete: () => {
        setIsCurlActive(true);
        closeCurlRef.current?.applyProgress(0);
        const prog = { p: 0 };
        const curlTl = gsap.timeline({
          onComplete: () => {
            if (momoEl) gsap.set(momoEl, { clearProps: "opacity" });
            if (bubbleEl) gsap.set(bubbleEl, { clearProps: "opacity,y" });
            onChoose("finish");
          },
        });
        curlTl.to(prog, {
          p: 1,
          duration: 1.28,
          ease: "power2.inOut",
          onUpdate: () => closeCurlRef.current?.applyProgress(prog.p),
        });
        closeTlRef.current = curlTl;
      },
    });

    if (bubbleEl) {
      flyTl.to(bubbleEl, { opacity: 0, y: -12, duration: 0.28, ease: "power2.in" }, 0);
    }
    if (momo) {
      const p = momo.pose();
      const proxy = { x: p.x, y: p.y, r: p.r, s: p.s };
      flyTl.to(
        proxy,
        {
          x: p.x + Math.round(vw * 0.55) + 180,
          y: p.y - 84,
          r: 14,
          s: p.s * 0.94,
          duration: 0.68,
          ease: "power2.in",
          onUpdate: () => {
            momoRef.current?.setPose({
              x: proxy.x,
              y: proxy.y,
              r: proxy.r,
              s: proxy.s,
            });
          },
        },
        0.06,
      );
    }
    if (momoEl) {
      flyTl.to(momoEl, { opacity: 0, duration: 0.22, ease: "power1.in" }, 0.5);
    }
    closeTlRef.current = flyTl;
  }, [onChoose]);

  /** "Lewati" (paritas `end.js`): satu adegan per tekanan; di "Akhir" ucapan dulu, baru kembali ke sampul. */
  const handleEndingSkip = useCallback(() => {
    if (state.phase === "payung") dispatch({ type: "PAYUNG_DONE" });
    else if (state.phase === "kolam") dispatch({ type: "RESET", initialPhase: "bicara" });
    else if (state.phase === "bicara") dispatch({ type: "RESET", initialPhase: "rekap" });
    else if (state.phase === "rekap") dispatch({ type: "RESET", initialPhase: "akhir" });
    else if (state.akhirSubPhase === "speaking") {
      for (let i = state.finishLineIndex; i < ENDING_FINISH_LINES.length; i++) dispatch({ type: "AKHIR_NEXT_LINE" });
    } else handleConfirmBack();
  }, [state.phase, state.akhirSubPhase, state.finishLineIndex, handleConfirmBack]);

  const controlMode = useControlMode();
  const camGestureUi = controlMode === "cam";
  const display = getEndingDisplay(state, sortedRecaps, payungLineStep, controlMode);
  const effectiveAlive = state.thinmanAlive || diveAlive;
  const activeMomoExpression = pokeShock
    ? "Kaget"
    : isClosingBook
      ? "Senang"
      : diveMood ?? display.momoExpression;
  const gazeActive =
    (state.phase === "bicara" && state.bicaraSubPhase !== "walking-to-spot") ||
    state.phase === "rekap" ||
    state.phase === "akhir";

  return (
    <ScreenFrame variant="page" testId="r83-ending-screen" ariaLabel={ENDING_COPY.screenTitle}>
      <div ref={appRef} id="app" className="r83-ending-app" data-phase={state.phase} data-testid="r83-ending-app">
        <div id="scene">
          <div className="sc">
            <div className="stage" data-l="4">
              <div className="cam" ref={camRef}>
                <div className="world" ref={worldRef}>
                  <CenterArt />
                  <div className="actors">
                    <div
                      ref={heroRef}
                      className={`tm${effectiveAlive ? " alive is-alive" : ""}`}
                      style={{ width: `${worldPercentW(13.5)}%` }}
                      data-testid="r83-ending-thinman"
                      data-alive={effectiveAlive ? "true" : "false"}
                      aria-label={ENDING_COPY.thinmanAriaLabel}
                    >
                      <div className="tm-art" ref={heroArtRef} />
                    </div>
                    {state.phase === "payung" ? (
                      <ParachuteScene
                        worldRef={worldRef}
                        camRef={camRef}
                        heroRef={heroRef}
                        artRef={heroArtRef}
                        momoRef={momoRef}
                        onLineStep={setPayungLineStep}
                        onTouchdown={() => dispatch({ type: "PAYUNG_TOUCHDOWN" })}
                        onLanded={() => dispatch({ type: "PAYUNG_DONE" })}
                      />
                    ) : (
                      <PondScene
                        state={state}
                        dispatch={dispatch}
                        worldRef={worldRef}
                        camRef={camRef}
                        heroRef={heroRef}
                        artRef={heroArtRef}
                        momoRef={momoRef}
                        bubbleRef={bubbleRef}
                        hintRef={hintRef}
                        onThinmanPoke={handleThinmanPoke}
                        onDiveSplash={() => setMomoFlapKey((k) => k + 1)}
                        onDiveAlive={() => {
                          setDiveAlive(true);
                          setDiveMood("Kaget");
                        }}
                        onDiveCelebrate={() => {
                          setDiveMood("Semangat");
                          setMomoFlapKey((k) => k + 1);
                        }}
                      />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <MomoStage
          ref={momoRef}
          at={display.momoAnchor}
          expression={activeMomoExpression}
          flapKey={momoFlapKey}
          gazeTarget={gazeActive ? readHeroGazeRect : undefined}
          endingTarget={readEndingTarget}
        />

        <SpeechBubble
          ref={bubbleRef}
          text={display.bubbleText}
          visible={display.bubbleVisible}
          anchor={display.momoAnchor}
          momoRef={momoRef}
          className={
            !camGestureUi &&
            ((state.phase === "payung" && state.payungSubPhase === "landed") ||
              (state.phase === "bicara" && state.bicaraSubPhase === "speaking") ||
              (state.phase === "akhir" && state.akhirSubPhase === "speaking"))
              ? "is-clickable-step"
              : undefined
          }
          onClick={
            camGestureUi
              ? undefined
              : state.phase === "payung" && state.payungSubPhase === "landed"
                ? () => {
                    if (payungLineStep >= 2) dispatch({ type: "PAYUNG_DONE" });
                    else setPayungLineStep(2);
                  }
                : state.phase === "bicara" && state.bicaraSubPhase === "speaking"
                  ? () => dispatch({ type: "BICARA_NEXT_LINE" })
                  : state.phase === "akhir" && state.akhirSubPhase === "speaking"
                    ? () => dispatch({ type: "AKHIR_NEXT_LINE" })
                    : undefined
          }
        >
          {state.phase === "payung" && state.payungSubPhase === "landed" ? (
            <BubbleDialogueFooter
              stepIndex={payungLineStep >= 2 ? 1 : 0}
              totalSteps={ENDING_COPY.payung.landedLines.length}
              isFinalStep={false}
              onNext={() => {
                if (payungLineStep >= 2) dispatch({ type: "PAYUNG_DONE" });
                else setPayungLineStep(2);
              }}
              testId="r83-ending-payung-next"
            />
          ) : state.phase === "bicara" && state.bicaraSubPhase === "speaking" ? (
            <BubbleDialogueFooter
              stepIndex={state.talkLineIndex}
              totalSteps={ENDING_AI_TALK_LINES.length}
              isFinalStep={false}
              onNext={() => dispatch({ type: "BICARA_NEXT_LINE" })}
              testId="r83-ending-talk-next"
            />
          ) : state.phase === "rekap" ? (
            <RecapChat
              recaps={sortedRecaps}
              subPhase={state.rekapSubPhase}
              revealedCount={state.revealedRecapCount}
              onIntroDone={() => dispatch({ type: "REKAP_INTRO_DONE" })}
              onItemLanded={() => dispatch({ type: "REKAP_ITEM_LANDED" })}
              onFlyDone={() => dispatch({ type: "REKAP_FLY_DONE" })}
              onCountsDone={() => dispatch({ type: "REKAP_COUNTS_DONE" })}
              onConfirmNext={() => dispatch({ type: "REKAP_CONFIRMED" })}
            />
          ) : state.phase === "akhir" && state.akhirSubPhase === "speaking" ? (
            <BubbleDialogueFooter
              stepIndex={state.finishLineIndex}
              totalSteps={ENDING_FINISH_LINES.length}
              isFinalStep={false}
              onNext={() => dispatch({ type: "AKHIR_NEXT_LINE" })}
              testId="r83-ending-finish-next"
            />
          ) : state.phase === "akhir" && state.akhirSubPhase === "waiting-back" ? (
            <BackToCoverRing onConfirm={handleConfirmBack} disabled={state.completed} />
          ) : null}
        </SpeechBubble>

        <div
          ref={hintRef}
          className={`r83-hint${display.hintTopRight ? " top tr" : ""}`}
          role="note"
          data-testid="r83-ending-hint"
          style={{ opacity: display.hintText ? 1 : 0 }}
        >
          {display.hintText}
        </div>
      </div>
      <HandLegend />
      <BookCloseCurlOverlay ref={closeCurlRef} active={isCurlActive} />
      <SkipBar visible={devTools} align="right" label={ENDING_SKIP_LABELS[state.phase]} onSkip={handleEndingSkip} />
    </ScreenFrame>
  );
}

/** Akar komposisi Penutup r8.3 (drop-in pengganti `CenterOfPage`). */
export function EndingScreen(props: EndingScreenProps) {
  const existingNui = useOptionalNui();
  if (existingNui) {
    return <EndingScreenContent {...props} />;
  }
  return (
    <NuiProvider devTools={props.devTools ?? false}>
      <EndingScreenContent {...props} />
    </NuiProvider>
  );
}
