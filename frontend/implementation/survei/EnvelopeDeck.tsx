"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
} from "react";
import gsap from "gsap";
import {
  SURVEY_PARTS,
  getMissingQuestionsForPart,
  isQuestionAnswered,
  isQuestionShown,
  type SurveyAnswers,
} from "./questions";

export type EnvelopePhase =
  | "momo-intro"
  | "transitioning"
  | "closed"
  | "opening"
  | "ready-01"
  | "expanded"
  | "returning"
  | "slurping"
  | "finale"
  | "goodbye";

export interface PeelState {
  p: number;
  angle: number;
  flyX: number;
  flyY: number;
}

export interface EnvelopeElements {
  envAsm: HTMLDivElement | null;
  envBody3d: HTMLDivElement | null;
  envFlap: HTMLDivElement | null;
  envShadow: HTMLDivElement | null;
  stickerStage: HTMLDivElement | null;
  envSeal: HTMLButtonElement | null;
  cards: (HTMLButtonElement | null)[];
  applyStickerPeel: (p: number) => void;
  setPeelAngle: (deg: number) => void;
  getPeelState: () => PeelState;
}

export interface EnvelopeDeckProps {
  answers: SurveyAnswers;
  phase: EnvelopePhase;
  isDocked: boolean;
  activeCard: number;
  reducedMotion: boolean;
  onRequestOpen: () => void;
  onCardClick: (index: number) => void;
  onDockedClick: () => void;
}

export const SPOTLIGHT_01_SLOTS = [
  { x: -24, y: -138, rotation: -3, scale: 1.04 },
  { x: 24, y: -100, rotation: 3, scale: 0.92 },
  { x: 58, y: -94, rotation: 7, scale: 0.9 },
  { x: 90, y: -88, rotation: 11, scale: 0.88 },
] as const;

export const PEEK_FAN_SLOTS = [
  { x: -102, y: -152, rotation: -12, scale: 0.98 },
  { x: -34, y: -168, rotation: -4, scale: 0.98 },
  { x: 34, y: -168, rotation: 4, scale: 0.98 },
  { x: 102, y: -152, rotation: 12, scale: 0.98 },
] as const;

export const DOCK_3_SLOTS = [
  { x: -54, y: -68, rotation: -8, scale: 0.88 },
  { x: 0, y: -76, rotation: 0, scale: 0.88 },
  { x: 54, y: -68, rotation: 8, scale: 0.88 },
] as const;

