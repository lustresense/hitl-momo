#!/usr/bin/env node
/**
 * Demo recording (M-047): one real run of the exported game with trusted mouse/keyboard input, video from Playwright's
 * screencast and AUDIO CAPTURED FROM THE RUNNING GAME's own mixer (dev recording tap -> MediaRecorder, stereo Opus).
 * Needs a static export built with NEXT_PUBLIC_DEV_TOOLS=1 (the tap is `null` otherwise).
 *
 *   OUT_DIR=/path/to/out DEMO_DIR=/path/to/scratch [VIEW=1920x1080] [DRY=1] node e2e/audio/record-demo.mjs
 *
 * Writes DEMO_DIR/<clip>.webm (video), <clip>.audio.webm (game audio), <clip>.json (marker timing + steps).
 * Muxing and verification: e2e/audio/mux-demo.py. Nothing here is committed to Git (large binaries).
 * The marker: a white flash AND a game sound (`ui.tap`) fired in the same tick, so the offset between picture and sound
 * can be measured from the files afterwards.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launch, startStaticServer, sleep } from "../lib/harness.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.OUT_DIR ? path.resolve(process.env.OUT_DIR) : path.resolve(HERE, "../../out");
const DEMO_DIR = path.resolve(process.env.DEMO_DIR ?? "/tmp/claude-0/audio-work/demo");
const [VW, VH] = (process.env.VIEW ?? "1920x1080").split("x").map(Number);
const CLIP = process.env.CLIP ?? "journey";
const DRY = process.env.DRY === "1";
fs.mkdirSync(DEMO_DIR, { recursive: true });
const T = (id) => `[data-testid="${id}"]`;
const steps = [];
const note = (m) => { const l = `[${((Date.now() - T0) / 1000).toFixed(1)}s] ${m}`; steps.push(l); console.log(l); };
const T0 = Date.now();

const { server, base } = await startStaticServer(OUT_DIR, 0);
// Picture capture. Playwright's own video needs a bundled ffmpeg that is not installed here, and a CDP screencast slows the
// software-rendered game enough to stretch the NUI hold timers. So: X11=1 runs Chromium HEADED on a virtual display (Xvfb) and
// grabs the screen with the system ffmpeg (x11grab), which does not touch the page. (The CDP screencast path stays as a fallback.)
const X11 = process.env.X11 === "1";
const framesDir = path.join(DEMO_DIR, `${CLIP}-frames`);
let browser, context, page, cdp, ff = null;
const errors = [];
const frames = [];
if (X11) {
  const { chromium } = await import("playwright-core");
  const exe = process.env.CHROMIUM_PATH || (fs.existsSync("/opt/pw-browsers/chromium") ? "/opt/pw-browsers/chromium" : undefined);
  // app window (no tabs, address bar or translate bubble): the picture is just the game
  const os = await import("node:os");
  const userDir = fs.mkdtempSync(path.join(os.tmpdir(), "demo-profile-"));
  context = await chromium.launchPersistentContext(userDir, {
    headless: false, ...(exe ? { executablePath: exe } : {}), viewport: null,
    args: ["--no-sandbox", `--app=${base}/`, `--window-size=${VW},${VH}`, "--window-position=0,0", "--disable-features=Translate,TranslateUI", "--no-first-run", "--disable-infobars", "--hide-scrollbars"],
  });
  browser = { close: async () => { /* persistent context: closed with the context */ } };
  page = context.pages()[0] ?? (await context.waitForEvent("page"));
  page.on("console", (m) => { if (m.type() === "error" && !/^INFO: /.test(m.text())) errors.push({ type: "console", text: m.text() }); });
  page.on("pageerror", (e) => errors.push({ type: "pageerror", text: String(e) }));
} else {
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir, { recursive: true });
  ({ browser, context, page } = await launch({ viewport: { width: VW, height: VH } }));
  page.on("console", (m) => { if (m.type() === "error" && !/^INFO: /.test(m.text())) errors.push({ type: "console", text: m.text() }); });
  page.on("pageerror", (e) => errors.push({ type: "pageerror", text: String(e) }));
  cdp = await context.newCDPSession(page);
  cdp.on("Page.screencastFrame", async (f) => {
    const n = frames.length;
    const file = `f${String(n).padStart(6, "0")}.jpg`;
    fs.writeFileSync(path.join(framesDir, file), Buffer.from(f.data, "base64"));
    frames.push({ file, t: f.metadata.timestamp });
    cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  if (process.env.NOCAST !== "1") await cdp.send("Page.startScreencast", { format: "jpeg", quality: 60, maxWidth: VW, maxHeight: VH, everyNthFrame: Number(process.env.NTH ?? 3) });
}
let videoSpawnEpoch = null;
const x11Path = path.join(DEMO_DIR, `${CLIP}.x11.mp4`);
await page.addInitScript(() => {
  window.__rec = {
    chunks: [],
    start() {
      const s = window.__audioDiag?.recordingTap();
      if (!s) return false;
      const mr = new MediaRecorder(s, { mimeType: "audio/webm;codecs=opus", audioBitsPerSecond: 192000 });
      mr.ondataavailable = (e) => { if (e.data.size) this.chunks.push(e.data); };
      mr.start(250);
      this.mr = mr;
      this.tStart = performance.now();
      return true;
    },
    marker() {
      const d = document.createElement("div");
      d.style.cssText = "position:fixed;inset:0;background:#fff;z-index:2147483647;pointer-events:none";
      document.body.appendChild(d);
      window.__audioDiag.emit("ui.tap");
      window.__markerAt = performance.now() - this.tStart;
      setTimeout(() => d.remove(), 350);
    },
    async stop() {
      const mr = this.mr;
      await new Promise((r) => { mr.onstop = r; mr.stop(); });
      const blob = new Blob(this.chunks, { type: "audio/webm" });
      const buf = new Uint8Array(await blob.arrayBuffer());
      let s = "";
      for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      return btoa(s);
    },
  };
});

const wait = (sel, to = 30000) => page.locator(sel).first().waitFor({ state: "visible", timeout: to });
const centre = async (sel) => { const b = await page.locator(sel).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
const hold = async (x, y, ms) => { await page.mouse.move(x, y, { steps: 12 }); await sleep(250); await page.mouse.down(); await sleep(ms); await page.mouse.up(); await sleep(250); };
const shot = (n) => DRY || process.env.SHOTS ? page.screenshot({ path: path.join(DEMO_DIR, `${CLIP}-${n}.png`) }) : null;
// ring holds are timing-sensitive on a slow (1080p + screencast) renderer: hold with keyboard and mouse alternately until the
// expected state change is observed (each attempt is a real, complete hold)
async function holdUntil(cond, label, tries = 6) {
  // The world scene renders slowly on this software renderer while capturing; the NUI hold fill advances per rendered frame,
  // so hold until the state change is OBSERVED (up to 16 s per attempt) instead of for a fixed time.
  const spots = [[0.56, 0.2], [0.78, 0.32], [0.5, 0.42]];
  const holdPolling = async (down, up) => {
    await down();
    const end = Date.now() + 16000;
    let ok = false;
    while (Date.now() < end && !(ok = await cond())) await sleep(200);
    await up();
    return ok;
  };
  for (let k = 0; k < tries; k++) {
    if (await cond()) return true;
    const [fx, fy] = spots[k % spots.length];
    const ok = k % 2 === 0
      ? await holdPolling(async () => { await page.mouse.click(VW * fx, VH * fy); await sleep(300); await page.keyboard.down("Enter"); }, () => page.keyboard.up("Enter"))
      : await holdPolling(async () => { await page.mouse.move(VW * fx, VH * fy, { steps: 8 }); await sleep(250); await page.mouse.down(); }, () => page.mouse.up());
    if (ok) { await sleep(300); return true; }
  }
  note("holdUntil gave up: " + label);
  return false;
}
let markerRealMs = null;
let recStartedAt = null;

async function startGrab() {
  if (!X11) return;
  const { spawn } = await import("node:child_process");
  fs.rmSync(x11Path, { force: true });
  ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "x11grab", "-framerate", "30", "-video_size", `${VW}x${VH}`, "-i", process.env.DISPLAY, "-c:v", "libx264", "-preset", "ultrafast", "-crf", "20", "-pix_fmt", "yuv420p", x11Path], { stdio: ["pipe", "inherit", "inherit"] });
  videoSpawnEpoch = Date.now();
  await sleep(1500);
}
try {
await startGrab();
if (CLIP === "lab") {
  // developer Audio Lab: the sounds a level WIN would trigger (the journey clip ends in the fail path; a forced win is silent by design)
  await page.goto(base + "/dev/audio", { waitUntil: "domcontentloaded" });
  await wait(T("audio-lab"), 60000); await sleep(1500);
  await page.locator(T("lab-scene-cover")).click();
  await page.waitForFunction(() => window.__audioDiag?.state() === "running", null, { timeout: 8000 });
  if (!(await page.evaluate(() => window.__rec.start()))) throw new Error("recording tap not available");
  recStartedAt = Date.now(); await sleep(400); markerRealMs = Date.now(); await page.evaluate(() => window.__rec.marker());
  note("lab: marker fired; cover music + room tone");
  await sleep(7000);
  const toggleLoop = async (id, ms) => { const b = page.getByRole("button", { name: new RegExp("^" + id) }).first(); await b.click(); note("lab: loop " + id + " on"); await sleep(ms); await b.click(); await sleep(600); };
  await toggleLoop("draw.pencil", 4500);
  await toggleLoop("draw.eraser", 3500);
  const ev = async (id, ms) => { await page.getByRole("button", { name: id, exact: true }).first().click(); note("lab: " + id); await sleep(ms); };
  for (const [id, w] of [["ui.tap", 900], ["ui.denied", 1200], ["tool.pencil", 900], ["tool.clear", 1300], ["bubble.show", 900], ["nui.commit", 900], ["hitl.submit", 1100], ["hitl.reveal", 1200], ["hitl.decide", 1300], ["page.curl", 2200], ["card.deal", 1500], ["card.stamp", 1300], ["sticker.pop", 2000], ["place.set", 1300]]) await ev(id, w);
  await page.locator(T("lab-scene-canvas")).click(); note("lab: canvas scene (sparse focus music)"); await sleep(6000);
  await page.locator(T("lab-scene-world1")).click(); note("lab: world scene music + breeze"); await sleep(4000);
  for (const [id, w] of [["momo.flap", 900], ["momo.whoosh", 1100], ["momo.hop", 900], ["thinman.step", 600], ["thinman.step", 600], ["thinman.jump", 1000], ["thinman.land", 1000], ["world.fall", 1800], ["world.land", 1300], ["ribbon.rebound", 1100], ["thinman.poke", 1100], ["hazard.hit", 1400], ["jingle.fail_soft", 3200], ["goal.reach", 2000], ["win.sparkle", 2500], ["jingle.level_complete", 4000], ["pond.splash", 1800], ["pond.sink", 1200]]) await ev(id, w);
  await page.locator(T("lab-scene-ending")).click(); note("lab: ending music"); await sleep(7000);
  await ev("jingle.ending_close", 4000);
} else if (CLIP === "ending") {
  // the closing screen opened directly by its route (a real, shipped route): chute, pond, dive, talk, recap
  await page.goto(base + "/ending", { waitUntil: "domcontentloaded" });
  await wait(T("r83-ending-screen"), 60000);
  await sleep(800);
  await page.mouse.click(VW * 0.5, VH * 0.2); // first real gesture: unlocks audio
  await page.waitForFunction(() => window.__audioDiag?.state() === "running", null, { timeout: 8000 });
  if (!(await page.evaluate(() => window.__rec.start()))) throw new Error("recording tap not available");
  recStartedAt = Date.now(); await sleep(400); markerRealMs = Date.now(); await page.evaluate(() => window.__rec.marker());
  note("ending: marker fired; parachute descent");
  await sleep(9000);
  note("ending: walking Thinman to the pond");
  await page.keyboard.down("ArrowRight");
  const poolEnd = Date.now() + 40000;
  while (Date.now() < poolEnd) {
    await sleep(400);
    if (await page.locator(T("r83-ending-understand")).count()) break;
  }
  await page.keyboard.up("ArrowRight");
  note("ending: dive and talk phase; understand ring visible: " + (await page.locator(T("r83-ending-understand")).count()));
  await sleep(2500); await shot("e-pond");
  // understand ring -> recap
  for (let k = 0; k < 8 && (await page.locator(T("r83-ending-understand")).count()); k++) {
    if (k % 2 === 0) { await page.keyboard.down("Enter"); await sleep(1500); await page.keyboard.up("Enter"); } else await hold(VW * 0.5, VH * 0.3, 1500);
    await sleep(1500);
  }
  note("ending: recap");
  await wait(T("r83-ending-recap-next"), 60000); await sleep(4000); await shot("e-recap");
  for (let k = 0; k < 8 && (await page.locator(T("r83-ending-recap-next")).count()); k++) {
    if (k % 2 === 0) { await page.keyboard.down("Enter"); await sleep(1500); await page.keyboard.up("Enter"); } else await hold(VW * 0.5, VH * 0.3, 1500);
    await sleep(1500);
  }
  note("ending: final lines");
  await sleep(14000); await shot("e-final");
} else {
  await page.goto(base + "/", { waitUntil: "domcontentloaded" });
  await wait(T("r83-entry-name-input"), 60000);
  note("dream loader: nickname screen");
  await sleep(2500);
  await page.locator(T("r83-entry-name-input")).click();
  await page.keyboard.type("Siswa", { delay: 120 });
  await page.waitForFunction(() => window.__audioDiag?.state() === "running", null, { timeout: 8000 });
  const started = await page.evaluate(() => window.__rec.start());
  if (!started) throw new Error("recording tap not available (build without NEXT_PUBLIC_DEV_TOOLS=1?)");
  recStartedAt = Date.now();
  await sleep(400);
  markerRealMs = Date.now();
  await page.evaluate(() => window.__rec.marker());
  note("marker (white flash + ui.notice) fired");
  await sleep(1200);
  await page.locator(T("r83-entry-submit")).click();
  note("nickname submitted; model loading, iris morph to cover");
  await page.locator(T("dream-loader")).waitFor({ state: "detached", timeout: 90000 });
  await wait(T("r83-cover-screen")); await wait(T("r83-gate-go"));
  note("cover (Momo asleep)"); await sleep(4000);
  await page.locator(T("r83-gate-checkbox")).click(); await sleep(600); await page.locator(T("r83-gate-go")).click(); await sleep(1200);
  await wait(T("r83-camera-toggle")); await page.locator(T("r83-camera-toggle")).click(); await sleep(1200);
  await wait(T("r83-camera-fallback-btn")); await page.locator(T("r83-camera-fallback-btn")).click();
  note("camera consent -> continue without camera (mouse mode)");
  await wait(T("r83-ayo-ring"), 60000); await sleep(1500);
  let [x, y] = await centre(T("r83-ayo-ring")); await hold(x, y, 1300);
  note("ring held: book curl to tutorial");
  await wait(T("r83-tutorial-screen"), 40000); await wait(T("r83-tut-walk"), 40000); await sleep(2500);
  for (let i = 0; i < 40; i++) { await page.keyboard.press("ArrowRight"); await sleep(45); }
  await page.keyboard.press("ArrowUp"); await sleep(400);
  await wait('[data-testid="r83-tut-thumb"]:not(.tut-thumb--locked)', 40000); await sleep(600); await hold(VW / 2, VH / 2, 1400);
  note("tutorial card 1 done");
  await wait(T("r83-tut-safety"), 30000); await wait('.tut-card[data-i="1"] [data-testid="r83-tut-thumb"]:not(.tut-thumb--locked)', 40000); await sleep(900); await hold(VW / 2, VH / 2, 1400);
  note("tutorial card 2 done");
  await wait(T("r83-tut-canvas"), 30000); await sleep(900);
  const c = await page.locator(T("r83-tut-canvas")).boundingBox(); const yy = c.y + Math.min(120, c.height * 0.45);
  await page.mouse.move(c.x + 80, yy); await sleep(60); await page.mouse.down(); await page.mouse.move(c.x + 240, yy, { steps: 30 }); await page.mouse.up(); await sleep(400);
  [x, y] = await centre(T("r83-tool-eraser")); await hold(x, y, 1300);
  await page.mouse.move(c.x + 130, yy); await sleep(60); await page.mouse.down(); await page.mouse.move(c.x + 190, yy, { steps: 12 }); await page.mouse.up(); await sleep(300);
  await page.keyboard.press("z"); await sleep(300); await page.keyboard.press("x"); await sleep(300);
  [x, y] = await centre(T("r83-tool-clear")); await hold(x, y, 1300);
  note("tutorial card 3: pencil, eraser, undo, redo, clear");
  await wait('.tut-card[data-i="2"] [data-testid="r83-tut-thumb"]:not(.tut-thumb--locked)', 40000); await sleep(600); await hold(VW / 2, VH / 2, 1400);
  await wait(T("r83-level-select-screen"), 30000); await sleep(2500);
  note("level select");
  await page.locator(T("r83-level-card-1")).click(); await wait(T("r83-world-intro"), 20000);
  note("story intro"); await sleep(3000);
  await wait(T("r83-intro-understand"), 45000); await sleep(800); await hold(VW / 2, VH / 2, 1400);
  const phase = () => page.locator(T("r83-game-canvas")).getAttribute("data-phase");
  // one drawing cycle: draw a flat plank, ask Momo, accept, throw the sticker, wait for the landing, commit where it landed
  async function cycle(n) {
    await wait(T("r83-canvas-screen"), 40000); await sleep(3000);
    note(`cycle ${n}: canvas, drawing a flat plank`);
    const b = await page.locator(T("r83-draw-canvas")).boundingBox();
    const X = (u) => b.x + b.width * u, Y = (v) => b.y + b.height * v;
    let drawn = false;
    for (let k = 0; k < 6 && !drawn; k++) {
      await page.mouse.move(X(0.2), Y(0.55)); await page.mouse.down();
      for (let s2 = 1; s2 <= 60; s2++) { await page.mouse.move(X(0.2 + 0.58 * (s2 / 60)), Y(0.55 + 0.004 * Math.sin(s2 / 5)), { steps: 2 }); await sleep(16); }
      await page.mouse.up(); await sleep(300);
      drawn = await page.locator(T("r83-guess-ring")).first().waitFor({ state: "visible", timeout: 3500 }).then(() => true, () => false);
    }
    if (!drawn) throw new Error("drawing never registered");
    await shot(`canvas${n}`);
    [x, y] = await centre(T("r83-guess-ring")); await hold(x, y, 2450);
    await wait(T("r83-guess-panel"), 30000); await sleep(2500);
    note(`cycle ${n}: prediction Top-3 shown (mock provider)`);
    await wait(T("r83-guess-accept"), 15000); await sleep(1200);
    [x, y] = await centre(T("r83-guess-accept")); await hold(x, y, 2400);
    note(`cycle ${n}: decision made (accept rank 1)`);
    await wait(T("r83-sticker"), 20000); await sleep(1500); await wait(T("r83-sticker-throw"), 15000); await sleep(800);
    [x, y] = await centre(T("r83-sticker-throw")); await hold(x, y, 2100);
    await wait(T("r83-world-screen"), 25000);
    note(`cycle ${n}: world, object falls and lands`); await sleep(3500);
    await holdUntil(async () => (await phase()) === "gameplay", "placement commit");
    note(`cycle ${n}: placement committed (Enter hold); phase ${await phase()}`);
    await sleep(2500); await shot(`gate${n}`);
  }
  await cycle(1);
  // gate "need more": hold the ring -> camera rises back to the canvas for the second object
  await holdUntil(async () => (await page.locator(T("r83-canvas-screen")).count()) > 0, "need-more gate");
  note("gate: need one more object -> back to canvas");
  await cycle(2);
  await holdUntil(async () => (await page.locator(T("r83-postplace-ring")).count()) === 0, "ready-to-play gate");
  note("gate: ready to play -> gameplay");
  await sleep(2000); await shot("play0");
  // run right towards the gap until the game reports an outcome (two short planks cannot bridge it: the fall is a real fail path)
  await page.keyboard.down("ArrowRight");
  let outcome = null;
  for (let i = 0; i < 120 && !outcome; i++) {
    await sleep(250);
    if (i % 12 === 11) { await page.keyboard.up("ArrowRight"); await page.keyboard.press("ArrowUp"); await page.keyboard.down("ArrowRight"); }
    outcome = await page.evaluate(() => { const e = document.querySelector('[data-testid*="fail"],[data-testid*="success"],[data-testid*="win"]'); return e ? e.dataset.testid : null; }).catch(() => null);
  }
  await page.keyboard.up("ArrowRight");
  note("outcome panel: " + outcome);
  await sleep(4500); await shot("outcome");
  const vis2 = await page.evaluate(() => [...document.querySelectorAll("[data-testid]")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => e.dataset.testid));
  note("after run: " + JSON.stringify(vis2.filter((v) => !/shell|paper|audio|cam-pip|pip-|skipbar|clouds/.test(v))));
  if (outcome === "r83-fail-panel") {
    [x, y] = await centre(T("r83-fail-retry")); await hold(x, y, 1300);
    note("fail panel: retry held (Thinman back at the start)");
    await sleep(5000);
  }
}
} catch (e) {
  note("STOP: " + String(e).split("\n")[0].slice(0, 200));
  await page.screenshot({ path: path.join(DEMO_DIR, `${CLIP}-error.png`) }).catch(() => {});
}

