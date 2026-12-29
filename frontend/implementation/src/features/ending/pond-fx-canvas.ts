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

export interface PondFxState {
  time: number;
  beamAlpha: number;
  beamRise: number;
  splashFlash: number;
}

export interface PondFxCanvasHandle {
  readonly state: PondFxState;
  triggerSplash(): void;
  startBeam(): void;
  tick(dt: number): void;
  destroy(): void;
}

export const PROTO_POND_FRAC_X = 0.76;
export const PROTO_POND_FRAC_Y = 0.752;
export const LAKE_IMAGE_TOP_OFFSET = 0.1;

/**
 * Canvas 2D FX engine for Ending Danau:
 * gravity water droplets, concentric ripples, underwater bubbles,
 * sky-blue + Momo-orange magic beam, and floating light motes.
 */
export function createPondFxCanvas(params: {
  readonly fxLayer: HTMLElement;
  readonly worldEl: HTMLElement;
  readonly pondFracX: number;
  readonly pondFracY: number;
}): PondFxCanvasHandle {
  const { fxLayer, worldEl, pondFracX, pondFracY } = params;

  const fxCanvas = document.createElement("canvas");
  fxCanvas.className = "sb-ending-fx-canvas";
  fxLayer.appendChild(fxCanvas);
  const fxCtx = fxCanvas.getContext("2d");

  const state: PondFxState = {
    time: 0,
    beamAlpha: 0,
    beamRise: 0,
    splashFlash: 0,
  };

  const droplets: Droplet[] = [];
  const ripples: Ripple[] = [];
  const bubbles: Bubble[] = [];
  let motes: Mote[] = [];

  const resize = () => {
    const rect = worldEl.getBoundingClientRect();
    const w = Math.max(640, Math.round(rect.width || worldEl.offsetWidth || 1000));
    const h = Math.max(360, Math.round(rect.height || worldEl.offsetHeight || 562));
    if (fxCanvas.width !== w || fxCanvas.height !== h) {
      fxCanvas.width = w;
      fxCanvas.height = h;
    }
  };
  resize();
  if (typeof window !== "undefined") {
    window.addEventListener("resize", resize);
  }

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

  return {
    state,
    triggerSplash() {
      resize();
      const w = fxCanvas.width;
      const h = fxCanvas.height;
      const cx = w * pondFracX;
      const wy = h * pondFracY;

      state.splashFlash = 1.0;

      for (let i = 0; i < 20; i++) {
        const spread = (i / 19) * 2 - 1;
        const speed = (135 + Math.random() * 145) * (0.72 + (1 - Math.abs(spread) * 0.45));
        const angle = -Math.PI / 2 + spread * 0.82 + (Math.random() - 0.5) * 0.14;
        droplets.push({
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
        ripples.push({
          x: cx,
          y: wy + 2,
          age: -i * 0.16,
          maxAge: 1.25 + i * 0.25,
          maxRx: (68 + i * 32) * (w / 1000),
          maxRy: (11 + i * 4.5) * (h / 562),
        });
      }

      for (let i = 0; i < 6; i++) {
        bubbles.push({
          x: cx + (Math.random() - 0.5) * 34 * (w / 1000),
          y: wy + (14 + Math.random() * 18) * (h / 562),
          vy: -(24 + Math.random() * 18) * (h / 562),
          r: (2.0 + Math.random() * 2.2) * (w / 1000),
          age: -(0.22 + i * 0.09),
          maxAge: 0.65 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2,
        });
      }
    },
    startBeam() {
      motes = [];
      for (let i = 0; i < 20; i++) motes.push(spawnBeamMote(true));
    },
    tick(dt) {
      if (!fxCtx) return;
      state.time += dt;
      const w = fxCanvas.width;
      const h = fxCanvas.height;
      const cx = w * pondFracX;
      const wy = h * pondFracY;
      const beamTop = h * 0.07;
      const beamH = Math.max(60, wy - beamTop);

      fxCtx.clearRect(0, 0, w, h);

      if (state.beamAlpha > 0.005) {
        const a = state.beamAlpha;
        const rise = Math.max(0.05, Math.min(1, state.beamRise));
        const curTop = wy - beamH * rise;
        const breathe = 1 + Math.sin(state.time * 2.6) * 0.025;

        fxCtx.save();
        if ("filter" in fxCtx) fxCtx.filter = "blur(12px)";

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

        const ringP = (state.time * 0.65) % 1;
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

        for (let i = 0; i < motes.length; i++) {
          let m = motes[i]!;
          m.life += dt;
          m.y += m.vy * dt;
          if (m.life >= m.maxLife || m.y < curTop) {
            m = spawnBeamMote(false);
            motes[i] = m;
          }
          const u = m.life / m.maxLife;
          const ma = Math.sin(u * Math.PI) * a * 0.85;
          if (ma <= 0.02) continue;
          const mx = m.baseX + Math.sin(state.time * 2.0 + m.phase + u * 4) * 10 * (w / 1000);
          fxCtx.fillStyle = m.isOrange
            ? `rgba(239, 122, 55, ${ma.toFixed(3)})`
            : `rgba(255, 254, 250, ${ma.toFixed(3)})`;
          fxCtx.beginPath();
          fxCtx.arc(mx, m.y, m.r, 0, Math.PI * 2);
          fxCtx.fill();
        }
      }

      if (state.splashFlash > 0.01) {
        state.splashFlash = Math.max(0, state.splashFlash - dt * 3.4);
        const sf = state.splashFlash;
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

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]!;
        rp.age += dt;
        if (rp.age < 0) continue;
        if (rp.age >= rp.maxAge) {
          ripples.splice(i, 1);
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
      for (let i = droplets.length - 1; i >= 0; i--) {
        const d = droplets[i]!;
        d.life += dt;
        d.vy += gravity * dt;
        d.vx *= 0.992;
        d.x += d.vx * dt;
        d.y += d.vy * dt;
        if (d.life >= d.maxLife || (d.y > wy + 8 && d.vy > 0)) {
          droplets.splice(i, 1);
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

      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i]!;
        b.age += dt;
        if (b.age < 0) continue;
        if (b.age >= b.maxAge || b.y < wy - 4) {
          bubbles.splice(i, 1);
          continue;
        }
        b.y += b.vy * dt;
        const bx = b.x + Math.sin(state.time * 6 + b.phase) * 2.5;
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
    },
    destroy() {
      if (typeof window !== "undefined") {
        window.removeEventListener("resize", resize);
      }
      fxCanvas.remove();
    },
  };
}
