"use client";

import gsap from "gsap";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { COVER_INTRO_COPY } from "@/src/domain/copy/cover";

const RING_CIRC = 2 * Math.PI * 50; // ~314.16

export interface AyoRingProps {
  readonly visible: boolean;
  readonly onConfirm: () => void;
  readonly hostRef?: RefObject<HTMLDivElement>;
}

/**
 * Cincin "Ayo!" `v18.4:2327-2340, 3715-3775` — 96px orange gradient ring.
 * Mendukung tekan-tahan (`0.55s`) DAN klik cepat (`0.34s` ring fill), serta Space/Enter.
 */
export function AyoRing({ visible, onConfirm, hostRef }: AyoRingProps) {
  const progressRef = useRef<SVGCircleElement>(null);
  const holdTweenRef = useRef<gsap.core.Tween | null>(null);
  const firedRef = useRef(false);
  const downAtRef = useRef(0);
  const [holding, setHolding] = useState(false);

  const resetRing = useCallback(() => {
    firedRef.current = false;
    setHolding(false);
    if (holdTweenRef.current) {
      holdTweenRef.current.kill();
      holdTweenRef.current = null;
    }
    if (progressRef.current) {
      progressRef.current.style.strokeDashoffset = String(RING_CIRC);
    }
  }, []);

  useEffect(() => {
    resetRing();
    return () => {
      if (holdTweenRef.current) {
        holdTweenRef.current.kill();
        holdTweenRef.current = null;
      }
    };
  }, [visible, resetRing]);

  const fireOnce = useCallback(() => {
    if (firedRef.current) return;
    firedRef.current = true;
    setHolding(false);
    onConfirm();
  }, [onConfirm]);

  const startHold = () => {
    if (!visible || firedRef.current) return;
    setHolding(true);
    downAtRef.current = typeof performance !== "undefined" ? performance.now() : Date.now();
    const circle = progressRef.current;
    if (holdTweenRef.current) holdTweenRef.current.kill();
    if (!circle) return;

    const proxy = { offset: parseFloat(circle.style.strokeDashoffset) || RING_CIRC };
    holdTweenRef.current = gsap.to(proxy, {
      offset: 0,
      duration: 0.55,
      ease: "none",
      onUpdate: () => {
        circle.style.strokeDashoffset = proxy.offset.toFixed(2);
      },
      onComplete: () => {
        holdTweenRef.current = null;
        fireOnce();
      },
    });
  };

  const endHoldQuickOrCancel = () => {
    if (!visible || firedRef.current) return;
    const elapsed = (typeof performance !== "undefined" ? performance.now() : Date.now()) - downAtRef.current;
    // Quick click finishes filling the ring smoothly (0.34s) and confirms!
    if (elapsed < 500) {
      const circle = progressRef.current;
      if (holdTweenRef.current) holdTweenRef.current.kill();
      if (!circle) {
        fireOnce();
        return;
      }
      const proxy = { offset: parseFloat(circle.style.strokeDashoffset) || RING_CIRC };
      holdTweenRef.current = gsap.to(proxy, {
        offset: 0,
        duration: 0.18,
        ease: "power2.out",
        onUpdate: () => {
          circle.style.strokeDashoffset = proxy.offset.toFixed(2);
        },
        onComplete: () => {
          holdTweenRef.current = null;
          fireOnce();
        },
      });
    } else {
      resetRing();
    }
  };

  return (
    <div
      ref={hostRef}
      id="confirm"
      className={visible ? "ayo-confirm is-visible" : "ayo-confirm"}
      style={{ display: visible ? "flex" : "none" }}
      data-testid="r83-ayo-host"
    >
      {visible ? (
        <>
          <button
            type="button"
            id="ayo-ring-btn"
            className={`ayo-ring-btn${holding ? " is-holding" : ""}`}
            aria-label={COVER_INTRO_COPY.ayoAriaLabel}
            data-testid="r83-ayo-ring"
            onPointerDown={startHold}
            onPointerUp={endHoldQuickOrCancel}
            onPointerCancel={resetRing}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                fireOnce();
              }
            }}
          >
            <svg className="ayo-ring-svg" viewBox="0 0 110 110" aria-hidden="true">
              <circle className="ayo-ring-track" cx="55" cy="55" r="50" />
              <circle
                ref={progressRef}
                className="ayo-ring-progress"
                id="ayo-ring-progress"
                cx="55"
                cy="55"
                r="50"
                style={{ strokeDasharray: RING_CIRC, strokeDashoffset: RING_CIRC }}
              />
            </svg>
            <span className="ayo-ring-inner">
              <span>{COVER_INTRO_COPY.ayoLabel}</span>
            </span>
          </button>
          <span className="ayo-ring-sub">{COVER_INTRO_COPY.ayoSubLabel}</span>
        </>
      ) : null}
    </div>
  );
}
