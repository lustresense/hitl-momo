"use client";
/**
 * Modular GSAP animation controller for the pure HTML/CSS Connected Thinman Rig.
 * Ported 1:1 from the canonical thinman_dual_animations.html prototype.
 * Supports idle, walk, run, jump, parachute, fall, and wave with full 4-phase knee/shin,
 * ankle/foot, forearm, torso lean, and head counter-bob articulation.
 */
import gsap from "gsap";

export type ThinmanAction = "idle" | "walk" | "run" | "jump" | "parachute" | "fall" | "wave";
export type ThinmanDirection = "front" | "left" | "right";

export interface ThinmanController {
  play(action: ThinmanAction, facing?: ThinmanDirection): void;
  destroy(): void;
}

export function createThinmanController(root: HTMLElement): ThinmanController {
  let activeTl: gsap.core.Timeline | null = null;
  let blinkTimer: ReturnType<typeof setTimeout> | null = null;
  let destroyed = false;

  const q = (sel: string) => root.querySelector<HTMLElement>(sel);
  const els = {
    root,
    shadow: q(".thinman-shadow"),
    unit: q(".thinman-unit"),
    rig: q(".thinman-rig"),
    parachute: q(".thinman-parachute-img"),
    head: q(".head"),
    face: q(".face"),
    eyes: root.querySelectorAll<HTMLElement>(".eye"),
    torso: q(".torso"),
    armL: q(".arm.left"),
    forearmL: q(".arm.left .forearm"),
    handL: q(".arm.left .hand"),
    armR: q(".arm.right"),
    forearmR: q(".arm.right .forearm"),
    handR: q(".arm.right .hand"),
    legL: q(".leg.left"),
    shinL: q(".leg.left .shin"),
    footL: q(".leg.left .foot"),
    legR: q(".leg.right"),
    shinR: q(".leg.right .shin"),
    footR: q(".leg.right .foot"),
  };

  const stopActive = () => {
    if (activeTl) {
      activeTl.kill();
      activeTl = null;
    }
  };

  const setFacingClass = (facing: ThinmanDirection) => {
    els.root.classList.remove("facing-front", "facing-right", "facing-left", "facing-back");
    els.root.classList.add(`facing-${facing}`);
  };

  /** Smoothly returns non-driven parts to neutral pose (matches resetRigTl in thinman_dual_animations.html). */
  const buildResetTl = (duration: number, facing: ThinmanDirection) => {
    setFacingClass(facing);
    const tl = gsap.timeline();
    const faceTarget =
      facing === "right"
        ? { x: 15, scaleX: 0.82, opacity: 1 }
        : facing === "left"
          ? { x: -15, scaleX: 0.82, opacity: 1 }
          : { x: 0, scaleX: 1, opacity: 1 };
    const footLRot = facing === "right" ? 4 : -5;
    const footRRot = facing === "left" ? -4 : 5;

    if (els.unit) {
      tl.set(els.unit, { transformOrigin: "50% 100%" }, 0);
      tl.to(els.unit, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, opacity: 1, duration, ease: "power2.out" }, 0);
    }
    if (els.rig) tl.to(els.rig, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, opacity: 1, duration, ease: "power2.out" }, 0);
    if (els.shadow) tl.to(els.shadow, { scaleX: 1, scaleY: 1, opacity: 1, x: 0, duration, ease: "power2.out" }, 0);
    if (els.head) tl.to(els.head, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, duration, ease: "power2.out" }, 0);
    if (els.face) tl.to(els.face, { ...faceTarget, y: 0, duration, ease: "power2.out" }, 0);
    if (els.torso) tl.to(els.torso, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, duration, ease: "power2.out" }, 0);
    if (els.armL) tl.to(els.armL, { rotation: 19, y: 0, duration, ease: "power2.out" }, 0);
    if (els.forearmL) tl.to(els.forearmL, { rotation: -10, duration, ease: "power2.out" }, 0);
    if (els.handL) tl.to(els.handL, { rotation: 0, duration, ease: "power2.out" }, 0);
    if (els.armR) tl.to(els.armR, { rotation: -19, y: 0, duration, ease: "power2.out" }, 0);
    if (els.forearmR) tl.to(els.forearmR, { rotation: 10, duration, ease: "power2.out" }, 0);
    if (els.handR) tl.to(els.handR, { rotation: 0, duration, ease: "power2.out" }, 0);
    if (els.legL) tl.to(els.legL, { rotation: 0, x: 0, y: 0, duration, ease: "power2.out" }, 0);
    if (els.shinL) tl.to(els.shinL, { rotation: 0, duration, ease: "power2.out" }, 0);
    if (els.footL) tl.to(els.footL, { rotation: footLRot, duration, ease: "power2.out" }, 0);
    if (els.legR) tl.to(els.legR, { rotation: 0, x: 0, y: 0, duration, ease: "power2.out" }, 0);
    if (els.shinR) tl.to(els.shinR, { rotation: 0, duration, ease: "power2.out" }, 0);
    if (els.footR) tl.to(els.footR, { rotation: footRRot, duration, ease: "power2.out" }, 0);
    if (els.parachute) tl.to(els.parachute, { opacity: 0, scale: 0.4, y: 18, rotation: 0, duration: Math.min(duration, 0.14), ease: "power2.in" }, 0);
    return tl;
  };

  const buildIdleTl = (facing: ThinmanDirection) => {
    const dir = facing === "left" ? -1 : 1;
    const master = gsap.timeline();
    master.add(buildResetTl(0.14, facing));
    const breathe = gsap.timeline({ repeat: -1, yoyo: true });
    if (els.torso) breathe.to(els.torso, { scaleY: 1.03, scaleX: 0.98, y: -1.5, duration: 1.2, ease: "power1.inOut" }, 0);
    if (els.head) breathe.to(els.head, { y: -2.2, rotation: 2.2 * dir, duration: 1.2, ease: "power1.inOut" }, 0);
    if (els.armL) breathe.to(els.armL, { rotation: 21, y: -1.2, duration: 1.2, ease: "sine.inOut" }, 0);
    if (els.forearmL) breathe.to(els.forearmL, { rotation: -12, duration: 1.2, ease: "sine.inOut" }, 0);
    if (els.armR) breathe.to(els.armR, { rotation: -21, y: -1.2, duration: 1.2, ease: "sine.inOut" }, 0);
    if (els.forearmR) breathe.to(els.forearmR, { rotation: 12, duration: 1.2, ease: "sine.inOut" }, 0);
    if (els.shadow) breathe.to(els.shadow, { scaleX: 0.96, opacity: 0.86, duration: 1.2, ease: "sine.inOut" }, 0);
    master.add(breathe);
    return master;
  };

  /**
   * 1:1 port of buildLocomotionTl from thinman_dual_version_animation_catalog_sketchbook_alive_momo_style.html
   * with exact 4-phase shin/knee bend, ankle flex, forearm counter-swing, forward lean, and head bob.
   */
  const buildLocomotionTl = (dir: 1 | -1, isRun = false) => {
    setFacingClass(dir === 1 ? "right" : "left");
    // Reset non-locomotion parts immediately without interrupting stride
    if (els.unit) gsap.set(els.unit, { transformOrigin: "50% 100%", x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1, opacity: 1 });
    if (els.torso) gsap.set(els.torso, { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 });
    if (els.armL) gsap.set(els.armL, { y: 0 });
    if (els.armR) gsap.set(els.armR, { y: 0 });
    if (els.handL) gsap.set(els.handL, { rotation: 0 });
    if (els.handR) gsap.set(els.handR, { rotation: 0 });
    if (els.legL) gsap.set(els.legL, { x: 0, y: 0 });
    if (els.legR) gsap.set(els.legR, { x: 0, y: 0 });
    if (els.parachute) gsap.set(els.parachute, { opacity: 0, scale: 0.4, y: 18, rotation: 0 });

    const tl = gsap.timeline({ repeat: -1 });
    const half = isRun ? 0.27 : 0.42;
    const legAmp = isRun ? 40 : 25;
    const shinPeak = isRun ? 64 : 44;
    const armAmp = isRun ? 48 : 26;
    const lean = isRun ? 10 * dir : 3.5 * dir;
    const bounceY = isRun ? -12 : -6.5;

    const leadLeg = dir === 1 ? els.legR : els.legL;
    const trailLeg = dir === 1 ? els.legL : els.legR;
    const leadShin = dir === 1 ? els.shinR : els.shinL;
    const trailShin = dir === 1 ? els.shinL : els.shinR;
    const leadFoot = dir === 1 ? els.footR : els.footL;
    const trailFoot = dir === 1 ? els.footL : els.footR;
    const leadArm = dir === 1 ? els.armR : els.armL;
    const trailArm = dir === 1 ? els.armL : els.armR;
    const leadFA = dir === 1 ? els.forearmR : els.forearmL;
    const trailFA = dir === 1 ? els.forearmL : els.forearmR;

    if (els.face) tl.set(els.face, { x: 15 * dir, scaleX: 0.82, opacity: 1 }, 0);
    if (els.rig) {
      tl.set(els.rig, { rotation: lean, scaleX: 1, scaleY: 1 }, 0);
      tl.fromTo(els.rig, { y: 2 }, { y: bounceY, duration: half * 0.5, ease: "sine.inOut", repeat: 3, yoyo: true }, 0);
    }
    if (els.shadow) {
      tl.fromTo(els.shadow, { scaleX: 1.08, opacity: 1 }, { scaleX: isRun ? 0.72 : 0.86, opacity: 1, duration: half * 0.5, ease: "sine.inOut", repeat: 3, yoyo: true }, 0);
    }
    if (els.head) {
      tl.fromTo(els.head, { rotation: -2.4 * dir, y: 0.6 }, { rotation: 1.6 * dir, y: -1.4, duration: half * 0.5, ease: "sine.inOut", repeat: 3, yoyo: true }, 0.04);
    }
    if (leadLeg) {
      tl.fromTo(leadLeg, { rotation: -legAmp * dir }, { rotation: (legAmp - 1) * dir, duration: half, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    }
    if (trailLeg) {
      tl.fromTo(trailLeg, { rotation: (legAmp - 1) * dir }, { rotation: -legAmp * dir, duration: half, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    }
    if (leadShin) {
      tl.fromTo(leadShin, { rotation: 6 * dir }, { rotation: (isRun ? 28 : 18) * dir, duration: half * 0.5, ease: "sine.inOut" }, 0)
        .to(leadShin, { rotation: shinPeak * dir, duration: half * 0.5, ease: "sine.inOut" }, half * 0.5)
        .to(leadShin, { rotation: 22 * dir, duration: half * 0.5, ease: "sine.inOut" }, half)
        .to(leadShin, { rotation: 6 * dir, duration: half * 0.5, ease: "sine.inOut" }, half * 1.5);
    }
    if (trailShin) {
      tl.fromTo(trailShin, { rotation: (isRun ? 28 : 18) * dir }, { rotation: shinPeak * dir, duration: half * 0.5, ease: "sine.inOut" }, 0)
        .to(trailShin, { rotation: 22 * dir, duration: half * 0.5, ease: "sine.inOut" }, half * 0.5)
        .to(trailShin, { rotation: 6 * dir, duration: half * 0.5, ease: "sine.inOut" }, half)
        .to(trailShin, { rotation: (isRun ? 28 : 18) * dir, duration: half * 0.5, ease: "sine.inOut" }, half * 1.5);
    }
    if (leadFoot) {
      tl.fromTo(leadFoot, { rotation: -8 * dir }, { rotation: 16 * dir, duration: half, ease: "sine.inOut", repeat: 1, yoyo: true }, 0.03);
    }
    if (trailFoot) {
      tl.fromTo(trailFoot, { rotation: 16 * dir }, { rotation: -8 * dir, duration: half, ease: "sine.inOut", repeat: 1, yoyo: true }, 0.03);
    }
    if (leadArm) {
      tl.fromTo(leadArm, { rotation: armAmp * dir }, { rotation: -armAmp * dir, duration: half, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    }
    if (trailArm) {
      tl.fromTo(trailArm, { rotation: -armAmp * dir }, { rotation: armAmp * dir, duration: half, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    }
    if (leadFA) {
      tl.fromTo(leadFA, { rotation: (isRun ? -42 : -8) * dir }, { rotation: (isRun ? -68 : -20) * dir, duration: half, ease: "sine.inOut", repeat: 1, yoyo: true }, 0.05);
    }
    if (trailFA) {
      tl.fromTo(trailFA, { rotation: (isRun ? -68 : -20) * dir }, { rotation: (isRun ? -42 : -8) * dir, duration: half, ease: "sine.inOut", repeat: 1, yoyo: true }, 0.05);
    }
    return tl;
  };

  /**
   * Airborne jump pose — matches buildDirectionalJumpTl launch articulation from canonical prototype
   * WITHOUT translating rig `y` (KAPLAY physics owns vertical displacement).
   */
  const buildAirborneJumpTl = (facing: ThinmanDirection) => {
    const dir: 1 | -1 = facing === "left" ? -1 : 1;
    setFacingClass(facing === "front" ? "right" : facing);
    const leadLeg = dir === 1 ? els.legR : els.legL;
    const leadShin = dir === 1 ? els.shinR : els.shinL;
    const leadFoot = dir === 1 ? els.footR : els.footL;
    const trailLeg = dir === 1 ? els.legL : els.legR;
    const trailShin = dir === 1 ? els.shinL : els.shinR;
    const trailFoot = dir === 1 ? els.footL : els.footR;
    const frontArm = dir === 1 ? els.armR : els.armL;
    const frontFA = dir === 1 ? els.forearmR : els.forearmL;
    const backArm = dir === 1 ? els.armL : els.armR;
    const backFA = dir === 1 ? els.forearmL : els.forearmR;

    const tl = gsap.timeline();
    if (els.face) tl.to(els.face, { x: 15 * dir, scaleX: 0.82, opacity: 1, duration: 0.12 }, 0);
    if (els.rig) tl.to(els.rig, { y: 0, rotation: 6 * dir, scaleY: 1.06, scaleX: 0.96, duration: 0.18, ease: "power2.out" }, 0);
    if (els.head) tl.to(els.head, { rotation: -3 * dir, y: -1.5, duration: 0.18, ease: "sine.out" }, 0);
    if (els.shadow) tl.to(els.shadow, { scaleX: 0.44, opacity: 0.3, duration: 0.18, ease: "power2.out" }, 0);
    if (leadLeg) tl.to(leadLeg, { rotation: -42 * dir, duration: 0.18, ease: "sine.out" }, 0);
    if (leadShin) tl.to(leadShin, { rotation: 58 * dir, duration: 0.18, ease: "sine.out" }, 0.02);
    if (leadFoot) tl.to(leadFoot, { rotation: 16 * dir, duration: 0.16, ease: "sine.out" }, 0.02);
    if (trailLeg) tl.to(trailLeg, { rotation: 24 * dir, duration: 0.18, ease: "sine.out" }, 0);
    if (trailShin) tl.to(trailShin, { rotation: 32 * dir, duration: 0.18, ease: "sine.out" }, 0.02);
    if (trailFoot) tl.to(trailFoot, { rotation: 22 * dir, duration: 0.16, ease: "sine.out" }, 0.02);
    if (frontArm) tl.to(frontArm, { rotation: -118 * dir, y: 0, duration: 0.18, ease: "sine.out" }, 0);
    if (frontFA) tl.to(frontFA, { rotation: -22 * dir, duration: 0.18, ease: "sine.out" }, 0.02);
    if (backArm) tl.to(backArm, { rotation: -58 * dir, y: 0, duration: 0.2, ease: "sine.out" }, 0.02);
    if (backFA) tl.to(backFA, { rotation: -26 * dir, duration: 0.2, ease: "sine.out" }, 0.04);
    return tl;
  };

  /**
   * Airborne fall pose — matches buildFallTl limb flail from canonical prototype
   * WITHOUT translating unit `y` (KAPLAY physics owns vertical displacement).
   */
  const buildFallTl = (facing: ThinmanDirection) => {
    const dir = facing === "left" ? -1 : 1;
    setFacingClass(facing === "front" ? "right" : facing);
    const tl = gsap.timeline({ repeat: -1, yoyo: true });
    if (els.shadow) tl.to(els.shadow, { opacity: 0.16, scaleX: 0.36, duration: 0.15 }, 0);
    if (els.rig) {
      tl.fromTo(
        els.rig,
        { y: 0, rotation: -6 * dir, scaleY: 1.05, scaleX: 0.95 },
        { y: 0, rotation: 6 * dir, scaleY: 1.07, scaleX: 0.94, duration: 0.48, ease: "sine.inOut" },
        0,
      );
    }
    if (els.armL) tl.fromTo(els.armL, { rotation: 138, y: 0 }, { rotation: 162, y: 0, duration: 0.24, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    if (els.armR) tl.fromTo(els.armR, { rotation: -138, y: 0 }, { rotation: -162, y: 0, duration: 0.24, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    if (els.legL) tl.fromTo(els.legL, { rotation: -24 }, { rotation: 18, duration: 0.24, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    if (els.legR) tl.fromTo(els.legR, { rotation: 22 }, { rotation: -20, duration: 0.24, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    if (els.shinL) tl.fromTo(els.shinL, { rotation: 34 }, { rotation: 54, duration: 0.24, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    if (els.shinR) tl.fromTo(els.shinR, { rotation: -34 }, { rotation: -54, duration: 0.24, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    return tl;
  };

  const buildParachuteTl = () => {
    setFacingClass("front");
    const tl = gsap.timeline();
    if (els.unit) tl.set(els.unit, { transformOrigin: "50% -90px" }, 0);
    if (els.parachute) tl.to(els.parachute, { opacity: 1, scale: 1, y: 0, duration: 0.36, ease: "back.out(1.5)" }, 0);
    if (els.shadow) tl.to(els.shadow, { scaleX: 0.44, opacity: 0.26, duration: 0.36, ease: "power2.out" }, 0);
    if (els.armL) tl.to(els.armL, { rotation: 152, y: -2, duration: 0.32, ease: "back.out(1.5)" }, 0);
    if (els.forearmL) tl.to(els.forearmL, { rotation: -12, duration: 0.32, ease: "power2.out" }, 0);
    if (els.armR) tl.to(els.armR, { rotation: -152, y: -2, duration: 0.32, ease: "back.out(1.5)" }, 0);
    if (els.forearmR) tl.to(els.forearmR, { rotation: 12, duration: 0.32, ease: "power2.out" }, 0);

    const sway = gsap.timeline({ repeat: -1, yoyo: true });
    if (els.unit) sway.fromTo(els.unit, { rotation: -8, x: -12 }, { rotation: 8, x: 12, duration: 1.75, ease: "sine.inOut" }, 0);
    if (els.rig) sway.fromTo(els.rig, { y: -4 }, { y: 6, duration: 1.15, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    if (els.legL) sway.fromTo(els.legL, { rotation: -12 }, { rotation: 16, duration: 0.95, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    if (els.legR) sway.fromTo(els.legR, { rotation: 14 }, { rotation: -14, duration: 0.95, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    if (els.shinL) sway.fromTo(els.shinL, { rotation: 18 }, { rotation: 34, duration: 0.95, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    if (els.shinR) sway.fromTo(els.shinR, { rotation: 24 }, { rotation: 10, duration: 0.95, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);
    tl.add(sway, 0.36);
    return tl;
  };

  const buildWaveTl = (facing: ThinmanDirection) => {
    const isLeft = facing === "left";
    const waveArm = isLeft ? els.armL : els.armR;
    const waveFA = isLeft ? els.forearmL : els.forearmR;
    const idleArm = isLeft ? els.armR : els.armL;
    const sgn = isLeft ? 1 : -1;

    const master = gsap.timeline();
    master.add(buildResetTl(0.14, facing));
    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.65 });
    if (els.rig) {
      tl.to(els.rig, { y: -14, duration: 0.2, ease: "power2.out" }, 0)
        .to(els.rig, { y: 0, duration: 0.26, ease: "bounce.out" }, 0.2);
    }
    if (idleArm) tl.to(idleArm, { rotation: -22 * sgn, duration: 0.25, ease: "sine.out" }, 0);
    if (waveArm) tl.to(waveArm, { rotation: 142 * sgn, duration: 0.28, ease: "back.out(1.6)" }, 0);
    if (waveFA) {
      tl.to(waveFA, { rotation: 26 * sgn, duration: 0.18, ease: "sine.inOut" }, 0.28)
        .to(waveFA, { rotation: -28 * sgn, duration: 0.22, ease: "sine.inOut", repeat: 5, yoyo: true }, 0.46);
    }
    if (els.head) tl.to(els.head, { rotation: -7 * sgn, duration: 0.44, ease: "sine.inOut", repeat: 2, yoyo: true }, 0.28);
    if (els.torso) tl.to(els.torso, { rotation: 3 * sgn, duration: 0.44, ease: "sine.inOut", repeat: 2, yoyo: true }, 0.28);
    if (waveArm) tl.to(waveArm, { rotation: 19 * sgn, duration: 0.34, ease: "sine.inOut" }, 1.9);
    if (waveFA) tl.to(waveFA, { rotation: -10 * sgn, duration: 0.34, ease: "sine.inOut" }, 1.9);
    if (els.head) tl.to(els.head, { rotation: 0, duration: 0.3, ease: "sine.out" }, 1.9);
    if (els.torso) tl.to(els.torso, { rotation: 0, duration: 0.3, ease: "sine.out" }, 1.9);
    master.add(tl);
    return master;
  };

  const scheduleBlink = () => {
    if (destroyed || els.eyes.length === 0) return;
    blinkTimer = setTimeout(() => {
      if (destroyed) return;
      gsap
        .timeline({ onComplete: scheduleBlink })
        .to(els.eyes, { scaleY: 0.12, duration: 0.075, ease: "power2.in" })
        .to(els.eyes, { scaleY: 1, duration: 0.11, ease: "back.out(2)" });
    }, 2600 + Math.random() * 2400);
  };

  const play = (action: ThinmanAction, facing: ThinmanDirection = "front") => {
    stopActive();
    if (destroyed) return;
    const effectiveFacing: ThinmanDirection =
      (action === "walk" || action === "run") && facing === "front" ? "right" : facing;

    const dir: 1 | -1 = effectiveFacing === "left" ? -1 : 1;
    if (action === "idle") activeTl = buildIdleTl(effectiveFacing);
    else if (action === "walk") activeTl = buildLocomotionTl(dir, false);
    else if (action === "run") activeTl = buildLocomotionTl(dir, true);
    else if (action === "jump") activeTl = buildAirborneJumpTl(effectiveFacing);
    else if (action === "parachute") activeTl = buildParachuteTl();
    else if (action === "fall") activeTl = buildFallTl(effectiveFacing);
    else if (action === "wave") activeTl = buildWaveTl(effectiveFacing);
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
      gsap.killTweensOf(els.eyes);
    },
  };
}
