"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SketchbookStageLayer } from "./SketchbookStageLayer";
import { CloudBand } from "@/src/components/ui/SkyBackdrop";
import { ThinmanArt } from "@/src/components/ui/ThinmanArt";
import { WORLD_COPY, WORLD_LEVEL_COPY, normalizeWorldStage } from "@/src/domain/copy/world";
import type { LevelDefinition } from "@/src/domain/levels";
import { BubbleDialogueFooter } from "@/src/features/shared/BubbleDialogueFooter";
import { isGestureUi, useControlMode } from "@/src/features/shared/control-mode";
import { MomoStage, type MomoStageHandle } from "@/src/features/shared/MomoStage";
import { SpeechBubble, type SpeechBubbleHandle } from "@/src/features/shared/SpeechBubble";
import { SkipBar } from "@/src/features/shared/SkipBar";
import { ScreenFrame } from "@/src/features/shared/ScreenFrame";
import { getStageGeometry } from "@/src/game/stage-geometry";
import { HOLD_MS_DEFAULT, NuiProvider, NuiRing, useOptionalNui } from "@/src/nui";
import { useIntroTimeline } from "./useIntroTimeline";
import { elementRect, mapWorldMood, usePinnedRingPosition } from "./world-ui-helpers";
import "./world.css";

export interface WorldIntroOverlayProps {
  readonly level: LevelDefinition;
  readonly characterDisplayName?: string | null;
  readonly devTools?: boolean;
  readonly onReveal?: () => void;
  readonly onFinish: () => void;
}

