"use client";
import { Fragment, useCallback, useEffect, useState } from "react";
import { ErrorBox, StatCard, formatDate } from "@/components/ui";
import {
  downloadSurveiCsv,
  getSurveiResponses,
  type SurveiItem,
  type SurveiResponsesPayload,
} from "@/lib/api";
import { useRequireUser } from "@/lib/auth";

const GRADE_OPTIONS = ["Kelas 7", "Kelas 8", "Kelas 9"] as const;

const MODE_OPTIONS = [
  { value: "Pointer: Mouse atau Sentuh", label: "Pointer" },
  { value: "Kamera: Gerakan tangan", label: "Kamera" },
  { value: "Cobain dua-duanya", label: "Dua-duanya" },
] as const;

const USABILITY_CODES = Array.from({ length: 11 }, (_, i) => `U-${String(i + 1).padStart(2, "0")}`);
const PX_CODES = Array.from({ length: 24 }, (_, i) => `PX-${String(i + 1).padStart(2, "0")}`);

function modeLabel(coverMode: string): string {
  return MODE_OPTIONS.find((m) => m.value === coverMode)?.label ?? coverMode;
}

function formatScore(value: number | null): string {
  return value === null ? "—" : value.toFixed(2);
}

function averageScore(answers: SurveiItem["answers"], codes: string[]): number | null {
  let sum = 0;
  let count = 0;
  for (const code of codes) {
    const val = answers[code];
    if (typeof val === "number" && Number.isFinite(val)) {
      sum += val;
      count += 1;
    }
  }
  return count > 0 ? sum / count : null;
}

function answerText(value: SurveiItem["answers"][string] | undefined): string {
  if (Array.isArray(value)) {
    return value.length > 0 ? value.join(", ") : "—";
  }
  if (typeof value === "string") {
    return value.trim() ? value : "—";
  }
  if (typeof value === "number") {
    return String(value);
  }
  return "—";
}

