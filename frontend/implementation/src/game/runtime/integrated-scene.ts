/**
 * The integrated (stage artwork) scene: a falling object is placed, committed and then the
 * Thinman plays through the level. Owns the scene's mutable game state and exposes it as a
 * KaplayGameHandle. Placement, commit and re-select logic live here because they all mutate
 * the same pending/committed bookkeeping.
 */
import type { KAPLAYCtx } from "kaplay";
import { STICKMAN_ASSET } from "../assets/stickman-svg";
import { CharacterRuntimeBridge } from "../character/character-runtime-bridge";
import type { WorldCreation } from "../creation-store";
import { JumpAssist } from "../jump-assist";
import { getStageGeometry, type StageGeometry } from "../stage-geometry";
import { CharacterSpriteLayer } from "./character-sprite";
import { FALL_DURATION, FALL_START_Y, GRAVITY, JUMP_FORCE, PLAYER_HEIGHT, PLAYER_WIDTH } from "./constants";
import { createCreationRenderer } from "./creation-renderer";
import { cloneCreation, createPendingCreation, footprintOf, quarterTurn, rotatedAround, type TurnDirection } from "./creations";
import { releaseEngine } from "./engine";
import { resolveHorizontalMovementIntent } from "./movement";
import { integratedGoalReached, integratedPlacementAllowed, rectanglesOverlap } from "./rules";
import { worldShapeRects } from "./shape-collider";
import { writeIntegratedTelemetry } from "./telemetry";
import type {
  DirectionInput,
  GameOutcome,
  GamePhase,
  KaplayGameHandle,
  KaplayGameOptions,
  SceneObject,
  WorldVisualSyncState,
} from "./types";
import { buildStageWorld, playerSpawnPoint, type PlayerObject } from "./world-setup";

const WORLD_WIDTH = 800;
const WORLD_HEIGHT = 450;
const FIXED_STEP_SECONDS = 1 / 60;
/** Desktop landscape level 1 starts at world x=0: keep the rendered sprite inside the left edge. */
const DESKTOP_MIN_WIDTH = 761;
const noInput = (): DirectionInput => ({ left: false, right: false, jump: false });
/** A creation as the legality rules see it: its box as it stands now (quarter turns swap w and h). */
const asBox = (item: WorldCreation): WorldCreation => ({ ...item, ...footprintOf(item) });

/** Custom data the scene attaches to hazard objects (stage hazards and "danger" creations). */
interface HazardInfo {
  creationBehavior?: string;
  label?: string;
  geometryId?: string;
}

function fitIntegratedViewport(k: KAPLAYCtx, canvas: HTMLCanvasElement): void {
  k.camPos(k.vec2(WORLD_WIDTH / 2, WORLD_HEIGHT / 2));
  k.camScale(k.vec2(1, 1));
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / WORLD_WIDTH, rect.height / WORLD_HEIGHT);
  Object.assign(canvas.dataset, {
    worldScale: String(scale),
    worldOffsetX: String((rect.width - WORLD_WIDTH * scale) / 2),
    worldOffsetY: String((rect.height - WORLD_HEIGHT * scale) / 2),
  });
}

function hazardFailReason(hazard: HazardInfo | undefined): string {
  if (hazard?.creationBehavior === "danger") {
    return `Menyentuh objek berbahaya (${hazard.label || "bahaya"})!`;
  }
  if (hazard?.geometryId?.includes("spike")) return "Jatuh ke lantai duri!";
  return "Menabrak rintangan bahaya!";
}

const STUCK_TIME_SECONDS = 3.5;
const STUCK_MIN_DISTANCE_PX = 18;
const STUCK_RESET_DISTANCE_PX = 24;

class IntegratedScene {
  private readonly geometry: StageGeometry;
  private readonly sceneScale: number;
  private readonly player: PlayerObject;
  private readonly characterBridge = new CharacterRuntimeBridge();
  private readonly character: CharacterSpriteLayer;
  private readonly jumpAssist = new JumpAssist();
  private readonly drawCreation: (item: WorldCreation, committed: boolean) => SceneObject;
  private fall: ReturnType<KAPLAYCtx["tween"]> | null = null;
  private fallStartTimer: ReturnType<KAPLAYCtx["wait"]> | null = null;
  /** Committed creations (data) and their rendered art. */
  private readonly creations: Map<string, WorldCreation>;
  private readonly rendered = new Map<string, SceneObject>();

