"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { CanvasCursor, NuiProvider, useNui, useNuiStatus, useNuiTarget } from "@/src/nui/react";
import { RING_SVG_RADIUS_PX } from "@/src/nui/core/constants";
import type { HandFrame } from "@/src/nui/sources/hand-detector";
import { MonuiHandDetector, type MonuiTelemetry } from "@/src/app/hand-detector-bridge";
import {
  TASK_BENCH_SCHEMA, buildProtocol, jitterPx, judgeTrial, summarize, toCsv,
  type DistanceCm, type LightingCondition, type TaskKind, type TaskSpec, type TrialRecord,
} from "./task-protocol";
import "./TaskBench.css";

const STORAGE_KEY = "su-nui-task-bench-v1";
const ARM_DELAY_MS = 1500;
const CANCEL_GRACE_MS = 700;
const RING_CIRC = 2 * Math.PI * RING_SVG_RADIUS_PX;
const YOLO_ENABLED = process.env.NEXT_PUBLIC_MONUI_YOLO === "1";

const KIND_LABEL: Record<TaskKind, string> = {
  L1_DIRECT: "Tingkat 1 · langsung",
  L2_ZONE: "Tingkat 2 · zona",
  L3_CURSOR: "Tingkat 3 · kursor telapak",
  CANCEL: "Batal sebelum penuh",
  IDLE: "Tangan diam",
  BYSTANDER: "Tangan orang lain",
};

interface SessionSetup {
  subject: string;
  lighting: LightingCondition;
  distanceCm: DistanceCm;
  repetitions: number;
  guardSeconds: number;
  zoneCount: 2 | 3;
}

function loadRows(): TrialRecord[] {
  try {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEY) : null;
    const parsed = raw ? (JSON.parse(raw) as TrialRecord[]) : [];
    return Array.isArray(parsed) ? parsed.filter((r) => r && r.schema === TASK_BENCH_SCHEMA) : [];
  } catch {
    return [];
  }
}

function saveRows(rows: readonly TrialRecord[]): void {
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(rows)); } catch { /* storage penuh/terkunci: data tetap di memori */ }
}