export const EnvelopeDeck = forwardRef<EnvelopeElements, EnvelopeDeckProps>(
  function EnvelopeDeck(
    {
      answers,
      phase,
      isDocked,
      activeCard,
      reducedMotion,
      onRequestOpen,
      onCardClick,
      onDockedClick,
    },
    ref,
  ) {
    const uid = useId().replace(/:/g, "");
    const flapGradId = `su-flap-grad-${uid}`;
    const leftFoldId = `su-left-fold-${uid}`;
    const rightFoldId = `su-right-fold-${uid}`;
    const bottomFoldId = `su-bottom-fold-${uid}`;
    const sealMaskId = `su-seal-mask-${uid}`;

    const envAsmRef = useRef<HTMLDivElement>(null);
    const envBody3dRef = useRef<HTMLDivElement>(null);
    const envFlapRef = useRef<HTMLDivElement>(null);
    const envShadowRef = useRef<HTMLDivElement>(null);
    const stickerStageRef = useRef<HTMLDivElement>(null);
    const envSealRef = useRef<HTMLButtonElement>(null);
    const peelAxisRef = useRef<HTMLDivElement>(null);
    const frontClipRef = useRef<HTMLDivElement>(null);
    const frontRef = useRef<HTMLDivElement>(null);
    const curlClipRef = useRef<HTMLDivElement>(null);
    const curlBackRef = useRef<HTMLDivElement>(null);
    const cardRefs = useRef<(HTMLButtonElement | null)[]>([null, null, null, null]);

    const peelRef = useRef<PeelState>({ p: 0, angle: 38, flyX: 74, flyY: -26 });
    const dragRef = useRef<{
      sx: number;
      sy: number;
      dragged: boolean;
      dx: number;
      dy: number;
    } | null>(null);

    const setPeelAngle = useCallback((deg: number) => {
      peelRef.current.angle = deg;
      if (peelAxisRef.current) {
        peelAxisRef.current.style.transform = `rotate(${deg.toFixed(1)}deg)`;
      }
      if (frontRef.current) {
        frontRef.current.style.transform = `rotate(${(-deg).toFixed(1)}deg)`;
      }
    }, []);

    const applyStickerPeel = useCallback((p: number) => {
      const t = Math.max(0, Math.min(1, p));
      peelRef.current.p = t;
      const pct = (t * 100).toFixed(2);
      const remain = ((1 - t) * 100).toFixed(2);
      if (frontClipRef.current) {
        frontClipRef.current.style.clipPath = `inset(0 ${pct}% 0 0)`;
        frontClipRef.current.style.opacity = t >= 0.98 ? "0" : "1";
      }
      if (curlClipRef.current && curlBackRef.current) {
        if (t > 0.01 && t < 0.99) {
          const fadeOut = t > 0.8 ? Math.max(0, 1 - (t - 0.8) / 0.19) : 1;
          curlClipRef.current.style.opacity = String(fadeOut);
          const shiftPx = (1 - 1.68 * t) * 72;
          curlClipRef.current.style.transform = `translateX(${shiftPx.toFixed(1)}px) scaleX(-1)`;
          curlBackRef.current.style.clipPath = `inset(0 0 0 ${remain}%)`;
        } else {
          curlClipRef.current.style.opacity = "0";
        }
      }
    }, []);

    useImperativeHandle(
      ref,
      () => ({
        envAsm: envAsmRef.current,
        envBody3d: envBody3dRef.current,
        envFlap: envFlapRef.current,
        envShadow: envShadowRef.current,
        stickerStage: stickerStageRef.current,
        envSeal: envSealRef.current,
        cards: cardRefs.current,
        applyStickerPeel,
        setPeelAngle,
        getPeelState: () => peelRef.current,
      }),
      [applyStickerPeel, setPeelAngle],
    );

    // Subtle pointer tilt on Card 01 when waiting in ready-01 state.
    const handleCardEnter = (idx: number) => {
      if (reducedMotion || phase !== "ready-01" || idx !== 0) return;
      const el = cardRefs.current[0];
      if (!el) return;
      gsap.to(el, {
        y: SPOTLIGHT_01_SLOTS[0].y - 16,
        scale: 1.08,
        duration: 0.28,
        ease: "back.out(1.6)",
      });
    };

    const handleCardLeave = (idx: number) => {
      if (reducedMotion || phase !== "ready-01" || idx !== 0) return;
      const el = cardRefs.current[0];
      if (!el) return;
      gsap.to(el, {
        y: SPOTLIGHT_01_SLOTS[0].y,
        scale: SPOTLIGHT_01_SLOTS[0].scale,
        duration: 0.3,
        ease: "power2.out",
      });
    };

    // Omnidirectional orange sticker peel interaction (proto:2939-3037).
    const handleSealHover = (on: boolean) => {
      if (phase !== "closed" || dragRef.current || reducedMotion) return;
      if (!envSealRef.current) return;
      gsap.to(envSealRef.current, {
        scale: on ? 1.07 : 1,
        rotation: on ? -5 : 0,
        duration: 0.26,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    const handleSealPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
      if (phase !== "closed") return;
      e.stopPropagation();
      e.currentTarget.setPointerCapture?.(e.pointerId);
      gsap.killTweensOf(peelRef.current);
      dragRef.current = {
        sx: e.clientX,
        sy: e.clientY,
        dragged: false,
        dx: -1,
        dy: -0.78,
      };
    };

    const handleSealPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = dragRef.current;
      if (!drag || phase !== "closed") return;
      const dx = e.clientX - drag.sx;
      const dy = e.clientY - drag.sy;
      const dist = Math.hypot(dx, dy);
      if (dist > 8) {
        drag.dragged = true;
        drag.dx = dx;
        drag.dy = dy;
        const deg = (Math.atan2(dy, dx) * 180) / Math.PI + 180;
        setPeelAngle(deg);
        const nextP = Math.max(0.02, Math.min(0.92, (dist - 8) / 108));
        applyStickerPeel(nextP);
        if (nextP >= 0.74) {
          const ux = dx / dist;
          const uy = dy / dist;
          peelRef.current.flyX = Math.round(ux * 110);
          peelRef.current.flyY = Math.round(uy * 90);
          dragRef.current = null;
          onRequestOpen();
        }
      }
    };

    const finishSealDrag = (e: React.PointerEvent<HTMLButtonElement>) => {
      const drag = dragRef.current;
      if (!drag || phase !== "closed") return;
      dragRef.current = null;
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      if (!drag.dragged) {
        setPeelAngle(38);
        peelRef.current.p = 0;
        peelRef.current.flyX = 74;
        peelRef.current.flyY = -26;
        onRequestOpen();
      } else if (peelRef.current.p >= 0.34) {
        const dist = Math.max(1, Math.hypot(drag.dx, drag.dy));
        peelRef.current.flyX = Math.round((drag.dx / dist) * 110);
        peelRef.current.flyY = Math.round((drag.dy / dist) * 90);
        onRequestOpen();
      } else if (reducedMotion) {
        applyStickerPeel(0);
      } else {
        gsap.to(peelRef.current, {
          p: 0,
          duration: 0.36,
          ease: "elastic.out(1, 0.5)",
          onUpdate: () => applyStickerPeel(peelRef.current.p),
        });
      }
    };

    const handleSealKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (phase !== "closed") return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setPeelAngle(38);
        peelRef.current.p = 0;
        peelRef.current.flyX = 74;
        peelRef.current.flyY = -26;
        onRequestOpen();
      }
    };

    // Clean up any in-flight peel tween on unmount.
    useEffect(() => {
      const peelState = peelRef.current;
      return () => {
        gsap.killTweensOf(peelState);
      };
    }, []);

    // Determine whether Card 00 is completed so returning users can pick any card freely.
    const card0Done = getMissingQuestionsForPart(0, answers).length === 0;
    const isWaiting = phase === "momo-intro" || phase === "transitioning";
    const cardsArePickable = phase === "ready-01" || phase === "expanded";

    // Render order matches proto: 3, 2, 1, 0 so Card 01 sits visually on top.
    const renderOrder = [3, 2, 1, 0];

    return (
      <div
        ref={envAsmRef}
        className={`su-env-assembly${isWaiting ? " is-waiting" : ""}${isDocked ? " is-docked" : ""}`}
        aria-label={isDocked ? "Amplop survei — klik untuk kembali" : "Amplop survei"}
      >
        <div ref={envShadowRef} className="su-env-shadow" aria-hidden="true" />

        <div
          ref={envBody3dRef}
          className="su-env-body-3d"
          onClick={() => {
            if (phase === "expanded") onDockedClick();
          }}
        >
          <div className="su-env-back-wall" aria-hidden="true">
            <div className="su-env-inner-lining" />
          </div>

          <div ref={envFlapRef} className="su-env-flap-hinge" aria-hidden="true">
            <svg
              className="su-env-flap-outer"
              viewBox="0 0 400 152"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id={flapGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f2e8ce" />
                  <stop offset="100%" stopColor="#e3d4b0" />
                </linearGradient>
              </defs>
              <path
                d="M0,0 L400,0 L214,138 Q200,148 186,138 Z"
                fill={`url(#${flapGradId})`}
              />
            </svg>
            <svg
              className="su-env-flap-inner"
              viewBox="0 0 400 152"
              preserveAspectRatio="none"
            >
              <path d="M0,152 L400,152 L214,14 Q200,4 186,14 Z" fill="#e5d7b5" />
              <path d="M12,146 L388,146 L209,22 Q200,16 191,22 Z" fill="#d9e5be" />
            </svg>
          </div>

          <div className="su-deck-slot" aria-label="Daftar 4 kartu survei">
            {renderOrder.map((idx) => {
              const part = SURVEY_PARTS[idx]!;
              const shown = part.questions.filter((q) => isQuestionShown(q, answers));
              const required = shown.filter((q) => q.required);
              const doneCount = required.filter((q) =>
                isQuestionAnswered(q, answers),
              ).length;
              const missing = getMissingQuestionsForPart(idx, answers).length;
              const isComplete = missing === 0 && required.length > 0;
              const isLocked = phase === "ready-01" && idx > 0 && !card0Done;
              const isActiveHidden = phase === "expanded" && idx === activeCard;
              const isPickable = cardsArePickable && !isActiveHidden;
              const numLabel = String(idx + 1).padStart(2, "0");
              const statusText = isComplete
                ? "Selesai"
                : doneCount > 0
                  ? `${doneCount}/${required.length}`
                  : `${required.length} soal`;

              return (
                <button
                  key={part.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  type="button"
                  className={`su-idx-card${isPickable ? " is-pickable" : ""}${isLocked ? " is-locked" : ""}${isComplete ? " is-complete" : ""}`}
                  data-card={idx}
                  tabIndex={isPickable ? 0 : -1}
                  aria-hidden={!isPickable}
                  onMouseEnter={() => handleCardEnter(idx)}
                  onMouseLeave={() => handleCardLeave(idx)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onCardClick(idx);
                  }}
                  aria-label={`Kartu ${idx + 1}: ${part.deckTitle}. ${statusText}.`}
                >
                  <div>
                    <div className="su-idx-card-top">
                      <span className="su-idx-card-num">{numLabel}</span>
                      <span
                        className={`su-idx-card-dot${isComplete ? " is-done" : ""}`}
                        aria-hidden="true"
                      >
                        {isComplete ? "✓" : ""}
                      </span>
                    </div>
                    <div className="su-idx-card-title">{part.deckTitle}</div>
                  </div>
                  <div className="su-idx-card-foot">
                    <div className="su-idx-card-lines" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </div>
                    <span
                      className={`su-idx-card-badge${isComplete ? " is-complete" : ""}`}
                    >
                      {statusText}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <svg
            className="su-env-pocket-svg"
            viewBox="0 0 400 256"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={leftFoldId} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ecdfc1" />
                <stop offset="100%" stopColor="#dfd0aa" />
              </linearGradient>
              <linearGradient id={rightFoldId} x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e8dab9" />
                <stop offset="100%" stopColor="#dacaa2" />
              </linearGradient>
              <linearGradient id={bottomFoldId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#efe3c6" />
                <stop offset="100%" stopColor="#dfd0aa" />
              </linearGradient>
            </defs>
            <path d="M0,0 L190,136 L0,256 Z" fill={`url(#${leftFoldId})`} />
            <path d="M400,0 L210,136 L400,256 Z" fill={`url(#${rightFoldId})`} />
            <path
              d="M0,253 L186,123 Q200,113 214,123 L400,253 Z"
              fill="rgba(55,38,12,0.10)"
            />
            <path
              d="M0,256 L186,126 Q200,116 214,126 L400,256 Z"
              fill={`url(#${bottomFoldId})`}
            />
            <path
              d="M6,252 L186,127 Q200,117 214,127 L394,252"
              fill="none"
              stroke="rgba(255,255,255,0.42)"
              strokeWidth="1.5"
            />
          </svg>

          {/* Omnidirectional peelable circular orange .su-logo--new seal (proto:524, 1277) */}
          <div ref={stickerStageRef} className="su-sticker-stage">
            <button
              ref={envSealRef}
              type="button"
              id="env-seal"
              className="su-sticker-hit"
              aria-label="Kelupas stiker oranye untuk membuka amplop"
              aria-expanded={phase === "ready-01" || phase === "expanded"}
              onPointerEnter={() => handleSealHover(true)}
              onPointerLeave={() => handleSealHover(false)}
              onPointerDown={handleSealPointerDown}
              onPointerMove={handleSealPointerMove}
              onPointerUp={finishSealDrag}
              onPointerCancel={finishSealDrag}
              onKeyDown={handleSealKeyDown}
            >
              <div ref={peelAxisRef} className="su-sticker-peel-axis">
                <div ref={frontClipRef} className="su-sticker-front-clip">
                  <div ref={frontRef} className="su-sticker-front">
                    <svg
                      className="su-logo su-logo--new"
                      viewBox="-4 -4 470 596"
                      role="img"
                      aria-label="Sketchbook Universe"
                    >
                      <mask
                        id={sealMaskId}
                        maskUnits="userSpaceOnUse"
                        x="-4"
                        y="-4"
                        width="470"
                        height="596"
                      >
                        <path
                          d="M0 224C0 100.288 100.288 0 224 0H238C361.712 0 462 100.288 462 224V540C462 566.51 440.51 588 414 588H48C21.4903 588 0 566.51 0 540V224Z"
                          fill="#ffffff"
                        />
                        <path
                          d="M0 224C0 100.288 100.288 0 224 0H238C361.712 0 462 100.288 462 224V540C462 566.51 440.51 588 414 588H48C21.4903 588 0 566.51 0 540V224Z"
                          fill="#000000"
                          transform="translate(231 294) scale(.94 .953) translate(-231 -294)"
                        />
                        <path
                          d="M100.271 356.012C107.72 341.453 130.997 319.61 143.218 307.366C158.438 292.047 173.835 276.906 189.407 261.946C196.499 255.145 203.655 248.412 210.874 241.748C215.23 237.717 219.669 233.146 224.631 229.863C226.481 228.636 229.548 226.687 231.836 227.308C243.23 230.404 334.649 323.085 348.052 338.222C352.969 343.777 357.541 349.434 361.149 355.934C366.607 356.089 382.337 355.072 380.595 363.764C377.184 380.776 369.167 406.612 357.861 420.095C309.38 421.67 271.039 434.385 237.162 470.55C235.395 472.441 233.603 474.311 231.802 476.167L231.197 477.014C231.005 476.93 230.478 476.733 230.365 476.605C226.663 473.391 222.8 468.118 219.152 464.544C186.986 433.01 147.142 421.075 103.367 420.021C92.6344 406.354 84.2894 380.849 80.8248 363.808C79.0579 355.115 94.8242 356.167 100.271 356.012Z"
                          fill="#ffffff"
                        />
                        <path
                          d="M361.15 355.934C366.608 356.089 382.338 355.072 380.596 363.764C377.185 380.776 369.167 406.612 357.862 420.096C309.381 421.67 271.04 434.385 237.163 470.55C235.396 472.441 233.604 474.311 231.803 476.167C244.964 414.122 296.324 360.845 361.15 355.934Z"
                          fill="#ffffff"
                          stroke="#000000"
                          strokeWidth="19"
                          strokeLinejoin="round"
                          paintOrder="stroke"
                        />
                        <path
                          d="M100.271 356.012C157.738 360.022 200.709 399.648 222.037 451.503C225.088 458.921 228.78 468.783 230.365 476.605C226.663 473.391 222.8 468.118 219.152 464.544C186.986 433.01 147.142 421.075 103.367 420.021C92.6344 406.354 84.2894 380.849 80.8248 363.808C79.0579 355.115 94.8242 356.167 100.271 356.012Z"
                          fill="#ffffff"
                          stroke="#000000"
                          strokeWidth="19"
                          strokeLinejoin="round"
                          paintOrder="stroke"
                        />
                        <path
                          d="M228.673 253.14C236.617 252.324 249.743 270.5 255.881 275.762C260.04 279.332 257.057 282.998 253.765 286.033C247.1 292.169 239.767 301.536 232.3 306.569C231.818 306.656 231.36 306.701 230.868 306.671C226.601 306.403 210.275 288.928 206.476 284.586C205.15 283.071 203.576 281.171 203.727 279.061C205.583 274.98 224.671 255.943 228.673 253.14Z"
                          fill="#000000"
                        />
                        <path
                          d="M213.236 381.954C208.093 376.099 199.908 356.651 208.674 354.735C215.17 353.314 249.861 353.088 255.275 355.571C260.841 361.151 253.247 376.245 249.137 381.153C239.397 391.717 225.409 393.249 214.583 383.268C214.122 382.842 213.673 382.404 213.236 381.954Z"
                          fill="#000000"
                          transform="translate(231 372) scale(1.2) translate(-231 -372)"
                        />
                        <path
                          d="M277.753 318.151C292.784 316.834 295.398 342.617 282.148 349.559C267.019 351.141 264.124 325.348 277.753 318.151Z"
                          fill="#000000"
                        />
                        <path
                          d="M179.792 318.149C194.517 316.77 197.224 342.255 184.255 349.625C168.805 351.348 166.456 324.63 179.792 318.149Z"
                          fill="#000000"
                        />
                        <path
                          d="M230.625 493.738L231.058 493.329C237.87 486.757 243.269 478.471 251.351 470.9C280.134 443.892 318.289 429.138 357.747 429.755C375.353 429.934 406.671 434.5 422.627 444.74C423.435 445.258 424.419 447.303 424.173 448.305C420.289 461.878 408.654 479.471 403.609 492.113C414.324 497.081 421.254 498.607 412.641 510.604C407.493 518.274 403.156 526.525 397.915 534.122C395.537 537.568 392.761 540.025 388.376 539.005C371.41 535.077 354.518 530.991 337.006 530.528C308.081 529.755 276.015 534.969 251.912 551.993C242.851 558.393 236.891 566.535 224.182 562.208C218.078 560.13 215.119 555.522 210.006 552.15C173.837 528.313 126.886 526.496 85.6345 535.431C79.9866 536.278 70.8383 539.636 65.3731 539.055C62.161 538.715 54.2929 523.882 52.6328 521.273C49.372 516.148 46.2255 511.318 43.2812 506.223C38.4888 497.927 49.8928 494.649 55.5431 492.143C52.7686 486.422 33.6413 450.753 34.9401 447.093C35.7995 444.67 38.4853 443.183 40.71 442.194C45.3061 440.15 50.2974 438.76 55.0922 437.25C90.8974 425.953 129.508 427.396 164.37 441.335C183.951 449.069 202.127 461.994 216.525 477.344C220.545 481.632 227.032 490.425 230.625 493.738Z"
                          fill="#ffffff"
                        />
                        <path
                          d="M55.5448 492.143C56.5252 494.097 57.5524 496.613 59.2003 497.942C63.3386 499.281 71.4503 496.072 75.7963 495.087C119.446 485.177 166.452 489.706 204.596 514.74C209.491 517.886 214.163 521.366 218.58 525.157C221.541 527.732 227.551 533.512 230.504 535.412L231.025 535.126C235.662 532.522 240.894 526.698 245.151 523.212C283.424 491.892 335.645 483.862 383.057 494.841C387.497 495.87 395.436 499.321 400.013 497.637C401.45 496.923 402.917 493.654 403.611 492.113C414.326 497.081 421.256 498.607 412.643 510.605C407.494 518.275 403.158 526.526 397.916 534.122C395.539 537.568 392.763 540.025 388.378 539.006C371.412 535.077 354.52 530.991 337.008 530.528C308.082 529.755 276.016 534.969 251.914 551.993C242.853 558.393 236.892 566.536 224.184 562.208C218.079 560.131 215.121 555.523 210.007 552.15C173.839 528.313 126.888 526.496 85.6361 535.432C79.9883 536.278 70.84 539.636 65.3747 539.055C62.1627 538.715 54.2946 523.882 52.6345 521.273C49.3737 516.148 46.2272 511.318 43.2829 506.223C38.4905 497.928 49.8945 494.649 55.5448 492.143Z"
                          fill="#ffffff"
                          stroke="#000000"
                          strokeWidth="11"
                          strokeLinejoin="round"
                          paintOrder="stroke"
                        />
                        <path
                          d="M199.667 139.047C195.338 136.409 191.755 134.607 187.215 132.537C179.22 128.893 169.123 127.662 164.393 118.939C159.443 109.81 164.556 97.153 173.653 94.1589C183.576 90.0705 192.658 88.3786 200.972 80.961C211.568 71.5081 212.609 46.5894 223.371 39.9982C226.872 37.8564 231.018 37.3289 234.883 38.5343C248.874 42.7392 248.894 69.4179 260.554 80.8031C271.348 91.3403 291.177 90.482 297.044 102.671C305.463 120.163 287.985 128.79 275.347 132.271C271.703 133.417 265.339 137.15 262.078 138.919C295.308 145.127 318.633 154.201 347.151 174.802C384.162 202.066 409.798 243.944 418.547 291.432C420.47 302.052 421.109 313.459 421.276 324.24C421.866 361.837 411.888 387.312 392.94 417.9C388.312 416.69 384.683 415.69 379.962 415.077C406.213 374.906 414.627 335.596 404.408 287.084C403.203 281.353 401.959 273.611 399.21 268.519C398.482 267.709 397.504 262.288 396.8 260.626C391.012 246.935 379.588 221.929 369.108 212.542C366.133 208.503 361.594 203.929 357.97 200.385C330.72 173.743 293.941 156.107 257.554 151.766C256.31 151.62 255.066 151.518 253.817 151.461C246.814 165.801 244.886 191.317 223.159 181.694C215.176 178.158 212.281 159.958 207.903 151.483C161.18 156.593 116.8 180.111 86.9095 219.716C78.6117 230.502 71.7121 242.46 66.4009 255.26C61.5697 265.745 60.2916 270.289 57.0965 281.282C54.1149 288.028 51.7509 306.986 51.1288 314.498C48.068 351.463 58.9014 386.548 81.0096 414.88C76.1415 415.76 72.3067 416.453 67.5576 417.828C55.0134 398.829 44.8754 379.654 40.8129 356.308C32.8795 310.719 44.2243 263.623 67.9623 225.483C93.3994 184.614 131.067 158.12 174.554 144.746C182.588 142.276 191.383 140.683 199.667 139.047Z"
                          fill="#ffffff"
                        />
                        <path
                          d="M229.057 50.9022C233.952 50.8348 234.805 52.5974 236.634 57.4608C240.735 69.9451 243.974 78.9284 251.447 89.4008C258.201 98.8698 285.018 103.337 288 110.167C287.448 115.939 272.644 119.183 267.537 121.602C261.592 124.421 259.645 125.564 254.572 128.88C242.978 136.456 238.438 165.387 232.281 170.9C230.891 170.765 228.786 170.552 228.031 169.146C222.155 158.194 220.065 145.351 212.792 135.005C206.373 125.872 195.135 121.915 185.486 118.182C181.608 116.682 174.49 114.804 174 109.707C177.615 103.072 198.885 100.677 209.285 90.4859C220.716 79.2877 223.565 56.3417 229.057 50.9022Z"
                          fill="#ffffff"
                          transform="translate(231 110) scale(.84) translate(-231 -110)"
                          stroke="#000000"
                          strokeWidth="22"
                          strokeLinejoin="round"
                          paintOrder="stroke"
                        />
                        <path
                          d="M344.523 122C345.725 121.984 345.934 122.424 346.384 123.64C347.391 126.761 348.187 129.007 350.022 131.625C351.681 133.992 358.267 135.109 359 136.817C358.864 138.26 355.228 139.071 353.974 139.675C352.514 140.38 352.036 140.666 350.79 141.495C347.942 143.389 346.827 150.622 345.315 152C344.973 151.966 344.456 151.913 344.271 151.561C342.828 148.823 342.314 145.613 340.528 143.026C338.951 140.743 336.191 139.754 333.821 138.82C332.869 138.445 331.12 137.976 331 136.702C331.888 135.043 337.112 134.444 339.667 131.896C342.474 129.097 343.174 123.36 344.523 122Z"
                          fill="#ffffff"
                        />
                        <path
                          d="M116.523 122C117.725 121.984 117.934 122.424 118.384 123.64C119.391 126.761 120.187 129.007 122.022 131.625C123.681 133.992 130.267 135.109 131 136.817C130.864 138.26 127.228 139.071 125.974 139.675C124.514 140.38 124.036 140.666 122.79 141.495C119.942 143.389 118.827 150.622 117.315 152C116.973 151.966 116.456 151.913 116.271 151.561C114.828 148.823 114.314 145.613 112.528 143.026C110.951 140.743 108.191 139.754 105.821 138.82C104.869 138.445 103.12 137.976 103 136.702C103.888 135.043 109.112 134.444 111.667 131.896C114.474 129.097 115.174 123.36 116.523 122Z"
                          fill="#ffffff"
                        />
                        <path
                          d="M78.0767 261.468C83.6148 240.543 102.347 229.608 123.122 238.94C129.699 241.894 133.595 248.042 137.067 254.065C147.088 253.735 152.357 254.894 158.763 263.176C148.704 272.802 138.541 282.413 128.892 292.476C126.224 292.913 115.379 293.252 112.721 292.944C101.491 291.644 58.8484 295.272 51 291.409C54.1977 281.231 55.4769 277.025 60.3122 267.317C67.382 262.329 69.2789 261.21 78.0767 261.468Z"
                          fill="#ffffff"
                        />
                        <path
                          d="M332.392 248.226C339.967 225.326 356.381 218.973 378.362 227.765C388.851 236.456 400.284 259.608 406.077 272.285C406.781 273.823 407.761 278.843 408.489 279.593C402.607 280.36 382.851 280.167 375.985 280.034C358.758 279.701 340.321 280.407 323.311 279.927C318.399 275.387 311.494 268.632 306.764 263.909C311.976 251.064 319.236 248.416 332.392 248.226Z"
                          fill="#ffffff"
                        />
                      </mask>
                      <rect
                        x="-4"
                        y="-4"
                        width="470"
                        height="596"
                        fill="#ffffff"
                        mask={`url(#${sealMaskId})`}
                      />
                    </svg>
                  </div>
                </div>
                <div
                  ref={curlClipRef}
                  className="su-sticker-curl-clip"
                  aria-hidden="true"
                >
                  <div ref={curlBackRef} className="su-sticker-curl-back" />
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  },
);