  private phase: GamePhase = "falling";
  private settled = false;
  private destroyed = false;
  private readonly geometryJson: string;
  private committedBoxes: WorldCreation[] = [];
  private committedList: WorldCreation[] = [];
  private committedJson = "[]";
  private structureVersion = 0;
  private input: DirectionInput = noInput();
  private pending: WorldCreation;
  private pendingArt: SceneObject;
  private stuckActive = false;
  private stuckAttemptSeconds = 0;
  private stuckAnchor: { x: number; y: number } | null = null;

  constructor(
    private readonly k: KAPLAYCtx,
    private readonly o: KaplayGameOptions,
    labelFont: string,
  ) {
    const geometry = getStageGeometry(o.level.stage);
    this.geometry = geometry;
    this.sceneScale = (1.1 * geometry.world.width) / geometry.source.width;
    this.geometryJson = JSON.stringify(geometry);
    this.creations = new Map((o.creations ?? []).map((item) => [item.id, cloneCreation(item)]));
    this.rebuildCommittedCache();
    this.pending = createPendingCreation(o, geometry);
    // Find the nearest legal initial footprint without changing the placement rules.
    const initial = this.pending;
    const box = footprintOf(initial);
    const maxX = Math.floor(geometry.world.width - box.w);
    const maxY = Math.floor(geometry.world.height - box.h);
    let best: { x: number; y: number; distance: number } | null = null;
    const committed = [...this.creations.values()].map(asBox);
    for (let y = 0; y <= maxY; y++) {
      for (let x = 0; x <= maxX; x++) {
        const distance = (x - initial.x) ** 2 + (y - initial.y) ** 2;
        if ((!best || distance < best.distance) && integratedPlacementAllowed({ ...box, x, y }, geometry, committed, initial.id)) {
          best = { x, y, distance };
        }
      }
    }
    if (best) this.pending = { ...initial, x: best.x, y: best.y };

    const fit = () => fitIntegratedViewport(k, o.canvas);
    fit();
    k.onResize(fit);
    k.setGravity(GRAVITY);
    this.player = buildStageWorld(k, geometry);
    // Pausing skips fixedUpdate and interpolation; static prevents collision displacement.
    this.stopPlayer();

    this.character = new CharacterSpriteLayer({
      k,
      canvas: o.canvas,
      player: this.player,
      bridge: this.characterBridge,
      stage: o.level.stage,
      sceneScale: this.sceneScale,
      hideCanvasSprite: Boolean(o.vectorOverlay),
      isDestroyed: () => this.destroyed,
    });

    this.drawCreation = createCreationRenderer(k, labelFont, () => this.destroyed, {
      shapeCollider: Boolean(o.shapeCollider ?? true),
      hideCanvasArt: Boolean(o.vectorOverlay),
    });
    for (const item of this.creations.values()) {
      this.rendered.set(item.id, this.drawCreation(item, true));
    }
    this.pendingArt = this.drawCreation({ ...this.pending, y: FALL_START_Y }, false);

    // Sync drop start slightly after mount (~0.55s) so camera descent reveals the raw sketch plummeting from sky.
    this.fallStartTimer = k.wait(0.55, () => {
      if (this.destroyed || this.phase !== "falling") return;
      this.fall = k.tween(
        FALL_START_Y,
        this.pending.y,
        FALL_DURATION,
        (y) => {
          if (!this.destroyed && this.phase === "falling") {
            this.pendingArt.pos.y = y;
            this.emitVisualSync();
          }
        },
        k.easings.easeInQuad,
      );
      this.fall.onEnd(() => {
        if (!this.destroyed) this.enterPlace();
      });
    });

    this.registerCollisions();
    // Input shares the body's fixed cadence; render stalls must not batch movement.
    k.onFixedUpdate(() => this.fixedStep());
    k.onUpdate(() => this.update());
    this.writeTelemetry();
    this.emitVisualSync();
  }

  /** The handle the GameController drives the scene with. */
  handle(): KaplayGameHandle & { rotate(dir?: TurnDirection): boolean } {
    return {
      rotate: (dir) => this.rotate(dir),
      destroy: () => this.destroy(),
      setInput: (i) => this.setInput(i),
      onFallComplete: () => this.enterPlace(),
      setPlacement: (x, y) => this.setPlacement(x, y),
      selectCreation: (id) => this.selectCreation(id),
      commitPlacementAt: (x, y) => this.commitPlacementAt(x, y),
      retry: () => this.retry(),
      reposition: () => {
        this.selectCreation(this.pending.id);
      },
    };
  }

  // ---- lifecycle -------------------------------------------------------------------------

