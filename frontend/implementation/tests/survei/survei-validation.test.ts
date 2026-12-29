import { describe, expect, it } from "vitest";
import {
  ALL_QUESTIONS,
  BOTH_MODES_VALUE,
  EV01_EXCLUSIVE_OPTION,
  EV02_DEFAULT_SINGLE_MODE,
  PX_CODES,
  SOCIAL_NA_VALUE,
  SURVEY_PARTS,
  USABILITY_CODES,
  buildSubmissionPayload,
  buildSurveyCsv,
  isQuestionAnswered,
  isQuestionShown,
  isSocialNa,
  parseItalicSegments,
  toggleMultiAnswer,
  validateSubmissionAnswers,
  type SurveyAnswers,
} from "@/survei/questions";

function buildCompleteAnswers(overrides: SurveyAnswers = {}): SurveyAnswers {
  const answers: SurveyAnswers = {
    SCHOOL: "SMPN 1 Surabaya",
    "PR-01": "Budi07",
    "PR-02": "Kelas 8",
    "PR-03": "Sering",
    "PR-04": "Pointer: Mouse atau Sentuh",
    "PR-05": "Level 3",
    "EV-01": ["Tarik pita level"],
    "EV-03": "Suka bagian gambar jadi benda nyata.",
    "EV-04": "",
  };
  for (const code of [...USABILITY_CODES, ...PX_CODES]) {
    answers[code] = 4;
  }
  return { ...answers, ...overrides };
}