function download(name: string, text: string, type: string): void {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

/** Target cincin yang terdaftar ke mesin NUI game (aturan A/B/D dipilih mesin dari mode dan jumlah target). */
function TaskTarget(props: {
  label: string; holdMs: number; mode: "any" | "point"; onFire: () => void; onHoldStart: () => void;
  onHoldEnd: () => void; className: string; style?: CSSProperties; text?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const fillRef = useRef<SVGCircleElement>(null);
  const { holding } = useNuiTarget(ref, { label: props.label, holdMs: props.holdMs, mode: props.mode, onFire: props.onFire, fillRef, badge: false });
  const prevHolding = useRef(false);
  const { onHoldStart, onHoldEnd } = props;
  useEffect(() => {
    if (holding && !prevHolding.current) onHoldStart();
    if (!holding && prevHolding.current) onHoldEnd();
    prevHolding.current = holding;
  }, [holding, onHoldStart, onHoldEnd]);
  return (
    <div ref={ref} className={props.className} style={props.style} aria-label={props.label} role="button">
      <svg viewBox="0 0 64 64" className="tb-ring" aria-hidden="true">
        <circle className="tb-ring-track" cx="32" cy="32" r={RING_SVG_RADIUS_PX} />
        <circle ref={fillRef} className="tb-ring-fill" cx="32" cy="32" r={RING_SVG_RADIUS_PX}
          strokeDasharray={RING_CIRC.toFixed(2)} strokeDashoffset={RING_CIRC.toFixed(2)} transform="rotate(-90 32 32)" />
      </svg>
      {props.text ? <span className="tb-target-text">{props.text}</span> : null}
    </div>
  );
}

interface TrialStats {
  frames: number; withHand: number; twoHands: number; firstT: number | null; lastT: number | null;
  tele: number; lowLight: number; rescue: number; still: Array<{ x: number; y: number }>;
}
const emptyStats = (): TrialStats => ({ frames: 0, withHand: 0, twoHands: 0, firstT: null, lastT: null, tele: 0, lowLight: 0, rescue: 0, still: [] });

function Runner({ setup, onExit }: { setup: SessionSetup; onExit: () => void }) {
  const nui = useNui();
  const status = useNuiStatus();
  const [cameraOn, setCameraOn] = useState(false);
  const [detMsg, setDetMsg] = useState("Kamera mati");
  const [rows, setRows] = useState<TrialRecord[]>(() => loadRows());
  const sessionId = useMemo(() => `S${new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14)}`, []);
  const protocol = useMemo(() => buildProtocol({
    repetitions: setup.repetitions, guardDurationMs: setup.guardSeconds * 1000, zoneCount: setup.zoneCount,
    seed: Date.now() % 2147483647,
  }), [setup]);
  const [idx, setIdx] = useState(-1);
  const [armed, setArmed] = useState(false);
  const spec: TaskSpec | null = idx >= 0 && idx < protocol.length ? protocol[idx]! : null;

  const statsRef = useRef<TrialStats>(emptyStats());
  const detectorRef = useRef<MonuiHandDetector | null>(null);
  const trialRef = useRef({ startT: 0, startIso: "", fired: false, firedZone: null as number | null, firedAt: null as number | null, holdStarts: 0, done: true });
  const timers = useRef<number[]>([]);
  const clearTimers = () => { for (const t of timers.current) window.clearTimeout(t); timers.current = []; };

  useEffect(() => { saveRows(rows); }, [rows]);

  // Kamera + detektor MoNUI yang sama dengan game.
  useEffect(() => {
    if (!cameraOn) return;
    let cancelled = false;
    const onTele = (t: MonuiTelemetry) => {
      const s = statsRef.current;
      s.tele += 1;
      if (t.preprocessPass && t.preprocessPass !== "A0_raw") s.lowLight += 1;
      if (t.rescueState && t.rescueState !== "NORMAL") s.rescue += 1;
    };
    const detector = new MonuiHandDetector({
      yoloEnabled: YOLO_ENABLED,
      onTelemetry: onTele,
      onStatus: (st) => { if (!cancelled) { setDetMsg(st.message); nui.setDetectorState(st.state); } },
    });
    detectorRef.current = detector;
    const unsub = detector.subscribe((f: HandFrame) => {
      const s = statsRef.current;
      s.frames += 1;
      if (f.hands.length >= 1) s.withHand += 1;
      if (f.hands.length >= 2) s.twoHands += 1;
      if (s.firstT === null) s.firstT = f.t;
      s.lastT = f.t;
    });
    queueMicrotask(() => { if (!cancelled) nui.setHandDetector(detector); });
    return () => {
      cancelled = true;
      unsub();
      nui.setHandDetector(null);
      detector.stop();
      detectorRef.current = null;
    };
  }, [cameraOn, nui]);

  // Posisi kursor saat tugas IDLE untuk mengukur getar.
  useEffect(() => nui.subscribeFrame((fr) => {
    if (!spec || !armed || spec.kind !== "IDLE") return;
    if (fr.source === "hand" && fr.inFrame && !fr.pinch) statsRef.current.still.push({ x: fr.x, y: fr.y });
  }), [nui, spec, armed]);

  const finish = useCallback((timedOut: boolean, skipped = false) => {
    const tr = trialRef.current;
    if (tr.done || !spec) return;
    tr.done = true;
    clearTimers();
    setArmed(false);
    const s = statsRef.current;
    const now = performance.now();
    const span = s.firstT !== null && s.lastT !== null ? (s.lastT - s.firstT) / 1000 : 0;
    const outcome = skipped ? "skipped" : judgeTrial(spec, { fired: tr.fired, firedZone: tr.firedZone, holdStarts: tr.holdStarts, timedOut });
    const rec: TrialRecord = {
      schema: TASK_BENCH_SCHEMA, sessionId, trialIndex: idx, subject: setup.subject, lighting: setup.lighting,
      distanceCm: setup.distanceCm, yoloEnabled: YOLO_ENABLED, kind: spec.kind,
      targetZone: spec.targetZone ?? null, firedZone: tr.firedZone,
      targetXPct: spec.targetPos?.xPct ?? null, targetYPct: spec.targetPos?.yPct ?? null, holdMs: spec.holdMs,
      outcome, timeToFireMs: tr.firedAt !== null ? tr.firedAt - tr.startT : null, holdStarts: tr.holdStarts,
      handPresentPct: s.frames ? (s.withHand / s.frames) * 100 : null,
      twoHandsPct: s.frames ? (s.twoHands / s.frames) * 100 : null,
      detectHz: span > 0 ? s.frames / span : null,
      cursorJitterPx: spec.kind === "IDLE" ? jitterPx(s.still) : null,
      lowLightPct: s.tele ? (s.lowLight / s.tele) * 100 : null,
      rescuePct: s.tele ? (s.rescue / s.tele) * 100 : null,
      startedAtIso: tr.startIso, durationMs: now - tr.startT,
    };
    setRows((prev) => [...prev, rec]);
    const t = window.setTimeout(() => setIdx((i) => i + 1), 900);
    timers.current.push(t);
  }, [spec, idx, sessionId, setup]);

  // Mulai percobaan baru: jeda siap, lalu target aktif.
  useEffect(() => {
    if (!spec) return;
    clearTimers();
    trialRef.current = { startT: 0, startIso: "", fired: false, firedZone: null, firedAt: null, holdStarts: 0, done: false };
    statsRef.current = emptyStats();
    setArmed(false);
    const a = window.setTimeout(() => {
      trialRef.current.startT = performance.now();
      trialRef.current.startIso = new Date().toISOString();
      statsRef.current = emptyStats();
      setArmed(true);
      const b = window.setTimeout(() => finish(true), spec.timeoutMs);
      timers.current.push(b);
    }, ARM_DELAY_MS);
    timers.current.push(a);
    return clearTimers;
  }, [spec, finish]);

  const onFire = useCallback((zone: number | null) => {
    const tr = trialRef.current;
    if (tr.done || tr.fired) return;
    tr.fired = true; tr.firedZone = zone; tr.firedAt = performance.now();
    finish(false);
  }, [finish]);
  const onHoldStart = useCallback(() => { trialRef.current.holdStarts += 1; }, []);
  const onHoldEnd = useCallback(() => {
    if (!spec || spec.kind !== "CANCEL") return;
    const t = window.setTimeout(() => { if (!trialRef.current.fired) finish(false); }, CANCEL_GRACE_MS);
    timers.current.push(t);
  }, [spec, finish]);

  const sessionRows = rows.filter((r) => r.sessionId === sessionId);
  const summary = summarize(sessionRows);
  const finished = idx >= protocol.length;

  const exportAll = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    download(`nui-task-bench_${stamp}.csv`, toCsv(rows), "text/csv");
    download(`nui-task-bench_${stamp}.json`, JSON.stringify({ schema: TASK_BENCH_SCHEMA, exportedAt: new Date().toISOString(), userAgent: navigator.userAgent, rows }, null, 2), "application/json");
  };

  return (
    <div className="tb-run">
      <header className="tb-bar">
        <span>Subjek {setup.subject} · cahaya {setup.lighting} · {setup.distanceCm} cm · YOLO {YOLO_ENABLED ? "menyala" : "mati"}</span>
        <span>Sumber input: {status.activeSource ?? "-"} · {detMsg}</span>
        <span>{Math.max(0, Math.min(idx + 1, protocol.length))} / {protocol.length}</span>
      </header>

      {!cameraOn ? (
        <div className="tb-center">
          <p className="tb-note">Tes ini hanya sah memakai tangan di depan kamera. Mouse dimatikan selama sesi.</p>
          <button type="button" className="tb-btn" onClick={() => setCameraOn(true)}>Nyalakan kamera</button>
        </div>
      ) : idx < 0 ? (
        <div className="tb-center">
          <p className="tb-note">Pastikan tangan terlihat dan kursor bergerak. Lalu mulai.</p>
          <button type="button" className="tb-btn" onClick={() => setIdx(0)} disabled={!status.handAttached}>Mulai percobaan</button>
        </div>
      ) : finished ? (
        <div className="tb-center">
          <h2>Sesi selesai</h2>
          <button type="button" className="tb-btn" onClick={exportAll}>Unduh CSV + JSON</button>
        </div>
      ) : spec ? (
        <>
          <div className="tb-prompt">
            <strong>{KIND_LABEL[spec.kind]}</strong>
            <span>{armed ? spec.instruction : "Siap-siap..."}</span>
          </div>
          {armed && (spec.kind === "L1_DIRECT" || spec.kind === "CANCEL" || spec.kind === "IDLE" || spec.kind === "BYSTANDER") ? (
            <TaskTarget key={`t${idx}`} label="Target tugas" holdMs={spec.holdMs} mode="any" className="tb-target tb-target--center"
              onFire={() => onFire(null)} onHoldStart={onHoldStart} onHoldEnd={onHoldEnd} />
          ) : null}
          {armed && spec.kind === "L2_ZONE" ? (
            <div className="tb-zones" style={{ gridTemplateColumns: `repeat(${spec.zoneCount ?? 3}, 1fr)` }}>
              {Array.from({ length: spec.zoneCount ?? 3 }, (_, z) => (
                <TaskTarget key={`t${idx}-${z}`} label={`Zona ${z + 1}`} holdMs={spec.holdMs} mode="any"
                  className={`tb-zone${z === spec.targetZone ? " tb-zone--ask" : ""}`} text={`Zona ${z + 1}`}
                  onFire={() => onFire(z)} onHoldStart={onHoldStart} onHoldEnd={onHoldEnd} />
              ))}
            </div>
          ) : null}
          {armed && spec.kind === "L3_CURSOR" && spec.targetPos ? (
            <TaskTarget key={`t${idx}`} label="Target kecil" holdMs={spec.holdMs} mode="point" className="tb-target tb-target--small"
              style={{ left: `${spec.targetPos.xPct}%`, top: `${spec.targetPos.yPct}%` }}
              onFire={() => onFire(null)} onHoldStart={onHoldStart} onHoldEnd={onHoldEnd} />
          ) : null}
          <div className="tb-controls">
            <button type="button" className="tb-btn tb-btn--ghost" onClick={() => finish(false, true)}>Lewati percobaan</button>
            <button type="button" className="tb-btn tb-btn--ghost" onClick={() => setIdx(protocol.length)}>Akhiri sesi</button>
          </div>
        </>
      ) : null}

      {spec?.kind === "L3_CURSOR" && armed ? <CanvasCursor /> : null}

      <section className="tb-summary">
        <h3>Ringkasan sesi ini</h3>
        <table>
          <thead><tr><th>Tugas</th><th>n</th><th>Berhasil</th><th>Salah target</th><th>Habis waktu</th><th>Terpicu tak sengaja</th><th>Median waktu</th></tr></thead>
          <tbody>
            {summary.map((k) => (
              <tr key={k.kind}>
                <td>{KIND_LABEL[k.kind]}</td><td>{k.n}</td><td>{k.successPct.toFixed(0)}%</td><td>{k.wrongTarget}</td>
                <td>{k.timeout}</td><td>{k.falseTrigger}</td><td>{k.medianTimeMs !== null ? `${(k.medianTimeMs / 1000).toFixed(2)} s` : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="tb-controls">
          <button type="button" className="tb-btn" onClick={exportAll} disabled={rows.length === 0}>Unduh semua data (CSV + JSON)</button>
          <button type="button" className="tb-btn tb-btn--ghost" onClick={onExit}>Kembali ke pengaturan</button>
          <button type="button" className="tb-btn tb-btn--ghost" onClick={() => { if (window.confirm("Hapus semua data uji di browser ini?")) { setRows([]); } }}>Hapus data lokal</button>
        </div>
        <p className="tb-note">Tersimpan di browser ini: {rows.length} percobaan dari semua sesi. Jangan commit berkas ekspor ke repo publik.</p>
      </section>
    </div>
  );
}

export function TaskBenchPage() {
  const [setup, setSetup] = useState<SessionSetup>({ subject: "P1", lighting: "normal", distanceCm: 50, repetitions: 20, guardSeconds: 30, zoneCount: 3 });
  const [running, setRunning] = useState(false);
  return (
    <NuiProvider autoSim={false}>
      <main className="tb-page">
        {!running ? (
          <div className="tb-setup">
            <nav className="tb-nav"><Link href="/nui-lab">Ringkasan NUI Lab</Link></nav>
            <h1>Uji Tugas Interaksi Tangan</h1>
            <p>Layar memberi perintah, sistem mencatat sendiri berhasil atau tidak. Satu sesi = satu kondisi cahaya dan jarak. Ulangi untuk tiap kondisi.</p>
            <label>Kode subjek
              <input value={setup.subject} maxLength={6} onChange={(e) => setSetup({ ...setup, subject: e.target.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase() || "P1" })} />
            </label>
            <label>Kondisi cahaya
              <select value={setup.lighting} onChange={(e) => setSetup({ ...setup, lighting: e.target.value as LightingCondition })}>
                <option value="normal">Normal (lampu ruangan)</option>
                <option value="redup">Redup</option>
                <option value="belakang">Cahaya dari belakang</option>
              </select>
            </label>
            <label>Jarak tangan ke kamera
              <select value={setup.distanceCm} onChange={(e) => setSetup({ ...setup, distanceCm: Number(e.target.value) as DistanceCm })}>
                <option value={50}>sekitar 50 cm</option>
                <option value={80}>sekitar 80 cm</option>
              </select>
            </label>
            <label>Percobaan per tugas utama
              <input type="number" min={1} max={50} value={setup.repetitions} onChange={(e) => setSetup({ ...setup, repetitions: Math.max(1, Math.min(50, Number(e.target.value) || 20)) })} />
            </label>
            <label>Lama tugas tangan diam / tangan lain (detik)
              <input type="number" min={10} max={120} value={setup.guardSeconds} onChange={(e) => setSetup({ ...setup, guardSeconds: Math.max(10, Math.min(120, Number(e.target.value) || 30)) })} />
            </label>
            <label>Jumlah zona tingkat 2
              <select value={setup.zoneCount} onChange={(e) => setSetup({ ...setup, zoneCount: Number(e.target.value) as 2 | 3 })}>
                <option value={3}>3 zona</option>
                <option value={2}>2 zona</option>
              </select>
            </label>
            <p className="tb-note">YOLO: {YOLO_ENABLED ? "menyala" : "mati"} (diatur lewat NEXT_PUBLIC_MONUI_YOLO saat build).</p>
            <button type="button" className="tb-btn" onClick={() => setRunning(true)}>Lanjut</button>
          </div>
        ) : (
          <Runner setup={setup} onExit={() => setRunning(false)} />
        )}
      </main>
    </NuiProvider>
  );
}
