/**
 * NUI Task Bench (`/nui-lab/tasks`) — protokol tugas berperintah untuk benchmark interaksi tangan.
 *
 * Berbeda dari perekam `/nui-lab` (yang hanya tahu apa yang TERDETEKSI), di sini layar memberi perintah
 * (mis. "pilih zona 2") sehingga setiap percobaan punya ground truth. Hasilnya tingkat keberhasilan,
 * waktu sampai cincin penuh, salah pilih, batal, dan pemicu tidak sengaja per tingkat interaksi.
 *
 * Modul ini murni (tanpa DOM) agar bisa diuji unit dan dipakai ulang oleh skrip analisis.
 * Privasi: tidak ada gambar, video, wajah, atau nama. Subjek memakai kode (P1, P2, ...).
 */

export const TASK_BENCH_SCHEMA = "nui-task-bench/1" as const;

/** Tingkat interaksi sesuai desain tiga tingkat (D-20261126-05 / Bab 4 subbab 4.1.3). */
export type TaskKind =
  | "L1_DIRECT" // tingkat 1: cubit tahan di mana saja (aturan A)
  | "L2_ZONE" // tingkat 2: pilih zona yang diminta (aturan B, 2-3 target)
  | "L3_CURSOR" // tingkat 3: kursor telapak ke target kecil lalu tahan (aturan D)
  | "CANCEL" // mulai menahan lalu lepas sebelum cincin penuh: aksi harus batal
  | "IDLE" // tangan diam di kamera tanpa cubit: tidak boleh ada aksi
  | "BYSTANDER"; // tangan orang lain masuk: tidak boleh ada aksi

export type LightingCondition = "normal" | "redup" | "belakang";
export type DistanceCm = 50 | 80;

export type TrialOutcome =
  | "success" // aksi yang diminta terjadi
  | "wrong_target" // aksi terjadi di target yang salah (zona/target lain)
  | "timeout" // tidak ada aksi sampai batas waktu
  | "false_trigger" // aksi terjadi padahal tidak boleh (IDLE/BYSTANDER/CANCEL)
  | "skipped"; // dilewati penguji

export interface TaskSpec {
  kind: TaskKind;
  /** Teks perintah di layar (bahasa Indonesia). */
  instruction: string;
  /** Lama tahan cincin (ms), mengikuti konstanta game. */
  holdMs: number;
  /** Batas waktu percobaan (ms). */
  timeoutMs: number;
  /** L2: jumlah zona dan zona yang diminta (0-based). */
  zoneCount?: number;
  targetZone?: number;
  /** L3: posisi target dalam persen viewport. */
  targetPos?: { xPct: number; yPct: number };
}

export interface TrialRecord {
  schema: typeof TASK_BENCH_SCHEMA;
  sessionId: string;
  trialIndex: number;
  subject: string;
  lighting: LightingCondition;
  distanceCm: DistanceCm;
  yoloEnabled: boolean;
  kind: TaskKind;
  targetZone: number | null;
  firedZone: number | null;
  targetXPct: number | null;
  targetYPct: number | null;
  holdMs: number;
  outcome: TrialOutcome;
  /** ms dari perintah tampil sampai aksi (null bila tidak ada aksi). */
  timeToFireMs: number | null;
  /** Berapa kali cincin mulai terisi lalu batal (lepas sebelum penuh). */
  holdStarts: number;
  /** Persen frame deteksi yang memuat minimal satu tangan. */
  handPresentPct: number | null;
  /** Persen frame deteksi yang memuat dua tangan (relevan untuk BYSTANDER). */
  twoHandsPct: number | null;
  /** Laju deteksi rata-rata (frame landmark per detik). */
  detectHz: number | null;
  /** Simpangan baku posisi kursor (px) saat tangan dianggap diam; null bila tidak diukur. */
  cursorJitterPx: number | null;
  /** Persen frame dengan penerang cahaya redup aktif (pass selain A0_raw). */
  lowLightPct: number | null;
  /** Persen frame dengan rescue YOLO aktif (state selain NORMAL). */
  rescuePct: number | null;
  startedAtIso: string;
  durationMs: number;
}