  private resetStuckMonitor(): void {
    this.stuckAttemptSeconds = 0;
    this.stuckAnchor = null;
    if (this.stuckActive) {
      this.stuckActive = false;
      this.o.onStuckChange?.(false);
    }
  }

  private updateStuckMonitor(activelyTrying: boolean): void {
    const pos = this.player.pos;
    if (!activelyTrying) {
      this.stuckAttemptSeconds = 0;
      this.stuckAnchor = null;
      return;
    }
    if (!this.stuckAnchor) {
      this.stuckAnchor = { x: pos.x, y: pos.y };
      this.stuckAttemptSeconds = 0;
      return;
    }
    const dist = Math.hypot(pos.x - this.stuckAnchor.x, pos.y - this.stuckAnchor.y);
    if (dist >= STUCK_RESET_DISTANCE_PX) {
      this.stuckAnchor = { x: pos.x, y: pos.y };
      this.stuckAttemptSeconds = 0;
      if (this.stuckActive) {
        this.stuckActive = false;
        this.o.onStuckChange?.(false);
      }
      return;
    }
    if (dist < STUCK_MIN_DISTANCE_PX) {
      this.stuckAttemptSeconds += FIXED_STEP_SECONDS;
      if (!this.stuckActive && this.stuckAttemptSeconds >= STUCK_TIME_SECONDS) {
        this.stuckActive = true;
        this.o.onStuckChange?.(true);
      }
    }
  }

