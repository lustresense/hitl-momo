"use client";
/**
 * Modular GSAP animation controller for the pure HTML/CSS Connected Thinman Rig.
 * Ported from the canonical thinman_dual_animations.html prototype.
 * Supports idle, walk, jump, parachute, fall, wave, and blink with reduced-motion safety.
 */
import gsap from "gsap";

export type ThinmanAction = "idle" | "walk" | "jump" | "parachute" | "fall" | "wave";

export interface ThinmanController {
  play(action: ThinmanAction): void;
  destroy(): void;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function createThinmanController(root: HTMLElement): ThinmanController {
  let activeTl: gsap.core.Timeline | null = null;
  let blinkTimer: ReturnType<typeof setTimeout> | null = null;
  let destroyed = false;

  const q = (sel: string) => root.querySelector<HTMLElement>(sel);
  const parts = {
    unit: q(".thinman-unit"),
    shadow: q(".thinman-shadow"),
    parachute: q(".thinman-parachute-img"),
    head: q(".head"),
    torso: q(".torso"),
    eyes: root.querySelectorAll<HTMLElement>(".eye"),
    armL: q(".arm.left"),
    armR: q(".arm.right"),
    foreL: q(".arm.left .forearm"),
    foreR: q(".arm.right .forearm"),
    legL: q(".leg.left"),
    legR: q(".leg.right"),
    shinL: q(".leg.left .shin"),
    shinR: q(".leg.right .shin"),
  };

  const stopActive = () => {
    if (activeTl) {
      activeTl.kill();
      activeTl = null;
    }
  };

  const scheduleBlink = () => {
    if (destroyed || prefersReducedMotion() || parts.eyes.length === 0) return;
    blinkTimer = setTimeout(() => {
      if (destroyed) return;
      gsap.to(parts.eyes, {
        scaleY: 0.1,
        duration: 0.08,
        yoyo: true,
        repeat: 1,
        ease: "power1.inOut",
        onComplete: scheduleBlink,
      });
    }, 2400 + Math.random() * 2600);
  };

  const play = (action: ThinmanAction) => {
    stopActive();
    if (destroyed || prefersReducedMotion()) return;

    const tl = gsap.timeline({ repeat: -1 });
    if (action === "idle") {
      if (parts.torso) tl.to(parts.torso, { scaleY: 1.022, y: -1.2, duration: 1.15, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      if (parts.head) tl.to(parts.head, { y: -2.2, rotation: 1.6, duration: 1.15, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      if (parts.armL) tl.to(parts.armL, { rotation: 22, duration: 1.15, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      if (parts.armR) tl.to(parts.armR, { rotation: -22, duration: 1.15, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    } else if (action === "walk") {
      if (parts.unit) tl.to(parts.unit, { y: -5, duration: 0.22, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      if (parts.legL) tl.fromTo(parts.legL, { rotation: -26 }, { rotation: 26, duration: 0.44, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      if (parts.legR) tl.fromTo(parts.legR, { rotation: 26 }, { rotation: -26, duration: 0.44, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      if (parts.shinL) tl.fromTo(parts.shinL, { rotation: 8 }, { rotation: 28, duration: 0.44, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      if (parts.shinR) tl.fromTo(parts.shinR, { rotation: 28 }, { rotation: 8, duration: 0.44, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      if (parts.armL) tl.fromTo(parts.armL, { rotation: 26 }, { rotation: -26, duration: 0.44, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      if (parts.armR) tl.fromTo(parts.armR, { rotation: -26 }, { rotation: 26, duration: 0.44, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    } else if (action === "jump") {
      if (parts.unit) tl.to(parts.unit, { y: -32, duration: 0.34, yoyo: true, repeat: 1, ease: "power2.out" }, 0);
      if (parts.shadow) tl.to(parts.shadow, { scaleX: 0.6, opacity: 0.35, duration: 0.34, yoyo: true, repeat: 1, ease: "power2.out" }, 0);
      if (parts.armL) tl.to(parts.armL, { rotation: 118, duration: 0.34, yoyo: true, repeat: 1, ease: "power2.out" }, 0);
      if (parts.armR) tl.to(parts.armR, { rotation: -118, duration: 0.34, yoyo: true, repeat: 1, ease: "power2.out" }, 0);
    } else if (action === "parachute") {
      if (parts.parachute) gsap.set(parts.parachute, { opacity: 1 });
      if (parts.unit) tl.fromTo(parts.unit, { rotation: -7, y: -6 }, { rotation: 7, y: 6, duration: 1.35, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      if (parts.armL) gsap.set(parts.armL, { rotation: 152 });
      if (parts.armR) gsap.set(parts.armR, { rotation: -152 });
      if (parts.legL) tl.fromTo(parts.legL, { rotation: -8 }, { rotation: 10, duration: 1.35, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      if (parts.legR) tl.fromTo(parts.legR, { rotation: 10 }, { rotation: -8, duration: 1.35, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    } else if (action === "fall") {
      if (parts.unit) tl.to(parts.unit, { rotation: 6, duration: 0.16, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      if (parts.armL) tl.fromTo(parts.armL, { rotation: 120 }, { rotation: 155, duration: 0.16, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
      if (parts.armR) tl.fromTo(parts.armR, { rotation: -120 }, { rotation: -155, duration: 0.16, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    } else if (action === "wave") {
      if (parts.armR) tl.set(parts.armR, { rotation: -138 }, 0);
      if (parts.foreR) tl.fromTo(parts.foreR, { rotation: -22 }, { rotation: 24, duration: 0.24, yoyo: true, repeat: 3, ease: "sine.inOut" }, 0);
      if (parts.head) tl.to(parts.head, { rotation: 4, duration: 0.48, yoyo: true, repeat: 1, ease: "sine.inOut" }, 0);
    }

    activeTl = tl;
  };

  scheduleBlink();

  return {
    play,
    destroy() {
      destroyed = true;
      stopActive();
      if (blinkTimer !== null) {
        clearTimeout(blinkTimer);
        blinkTimer = null;
      }
      gsap.killTweensOf(parts.eyes);
    },
  };
}
