"use client";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { MomoAvatar, type MomoAvatarHandle } from "@/src/components/momo/MomoAvatar";
import type { MomoExpression } from "@/src/components/momo/momo-engine";
import {
  anchorPoint, clamp, momoBase, momoPath, samplePath, topAlertAnchorPoint,
  type AnchorName, type Base, type EndingTarget, type PathPoint, type Pose, type Rect,
} from "./bubble-placement";
import { useHandReacquireAlert } from "./HandReacquireAlert";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const ALERT_FLIGHT_MS = 420;
/** Target rect re-read interval for gaze tracking. Cheap enough to stay smooth, rare enough to skip layout churn. */
const GAZE_TARGET_MS = 180;
const RETURN_FLIGHT_MS = 450;

interface ActiveFlight { start: number; duration: number; points: readonly PathPoint[]; resolve: () => void }

export interface MomoStageHandle {
  /** Fly to an anchor (ui.js:63-71 momoTo). Resolves on arrival; ms <= 0 jumps immediately. */
  moveTo(name: AnchorName, ms?: number, tilt?: number): Promise<void>;
  /** Fly smoothly to an arbitrary viewport point (clamped inside screen bounds). */
  flyToPoint(dest: { x: number; y: number; s?: number }, ms?: number, tilt?: number): Promise<void>;
  /** Fly along an explicit Hermite keyframe path (momo.js:60-71,103-106). */
  moveAlong(points: readonly PathPoint[], ms: number): Promise<void>;
  /** Jump directly to a pose without changing the active anchor. */
  setPose(next: Pose): void;
  /** Elastic landing squash on Momo inner artwork (matches dream.js:132). */
  squash(): void;
  /** Current viewport rect of Momo, or null if not mounted. */
  rect(): Rect | null;
  anchor(): AnchorName;
  pose(): Readonly<Pose>;
  /** Momo's unscaled art box; combine with pose() to get the on-screen rect without reading layout. */
  base(): Readonly<Base>;
  element(): HTMLDivElement | null;
}

export interface MomoStageProps {
  /** Initial anchor on mount (later moves go through the imperative handle). */
  at?: AnchorName;
  expression: MomoExpression;
  sleeping?: boolean;
  flapKey?: number;
  waveKey?: number;
  fog?: number;
  pointKey?: number;
  pointSide?: "left" | "right";
  /** Optional eye gaze target element (tracks toward target rect in SVG art units). */
  gazeTarget?: () => { left: number; top: number; width: number; height: number } | null;
  /** Returns Thinman's rect; read only by the `ending` anchor (end.js:145-148). */
  endingTarget?: () => EndingTarget | null;
  /** Initial start pose override (e.g., flying in from off-screen); defaults to `at`. */
  from?: Pose;
  hidden?: boolean;
  className?: string;
  label?: string;
}

const nowMs = (): number => (typeof performance !== "undefined" ? performance.now() : Date.now());

/**
 * Port of proto-html/r83/shared/ui.js anchors + momo.js Hermite flight.
 * Reuses MomoAvatar (momo-engine) and drives transforms exclusively via refs + rAF
 * (0 React state commits per frame, idempotent under React StrictMode).
 * Also flies the same single Momo cleanly to top-center during hand-reacquire alerts.
 */