  private destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.resetStuckMonitor();
    this.characterBridge.dispose();
    this.fallStartTimer?.cancel();
    this.fall?.cancel();
    releaseEngine(this.k);
  }

  private setInput(i: DirectionInput): void {
    this.input =
      this.phase === "gameplay" && !this.settled
        ? {
            left: Boolean(i?.left),
            right: Boolean(i?.right),
            jump: Boolean(i?.jump),
            ...(typeof i?.axis === "number" && Number.isFinite(i.axis) ? { axis: i.axis } : {}),
          }
        : noInput();
  }

  // ---- player ----------------------------------------------------------------------------

  /** Freeze the player: no input, no velocity, static and paused. */
  private stopPlayer(): void {
    this.input = noInput();
    this.jumpAssist.reset();
    this.resetStuckMonitor();
    this.player.vel = this.k.vec2(0, 0);
    this.player.isStatic = true;
    this.player.paused = true;
  }

  /** Put the player back at the spawn with a fresh body (clears stale interpolation and platform state). */
  private resetPlayer(): void {
    const { k, o, player } = this;
    this.jumpAssist.reset();
    this.resetStuckMonitor();
    delete o.canvas.dataset.outcome;
    delete o.canvas.dataset.failReason;
    const spawn = playerSpawnPoint(this.geometry);
    player.pos = k.vec2(spawn.x, spawn.y);
    const frozen = this.phase !== "gameplay";
    player.unuse("body");
    player.use(k.body({ isStatic: frozen }));
    player.paused = frozen;
    player.isStatic = frozen;
    this.settled = false;
  }

  private playerAlive(): boolean {
    return !this.destroyed && Boolean(this.player?.exists?.()) && Boolean(this.player.pos);
  }

  // ---- outcome ---------------------------------------------------------------------------

  private reportOutcome(result: GameOutcome, reason?: string): void {
    if (this.settled || this.phase !== "gameplay") return;
    this.settled = true;
    this.stopPlayer();
    this.o.canvas.dataset.outcome = result;
    if (reason) this.o.canvas.dataset.failReason = reason;
    this.writeTelemetry();
    this.o.onOutcome(result, reason);
  }

  private registerCollisions(): void {
    const { player } = this;
    const hazardContact = (hazardObj?: unknown) => {
      this.reportOutcome("fail", hazardFailReason(hazardObj as HazardInfo | undefined));
    };
    const goalContact = () => {
      const body = { x: player.pos.x, y: player.pos.y, w: PLAYER_WIDTH, h: PLAYER_HEIGHT };
      if (integratedGoalReached(body, this.geometry.goal)) this.reportOutcome("success");
    };
    player.onCollide("hazard", hazardContact);
    player.onCollide("goal", goalContact);
    player.onCollideUpdate("goal", goalContact);
    player.onCollideUpdate("hazard", hazardContact);
  }

  // ---- placement -------------------------------------------------------------------------

  private snapshot(): WorldCreation[] {
    return [...this.creations.values()].map(cloneCreation);
  }

  /** Fall animation finished (or was skipped): the object waits to be placed. */
  private enterPlace(): void {
    if (this.phase !== "falling") return;
    this.phase = "placing";
    this.pendingArt.pos = this.k.vec2(this.pending.x, this.pending.y);
    this.stopPlayer();
    this.writeTelemetry();
    this.o.onFallComplete();
  }

  private rebuildCommittedCache(): void {
    const pendingId = this.phase === "placing" ? this.pending?.id : undefined;
    const items = [...this.creations.values()]
      .filter((item) => item.id !== pendingId)
      .map(cloneCreation);
    this.committedList = items;
    this.committedBoxes = items.map(asBox);
    this.committedJson = JSON.stringify(items);
    this.structureVersion += 1;
  }

  private emitVisualSync(): void {
    if (!this.o.onVisualSync || !this.playerAlive()) return;
    const vbox = this.character.getVisualBox();
    const artPos = this.pendingArt?.exists?.() && this.pendingArt.pos ? this.pendingArt.pos : null;
    const state: WorldVisualSyncState = {
      phase: this.phase,
      player: {
        x: this.player.pos.x,
        y: this.player.pos.y,
        frameId: this.characterBridge.getCurrentFrameId(),
        facing: this.characterBridge.getFacing(),
        offsetX: vbox.offsetX,
        offsetY: vbox.offsetY,
        width: vbox.width,
        height: vbox.height,
      },
      pending: {
        item: this.pending,
        x: artPos ? artPos.x : this.pending.x,
        y: artPos ? artPos.y : this.pending.y,
        visible: this.phase !== "gameplay",
      },
      committed: this.committedList,
      structureVersion: this.structureVersion,
    };
    this.o.onVisualSync(state);
  }

  private setPlacement(x: number, y: number): boolean {
    if (
      this.phase !== "placing" ||
      !integratedPlacementAllowed(
        footprintOf({ ...this.pending, x, y }),
        this.geometry,
        this.committedBoxes,
        this.pending.id,
      )
    ) {
      return false;
    }
    this.pending = { ...this.pending, x, y };
    this.pendingArt.pos = this.k.vec2(x, y);
    this.o.canvas.dataset.objectX = String(x);
    this.o.canvas.dataset.objectY = String(y);
    this.emitVisualSync();
    return true;
  }

  /** Pick an already committed creation back up (or re-pick the pending one) for repositioning. */
  private selectCreation(id: string): boolean {
    if (this.phase === "falling") return false;
    const item = this.creations.get(id);
    if (!item) return false;
    if (this.phase === "placing" && this.pending.id === id) return true;
    const fromGameplay = this.phase === "gameplay";
    const previousId = this.pending.id;
    const previousCommitted = this.creations.get(previousId);
    this.stopPlayer();
    this.pendingArt?.destroy();
    if (this.rendered.get(previousId) === this.pendingArt) this.rendered.delete(previousId);
    if (previousId !== id && previousCommitted && !this.rendered.has(previousId)) {
      this.rendered.set(previousId, this.drawCreation(previousCommitted, true));
    }
    this.rendered.get(id)?.destroy();
    this.rendered.delete(id);
    this.pending = cloneCreation(item);
    this.pendingArt = this.drawCreation(this.pending, false);
    this.phase = "placing";
    this.rebuildCommittedCache();
    this.resetPlayer();
    this.writeTelemetry();
    this.emitVisualSync();
    if (fromGameplay) this.o.onReposition();
    return true;
  }

  /**
   * Turn the active object (the one being placed, or the one just committed) a quarter turn about its
   * centre. Refused when the turned box is not legal, or would sit on Thinman in the play phase.
   */
  private rotate(dir: TurnDirection = 1): boolean {
    if (this.destroyed || this.phase === "falling") return false;
    const current = this.pending;
    const turned = rotatedAround(current, quarterTurn(current.angle, dir));
    const box = footprintOf(turned);
    const others = this.snapshot().filter((item) => item.id !== current.id).map(asBox);
    if (!integratedPlacementAllowed(box, this.geometry, others)) return false;
    const useShape = Boolean(this.o.shapeCollider ?? true);
    if (this.phase === "gameplay" && this.playerOverlapsCreation(turned, useShape)) return false;

    const committed = this.phase === "gameplay";
    const previousArt = this.rendered.get(current.id);
    this.pendingArt.destroy();
    if (previousArt && previousArt !== this.pendingArt) previousArt.destroy();
    this.rendered.delete(current.id);
    this.pending = turned;
    this.pendingArt = this.drawCreation(turned, committed);
    if (committed) {
      this.creations.set(turned.id, cloneCreation(turned));
      this.rendered.set(turned.id, this.pendingArt);
      this.rebuildCommittedCache();
      this.o.onCreationsChange?.(this.snapshot());
    } else {
      this.structureVersion += 1;
    }
    this.writeTelemetry();
    this.emitVisualSync();
    return true;
  }

  private playerOverlapsCreation(item: WorldCreation, useShape: boolean): boolean {
    const playerBox = { x: this.player.pos.x, y: this.player.pos.y, w: PLAYER_WIDTH, h: PLAYER_HEIGHT };
    return worldShapeRects(item, { useShape }).some((rect) => rectanglesOverlap(playerBox, rect));
  }

  /** Lock the pending object in at (x, y) and start the play phase. */
  private commitPlacementAt(x: number, y: number): boolean {
    if (!this.setPlacement(x, y)) return false;
    this.pendingArt.destroy();
    this.rendered.get(this.pending.id)?.destroy();
    this.creations.set(this.pending.id, cloneCreation(this.pending));
    this.pendingArt = this.drawCreation(this.pending, true);
    this.rendered.set(this.pending.id, this.pendingArt);
    this.phase = "gameplay";
    this.rebuildCommittedCache();
    this.resetPlayer();
    const { dataset } = this.o.canvas;
    Object.assign(dataset, {
      commitX: String(x),
      commitY: String(y),
      commitId: this.pending.id,
      commitCount: String(Number(dataset.commitCount ?? 0) + 1),
    });
    this.writeTelemetry();
    this.emitVisualSync();
    this.o.onCreationsChange?.(this.snapshot());
    this.o.onCommitPlacement();
    return true;
  }

  private retry(): void {
    if (this.phase !== "gameplay") return;
    this.stopPlayer();
    this.resetPlayer();
    this.writeTelemetry();
  }

  // ---- frame loops -----------------------------------------------------------------------

  private fixedStep(): void {
    const { player } = this;
    if (!this.playerAlive()) return;
    const resolvedVx = resolveHorizontalMovementIntent(this.input, this.phase === "gameplay", this.settled);
    this.characterBridge.update(
      {
        x: player.pos.x,
        y: player.pos.y,
        vx: player.vel?.x ?? 0,
        vy: player.vel?.y ?? 0,
        resolvedVx,
        grounded: this.phase !== "gameplay" ? true : Boolean(player.isGrounded?.()),
        facing: this.characterBridge.getFacing(),
        terminalPhase: this.settled ? (this.o.canvas.dataset.outcome === "success" ? "win" : "fail") : undefined,
      },
      FIXED_STEP_SECONDS,
    );
    this.character.syncFromBridge();
    if (this.phase !== "gameplay" || this.settled) return;
    player.move(resolvedVx, 0);
    if (
      this.o.level.stage === 1 &&
      globalThis.innerWidth >= DESKTOP_MIN_WIDTH &&
      globalThis.innerWidth > globalThis.innerHeight
    ) {
      player.pos.x = Math.max(player.pos.x, STICKMAN_ASSET.foot.x * this.sceneScale - PLAYER_WIDTH / 2 + 2);
    }
    if (this.jumpAssist.step(Boolean(player.isGrounded?.()), this.input.jump)) player.jump(JUMP_FORCE);
    this.updateStuckMonitor(Math.abs(resolvedVx) > 1 || this.input.jump);
  }

  private update(): void {
    if (!this.playerAlive()) return;
    if (this.phase === "gameplay" && !this.settled && this.player.pos.y > this.geometry.killY) {
      this.reportOutcome("fail", "Jatuh ke jurang!");
    }
    this.emitVisualSync();
    this.writeTelemetry();
  }

  private writeTelemetry(): void {
    if (!this.playerAlive()) return;
    const pendingArt = this.pendingArt?.exists?.() && this.pendingArt.pos ? this.pendingArt : null;
    writeIntegratedTelemetry({
      canvas: this.o.canvas,
      phase: this.phase,
      settled: this.settled,
      player: this.player,
      pendingArt,
      pending: asBox(this.pending),
      committed: this.creations,
      committedJson: this.committedJson,
      geometry: this.geometry,
      geometryJson: this.geometryJson,
    });
  }
}

export function createIntegratedScene(k: KAPLAYCtx, o: KaplayGameOptions, labelFont: string): KaplayGameHandle {
  return new IntegratedScene(k, o, labelFont).handle();
}
