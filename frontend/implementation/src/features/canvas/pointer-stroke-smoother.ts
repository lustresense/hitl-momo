import {
  POINTER_STROKE_CHASE_TAU_MS,
  POINTER_STROKE_MIN_DIST_PX,
  POINTER_STROKE_ONE_EURO_BETA,
  POINTER_STROKE_ONE_EURO_MIN_CUTOFF,
  R1_ONE_EURO_D_CUTOFF,
  R1_T_GAP_MAX_MS,
} from "@/src/nui/core/constants";
import { OneEuro1D, type OneEuroParams } from "@/src/nui/sources/hand/one-euro";
import { chase } from "@/src/nui/sources/hand/pointer-filter";

export interface ViewportPt {
  readonly x: number;
  readonly y: number;
}

const POINTER_STROKE_SNAP_JUMP_PX = 120;

export const POINTER_STROKE_ONE_EURO: OneEuroParams = {
  minCutoff: POINTER_STROKE_ONE_EURO_MIN_CUTOFF,
  beta: POINTER_STROKE_ONE_EURO_BETA,
  dCutoff: R1_ONE_EURO_D_CUTOFF,
  maxGapMs: R1_T_GAP_MAX_MS,
};

/**
 * Stabilizer in CSS viewport pixels for mouse/touch pencil strokes, aligned with
 * the hand-mode nib feel: 1-Euro filter + exponential chase glide + minimum chord spacing.
 * Snaps on extreme single-sample jumps (>120 px), preserves exact start, and flushes exact
 * final raw point on release.
 */
export class PointerStrokeSmoother {
  private readonly fx = new OneEuro1D({ ...POINTER_STROKE_ONE_EURO });
  private readonly fy = new OneEuro1D({ ...POINTER_STROKE_ONE_EURO });
  private readonly tauMs: number;
  private readonly minDistPx: number;
  private active = false;
  private display: ViewportPt | null = null;
  private lastEmitted: ViewportPt | null = null;
  private lastT: number | null = null;
  private lastRaw: ViewportPt | null = null;

  constructor(
    opts: {
      readonly tauMs?: number;
      readonly minDistPx?: number;
    } = {},
  ) {
    this.tauMs = opts.tauMs ?? POINTER_STROKE_CHASE_TAU_MS;
    this.minDistPx = opts.minDistPx ?? POINTER_STROKE_MIN_DIST_PX;
  }

  begin(x: number, y: number, tMs: number): ViewportPt {
    this.fx.reset();
    this.fy.reset();
    const start = { x: this.fx.filter(x, tMs), y: this.fy.filter(y, tMs) };
    this.active = true;
    this.display = start;
    this.lastEmitted = start;
    this.lastT = tMs;
    this.lastRaw = { x, y };
    return start;
  }

  update(x: number, y: number, tMs: number): ViewportPt | null {
    if (!this.active || !this.display || !this.lastEmitted || this.lastT === null || !this.lastRaw) {
      return this.begin(x, y, tMs);
    }
    const rawJump = Math.hypot(x - this.lastRaw.x, y - this.lastRaw.y);
    this.lastRaw = { x, y };
    if (rawJump >= POINTER_STROKE_SNAP_JUMP_PX || tMs - this.lastT > POINTER_STROKE_ONE_EURO.maxGapMs) {
      this.fx.reset();
      this.fy.reset();
      const snapped = { x: this.fx.filter(x, tMs), y: this.fy.filter(y, tMs) };
      this.display = snapped;
      this.lastEmitted = snapped;
      this.lastT = tMs;
      return snapped;
    }
    const filtered = { x: this.fx.filter(x, tMs), y: this.fy.filter(y, tMs) };
    const dtMs = Math.max(0, tMs - this.lastT);
    this.display = this.tauMs > 0 ? chase(this.display, filtered, dtMs, this.tauMs) : filtered;
    if (tMs > this.lastT) this.lastT = tMs;
    if (
      this.minDistPx > 0 &&
      Math.hypot(this.display.x - this.lastEmitted.x, this.display.y - this.lastEmitted.y) < this.minDistPx
    ) {
      return null;
    }
    this.lastEmitted = { x: this.display.x, y: this.display.y };
    return this.lastEmitted;
  }

  finish(): ViewportPt | null {
    const end = this.active ? this.lastRaw : null;
    this.reset();
    return end;
  }

  reset(): void {
    this.active = false;
    this.display = null;
    this.lastEmitted = null;
    this.lastT = null;
    this.lastRaw = null;
    this.fx.reset();
    this.fy.reset();
  }
}