export default function SurveiPage() {
  const user = useRequireUser();
  const [schoolName, setSchoolName] = useState("");
  const [grade, setGrade] = useState("");
  const [coverMode, setCoverMode] = useState("");
  const [data, setData] = useState<SurveiResponsesPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const payload = await getSurveiResponses({
        school_name: schoolName || undefined,
        grade: grade || undefined,
        cover_mode: coverMode || undefined,
      });
      setData(payload);
      setExpandedId((prev) => (payload.items.some((item) => item.id === prev) ? prev : null));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat data survei.");
    } finally {
      setLoading(false);
    }
  }, [schoolName, grade, coverMode]);

  useEffect(() => {
    if (user) void load();
  }, [user, load]);

  if (!user) return null;

  const hasFilters = Boolean(schoolName || grade || coverMode);

  const handleReset = () => {
    setSchoolName("");
    setGrade("");
    setCoverMode("");
    setStatusMessage("Filter direset.");
  };

  const handleExport = async () => {
    setExporting(true);
    setError(null);
    setStatusMessage("");
    try {
      await downloadSurveiCsv({
        school_name: schoolName || undefined,
        grade: grade || undefined,
        cover_mode: coverMode || undefined,
      });
      setStatusMessage("File CSV berhasil diunduh.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunduh CSV.");
    } finally {
      setExporting(false);
    }
  };

  const schools = data?.schools ?? [];
  const items = data?.items ?? [];
  const summary = data?.summary;

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <h1>Data Survei MEEGA+</h1>
          <p>
            {user.role === "guru" && user.school
              ? `Responden survei untuk ${user.school.name}.`
              : "Ringkasan dan daftar jawaban survei Sketchbook Universe."}
          </p>
        </div>
      </div>

      <ErrorBox error={error} />
      {statusMessage && (
        <div className="alert alert-ok" role="status" aria-live="polite">
          {statusMessage}
        </div>
      )}

      <div className="grid grid-4">
        <StatCard label="Total Responden" value={data ? data.total : "—"} />
        <StatCard label="Jumlah Sekolah" value={data ? schools.length : "—"} />
        <StatCard
          label="Rata-rata Usability"
          value={summary ? formatScore(summary.avg_usability) : "—"}
          sub="Skala 1–5 (U-01..11)"
        />
        <StatCard
          label="Rata-rata Player Experience"
          value={summary ? formatScore(summary.avg_player_experience) : "—"}
          sub="Skala 1–5 (PX-01..24)"
        />
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Filter & Ekspor</h2>
        </div>
        <search aria-label="Filter data survei">
          <div className="form-row">
            <label className="field" htmlFor="filter-sekolah">
              Sekolah
              <select
                id="filter-sekolah"
                name="school_name"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
              >
                <option value="">Semua sekolah</option>
                {schools.map((school) => (
                  <option key={school} value={school}>
                    {school}
                  </option>
                ))}
              </select>
            </label>

            <label className="field" htmlFor="filter-kelas">
              Kelas
              <select
                id="filter-kelas"
                name="grade"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
              >
                <option value="">Semua kelas</option>
                {GRADE_OPTIONS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>

            <label className="field" htmlFor="filter-mode">
              Mode
              <select
                id="filter-mode"
                name="cover_mode"
                value={coverMode}
                onChange={(e) => setCoverMode(e.target.value)}
              >
                <option value="">Semua mode</option>
                {MODE_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="row">
              <button
                type="button"
                className="btn"
                onClick={handleReset}
                disabled={!hasFilters || loading}
              >
                Reset
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void handleExport()}
                disabled={exporting || loading}
              >
                {exporting ? "Mengunduh…" : "Export CSV"}
              </button>
            </div>
          </div>
        </search>
      </div>

      <div className="card">
        <div className="card-head">
          <h2>Daftar Responden</h2>
          <span className="muted small" role="status" aria-live="polite">
            {loading ? "Memuat data…" : `${items.length} baris ditampilkan`}
          </span>
        </div>

        {data === null && loading ? (
          <div className="empty">Memuat data survei…</div>
        ) : items.length === 0 ? (
          <div className="empty">
            {hasFilters
              ? "Tidak ada responden yang sesuai dengan filter ini."
              : "Belum ada jawaban survei yang masuk."}
          </div>
        ) : (
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="survei-table-caption"
            className="table-wrap"
          >
            <table>
              <caption
                id="survei-table-caption"
                className="muted small"
                style={{ textAlign: "left", paddingBottom: 10 }}
              >
                Respons survei MEEGA+ Sketchbook Universe beserta skor rata-rata Usability dan Player Experience.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Waktu</th>
                  <th scope="col">Nama/Kode (PR-01)</th>
                  <th scope="col">Sekolah</th>
                  <th scope="col">Kelas (PR-02)</th>
                  <th scope="col">Mode (PR-04)</th>
                  <th scope="col">Progres (PR-05)</th>
                  <th scope="col" className="num">Skor U</th>
                  <th scope="col" className="num">Skor PX</th>
                  <th scope="col" className="num">Evaluasi</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const isOpen = expandedId === item.id;
                  const detailId = `survei-detail-${item.id}`;
                  const uScore = averageScore(item.answers, USABILITY_CODES);
                  const pxScore = averageScore(item.answers, PX_CODES);
                  const ev01 = item.answers["EV-01"];
                  const ev01List = Array.isArray(ev01) ? ev01 : [];

                  return (
                    <Fragment key={item.id}>
                      <tr>
                        <td className="small muted">{formatDate(item.created_at)}</td>
                        <th scope="row">{item.respondent_name}</th>
                        <td>{item.school_name}</td>
                        <td>{item.grade}</td>
                        <td>{modeLabel(item.cover_mode)}</td>
                        <td>{item.progress_reached}</td>
                        <td className="num">{formatScore(uScore)}</td>
                        <td className="num">{formatScore(pxScore)}</td>
                        <td className="num">
                          <button
                            type="button"
                            className="btn btn-sm"
                            aria-expanded={isOpen}
                            aria-controls={detailId}
                            onClick={() => setExpandedId(isOpen ? null : item.id)}
                          >
                            {isOpen ? "Tutup" : "Detail"}
                          </button>
                        </td>
                      </tr>
                      {isOpen && (
                        <tr id={detailId}>
                          <td colSpan={9} style={{ background: "var(--surface-2)" }}>
                            <div className="stack" style={{ gap: 12, padding: "4px 2px" }}>
                              <div className="grid grid-2">
                                <div>
                                  <div className="small muted">EV-01 — Bagian yang paling bikin bingung/ribet</div>
                                  {ev01List.length > 0 ? (
                                    <div className="row" style={{ gap: 6, marginTop: 4 }}>
                                      {ev01List.map((entry) => (
                                        <span key={entry} className="badge" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
                                          {entry}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <div>—</div>
                                  )}
                                </div>
                                <div>
                                  <div className="small muted">EV-02 — Perbandingan kenyamanan mode</div>
                                  <div>{answerText(item.answers["EV-02"])}</div>
                                  <div className="small muted" style={{ marginTop: 8 }}>
                                    PR-03 — Frekuensi main game
                                  </div>
                                  <div>{item.game_frequency}</div>
                                </div>
                              </div>

                              <div className="grid grid-2">
                                <div>
                                  <div className="small muted">EV-03 — Bagian yang paling disukai</div>
                                  <div style={{ whiteSpace: "pre-wrap" }}>{answerText(item.answers["EV-03"])}</div>
                                </div>
                                <div>
                                  <div className="small muted">EV-04 — Saran perbaikan</div>
                                  <div style={{ whiteSpace: "pre-wrap" }}>{answerText(item.answers["EV-04"])}</div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