/** Konstanta game (lihat `src/nui/core/constants.ts`). */
export const HOLD = { action: 1000, decision: 2000, place: 1500 } as const;

export interface ProtocolOptions {
  /** Percobaan per jenis tugas utama (L1/L2/L3/CANCEL). Default 20. */
  repetitions?: number;
  /** Jumlah percobaan IDLE dan BYSTANDER. Default 3. */
  guardRepetitions?: number;
  /** Lama IDLE/BYSTANDER (ms). Default 30000. */
  guardDurationMs?: number;
  zoneCount?: 2 | 3;
  kinds?: readonly TaskKind[];
  seed?: number;
}

/** PRNG deterministik (mulberry32) agar urutan bisa diulang dari seed. */
export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Posisi target tingkat 3: tersebar, menjauhi tepi dan area panel perintah di atas. */
export const CURSOR_TARGET_POSITIONS: ReadonlyArray<{ xPct: number; yPct: number }> = [
  { xPct: 18, yPct: 40 }, { xPct: 50, yPct: 40 }, { xPct: 82, yPct: 40 },
  { xPct: 18, yPct: 72 }, { xPct: 50, yPct: 72 }, { xPct: 82, yPct: 72 },
];

export function specFor(kind: TaskKind, rng: () => number, opts: Required<Pick<ProtocolOptions, "zoneCount" | "guardDurationMs">>): TaskSpec {
  switch (kind) {
    case "L1_DIRECT":
      return { kind, instruction: "Cubit lalu tahan di mana saja sampai cincin penuh.", holdMs: HOLD.action, timeoutMs: 10000 };
    case "L2_ZONE": {
      const zone = Math.floor(rng() * opts.zoneCount);
      return {
        kind,
        instruction: `Geser tangan ke zona ${zone + 1}, lalu cubit dan tahan sampai cincin penuh.`,
        holdMs: HOLD.decision,
        timeoutMs: 12000,
        zoneCount: opts.zoneCount,
        targetZone: zone,
      };
    }
    case "L3_CURSOR": {
      const pos = CURSOR_TARGET_POSITIONS[Math.floor(rng() * CURSOR_TARGET_POSITIONS.length)] ?? CURSOR_TARGET_POSITIONS[0]!;
      return {
        kind,
        instruction: "Arahkan kursor telapak ke target oranye, lalu cubit dan tahan sampai cincin penuh.",
        holdMs: HOLD.decision,
        timeoutMs: 15000,
        targetPos: pos,
      };
    }
    case "CANCEL":
      return {
        kind,
        instruction: "Cubit dan tahan sebentar, lalu LEPAS sebelum cincin penuh. Aksi harus batal.",
        holdMs: HOLD.decision,
        timeoutMs: 8000,
      };
    case "IDLE":
      return {
        kind,
        instruction: "Taruh tangan di depan kamera dan diamkan. Jangan mencubit.",
        holdMs: HOLD.action,
        timeoutMs: opts.guardDurationMs,
      };
    case "BYSTANDER":
      return {
        kind,
        instruction: "Tangan pemain tetap di kamera tanpa cubit. Minta orang lain memasukkan tangan dan mencubit.",
        holdMs: HOLD.action,
        timeoutMs: opts.guardDurationMs,
      };
  }
}

/** Urutan percobaan: tugas utama diacak dalam blok, tugas penjaga (IDLE/BYSTANDER) di akhir. */
export function buildProtocol(options: ProtocolOptions = {}): TaskSpec[] {
  const repetitions = options.repetitions ?? 20;
  const guardRepetitions = options.guardRepetitions ?? 3;
  const guardDurationMs = options.guardDurationMs ?? 30000;
  const zoneCount = options.zoneCount ?? 3;
  const kinds = options.kinds ?? ["L1_DIRECT", "L2_ZONE", "L3_CURSOR", "CANCEL", "IDLE", "BYSTANDER"];
  const rng = makeRng(options.seed ?? 20261202);
  const main = kinds.filter((k) => k !== "IDLE" && k !== "BYSTANDER");
  const guards = kinds.filter((k) => k === "IDLE" || k === "BYSTANDER");
  const out: TaskSpec[] = [];
  for (let r = 0; r < repetitions; r += 1) {
    const block = [...main];
    for (let i = block.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      [block[i], block[j]] = [block[j]!, block[i]!];
    }
    for (const k of block) out.push(specFor(k, rng, { zoneCount, guardDurationMs }));
  }
  for (const k of guards) {
    for (let r = 0; r < guardRepetitions; r += 1) out.push(specFor(k, rng, { zoneCount, guardDurationMs }));
  }
  return out;
}