let audioB64 = null;
try { audioB64 = await page.evaluate(() => window.__rec.stop()); } catch (e) { note("audio stop failed: " + e); }
const diag = await page.evaluate(() => window.__audioDiag?.snapshot()).catch(() => null);
const markerAtAudioMs = await page.evaluate(() => window.__markerAt ?? null).catch(() => null);
if (cdp) await cdp.send("Page.stopScreencast").catch(() => {});
if (ff) { ff.stdin.write("q"); await new Promise((r) => ff.on("exit", r)); }
await context.close(); await browser.close(); server.close();
if (audioB64) fs.writeFileSync(path.join(DEMO_DIR, `${CLIP}.audio.webm`), Buffer.from(audioB64, "base64"));
// constant-rate timeline for ffmpeg's concat demuxer: each frame is shown until the next one arrives
fs.mkdirSync(framesDir, { recursive: true });
const list = [];
for (let i = 0; i < frames.length; i++) {
  const dur = i + 1 < frames.length ? Math.max(0.001, frames[i + 1].t - frames[i].t) : 0.04;
  list.push(`file '${frames[i].file}'`, `duration ${dur.toFixed(4)}`);
}
if (frames.length) list.push(`file '${frames[frames.length - 1].file}'`);
fs.writeFileSync(path.join(framesDir, "list.txt"), list.join("\n"));
const finalVideo = path.join(DEMO_DIR, `${CLIP}.frames`);
fs.writeFileSync(path.join(DEMO_DIR, `${CLIP}.json`), JSON.stringify({ mode: X11 ? "x11" : "cdp", x11Path, videoSpawnEpoch, markerAtAudioMs, viewport: [VW, VH], framesDir, frameCount: frames.length, firstFrameEpoch: frames[0]?.t ?? null, recStartedAt, markerRealMs, steps, errors: errors.slice(0, 5), diag: diag && { counters: diag.counters, dropped: diag.dropped, failedLoads: diag.failedLoads } }, null, 1));
console.log("wrote", framesDir, frames.length, "frames", audioB64 ? "+ audio" : "(no audio!)");