function WorldIntroContent({
  level,
  characterDisplayName,
  devTools = false,
  onReveal,
  onFinish,
}: WorldIntroOverlayProps) {
  const nui = useOptionalNui();
  const controlMode = useControlMode();
  const gestureUi = isGestureUi(controlMode, Boolean(nui && (nui.getStatus().handAttached || nui.getStatus().simOn)));
  const stage = normalizeWorldStage(level.stage);
  const geometry = getStageGeometry(stage);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<HTMLDivElement | null>(null);
  const nearRef = useRef<HTMLDivElement | null>(null);
  const dimRef = useRef<HTMLDivElement | null>(null);
  const spotElRef = useRef<HTMLDivElement | null>(null);
  const chipRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const [tmScale, setTmScale] = useState(0.32);
  useEffect(() => {
    const el = worldRef.current;
    if (!el) return;
    const sync = () => {
      const h = el.getBoundingClientRect().height;
      if (h > 0) setTmScale(Math.max(24, (h * 44) / 450) / 230);
    };
    sync();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(sync);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener("resize", sync);
    return () => window.removeEventListener("resize", sync);
  }, []);
  const thinmanRef = useRef<HTMLDivElement | null>(null);
  const momoRef = useRef<MomoStageHandle | null>(null);
  const bubbleRef = useRef<SpeechBubbleHandle | null>(null);
  const ringHostRef = useRef<HTMLDivElement | null>(null);

  const intro = useIntroTimeline({
    stage,
    characterDisplayName,
    rootRef,
    cameraRef,
    nearRef,
    dimRef,
    spotElRef,
    chipRef,
    thinmanRef,
    momoRef,
    onReveal,
    onFinish,
  });

  const getThinmanRect = useCallback(() => elementRect(thinmanRef.current), []);
  const getBubbleRect = useCallback(() => bubbleRef.current?.rect() ?? null, []);
  usePinnedRingPosition(ringHostRef, {
    enabled: intro.ringVisible,
    side: "under",
    getAnchorRect: getBubbleRect,
    bubbleRef,
    anchorIsBubble: true,
  });

  return (
    <div
      ref={rootRef}
      className="level-intro"
      data-testid="r83-world-intro"
      data-phase={intro.phase}
      data-stage={stage}
    >
      <div ref={cameraRef} className="intro-camera">
        <div className="cam-screen sky-top" />
        <div className="cam-screen band">
          <CloudBand layer="far" />
        </div>
        <div className="cam-screen world-screen">
          <div className="stage" data-l={stage}>
            <div ref={worldRef} className="world">
              <SketchbookStageLayer
                stage={stage}
                paused={intro.phase === "rise" || intro.phase === "sky"}
              />
              <div className="actors">
                <div
                  ref={thinmanRef}
                  className="tm intro-thinman"
                  style={{
                    left: `${(geometry.spawn.x / 800) * 100}%`,
                    top: `${(geometry.spawn.y / 450) * 100}%`,
                    width: `${(13.5 / 4.9).toFixed(4)}%`,
                  }}
                >
                  <ThinmanArt scale={tmScale} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div ref={nearRef} className="intro-near">
        <CloudBand layer="near" />
      </div>
      <div ref={dimRef} className="intro-dim" data-testid="r83-intro-dim" aria-hidden="true"><div ref={spotElRef} className="intro-dim__spot" /></div>

      <div ref={chipRef} className="hud tr">
        <span className="k-chip" data-testid="r83-intro-title">
          {WORLD_LEVEL_COPY[stage].title}
        </span>
      </div>

      <MomoStage
        ref={momoRef}
        at="corner"
        from={{
          x: (typeof window !== "undefined" ? window.innerWidth : 1280) + 96,
          y: (typeof window !== "undefined" ? window.innerHeight : 720) * 0.24,
          s: 0.78,
          r: -24,
        }}
        expression={stage === 3 ? "Khawatir" : mapWorldMood(intro.mood)}
        fog={level.stage === 2 ? 0.22 : 0}
        flapKey={intro.flapKey}
        gazeTarget={getThinmanRect}
      />

      <SpeechBubble
        ref={bubbleRef}
        text={intro.bubbleText}
        visible={intro.bubbleVisible}
        anchor="side"
        momoRef={momoRef}
        className={[stage === 3 ? "is-smoked" : "", !intro.isFinalStep && !gestureUi ? "is-clickable-step" : ""].filter(Boolean).join(" ") || undefined}
        onClick={!intro.isFinalStep && !gestureUi ? intro.advanceStep : undefined}
        extra={
          <BubbleDialogueFooter
            stepIndex={intro.stepIndex}
            totalSteps={intro.totalSteps}
            isFinalStep={intro.isFinalStep}
            onNext={intro.advanceStep}
            testId="r83-intro-next"
          />
        }
      />

      {intro.ringVisible ? (
        <div ref={ringHostRef} className="r83-ring-pinned">
          <NuiRing
            label={WORLD_COPY.intro.understandRingLabel}
            ctaIcon="check"
            holdMs={HOLD_MS_DEFAULT}
            mode="any"
            testId="r83-intro-understand"
            onFire={intro.triggerRise}
          />
        </div>
      ) : null}

      <div
        className="r83-hint"
        role="note"
        style={{
          opacity: intro.phase !== "rise" && intro.phase !== "sky" ? 1 : 0,
          transition: "opacity 0.28s ease",
          pointerEvents: intro.phase !== "rise" && intro.phase !== "sky" ? "auto" : "none",
        }}
      >
        {gestureUi ? WORLD_COPY.intro.hint : "Klik tombol untuk lanjut"}
      </div>

      <SkipBar
        visible={devTools}
        align="right"
        label={WORLD_COPY.intro.sceneLabel(stage)}
        buttonTestId="r83-intro-skip"
        onSkip={intro.skip}
      />
    </div>
  );
}

/**
 * Intro dunia r8.3 (port `intro.js`): panggung gelap + spotlight bergerak per topik,
 * lalu mengangkat kamera melalui awan ke langit setelah ring "Aku mengerti".
 */
export function WorldIntroOverlay(props: WorldIntroOverlayProps) {
  const existingNui = useOptionalNui();
  const inner = (
    <ScreenFrame variant="page" testId="r83-intro-frame">
      <WorldIntroContent {...props} />
    </ScreenFrame>
  );
  return existingNui ? inner : <NuiProvider devTools={Boolean(props.devTools)}>{inner}</NuiProvider>;
}
