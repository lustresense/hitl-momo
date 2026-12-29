// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import gsap from "gsap";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  computeCoverLayout,
  computeCurlFrame,
  CoverScreen,
  type CoverPhase,
} from "@/src/features/cover";
import { computeNameParkingPose, computeSpiralCount } from "@/src/features/cover/cover-layout";
import {
  COVER_GATE_COPY,
  COVER_INTRO_COPY,
  formatCoverIntroLine0,
} from "@/src/domain/copy/cover";
import { NuiProvider, useNui, type NuiController } from "@/src/nui";
import { useEffect } from "react";

function NuiProbe({ onReady }: { onReady: (c: NuiController) => void }) {
  const controller = useNui();
  useEffect(() => {
    onReady(controller);
  }, [controller, onReady]);
  return null;
}

describe("CoverScreen & r8.3 cover parity", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    window.localStorage.clear();
    window.sessionStorage.clear();
    document.body.innerHTML = "";
    document.documentElement.className = "";
  });

  it("matches r8.3 FL desktop (bigY = smallY - 36, PIP 22/26 150x120) and mobile geometry + diagonal curl math", () => {
    const desk = computeCoverLayout(1280, 720);
    expect(desk.FL).toBe(true);
    expect(desk.bigY).toBe(desk.smallY - 36);
    expect(desk.pipX).toBe(22);
    expect(desk.pipW).toBe(150);
    expect(desk.pipH).toBe(120);
    expect(desk.pipY).toBe(720 - 120 - 26);

    const mob = computeCoverLayout(390, 844);
    expect(mob.FL).toBe(false);
    expect(mob.pipX).toBe(13);
    expect(mob.pipW).toBe(125);
    expect(mob.pipH).toBe(100);
    expect(mob.pipY).toBe(844 - 100 - 20);

    const midCurl = computeCurlFrame(0.5, 1280, 720);
    expect(midCurl.frontVisible).toBe(true);
    expect(midCurl.frontClipD).toContain("M ");
    expect(midCurl.rulerClipPath).toContain("polygon(");
    expect(midCurl.flapD).toContain("M ");
    expect(midCurl.flapOpacity).toBeGreaterThan(0);

    const doneCurl = computeCurlFrame(1, 1280, 720);
    expect(doneCurl.frontVisible).toBe(false);
    expect(doneCurl.rulerClipPath).toBe("none");
  });

  it("renders sleep + consent gate, enforces check -> Lanjut lock, and provides zero dead-end fallback when camera is denied", async () => {
    const phases: CoverPhase[] = [];
    const getUserMedia = vi.fn().mockRejectedValue(Object.assign(new Error("Permission denied"), { name: "NotAllowedError" }));
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia },
    });

    render(
      <CoverScreen
        hasJoinToken={false}
        onComplete={vi.fn()}
        onPhaseChange={(ph) => phases.push(ph)}
      />,
    );

    expect(screen.getByTestId("r83-cover-screen").getAttribute("data-ui")).toBe("style-2");
    expect(screen.getByTestId("r83-cover-screen").getAttribute("data-variant")).toBe("cover");
    expect(screen.getByTestId("r83-cover-momo").classList.contains("sleeping")).toBe(true);
    expect(screen.getByTestId("r83-camera-card").classList.contains("locked")).toBe(false);
    expect(screen.getByTestId("r83-gate-mumble").textContent).toBe(COVER_GATE_COPY.mumbleLines[0].replaceAll("**", ""));

    // Sleep state: Plang Mode is visible under Momo; bubble asks user to pick mode.
    const camChoiceBtn = screen.getByTestId("r83-gate-go") as HTMLButtonElement;
    const fallbackBtn = screen.getByTestId("r83-camera-fallback-btn") as HTMLButtonElement;
    expect(camChoiceBtn.disabled).toBe(false);
    expect(camChoiceBtn.textContent).toBe(COVER_GATE_COPY.startCameraLabel);
    expect(fallbackBtn.textContent).toBe(COVER_GATE_COPY.cameraFallbackButton);

    // Step 1: clicking Kamera on the Plang puts Momo into sleep-talking consent (gateState=1) while keeping plang visible with Kamera selected.
    fireEvent.click(camChoiceBtn);
    expect(screen.getByTestId("r83-camera-card").classList.contains("is-plang-mode")).toBe(true);
    expect(screen.getByTestId("r83-gate-go").classList.contains("is-selected")).toBe(true);
    expect(screen.getByTestId("r83-gate-mumble").textContent).toBe(COVER_GATE_COPY.mumbleLines[1].replaceAll("**", ""));
    expect(screen.queryByText(COVER_GATE_COPY.noteBody)).toBeNull();

    // Clicking locked toggle nudges user to click Setuju first (never calls getUserMedia early).
    fireEvent.click(screen.getByTestId("r83-camera-toggle"));
    expect(getUserMedia).toHaveBeenCalledTimes(0);
    expect(screen.getByTestId("r83-gate-mumble").textContent).toBe(COVER_GATE_COPY.flashNeedContinue.replaceAll("**", ""));

    // Step 2: check consent checkbox and click Setuju -> auto-starts camera directly (denied -> Pointer fallback stays available).
    const checkbox = screen.getByTestId("r83-gate-checkbox") as HTMLInputElement;
    const acceptBtn = screen.getByTestId("r83-gate-accept") as HTMLButtonElement;
    expect(acceptBtn.disabled).toBe(true);
    fireEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);
    expect(acceptBtn.disabled).toBe(false);

    await act(async () => {
      fireEvent.click(acceptBtn);
    });
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("r83-cover-momo").classList.contains("sleeping")).toBe(true);

    // Clicking fallback wakes Momo with grounded pencil boop wake without camera.
    fireEvent.click(screen.getByTestId("r83-camera-fallback-btn"));
    expect(phases).toContain("wake");
    expect(screen.getByTestId("r83-cover-momo").classList.contains("awake")).toBe(true);
  });

  it("keeps #book hidden during Momo fly-out (0..1.97s), reveals #book at curl start without doodles/scrim/hero", () => {
    render(
      <CoverScreen
        hasJoinToken={false}
        initialPhase="book-curl"
        onComplete={vi.fn()}
      />,
    );

    const book = screen.getByTestId("r83-book");
    const momo = screen.getByTestId("r83-cover-momo");
    // During Momo's 0..1.93s fly-out to the right, #book stays hidden so Momo is never covered
    expect(book.style.display).toBe("none");
    expect(momo.style.zIndex).toBe("35");

    // Advance past fly-out (1.93s) into the diagonal peel -> #book reveals & Momo rises to zIndex 38
    act(() => {
      gsap.updateRoot(gsap.globalTimeline.time() + 2.05);
    });
    expect(book.style.display).toBe("block");
    expect(momo.style.zIndex).toBe("38");

    const frontCover = screen.getByTestId("r83-book-front-cover");
    expect(frontCover.querySelector("#cover-binding-clone")).not.toBeNull();
    expect(frontCover.querySelector("#cover-doodles-clone")).toBeNull();
    expect(frontCover.querySelector("#cover-hero")).toBeNull();
    expect(book.querySelector("#ruler-scrim")).toBeNull();
  });

  it("greets initialStudentName on intro line 0, keeps inside page blank during peel, lands Momo at Tutorial parking pose, and hands off immediately to Tutorial even without studentName", () => {
    const onComplete = vi.fn();
    render(
      <CoverScreen
        hasJoinToken={true}
        initialPhase="intro"
        initialStudentName="Rani"
        onComplete={onComplete}
      />,
    );

    expect(screen.getByTestId("r83-cover-bubble").textContent).toContain(formatCoverIntroLine0("Rani").replaceAll("**", ""));
    expect(screen.getByTestId("r83-inside-page").textContent).toBe("");
    expect(screen.queryByTestId("r83-book-inside-bubble")).toBeNull();
    expect(screen.queryByTestId("r83-name-card")).toBeNull();
    expect(COVER_GATE_COPY.noteBody).not.toContain("Mik");

    cleanup();
    render(
      <CoverScreen
        hasJoinToken={false}
        initialPhase="book-curl"
        onComplete={onComplete}
      />,
    );

    const insidePage = screen.getByTestId("r83-inside-page");
    const momo = screen.getByTestId("r83-cover-momo");
    expect(insidePage.textContent).toBe("");
    expect(insidePage.querySelector("#name-card")).toBeNull();
    expect(insidePage.querySelector(".ruler-heading")).toBeNull();
    expect(screen.queryByTestId("r83-book-inside-bubble")).toBeNull();
    expect(insidePage.style.backgroundColor).toBe("transparent");

    // Advances to t = 3.70s (curl 1.97 + 1.70 = 3.67s & Momo 2.52 + 1.15 = 3.67s finish, ZERO name step)
    act(() => {
      for (let i = 0; i < 37; i++) {
        gsap.updateRoot(gsap.globalTimeline.time() + 0.1);
      }
    });

    const layout = computeCoverLayout(window.innerWidth || 1024, window.innerHeight || 768);
    const park = computeNameParkingPose(layout);
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith({ studentName: "", needsRuler: false });
    expect(momo.style.zIndex).toBe("38");
    expect(momo.style.transform).toContain(`translate3d(${park.x.toFixed(2)}px,${park.y.toFixed(2)}px,0)`);
    expect(momo.style.transform).toContain(`scale(${park.s.toFixed(4)})`);
    expect(screen.getByTestId("r83-book").style.display).toBe("block");
  });

  it("supports custom cameraSlot for Integrator GlobalCamera integration", () => {
    render(
      <CoverScreen
        hasJoinToken={false}
        cameraSlot={<div data-testid="r83-custom-cam-slot">GlobalCam</div>}
        onComplete={vi.fn()}
      />,
    );
    expect(screen.getByTestId("r83-custom-cam-slot")).toBeDefined();
    expect(screen.getByTestId("r83-camera-card")).toBeDefined();
  });

  it("advances manually through all 5 intro lines via Lanjut -> to ayo with .is-intro-focus and thought bubbles", () => {
    const phases: CoverPhase[] = [];
    const { container } = render(
      <CoverScreen
        hasJoinToken={false}
        initialPhase="intro"
        onPhaseChange={(ph) => phases.push(ph)}
        onComplete={vi.fn()}
      />,
    );

    const stage = container.querySelector("#stage") as HTMLElement;
    const bubble = container.querySelector("#bubble") as HTMLElement;
    const nextBtn = screen.getByTestId("r83-intro-next");
    const thought = screen.getByTestId("r83-intro-thought");

    expect(stage.classList.contains("is-intro-focus")).toBe(true);
    expect(thought.getAttribute("data-kind")).toBeNull();

    // Line 1 -> Line 2 (Thinman thought bubble)
    fireEvent.click(nextBtn);
    expect(thought.getAttribute("data-kind")).toBe("thinman");

    // Line 2 -> Line 3 (Danau Ajaib thought bubble)
    fireEvent.click(nextBtn);
    expect(thought.getAttribute("data-kind")).toBe("danau");

    // Line 3 -> Line 4 -> Line 5 -> ayo
    fireEvent.click(nextBtn);
    fireEvent.click(nextBtn);
    fireEvent.click(nextBtn);

    expect(phases).toContain("ayo");
    expect(stage.getAttribute("data-phase")).toBe("ready");
    expect(stage.getAttribute("data-machine-phase")).toBe("ayo");
    expect(bubble.textContent).toContain(COVER_INTRO_COPY.lines[COVER_INTRO_COPY.lines.length - 1]);
    expect(screen.getByTestId("r83-ayo-ring")).toBeDefined();
  });

  it("initializes initialPhase=ayo on final intro line with active .is-intro-focus scrim and Ayo ring", () => {
    const { container } = render(
      <CoverScreen
        hasJoinToken={false}
        initialPhase="ayo"
        onComplete={vi.fn()}
      />,
    );
    const stage = container.querySelector("#stage") as HTMLElement;
    const bubble = container.querySelector("#bubble") as HTMLElement;
    expect(stage.classList.contains("is-intro-focus")).toBe(true);
    expect(container.querySelector(".intro-scrim")).not.toBeNull();
    expect(bubble.textContent).toContain(COVER_INTRO_COPY.lines[COVER_INTRO_COPY.lines.length - 1]);
    expect(screen.getByTestId("r83-ayo-ring")).toBeDefined();
  });

  it("suppresses #cam-nudge in camera-fallback flow and shows #cam-nudge when PIP camera is idle", async () => {
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: {
        getUserMedia: vi.fn().mockRejectedValue(Object.assign(new Error("Denied"), { name: "NotAllowedError" })),
      },
    });
    const onCamToggle = vi.fn();
    const { container } = render(
      <CoverScreen hasJoinToken={false} onCameraToggle={onCamToggle} onComplete={vi.fn()} />,
    );

    fireEvent.click(screen.getByTestId("r83-camera-fallback-btn"));
    expect(onCamToggle).toHaveBeenCalledWith(false);

    // Skip wake -> intro
    act(() => {
      gsap.updateRoot(gsap.globalTimeline.time() + 10);
    });
    const nudge = container.querySelector("#cam-nudge") as HTMLElement;
    expect(nudge.classList.contains("show")).toBe(false);

    // Controlled PIP camera turned off (`idle` when not in fallback mode) shows #cam-nudge
    cleanup();
    const res = render(
      <CoverScreen
        hasJoinToken={false}
        initialPhase="intro"
        cameraState={{ status: "live" }}
        onComplete={vi.fn()}
      />,
    );
    expect(res.container.querySelector("#cam-nudge")?.classList.contains("show")).toBe(false);
    res.rerender(
      <CoverScreen
        hasJoinToken={false}
        initialPhase="intro"
        cameraState={{ status: "idle" }}
        onComplete={vi.fn()}
      />,
    );
    expect(res.container.querySelector("#cam-nudge")?.classList.contains("show")).toBe(true);
  });

  it("matches responsive spiral count after layout without hydration mismatch and preserves cover CSS selectors", () => {
    const prevWidth = window.innerWidth;
    try {
      Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: 1280 });
      const { container } = render(<CoverScreen hasJoinToken={false} onComplete={vi.fn()} />);
      const binding = container.querySelector("#cover-binding");
      expect(binding?.querySelectorAll("i").length).toBe(computeSpiralCount(1280));
    } finally {
      Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: prevWidth });
    }

    const coverCamCss = readFileSync(resolve(process.cwd(), "src/features/cover/cover-camera.css"), "utf8");
    const coverCss = readFileSync(resolve(process.cwd(), "src/features/cover/cover.css"), "utf8");
    const paperCss = readFileSync(resolve(process.cwd(), "app/styles/surfaces.css"), "utf8");

    expect(coverCamCss).toContain('[data-ui="style-2"].r83-cover-root #camera.toggle-card');
    expect(coverCamCss).not.toContain('[data-ui="style-2"] .r83-cover-root');
    expect(coverCamCss).toContain(".camera-select-wrap::after");
    expect(coverCss).toContain('[data-ui="style-2"] #bubble .speaker, [data-ui="style-2"] #gate .speaker { display: none !important; }');
    expect(coverCss).toContain("clamp(18px, var(--tail-y, 22px), 46px)");
    expect(paperCss).toContain("[data-ui=\"style-2\"][data-variant=\"cover\"]::after {\n  z-index: -1;\n}");
    expect(paperCss).toContain('[data-ui="style-2"] #book::before');
    expect(paperCss).toContain("order: 3 !important;");
  });

  it("launches Momo bounce (awake/Kaget) and expands #camera.on immediately while getUserMedia is still pending", async () => {
    let resolveStream: ((s: MediaStream) => void) | null = null;
    const pendingGum = vi.fn(
      () =>
        new Promise<MediaStream>((resolve) => {
          resolveStream = resolve;
        }),
    );
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: pendingGum },
    });

    const { container } = render(<CoverScreen hasJoinToken={false} onComplete={vi.fn()} />);

    // Click Kamera on Plang Mode -> check consent checkbox -> click Setuju (auto-starts camera while getUserMedia is still pending)
    act(() => {
      fireEvent.click(screen.getByTestId("r83-gate-go"));
    });
    act(() => {
      fireEvent.click(screen.getByTestId("r83-gate-checkbox"));
    });
    act(() => {
      fireEvent.click(screen.getByTestId("r83-gate-accept"));
    });

    expect(pendingGum).toHaveBeenCalledTimes(1);
    const stage = container.querySelector("#stage") as HTMLElement;
    const momo = screen.getByTestId("r83-cover-momo");
    const camCard = screen.getByTestId("r83-camera-card");
    const sleepZzz = container.querySelector("#sleep-zzz") as HTMLElement;
    const coverCamCss = readFileSync(resolve(process.cwd(), "src/features/cover/cover-camera.css"), "utf8");

    expect(stage.getAttribute("data-machine-phase")).toBe("camera-on");
    expect(camCard.classList.contains("on")).toBe(true);
    expect(momo.classList.contains("awake")).toBe(true);
    expect(momo.classList.contains("sleeping")).toBe(false);
    expect(sleepZzz.style.opacity).toBe("0");
    expect(coverCamCss).not.toContain(':not([data-phase="camera-on"])');

    // Cleanly resolve pending promise so no dangling promise remains
    const fakeTrack = { stop: vi.fn(), kind: "video", readyState: "live" } as unknown as MediaStreamTrack;
    const fakeStream = { getTracks: () => [fakeTrack], getVideoTracks: () => [fakeTrack] } as unknown as MediaStream;
    await act(async () => {
      resolveStream?.(fakeStream);
      await Promise.resolve();
    });
    expect(stage.getAttribute("data-machine-phase")).toBe("wake");
  });

  it("shows #skipbar only when devTools=true and skips one sandbox step per press", () => {
    const onCompleteProd = vi.fn();
    render(<CoverScreen hasJoinToken={false} initialPhase="intro" devTools={false} onComplete={onCompleteProd} />);
    expect(screen.queryByTestId("r83-skipbar")).toBeNull();
    cleanup();

    const phases: CoverPhase[] = [];
    const onCompleteDev = vi.fn();
    render(
      <CoverScreen
        hasJoinToken={false}
        initialPhase="sleep"
        devTools={true}
        onPhaseChange={(ph) => phases.push(ph)}
        onComplete={onCompleteDev}
      />,
    );

    const label = () => screen.getByTestId("r83-skipbar-label").textContent;
    const press = () => fireEvent.click(screen.getByTestId("r83-skipbar-btn"));
    expect(screen.getByTestId("r83-skipbar-btn").textContent).toBe("Lewati ›");

    // Same three steps: sleeping -> waking -> opening the book -> handoff to Tutorial Cards.
    expect(label()).toBe("Kamera · Momo tidur");
    press();
    expect(phases.at(-1)).toBe("wake");
    expect(label()).toBe("Momo bangun");
    press();
    expect(phases.at(-1)).toBe("book-curl");
    expect(label()).toBe("Buka buku");
    expect(onCompleteDev).not.toHaveBeenCalled();
    press();
    expect(phases.at(-1)).toBe("handoff");
    expect(onCompleteDev).toHaveBeenCalledTimes(1);
    expect(onCompleteDev).toHaveBeenCalledWith({ studentName: "Teman", needsRuler: false, demoName: true });
  });
});
