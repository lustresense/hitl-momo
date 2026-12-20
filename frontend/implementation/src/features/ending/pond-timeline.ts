import gsap from "gsap";
import { CharacterAnimationAdapter } from "@/src/game/character/character-animation-adapter";
import type { GameTerminalPhase } from "@/src/game/character/character-types";
import { worldPercentX, worldPercentY } from "./end-camera";
import { POND_EXIT_X, POND_X, sampleGroundY } from "./end-walker";

export {
  createThinmanFrontRig,
  extractThinmanFrontParts,
  type ThinmanFrontParts,
  type ThinmanFrontRig,
} from "./thinman-front-rig";

/**
 * Utilitas timeline GSAP danau Sketchbook & renderer sisi Thinman (Style 2.0):
 * - Thinman (Versi 1 Sketchbook) melompat nyemplung ke danau
 * - Cipratan air fisika gravitasi, riak konsentris, & gelembung udara bawah air
 * - Cahaya biru langit + kilau oranye Momo halus naik dari dasar danau
 * - Thinman berubah menjadi Versi 2 (Alive putih gaya Momo) dan meluncur kembali ke pulau rumput
 */

const ADAPTER_VELOCITY_SCALE = 2.6;

export interface HeroMotionState {
  readonly vx: number;
  readonly vy: number;
  readonly on: boolean;
  readonly face: 1 | -1;
}

export interface HeroSideRenderer {
  place(px: number, py: number): void;
  update(st: HeroMotionState, dt: number, terminal?: GameTerminalPhase): void;
  stand(face?: 1 | -1): void;
}

function mountTrustedSvg(container: HTMLElement, svgMarkup: string): void {
  if (typeof DOMParser === "undefined") {
    container.replaceChildren();
    return;
  }
  const doc = new DOMParser().parseFromString(svgMarkup, "image/svg+xml");
  const svgRoot = doc.documentElement;
  if (!svgRoot || svgRoot.tagName.toLowerCase() === "parsererror") {
    container.replaceChildren();
    return;
  }
  container.replaceChildren(container.ownerDocument.importNode(svgRoot, true));
}

export function createHeroSideRenderer(
  heroEl: HTMLElement,
  artEl: HTMLElement,
): HeroSideRenderer {
  const adapter = new CharacterAnimationAdapter({ variant: "A" });
  let currentFace: 1 | -1 = 1;

  return {
    place(px, py) {
      heroEl.style.left = `${worldPercentX(px)}%`;
      heroEl.style.top = `${worldPercentY(py)}%`;
    },
    update(st, dt, terminal) {
      adapter.update(
        {
          x: 0,
          y: 0,
          vx: st.vx * ADAPTER_VELOCITY_SCALE,
          vy: st.vy * ADAPTER_VELOCITY_SCALE,
          grounded: st.on,
          facing: st.face,
          terminalPhase: terminal,
        },
        dt,
      );
      mountTrustedSvg(artEl, adapter.renderSvg(st.face));
      currentFace = st.face;
      heroEl.classList.toggle("flip", st.face < 0);
    },
    stand(face = currentFace) {
      currentFace = face;
      adapter.reset();
      adapter.update({ x: 0, y: 0, vx: 0, vy: 0, grounded: true, facing: face }, 0.016);
      mountTrustedSvg(artEl, adapter.renderSvg(face));
      heroEl.classList.toggle("flip", face < 0);
    },
  };
}

export interface PondDiveParams {
  readonly heroEl: HTMLElement;
  readonly pondEl: HTMLElement;
  readonly fxLayer: HTMLElement;
  readonly worldEl: HTMLElement;
  readonly heroRenderer: HeroSideRenderer;
  readonly startX: number;
  readonly onFollowCam: (x: number) => void;
  readonly onAlive?: () => void;
}

interface Droplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  isLight: boolean;
}

interface Ripple {
  x: number;
  y: number;
  age: number;
  maxAge: number;
  maxRx: number;
  maxRy: number;
}

interface Bubble {
  x: number;
  y: number;
  vy: number;
  r: number;
  age: number;
  maxAge: number;
  phase: number;
}