export const MomoStage = forwardRef<MomoStageHandle, MomoStageProps>(function MomoStage(
  { at = "corner", expression, sleeping = false, flapKey, waveKey, fog, pointKey, pointSide, gazeTarget, endingTarget, from, hidden = false, className, label },
  ref,
) {
  const handAlert = useHandReacquireAlert();
  const alertActive = handAlert.active;
  const alertRef = useRef(alertActive);
  alertRef.current = alertActive;

  const hostRef = useRef<HTMLDivElement>(null);
  const initialAnchorRef = useRef<AnchorName>(at);
  const initialFromRef = useRef<Pose | undefined>(from);
  const anchorRef = useRef<AnchorName>(at);
  const poseRef = useRef<Pose>({ x: 0, y: 0, s: 1, r: 0 });
  const screenPoseRef = useRef<Pose>({ x: 0, y: 0, s: 1, r: 0 });
  const customPoseRef = useRef(false);
  const wasAlertRef = useRef(false);
  const baseRef = useRef<Base>({ w: 176, h: 261 });
  const targetRef = useRef(endingTarget);
  targetRef.current = endingTarget;

  const flightRef = useRef<ActiveFlight | null>(null);
  const rafRef = useRef<number>(0);
  const [base, setBase] = useState<Base>(() => baseRef.current);
  const gazeFnRef = useRef(gazeTarget);
  gazeFnRef.current = gazeTarget;
  const hasGaze = Boolean(gazeTarget) && !alertActive;
  const avatarRef = useRef<MomoAvatarHandle>(null);
  const squashTweenRef = useRef<gsap.core.Timeline | null>(null);
  useEffect(
    () => () => {
      squashTweenRef.current?.kill();
      squashTweenRef.current = null;
    },
    [],
  );

  /**
   * Gaze runs entirely through the avatar handle: Momo's own centre comes from poseRef (no layout read) and the
   * target rect is re-read at most every GAZE_TARGET_MS. Zero React renders per frame (R12 PERF-2).
   */
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!hasGaze) {
      avatarRef.current?.setGaze(null);
      return;
    }
    let raf = 0;
    let lastX = Number.NaN;
    let lastY = Number.NaN;
    let target: { left: number; top: number; width: number; height: number } | null = null;
    let targetAt = -Infinity;
    const stepGaze = (now: number) => {
      const fn = gazeFnRef.current;
      if (fn && now - targetAt >= GAZE_TARGET_MS) {
        targetAt = now;
        target = fn();
      }
      const b = baseRef.current, p = poseRef.current;
      if (target && b.w > 0 && b.h > 0) {
        const tx = target.left + target.width / 2;
        const ty = target.top + target.height / 2;
        const mx = p.x;
        const my = p.y - (b.h * p.s) / 2 + (b.h * p.s) * 0.34;
        const angle = Math.atan2(ty - my, tx - mx);
        const dist = Math.min(1, Math.hypot(tx - mx, ty - my) / 400);
        const gx = Math.round(Math.cos(angle) * 34 * dist);
        const gy = Math.round(Math.sin(angle) * 28 * dist);
        if (gx !== lastX || gy !== lastY) {
          lastX = gx;
          lastY = gy;
          avatarRef.current?.setGaze({ x: gx, y: gy });
        }
      }
      raf = window.requestAnimationFrame(stepGaze);
    };
    raf = window.requestAnimationFrame(stepGaze);
    return () => { window.cancelAnimationFrame(raf); };
  }, [hasGaze]);

  /** Screen-space velocity from the pose delta, pushed into the engine so it never measures layout (PERF-3). */
  useEffect(() => {
    if (typeof window === "undefined") return;
    let raf = 0;
    let last = { x: poseRef.current.x, y: poseRef.current.y, t: nowMs() };
    const tick = () => {
      const now = nowMs();
      const p = poseRef.current;
      const dt = Math.max(0.001, (now - last.t) / 1000);
      avatarRef.current?.setExternalVelocity((p.x - last.x) / dt, (p.y - last.y) / dt);
      last = { x: p.x, y: p.y, t: now };
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => { window.cancelAnimationFrame(raf); };
  }, []);

  const computeAnchor = useCallback((name: AnchorName) => {
    if (typeof window === "undefined") return { x: 0, y: 0, s: 1 };
    return anchorPoint(name, { w: window.innerWidth, h: window.innerHeight }, baseRef.current, targetRef.current?.() ?? undefined);
  }, []);

  const computeTopAlert = useCallback(() => {
    if (typeof window === "undefined") return { x: 0, y: 0, s: 1 };
    return topAlertAnchorPoint({ w: window.innerWidth, h: window.innerHeight }, baseRef.current);
  }, []);

  const applyPose = useCallback(() => {
    const el = hostRef.current;
    if (!el) return;
    const p = poseRef.current, b = baseRef.current;
    el.dataset.anchor = alertRef.current ? "top" : anchorRef.current;
    el.style.left = "0px";
    el.style.top = "0px";
    el.style.width = `${b.w}px`;
    el.style.height = `${b.h}px`;
    el.style.transformOrigin = "50% 50%";
    el.style.transform = `translate3d(${p.x.toFixed(2)}px,${p.y.toFixed(2)}px,0) translate(-50%,-50%) rotate(${p.r.toFixed(2)}deg) scale(${Math.max(0.015, p.s).toFixed(4)})`;
    el.dataset.flying = flightRef.current ? "true" : "false";
    avatarRef.current?.setHostHeight(b.h);
  }, []);

  const cancelFlight = useCallback(() => {
    if (rafRef.current && typeof window !== "undefined") {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    const prev = flightRef.current;
    flightRef.current = null;
    prev?.resolve();
  }, []);

  const startFlight = useCallback(
    (points: readonly PathPoint[], duration: number): Promise<void> => {
      cancelFlight();
      if (typeof window === "undefined" || duration <= 0 || points.length === 0) {
        const last = points[points.length - 1];
        if (last) {
          poseRef.current = { x: last.x, y: last.y, s: last.s, r: last.r };
          applyPose();
        }
        return Promise.resolve();
      }
      const { promise, resolve } = Promise.withResolvers<void>();
      flightRef.current = {
        start: nowMs(),
        duration,
        points,
        resolve,
      };
      const step = (now: number) => {
        const active = flightRef.current;
        if (!active) { rafRef.current = 0; return; }
        const t = clamp((now - active.start) / active.duration, 0, 1);
        poseRef.current = samplePath(active.points, t);
        applyPose();
        if (t >= 1) { flightRef.current = null; rafRef.current = 0; active.resolve(); return; }
        rafRef.current = window.requestAnimationFrame(step);
      };
      rafRef.current = window.requestAnimationFrame(step);
      return promise;
    },
    [applyPose, cancelFlight],
  );

  useImperativeHandle(ref, () => ({
    moveTo(name, ms = 900, tilt = 0) {
      anchorRef.current = name;
      customPoseRef.current = false;
      const dest = computeAnchor(name);
      screenPoseRef.current = { x: dest.x, y: dest.y, s: dest.s, r: 0 };
      if (alertRef.current) return Promise.resolve();
      if (ms <= 0) {
        cancelFlight();
        poseRef.current = { ...screenPoseRef.current };
        applyPose();
        return Promise.resolve();
      }
      const pts = momoPath(poseRef.current, dest, tilt);
      if (!pts) { cancelFlight(); applyPose(); return Promise.resolve(); }
      return startFlight(pts, ms);
    },
    flyToPoint(dest, ms = 680, tilt) {
      const vw = typeof window !== "undefined" ? window.innerWidth || 1280 : 1280;
      const vh = typeof window !== "undefined" ? window.innerHeight || 720 : 720;
      const scale = clamp(dest.s ?? poseRef.current.s ?? 0.72, 0.44, 1.05);
      const hw = (baseRef.current.w * scale) / 2;
      const hh = (baseRef.current.h * scale) / 2;
      const clamped = {
        x: clamp(dest.x, hw + 14, Math.max(hw + 14, vw - hw - 14)),
        y: clamp(dest.y, hh + 14, Math.max(hh + 14, vh - hh - 14)),
        s: scale,
      };
      customPoseRef.current = true;
      screenPoseRef.current = { x: clamped.x, y: clamped.y, s: clamped.s, r: 0 };
      if (alertRef.current) return Promise.resolve();
      if (ms <= 0) {
        cancelFlight();
        poseRef.current = { ...screenPoseRef.current };
        applyPose();
        return Promise.resolve();
      }
      const autoTilt = tilt !== undefined ? tilt : clamp((clamped.x - poseRef.current.x) * 0.025, -9, 9);
      const pts = momoPath(poseRef.current, clamped, autoTilt);
      if (!pts) { cancelFlight(); applyPose(); return Promise.resolve(); }
      return startFlight(pts, ms);
    },
    moveAlong(points, ms) {
      const last = points[points.length - 1];
      if (last) {
        customPoseRef.current = true;
        screenPoseRef.current = { x: last.x, y: last.y, s: last.s, r: last.r };
      }
      if (alertRef.current) return Promise.resolve();
      return startFlight(points, ms);
    },
    setPose(next) {
      screenPoseRef.current = { x: next.x, y: next.y, s: next.s, r: next.r };
      if (alertRef.current) return;
      cancelFlight();
      poseRef.current = { ...screenPoseRef.current };
      applyPose();
    },
    squash() {
      if (alertRef.current) return;
      const inner = hostRef.current?.querySelector(".momo-art");
      if (!inner) return;
      squashTweenRef.current?.kill();
      gsap.killTweensOf(inner);
      squashTweenRef.current = gsap.timeline()
        .to(inner, { scaleX: 1.03, scaleY: 0.95, duration: 0.28, ease: "sine.inOut" })
        .to(inner, { scaleX: 1, scaleY: 1, duration: 0.4, ease: "elastic.out(1, 0.5)" })
        .eventCallback("onComplete", () => {
          squashTweenRef.current = null;
        });
    },
    rect() {
      const r = hostRef.current?.getBoundingClientRect();
      return r ? { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height } : null;
    },
    anchor: () => anchorRef.current,
    pose: () => ({ ...poseRef.current }),
    base: () => ({ ...baseRef.current }),
    element: () => hostRef.current,
  }), [applyPose, cancelFlight, computeAnchor, startFlight]);

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return;
    const fit = () => {
      const next = momoBase({ w: window.innerWidth, h: window.innerHeight });
      baseRef.current = next;
      setBase((prev) => (prev.w === next.w && prev.h === next.h ? prev : next));
    };
    fit();
    anchorRef.current = initialAnchorRef.current;
    const startFrom = initialFromRef.current;
    if (startFrom) {
      screenPoseRef.current = { x: startFrom.x, y: startFrom.y, s: startFrom.s, r: startFrom.r };
    } else {
      const a = computeAnchor(anchorRef.current);
      screenPoseRef.current = { x: a.x, y: a.y, s: a.s, r: 0 };
    }
    if (alertRef.current) {
      wasAlertRef.current = true;
      const topPose = computeTopAlert();
      poseRef.current = { x: topPose.x, y: topPose.y, s: topPose.s, r: 0 };
    } else {
      poseRef.current = { ...screenPoseRef.current };
    }
    applyPose();

    const onResize = () => {
      fit();
      if (customPoseRef.current) {
        const vw = window.innerWidth || 1280;
        const vh = window.innerHeight || 720;
        const cur = screenPoseRef.current;
        const hw = (baseRef.current.w * cur.s) / 2;
        const hh = (baseRef.current.h * cur.s) / 2;
        screenPoseRef.current = {
          ...cur,
          x: clamp(cur.x, hw + 14, Math.max(hw + 14, vw - hw - 14)),
          y: clamp(cur.y, hh + 14, Math.max(hh + 14, vh - hh - 14)),
        };
      } else {
        const a = computeAnchor(anchorRef.current);
        screenPoseRef.current = { x: a.x, y: a.y, s: a.s, r: 0 };
      }
      if (!flightRef.current) {
        if (alertRef.current) {
          const topPose = computeTopAlert();
          poseRef.current = { x: topPose.x, y: topPose.y, s: topPose.s, r: 0 };
        } else {
          poseRef.current = { ...screenPoseRef.current };
        }
      }
      applyPose();
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelFlight();
    };
  }, [applyPose, cancelFlight, computeAnchor, computeTopAlert]);

  useIsoLayoutEffect(() => {
    if (typeof window === "undefined") return;
    if (alertActive && !wasAlertRef.current) {
      wasAlertRef.current = true;
      const dest = computeTopAlert();
      const pts = momoPath(poseRef.current, dest, -4);
      if (pts) void startFlight(pts, ALERT_FLIGHT_MS);
      else { poseRef.current = { x: dest.x, y: dest.y, s: dest.s, r: 0 }; applyPose(); }
    } else if (!alertActive && wasAlertRef.current) {
      wasAlertRef.current = false;
      const dest = screenPoseRef.current;
      const pts = momoPath(poseRef.current, { x: dest.x, y: dest.y, s: dest.s }, 3);
      if (pts) void startFlight(pts, RETURN_FLIGHT_MS);
      else { poseRef.current = { ...dest }; applyPose(); }
    }
  }, [alertActive, applyPose, computeTopAlert, startFlight]);

  useIsoLayoutEffect(() => { applyPose(); }, [base, applyPose]);

  const visibleNow = alertActive || !hidden;
  const activeExpression: MomoExpression = alertActive ? "Penasaran" : expression;
  const activeSleeping = alertActive ? false : sleeping;
  const activeFog = alertActive ? 0 : fog;

  return (
    <div
      ref={hostRef}
      className={`s2-momo${className ? ` ${className}` : ""}`}
      data-anchor={alertActive ? "top" : at}
      data-hand-alert={alertActive ? "true" : undefined}
      aria-hidden={!visibleNow || undefined}
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        zIndex: alertActive ? 62 : undefined,
        pointerEvents: "none",
        display: visibleNow ? "flex" : "none",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <MomoAvatar
        ref={avatarRef}
        expression={activeExpression}
        height={base.h}
        trackMotion
        sleeping={activeSleeping}
        flapKey={flapKey}
        waveKey={waveKey}
        fog={activeFog}
        pointKey={alertActive ? undefined : pointKey}
        pointSide={alertActive ? undefined : pointSide}
        label={alertActive ? "Momo meminta tangan terbuka" : label}
      />
    </div>
  );
});