describe("MEEGA+ 45-item survey schema & validation", () => {
  it("contains exact 45 canonical items across 4 parts", () => {
    expect(ALL_QUESTIONS).toHaveLength(45);
    expect(SURVEY_PARTS.map((p) => p.questions.length)).toEqual([6, 11, 24, 4]);

    const codes = ALL_QUESTIONS.map((q) => q.code);
    expect(codes[0]).toBe("SCHOOL");
    expect(codes.slice(1, 6)).toEqual(["PR-01", "PR-02", "PR-03", "PR-04", "PR-05"]);
    expect(codes.slice(6, 17)).toEqual(USABILITY_CODES);
    expect(codes.slice(17, 41)).toEqual(PX_CODES);
    expect(codes.slice(41, 45)).toEqual(["EV-01", "EV-02", "EV-03", "EV-04"]);
  });

  it("rejects missing or whitespace-only Asal Sekolah", () => {
    const missing = buildCompleteAnswers({ SCHOOL: "   " });
    const result = validateSubmissionAnswers(missing);
    expect(result.valid).toBe(false);
    expect(result.errors["SCHOOL"]).toBeTruthy();
  });

  it("handles conditional EV-02 based on PR-04", () => {
    const ev02 = ALL_QUESTIONS.find((q) => q.code === "EV-02")!;

    // Single mode: EV-02 hidden, defaults to "Cuma pakai satu mode"
    const singleAnswers = buildCompleteAnswers({ "PR-04": "Kamera: Gerakan tangan" });
    expect(isQuestionShown(ev02, singleAnswers)).toBe(false);
    expect(validateSubmissionAnswers(singleAnswers).valid).toBe(true);
    expect(buildSubmissionPayload(singleAnswers).answers["EV-02"]).toBe(
      EV02_DEFAULT_SINGLE_MODE,
    );

    // Both modes: EV-02 shown & required
    const bothMissing = buildCompleteAnswers({ "PR-04": BOTH_MODES_VALUE });
    expect(isQuestionShown(ev02, bothMissing)).toBe(true);
    const missingRes = validateSubmissionAnswers(bothMissing);
    expect(missingRes.valid).toBe(false);
    expect(missingRes.errors["EV-02"]).toBeTruthy();

    const bothFilled = buildCompleteAnswers({
      "PR-04": BOTH_MODES_VALUE,
      "EV-02": "Dua-duanya nyaman",
    });
    expect(validateSubmissionAnswers(bothFilled).valid).toBe(true);
    expect(buildSubmissionPayload(bothFilled).answers["EV-02"]).toBe("Dua-duanya nyaman");
  });

  it("enforces exclusive option behavior on EV-01", () => {
    let selected = toggleMultiAnswer([], "Tarik pita level", EV01_EXCLUSIVE_OPTION);
    selected = toggleMultiAnswer(selected, "Gerakin Thinman", EV01_EXCLUSIVE_OPTION);
    expect(selected).toEqual(["Tarik pita level", "Gerakin Thinman"]);

    // Selecting exclusive clears others
    selected = toggleMultiAnswer(selected, EV01_EXCLUSIVE_OPTION, EV01_EXCLUSIVE_OPTION);
    expect(selected).toEqual([EV01_EXCLUSIVE_OPTION]);

    // Selecting another clears exclusive
    selected = toggleMultiAnswer(selected, "Pilih mode di cover", EV01_EXCLUSIVE_OPTION);
    expect(selected).toEqual(["Pilih mode di cover"]);
  });

  it("safely parses *italic* tokens without HTML injection", () => {
    const parsed = parseItalicSegments("Visual *Sketchbook Universe* dan *stage* level.");
    expect(parsed).toEqual([
      { text: "Visual ", italic: false },
      { text: "Sketchbook Universe", italic: true },
      { text: " dan ", italic: false },
      { text: "stage", italic: true },
      { text: " level.", italic: false },
    ]);

    const xss = parseItalicSegments("<img src=x onerror=alert(1)> *aman*");
    expect(xss).toEqual([
      { text: "<img src=x onerror=alert(1)> ", italic: false },
      { text: "aman", italic: true },
    ]);
  });

  it("builds backend-compatible payload with optional school_id resolution", () => {
    const answers = buildCompleteAnswers({ SCHOOL: "  smpn 1 surabaya  " });
    const payload = buildSubmissionPayload(answers, [
      { id: 7, name: "SMPN 1 Surabaya" },
      { id: 8, name: "SMPN 2 Surabaya" },
    ]);
    expect(payload.school_id).toBe(7);
    expect(payload.school_name).toBe("smpn 1 surabaya");
    expect(payload.respondent_name).toBe("Budi07");
    expect(payload.answers["U-01"]).toBe(4);
    expect(payload.answers["PX-24"]).toBe(4);
  });

  it("neutralizes spreadsheet formula prefixes in CSV export", () => {
    const answers = buildCompleteAnswers({ "EV-03": "=SUM(A1:A2)" });
    const csv = buildSurveyCsv(answers);
    expect(csv).toContain("\"'=SUM(A1:A2)\"");
  });

  it("supports NA toggle strictly for social items (PX-10..PX-12)", () => {
    const px10 = ALL_QUESTIONS.find((q) => q.code === "PX-10")!;
    const u01 = ALL_QUESTIONS.find((q) => q.code === "U-01")!;

    expect(isSocialNa(SOCIAL_NA_VALUE)).toBe(true);
    expect(isSocialNa(4)).toBe(false);
    expect(isQuestionAnswered(px10, { "PX-10": SOCIAL_NA_VALUE })).toBe(true);
    expect(isQuestionAnswered(u01, { "U-01": SOCIAL_NA_VALUE })).toBe(false);

    const withNa = buildCompleteAnswers({
      "PX-10": SOCIAL_NA_VALUE,
      "PX-11": SOCIAL_NA_VALUE,
      "PX-12": SOCIAL_NA_VALUE,
    });
    expect(validateSubmissionAnswers(withNa).valid).toBe(true);
    const payload = buildSubmissionPayload(withNa);
    expect(payload.answers["PX-10"]).toBe(SOCIAL_NA_VALUE);
    expect(payload.answers["PX-11"]).toBe(SOCIAL_NA_VALUE);
    expect(payload.answers["PX-12"]).toBe(SOCIAL_NA_VALUE);
  });
});