interface Mote {
  baseX: number;
  y: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  phase: number;
  isOrange: boolean;
}

/**
 * Animasi danau Sketchbook Style 2.0:
 * lompat -> cipratan air + riak + gelembung -> tenggelam -> cahaya biru/oranye naik dari bawah ->
 * transformasi Alive (putih gaya Momo) -> meluncur kembali ke pulau rumput + bounce mendarat.
 */
export function runPondDiveSequence(
  params: PondDiveParams,
): { readonly promise: Promise<void>; readonly cancel: () => void } {
  const { heroEl, pondEl, fxLayer, worldEl, heroRenderer, startX, onFollowCam, onAlive } = params;
  let cancelled = false;
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const tweens = new Set<gsap.core.Animation>();

  const fxCanvas = document.createElement("canvas");
  fxCanvas.className = "sb-ending-fx-canvas";
  fxLayer.appendChild(fxCanvas);
  const fxCtx = fxCanvas.getContext("2d");

  const fxState = {
    time: 0,
    beamAlpha: 0,
    beamRise: 0,
    splashFlash: 0,
    droplets: [] as Droplet[],
    ripples: [] as Ripple[],
    bubbles: [] as Bubble[],
    motes: [] as Mote[],
  };

  const cyu = sampleGroundY(POND_X);
  const pondFracX = worldPercentX(POND_X) / 100;
  const pondFracY = worldPercentY(cyu) / 100;

  const resizeFx = () => {
    const rect = worldEl.getBoundingClientRect();
    const w = Math.max(640, Math.round(rect.width || worldEl.offsetWidth || 1000));
    const h = Math.max(360, Math.round(rect.height || worldEl.offsetHeight || 562));
    if (fxCanvas.width !== w || fxCanvas.height !== h) {
      fxCanvas.width = w;
      fxCanvas.height = h;
    }
  };
  resizeFx();

  const triggerLakeSplash = () => {
    resizeFx();
    const w = fxCanvas.width;
    const h = fxCanvas.height;
    const cx = w * pondFracX;
    const wy = h * pondFracY;

    fxState.splashFlash = 1.0;

    for (let i = 0; i < 20; i++) {
      const spread = (i / 19) * 2 - 1;
      const speed = (135 + Math.random() * 145) * (0.72 + (1 - Math.abs(spread) * 0.45));
      const angle = -Math.PI / 2 + spread * 0.82 + (Math.random() - 0.5) * 0.14;
      fxState.droplets.push({
        x: cx + spread * 14 + (Math.random() - 0.5) * 6,
        y: wy,
        vx: Math.cos(angle) * speed * (w / 1000),
        vy: Math.sin(angle) * speed * (h / 562),
        r: (2.2 + Math.random() * 3.0) * (w / 1000),
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
        isLight: Math.random() < 0.42,
      });
    }

    for (let i = 0; i < 3; i++) {
      fxState.ripples.push({
        x: cx,
        y: wy + 2,
        age: -i * 0.16,
        maxAge: 1.25 + i * 0.25,
        maxRx: (68 + i * 32) * (w / 1000),
        maxRy: (11 + i * 4.5) * (h / 562),
      });
    }

    for (let i = 0; i < 6; i++) {
      fxState.bubbles.push({
        x: cx + (Math.random() - 0.5) * 34 * (w / 1000),
        y: wy + (14 + Math.random() * 18) * (h / 562),
        vy: -(24 + Math.random() * 18) * (h / 562),
        r: (2.0 + Math.random() * 2.2) * (w / 1000),
        age: -(0.22 + i * 0.09),
        maxAge: 0.65 + Math.random() * 0.25,
        phase: Math.random() * Math.PI * 2,
      });
    }
  };

  const spawnBeamMote = (prewarm = false): Mote => {
    const w = fxCanvas.width;
    const h = fxCanvas.height;
    const cx = w * pondFracX;
    const wy = h * pondFracY;
    const beamH = wy - h * 0.08;
    const life = prewarm ? Math.random() * 2.0 : 0;
    return {
      baseX: cx + (Math.random() - 0.5) * 86 * (w / 1000),
      y: wy - (life / 2.2) * beamH,
      vy: -(68 + Math.random() * 52) * (h / 562),
      r: (1.5 + Math.random() * 2.1) * (w / 1000),
      life,
      maxLife: 1.8 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      isOrange: Math.random() < 0.28,
    };
  };

  const startBeamFx = () => {
    fxState.motes = [];
    for (let i = 0; i < 20; i++) fxState.motes.push(spawnBeamMote(true));
  };

  const tickFx = (_t: number, ms: number) => {
    if (cancelled || !fxCtx) return;
    const dt = Math.max(0.001, Math.min(ms, 50) / 1000);
    fxState.time += dt;
    const w = fxCanvas.width;
    const h = fxCanvas.height;
    const cx = w * pondFracX;
    const wy = h * pondFracY;
    const beamTop = h * 0.07;
    const beamH = Math.max(60, wy - beamTop);

    fxCtx.clearRect(0, 0, w, h);

    if (fxState.beamAlpha > 0.005) {
      const a = fxState.beamAlpha;
      const rise = Math.max(0.05, Math.min(1, fxState.beamRise));
      const curTop = wy - beamH * rise;
      const breathe = 1 + Math.sin(fxState.time * 2.6) * 0.025;

      fxCtx.save();
      if ("filter" in fxCtx) fxCtx.filter = "blur(12px)";

      // Outer sky-blue atmospheric veil
      const gOut = fxCtx.createLinearGradient(cx, wy, cx, curTop);
      gOut.addColorStop(0, `rgba(54, 150, 222, ${(0.34 * a).toFixed(3)})`);
      gOut.addColorStop(0.55, `rgba(92, 182, 238, ${(0.18 * a).toFixed(3)})`);
      gOut.addColorStop(1, "rgba(130, 206, 248, 0)");
      fxCtx.fillStyle = gOut;
      fxCtx.beginPath();
      fxCtx.moveTo(cx - 38 * breathe * (w / 1000), wy);
      fxCtx.lineTo(cx - 118 * breathe * (w / 1000), curTop);
      fxCtx.lineTo(cx + 118 * breathe * (w / 1000), curTop);
      fxCtx.lineTo(cx + 38 * breathe * (w / 1000), wy);
      fxCtx.closePath();
      fxCtx.fill();

      // Focused cerulean mid shaft
      const gMid = fxCtx.createLinearGradient(cx, wy, cx, curTop);
      gMid.addColorStop(0, `rgba(42, 136, 214, ${(0.44 * a).toFixed(3)})`);
      gMid.addColorStop(0.62, `rgba(74, 168, 232, ${(0.24 * a).toFixed(3)})`);
      gMid.addColorStop(1, "rgba(120, 200, 245, 0)");
      fxCtx.fillStyle = gMid;
      fxCtx.beginPath();
      fxCtx.moveTo(cx - 24 * breathe * (w / 1000), wy);
      fxCtx.lineTo(cx - 62 * breathe * (w / 1000), curTop);
      fxCtx.lineTo(cx + 62 * breathe * (w / 1000), curTop);
      fxCtx.lineTo(cx + 24 * breathe * (w / 1000), wy);
      fxCtx.closePath();
      fxCtx.fill();

      // Warm Momo-orange inner shimmer near waterline
      const orgTop = wy - beamH * rise * 0.68;
      const gOrg = fxCtx.createLinearGradient(cx, wy, cx, orgTop);
      gOrg.addColorStop(0, `rgba(239, 122, 55, ${(0.28 * a).toFixed(3)})`);
      gOrg.addColorStop(0.55, `rgba(246, 158, 92, ${(0.12 * a).toFixed(3)})`);
      gOrg.addColorStop(1, "rgba(246, 158, 92, 0)");
      fxCtx.fillStyle = gOrg;
      fxCtx.beginPath();
      fxCtx.moveTo(cx - 14 * (w / 1000), wy);
      fxCtx.lineTo(cx - 30 * (w / 1000), orgTop);
      fxCtx.lineTo(cx + 30 * (w / 1000), orgTop);
      fxCtx.lineTo(cx + 14 * (w / 1000), wy);
      fxCtx.closePath();
      fxCtx.fill();

      // Luminous elliptical pool on lake surface
      const gPool = fxCtx.createRadialGradient(cx, wy, 4, cx, wy, 74 * (w / 1000));
      gPool.addColorStop(0, `rgba(255, 252, 245, ${(0.68 * a).toFixed(3)})`);
      gPool.addColorStop(0.35, `rgba(242, 148, 86, ${(0.34 * a).toFixed(3)})`);
      gPool.addColorStop(0.68, `rgba(62, 162, 230, ${(0.32 * a).toFixed(3)})`);
      gPool.addColorStop(1, "rgba(62, 162, 230, 0)");
      fxCtx.fillStyle = gPool;
      fxCtx.save();
      fxCtx.translate(cx, wy);
      fxCtx.scale(1, 0.22);
      fxCtx.beginPath();
      fxCtx.arc(0, 0, 74 * (w / 1000), 0, Math.PI * 2);
      fxCtx.fill();
      fxCtx.restore();
      fxCtx.restore();

      // Breathing refraction ring
      const ringP = (fxState.time * 0.65) % 1;
      fxCtx.save();
      fxCtx.strokeStyle = `rgba(255, 253, 248, ${(0.55 * (1 - ringP) * a).toFixed(3)})`;
      fxCtx.lineWidth = 1.4;
      fxCtx.beginPath();
      fxCtx.ellipse(
        cx,
        wy,
        (26 + ringP * 58) * (w / 1000),
        (4.5 + ringP * 9.5) * (h / 562),
        0,
        0,
        Math.PI * 2,
      );
      fxCtx.stroke();
      fxCtx.restore();

      // Floating light motes
      for (let i = 0; i < fxState.motes.length; i++) {
        let m = fxState.motes[i]!;
        m.life += dt;
        m.y += m.vy * dt;
        if (m.life >= m.maxLife || m.y < curTop) {
          m = spawnBeamMote(false);
          fxState.motes[i] = m;
        }
        const u = m.life / m.maxLife;
        const ma = Math.sin(u * Math.PI) * a * 0.85;
        if (ma <= 0.02) continue;
        const mx = m.baseX + Math.sin(fxState.time * 2.0 + m.phase + u * 4) * 10 * (w / 1000);
        fxCtx.fillStyle = m.isOrange
          ? `rgba(239, 122, 55, ${ma.toFixed(3)})`
          : `rgba(255, 254, 250, ${ma.toFixed(3)})`;
        fxCtx.beginPath();
        fxCtx.arc(mx, m.y, m.r, 0, Math.PI * 2);
        fxCtx.fill();
      }
    }

    if (fxState.splashFlash > 0.01) {
      fxState.splashFlash = Math.max(0, fxState.splashFlash - dt * 3.4);
      const sf = fxState.splashFlash;
      fxCtx.save();
      if ("filter" in fxCtx) fxCtx.filter = "blur(4px)";
      fxCtx.fillStyle = `rgba(226, 244, 252, ${(0.58 * sf).toFixed(3)})`;
      fxCtx.beginPath();
      fxCtx.ellipse(
        cx,
        wy - (1 - sf) * 14 * (h / 562),
        (24 + (1 - sf) * 28) * (w / 1000),
        14 * sf * (h / 562),
        0,
        Math.PI,
        Math.PI * 2,
      );
      fxCtx.fill();
      fxCtx.restore();
    }

    for (let i = fxState.ripples.length - 1; i >= 0; i--) {
      const rp = fxState.ripples[i]!;
      rp.age += dt;
      if (rp.age < 0) continue;
      if (rp.age >= rp.maxAge) {
        fxState.ripples.splice(i, 1);
        continue;
      }
      const u = rp.age / rp.maxAge;
      const ease = 1 - Math.pow(1 - u, 2.2);
      const rx = Math.max(4, rp.maxRx * ease);
      const ry = Math.max(1.5, rp.maxRy * ease);
      const ra = (1 - u) * 0.72;
      fxCtx.save();
      fxCtx.strokeStyle = `rgba(255, 253, 247, ${ra.toFixed(3)})`;
      fxCtx.lineWidth = 1.6 * (1 - u * 0.45);
      fxCtx.beginPath();
      fxCtx.ellipse(rp.x, rp.y, rx, ry, 0, 0, Math.PI * 2);
      fxCtx.stroke();
      fxCtx.strokeStyle = `rgba(82, 134, 162, ${(ra * 0.45).toFixed(3)})`;
      fxCtx.lineWidth = 1.0;
      fxCtx.beginPath();
      fxCtx.ellipse(rp.x, rp.y + 1, rx * 1.04, ry * 1.04, 0, 0, Math.PI * 2);
      fxCtx.stroke();
      fxCtx.restore();
    }

    const gravity = 520 * (h / 562);
    for (let i = fxState.droplets.length - 1; i >= 0; i--) {
      const d = fxState.droplets[i]!;
      d.life += dt;
      d.vy += gravity * dt;
      d.vx *= 0.992;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.life >= d.maxLife || (d.y > wy + 8 && d.vy > 0)) {
        fxState.droplets.splice(i, 1);
        continue;
      }
      const u = d.life / d.maxLife;
      const da = Math.min(1, (1 - u) * 1.6) * 0.92;
      const ang = Math.atan2(d.vy, d.vx);
      fxCtx.save();
      fxCtx.translate(d.x, d.y);
      fxCtx.rotate(ang);
      fxCtx.fillStyle = d.isLight
        ? `rgba(248, 252, 255, ${da.toFixed(3)})`
        : `rgba(116, 174, 202, ${da.toFixed(3)})`;
      fxCtx.strokeStyle = `rgba(68, 114, 140, ${(da * 0.55).toFixed(3)})`;
      fxCtx.lineWidth = 0.9;
      fxCtx.beginPath();
      fxCtx.ellipse(0, 0, d.r * 1.35, d.r * 0.78, 0, 0, Math.PI * 2);
      fxCtx.fill();
      fxCtx.stroke();
      fxCtx.restore();
    }

    for (let i = fxState.bubbles.length - 1; i >= 0; i--) {
      const b = fxState.bubbles[i]!;
      b.age += dt;
      if (b.age < 0) continue;
      if (b.age >= b.maxAge || b.y < wy - 4) {
        fxState.bubbles.splice(i, 1);
        continue;
      }
      b.y += b.vy * dt;
      const bx = b.x + Math.sin(fxState.time * 6 + b.phase) * 2.5;
      const u = b.age / b.maxAge;
      const ba = Math.sin(u * Math.PI) * 0.75;
      fxCtx.save();
      fxCtx.strokeStyle = `rgba(255, 253, 248, ${ba.toFixed(3)})`;
      fxCtx.fillStyle = `rgba(186, 226, 244, ${(ba * 0.35).toFixed(3)})`;
      fxCtx.lineWidth = 1.1;
      fxCtx.beginPath();
      fxCtx.arc(bx, b.y, b.r, 0, Math.PI * 2);
      fxCtx.fill();
      fxCtx.stroke();
      fxCtx.restore();
    }
  };

  gsap.ticker.add(tickFx);

  const sleep = (ms: number): Promise<void> =>
    new Promise((resolve) => {
      if (cancelled) {
        resolve();
        return;
      }
      const id = setTimeout(() => {
        timers.delete(id);
        resolve();
      }, ms);
      timers.add(id);
    });

  const tw = (target: gsap.TweenTarget, vars: gsap.TweenVars): Promise<void> =>
    new Promise((resolve) => {
      if (cancelled) {
        resolve();
        return;
      }
      const tween = gsap.to(target, {
        ...vars,
        onComplete: () => {
          tweens.delete(tween);
          resolve();
        },
      });
      tweens.add(tween);
    });

  const arc = (
    from: readonly [number, number],
    to: readonly [number, number],
    dur: number,
    height: number,
    face: 1 | -1,
    onT?: (t: number) => void,
  ): Promise<void> =>
    new Promise((resolve) => {
      if (cancelled) {
        resolve();
        return;
      }
      const o = { t: 0 };
      const tween = gsap.to(o, {
        t: 1,
        duration: dur,
        ease: "none",
        onUpdate: () => {
          if (cancelled) return;
          const t = o.t;
          const x = from[0] + (to[0] - from[0]) * t;
          const y = from[1] + (to[1] - from[1]) * t - height * 4 * t * (1 - t);
          heroRenderer.place(x, y);
          heroRenderer.update(
            {
              vx: (to[0] - from[0]) / dur,
              vy: (to[1] - from[1]) / dur - (height * 4 * (1 - 2 * t)) / dur,
              on: false,
              face,
            },
            0.016,
          );
          onFollowCam(x);
          onT?.(t);
        },
        onComplete: () => {
          tweens.delete(tween);
          resolve();
        },
      });
      tweens.add(tween);
    });

  const cleanup = () => {
    gsap.ticker.remove(tickFx);
    fxCanvas.remove();
  };

  const promise = (async () => {
    try {
      const u = (worldEl.offsetWidth || 490) / 490;

      // 1. Hop-dive into lake
      await arc([startX, sampleGroundY(startX)], [POND_X, cyu + 4], 0.85, 38, 1);
      if (cancelled) return;

      // 2. Waterline impact splash + ripples + underwater dissolve
      triggerLakeSplash();
      await tw(heroEl, { y: u * 20, scaleY: 0.55, opacity: 0, duration: 0.5, ease: "power2.in" });
      await sleep(520);
      if (cancelled) return;

      // 3. Inverted magic sky-blue + subtle Momo-orange light beam rises from below the lake
      startBeamFx();
      tweens.add(
        gsap.to(pondEl, {
          filter: "drop-shadow(0 0 18px rgba(74, 168, 232, 0.55))",
          duration: 0.55,
          yoyo: true,
          repeat: 1,
        }),
      );
      await tw(fxState, { beamAlpha: 1, beamRise: 1, duration: 0.65, ease: "power2.out" });
      if (cancelled) return;

      // 4. Transform into Alive (Versi 2: Momo-style white cutout) & levitate/glide back to island
      heroEl.classList.add("alive");
      onAlive?.();
      gsap.set(heroEl, {
        opacity: 1,
        y: 0,
        scaleY: 1,
        scale: 0.72,
        filter: "drop-shadow(0 0 14px rgba(130, 206, 248, 0.9))",
      });
      const lx = POND_EXIT_X;
      const ly = sampleGroundY(lx);
      tweens.add(
        gsap.to(fxState, {
          beamAlpha: 0,
          beamRise: 0.35,
          duration: 0.78,
          delay: 0.45,
          ease: "power2.inOut",
        }),
      );
      await arc([POND_X, cyu], [lx, ly], 1.35, 68, -1, (t) => {
        gsap.set(heroEl, {
          scale: 0.72 + 0.28 * t,
          rotation: t < 0.75 ? Math.sin(t * Math.PI * 2) * 10 : 0,
        });
      });
      if (cancelled) return;

      // 5. Soft squash-and-stretch landing bounce on grass
      gsap.set(heroEl, { rotation: 0, scale: 1, filter: "none" });
      heroRenderer.place(lx, ly);
      heroRenderer.update({ vx: 0, vy: 0, on: true, face: -1 }, 0.016);
      await tw(heroEl, { scaleY: 0.88, scaleX: 1.08, duration: 0.14, ease: "sine.out" });
      await tw(heroEl, { scaleY: 1, scaleX: 1, duration: 0.28, ease: "elastic.out(1, 0.55)" });
      await sleep(320);
    } finally {
      cleanup();
    }
  })();

  return {
    promise,
    cancel: () => {
      cancelled = true;
      for (const id of timers) clearTimeout(id);
      timers.clear();
      for (const t of tweens) t.kill();
      tweens.clear();
      cleanup();
    },
  };
}
