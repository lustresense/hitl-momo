import { describe, expect, it } from "vitest";
import {
  COVER_PHASES,
  coverReducer,
  createInitialCoverState,
  isBookVisiblePhase,
  isNuiActivePhase,
  type CoverPhase,
} from "@/src/features/cover/cover-machine";

describe("cover-machine", () => {
  it("exposes all expected phases in order (no name/ruler phases)", () => {
    expect(COVER_PHASES).toEqual([
      "sleep",
      "gate",
      "camera-on",
      "wake",
      "intro",
      "ayo",
      "book-curl",
      "handoff",
    ]);
  });

  it("walks the full happy path directly from book-curl to handoff (no name/STT step)", () => {
    let state = createInitialCoverState({ hasJoinToken: false });
    expect(state.phase).toBe("sleep");
    expect(state.gateState).toBe(0);
    expect(isNuiActivePhase(state.phase)).toBe(false);
    expect(isBookVisiblePhase(state.phase)).toBe(false);

    state = coverReducer(state, { type: "CAMERA_TOGGLE_LOCKED" });
    expect(state.phase).toBe("sleep");
    expect(state.gateNudge).toBe("unchecked");

    state = coverReducer(state, { type: "GATE_CHECK", checked: true });
    expect(state.phase).toBe("gate");
    expect(state.gateState).toBe(1);
    expect(state.gateNudge).toBeNull();

    state = coverReducer(state, { type: "CAMERA_TOGGLE_LOCKED" });
    expect(state.phase).toBe("gate");
    expect(state.gateNudge).toBe("need-go");

    state = coverReducer(state, { type: "GATE_CONFIRM" });
    expect(state.phase).toBe("gate");
    expect(state.gateState).toBe(2);

    state = coverReducer(state, { type: "CAMERA_REQUEST" });
    expect(state.phase).toBe("camera-on");
    expect(state.cameraStatus).toBe("requesting");

    state = coverReducer(state, { type: "CAMERA_READY" });
    expect(state.phase).toBe("wake");
    expect(state.cameraStatus).toBe("live");
    expect(isNuiActivePhase(state.phase)).toBe(true);

    state = coverReducer(state, { type: "WAKE_DONE" });
    expect(state.phase).toBe("intro");
    expect(state.introLineIndex).toBe(0);

    state = coverReducer(state, { type: "INTRO_NEXT" });
    expect(state.phase).toBe("intro");
    expect(state.introLineIndex).toBe(1);
    state = coverReducer(state, { type: "INTRO_NEXT" });
    expect(state.introLineIndex).toBe(2);
    state = coverReducer(state, { type: "INTRO_NEXT" });
    expect(state.introLineIndex).toBe(3);
    state = coverReducer(state, { type: "INTRO_NEXT" });
    expect(state.introLineIndex).toBe(4);
    state = coverReducer(state, { type: "INTRO_NEXT" });
    expect(state.phase).toBe("ayo");

    state = coverReducer(state, { type: "AYO_CONFIRMED" });
    expect(state.phase).toBe("book-curl");
    expect(isBookVisiblePhase(state.phase)).toBe(true);

    state = coverReducer(state, { type: "BOOK_CURL_DONE" });
    expect(state.phase).toBe("handoff");
  });

  it("hands off directly from book-curl even when entering via classroom link (hasJoinToken = true)", () => {
    let state = createInitialCoverState({ hasJoinToken: true, initialPhase: "book-curl", initialStudentName: "Siti" });
    state = coverReducer(state, { type: "BOOK_CURL_DONE" });
    expect(state.phase).toBe("handoff");
    expect(state.studentName).toBe("Siti");
  });

  it("guarantees ZERO dead-end when camera permission is denied", () => {
    let state = createInitialCoverState({ hasJoinToken: false });
    state = coverReducer(state, { type: "GATE_CHECK", checked: true });
    state = coverReducer(state, { type: "GATE_CONFIRM" });
    state = coverReducer(state, { type: "CAMERA_REQUEST" });
    state = coverReducer(state, {
      type: "CAMERA_DENIED",
      error: "Izin kamera ditolak. Pakai mouse atau keyboard.",
    });

    expect(state.phase).toBe("camera-on");
    expect(state.cameraStatus).toBe("denied");
    expect(state.fallbackAvailable).toBe(true);
    expect(state.cameraError).toContain("Izin kamera ditolak");

    state = coverReducer(state, { type: "CONTINUE_WITHOUT_CAMERA" });
    expect(state.phase).toBe("wake");
    expect(state.fallbackMode).toBe(true);

    state = coverReducer(state, { type: "WAKE_DONE" });
    state = coverReducer(state, { type: "INTRO_DONE" });
    state = coverReducer(state, { type: "AYO_CONFIRMED" });
    state = coverReducer(state, { type: "BOOK_CURL_DONE" });
    expect(state.phase).toBe("handoff");
  });

  it("guarantees ZERO dead-end when camera hardware is unavailable even before toggle", () => {
    let state = createInitialCoverState({ hasJoinToken: false });
    state = coverReducer(state, { type: "GATE_CHECK", checked: true });
    state = coverReducer(state, { type: "GATE_CONFIRM" });
    state = coverReducer(state, {
      type: "CAMERA_UNAVAILABLE",
      error: "Kamera tidak ditemukan. Pakai mouse atau keyboard.",
    });

    expect(state.cameraStatus).toBe("unavailable");
    expect(state.fallbackAvailable).toBe(true);

    state = coverReducer(state, { type: "CONTINUE_WITHOUT_CAMERA" });
    expect(state.phase).toBe("wake");
    expect(state.fallbackMode).toBe(true);
  });

  it("ignores invalid out-of-phase transitions and supports 1-step camera/fallback from sleep", () => {
    const state = createInitialCoverState({ hasJoinToken: false });
    expect(coverReducer(state, { type: "AYO_CONFIRMED" }).phase).toBe("sleep");
    expect(coverReducer(state, { type: "BOOK_CURL_DONE" }).phase).toBe("sleep");

    const camDirect = coverReducer(state, { type: "CAMERA_REQUEST" });
    expect(camDirect.phase).toBe("camera-on");
    expect(camDirect.gateState).toBe(2);

    const mouseDirect = coverReducer(state, { type: "CONTINUE_WITHOUT_CAMERA" });
    expect(mouseDirect.phase).toBe("wake");
    expect(mouseDirect.fallbackMode).toBe(true);
    expect(mouseDirect.gateState).toBe(2);
  });

  it("allows unchecking consent before Lanjut and cleanly resets from any phase", () => {
    let state = createInitialCoverState({ hasJoinToken: true });
    state = coverReducer(state, { type: "GATE_CHECK", checked: true });
    expect(state.phase).toBe("gate");
    state = coverReducer(state, { type: "GATE_CHECK", checked: false });
    expect(state.phase).toBe("sleep");
    expect(state.gateState).toBe(0);

    const latePhases: CoverPhase[] = ["wake", "ayo", "book-curl", "handoff"];
    for (const ph of latePhases) {
      const s = createInitialCoverState({ hasJoinToken: true, initialPhase: ph });
      const reset = coverReducer(s, { type: "RESET" });
      expect(reset.phase).toBe("sleep");
      expect(reset.gateState).toBe(0);
      expect(reset.studentName).toBe("");
      expect(reset.hasJoinToken).toBe(true);
    }
  });
});