/** Hasil percobaan dari kejadian yang diamati. */
export function judgeTrial(
  spec: TaskSpec,
  observed: { fired: boolean; firedZone: number | null; holdStarts: number; timedOut: boolean },
): TrialOutcome {
  switch (spec.kind) {
    case "L1_DIRECT":
    case "L3_CURSOR":
      return observed.fired ? "success" : "timeout";
    case "L2_ZONE":
      if (!observed.fired) return "timeout";
      return observed.firedZone === spec.targetZone ? "success" : "wrong_target";
    case "CANCEL":
      if (observed.fired) return "false_trigger";
      return observed.holdStarts > 0 ? "success" : "timeout";
    case "IDLE":
    case "BYSTANDER":
      return observed.fired ? "false_trigger" : "success";
  }
}

/** Simpangan baku 2D (px) dari titik kursor. */
export function jitterPx(points: ReadonlyArray<{ x: number; y: number }>): number | null {
  if (points.length < 10) return null;
  const n = points.length;
  let mx = 0; let my = 0;
  for (const p of points) { mx += p.x; my += p.y; }
  mx /= n; my /= n;
  let v = 0;
  for (const p of points) v += (p.x - mx) ** 2 + (p.y - my) ** 2;
  return Math.sqrt(v / n);
}

export const CSV_COLUMNS: ReadonlyArray<keyof TrialRecord> = [
  "schema", "sessionId", "trialIndex", "subject", "lighting", "distanceCm", "yoloEnabled", "kind",
  "targetZone", "firedZone", "targetXPct", "targetYPct", "holdMs", "outcome", "timeToFireMs", "holdStarts",
  "handPresentPct", "twoHandsPct", "detectHz", "cursorJitterPx", "lowLightPct", "rescuePct", "startedAtIso", "durationMs",
];

function csvCell(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = typeof v === "number" ? (Number.isFinite(v) ? String(Math.round(v * 1000) / 1000) : "") : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(rows: readonly TrialRecord[]): string {
  const lines = [CSV_COLUMNS.join(",")];
  for (const r of rows) lines.push(CSV_COLUMNS.map((c) => csvCell(r[c])).join(","));
  return lines.join("\n") + "\n";
}

export interface KindSummary {
  kind: TaskKind;
  n: number;
  success: number;
  successPct: number;
  wrongTarget: number;
  timeout: number;
  falseTrigger: number;
  medianTimeMs: number | null;
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** Ringkasan per jenis tugas untuk satu kondisi (dipakai panel hasil dan skrip analisis). */
export function summarize(rows: readonly TrialRecord[]): KindSummary[] {
  const kinds = Array.from(new Set(rows.map((r) => r.kind)));
  return kinds.map((kind) => {
    const rs = rows.filter((r) => r.kind === kind && r.outcome !== "skipped");
    const success = rs.filter((r) => r.outcome === "success").length;
    return {
      kind,
      n: rs.length,
      success,
      successPct: rs.length ? (success / rs.length) * 100 : 0,
      wrongTarget: rs.filter((r) => r.outcome === "wrong_target").length,
      timeout: rs.filter((r) => r.outcome === "timeout").length,
      falseTrigger: rs.filter((r) => r.outcome === "false_trigger").length,
      medianTimeMs: median(rs.filter((r) => r.outcome === "success" && r.timeToFireMs !== null).map((r) => r.timeToFireMs!)),
    };
  });
}
