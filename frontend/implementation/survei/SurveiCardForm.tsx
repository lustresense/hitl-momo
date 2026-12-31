"use client";

import {
  Fragment,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import type { MomoExpression } from "@/src/components/momo/momo-engine";
import {
  LIKERT_SCALE,
  SOCIAL_NA_VALUE,
  SURVEY_PARTS,
  getMissingQuestionsForPart,
  isQuestionAnswered,
  isQuestionShown,
  parseItalicSegments,
  splitPromptAndNote,
  toggleMultiAnswer,
  validateQuestionField,
  type SchoolOption,
  type SurveyAnswerValue,
  type SurveyAnswers,
  type SurveyQuestion,
} from "./questions";

const LIKERT_MOMO_REACT: Record<
  number,
  { expr: MomoExpression; say?: string; flap?: boolean }
> = {
  1: { expr: "SedihBanget" },
  2: { expr: "Sedih" },
  3: { expr: "Datar" },
  4: { expr: "Senang" },
  5: { expr: "Semangat", flap: true },
};

function renderPromptText(text: string) {
  return parseItalicSegments(text).map((seg, idx) =>
    seg.italic ? (
      <em key={idx}>{seg.text}</em>
    ) : (
      <Fragment key={idx}>{seg.text}</Fragment>
    ),
  );
}

export interface PaperStageElements {
  fullStage: HTMLElement | null;
  fullStack: HTMLDivElement | null;
  fpSheet: HTMLElement | null;
  underEls: HTMLDivElement[];
}

export interface SurveiCardFormProps {
  activeCard: number;
  isActive: boolean;
  isMobile: boolean;
  answers: SurveyAnswers;
  schools: readonly SchoolOption[];
  schoolsLoadFailed: boolean;
  isSubmitting: boolean;
  submitError: string | null;
  onAnswerChange: (code: string, value: SurveyAnswerValue) => void;
  onSelectCard: (index: number) => void;
  onBackToEnvelope: () => void;
  onSubmitFinal: () => void;
  onMomoReact: (expr: MomoExpression, say?: string, flap?: boolean) => void;
  onAnnounce: (message: string) => void;
}

export const SurveiCardForm = forwardRef<
  PaperStageElements,
  SurveiCardFormProps
>(function SurveiCardForm(
  {
    activeCard,
    isActive,
    isMobile,
    answers,
    schools,
    schoolsLoadFailed,
    isSubmitting,
    submitError,
    onAnswerChange,
    onSelectCard,
    onBackToEnvelope,
    onSubmitFinal,
    onMomoReact,
    onAnnounce,
  },
  ref,
) {
  const part = SURVEY_PARTS[activeCard] ?? SURVEY_PARTS[0]!;
  const isFirst = activeCard === 0;
  const isLast = activeCard === SURVEY_PARTS.length - 1;

  const fullStageRef = useRef<HTMLElement>(null);
  const fullStackRef = useRef<HTMLDivElement>(null);
  const fpSheetRef = useRef<HTMLElement>(null);
  const under1Ref = useRef<HTMLDivElement>(null);
  const under2Ref = useRef<HTMLDivElement>(null);
  const bodyScrollRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nextBtnRef = useRef<HTMLButtonElement>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [warnBadge, setWarnBadge] = useState<string>("");
  const [shakeTick, setShakeTick] = useState(0);
  const [isFinePointer, setIsFinePointer] = useState(false);

  useImperativeHandle(
    ref,
    () => ({
      fullStage: fullStageRef.current,
      fullStack: fullStackRef.current,
      fpSheet: fpSheetRef.current,
      underEls: [under1Ref.current, under2Ref.current].filter(
        (el): el is HTMLDivElement => el !== null,
      ),
    }),
    [],
  );

  useEffect(() => {
    setErrors({});
    setWarnBadge("");
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
    if (isActive) {
      requestAnimationFrame(() => headingRef.current?.focus({ preventScroll: true }));
    }
  }, [activeCard, isActive]);

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function"
    ) {
      setIsFinePointer(window.matchMedia("(pointer: fine)").matches);
    }
  }, []);

  const visibleQuestions = part.questions.filter((q) =>
    isQuestionShown(q, answers),
  );
  const hasLikert = visibleQuestions.some((q) => q.type === "likert");
  const firstUnansweredIndex = visibleQuestions.findIndex(
    (q) => q.required && !isQuestionAnswered(q, answers),
  );
  const allRequiredDone =
    getMissingQuestionsForPart(activeCard, answers).length === 0;

  const clearError = (code: string) => {
    setWarnBadge("");
    setErrors((prev) => {
      if (!(code in prev)) return prev;
      const next = { ...prev };
      delete next[code];
      return next;
    });
  };

  const handleBlur = (q: SurveyQuestion) => {
    if (!isQuestionAnswered(q, answers) && !(q.code in errors)) {
      return;
    }
    const msg = validateQuestionField(q, answers);
    setErrors((prev) => {
      if (!msg) {
        if (!(q.code in prev)) return prev;
        const next = { ...prev };
        delete next[q.code];
        return next;
      }
      return { ...prev, [q.code]: msg };
    });
  };

  const handleFieldChange = (q: SurveyQuestion, value: SurveyAnswerValue) => {
    onAnswerChange(q.code, value);
    clearError(q.code);
  };

  const focusFirstInvalid = (codes: string[]) => {
    const firstCode = codes[0];
    if (!firstCode) return;
    const el = document.querySelector<HTMLElement>(
      `[data-q-focus="${firstCode}"]`,
    );
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const missing = getMissingQuestionsForPart(activeCard, answers);
    const nextErrors: Record<string, string> = {};
    for (const q of visibleQuestions) {
      const msg = validateQuestionField(q, answers);
      if (msg) nextErrors[q.code] = msg;
    }

    if (missing.length > 0 || Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const count = Object.keys(nextErrors).length || missing.length;
      const summary = `Masih ada ${count} nomor belum diisi`;
      setWarnBadge(summary);
      setShakeTick((t) => t + 1);
      requestAnimationFrame(() => {
        const rows = bodyScrollRef.current?.querySelectorAll<HTMLElement>(
          ".su-q-row.is-error",
        );
        rows?.forEach((row) => {
          row.style.animation = "none";
          void row.offsetWidth;
          row.style.animation = "";
        });
      });
      onAnnounce(`${summary} di bagian ${part.pita}.`);
      onMomoReact("Grumbel");
      focusFirstInvalid(Object.keys(nextErrors));
      return;
    }

    if (isLast) {
      onSubmitFinal();
      return;
    }

    onSelectCard(activeCard + 1);
  };

  const prevLabel = isMobile
    ? "←"
    : isFirst
      ? "← Tutup ke Amplop"
      : `← Bagian 0${activeCard}`;
  const prevAria = isFirst ? "Tutup ke Amplop" : `Bagian 0${activeCard}`;

  return (
    <section
      ref={fullStageRef}
      className={`su-full-paper-stage${isActive ? " is-active" : ""}`}
      aria-label={`Bagian ${activeCard + 1}: ${part.title}`}
      aria-hidden={!isActive}
    >
      <div ref={fullStackRef} className="su-full-paper-stack">
        <div ref={under2Ref} className="su-fp-under u2" aria-hidden="true" />
        <div ref={under1Ref} className="su-fp-under u1" aria-hidden="true" />

        <form
          ref={fpSheetRef as React.RefObject<HTMLFormElement>}
          className="su-fp-sheet"
          onSubmit={handleSubmit}
          noValidate
        >
          <header className="su-fp-head">
            <h1 ref={headingRef} tabIndex={-1} className="su-fp-title">
              {part.deckTitle}
            </h1>
            <p className="su-fp-sub">{part.deckSub}</p>
          </header>

          <div ref={bodyScrollRef} className="su-fp-body">
            {hasLikert && (
              <div
                className="su-likert-key-strip"
                aria-label="Keterangan skala 1 sampai 5"
              >
                {LIKERT_SCALE.map((s, idx) => (
                  <span key={s}>
                    <b>{idx + 1}</b>
                    {s}
                  </span>
                ))}
              </div>
            )}

            {visibleQuestions.map((q, idx) => {
              const { mainText, subnote } = splitPromptAndNote(q);
              const val = answers[q.code];
              const isAnswered = isQuestionAnswered(q, answers);
              const errorMsg = errors[q.code];
              const isDimmed =
                !errorMsg &&
                firstUnansweredIndex !== -1 &&
                idx > firstUnansweredIndex &&
                !isAnswered;
              const isNaSelected = q.social && val === SOCIAL_NA_VALUE;

              const inputId = `su-input-${q.code}`;
              const noteId = `su-note-${q.code}`;
              const errorId = `su-err-${q.code}`;
              const describedBy = [
                subnote ? noteId : "",
                errorMsg ? errorId : "",
              ]
                .filter(Boolean)
                .join(" ");

              const rowClass = [
                "su-q-row",
                isAnswered ? "is-answered" : "",
                isDimmed ? "is-dimmed" : "",
                errorMsg ? "is-error" : "",
              ]
                .filter(Boolean)
                .join(" ");

              return (
                <div key={q.code} className={rowClass} data-code={q.code}>
                  <div className="su-q-head-line">
                    <span className="su-q-num" aria-hidden="true">
                      {idx + 1}.
                    </span>
                    <div className="su-q-prompt-wrap">
                      {q.type === "school" ||
                      q.type === "short" ||
                      q.type === "long" ? (
                        <label htmlFor={inputId} className="su-q-prompt">
                          {renderPromptText(mainText)}
                        </label>
                      ) : (
                        <div className="su-q-prompt">
                          {renderPromptText(mainText)}
                        </div>
                      )}
                      {subnote && (
                        <p id={noteId} className="su-q-subnote">
                          {renderPromptText(subnote)}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="su-q-ans">
                    {q.type === "school" && (
                      <>
                        <input
                          id={inputId}
                          name={q.code}
                          type="text"
                          list="su-school-datalist"
                          className="su-line-input"
                          data-q-focus={q.code}
                          maxLength={q.maxLength ?? 200}
                          required={q.required}
                          autoComplete="organization"
                          enterKeyHint="next"
                          placeholder="Contoh: SMPN 1 Surabaya"
                          value={typeof val === "string" ? val : ""}
                          aria-invalid={errorMsg ? "true" : "false"}
                          aria-describedby={describedBy || undefined}
                          onChange={(e) => {
                            handleFieldChange(q, e.target.value);
                            if (e.target.value.trim().length > 0) {
                              onMomoReact("SenyumMulai");
                            }
                          }}
                          onBlur={() => handleBlur(q)}
                        />
                        <datalist id="su-school-datalist">
                          {schools.map((school) => (
                            <option key={school.id} value={school.name} />
                          ))}
                        </datalist>
                        {schoolsLoadFailed ? (
                          <p className="su-school-hint">
                            Daftar sekolah belum termuat. Kamu tetap bisa
                            mengetik nama sekolahmu langsung.
                          </p>
                        ) : schools.length > 0 ? (
                          <p className="su-school-hint">
                            {schools.length} sekolah tersedia di daftar saran.
                          </p>
                        ) : null}
                      </>
                    )}

                    {q.type === "short" && (
                      <input
                        id={inputId}
                        name={q.code}
                        type="text"
                        className="su-line-input"
                        data-q-focus={q.code}
                        maxLength={q.maxLength ?? 120}
                        required={q.required}
                        autoComplete="nickname"
                        enterKeyHint="next"
                        placeholder="Ketik jawabanmu di sini..."
                        value={typeof val === "string" ? val : ""}
                        aria-invalid={errorMsg ? "true" : "false"}
                        aria-describedby={describedBy || undefined}
                        onChange={(e) => {
                          handleFieldChange(q, e.target.value);
                          if (e.target.value.trim().length > 0) {
                            onMomoReact("SenyumMulai");
                          }
                        }}
                        onBlur={() => handleBlur(q)}
                      />
                    )}

                    {q.type === "long" && (
                      <>
                        <textarea
                          id={inputId}
                          name={q.code}
                          className="su-ruled-textarea"
                          data-q-focus={q.code}
                          maxLength={q.maxLength ?? 2000}
                          placeholder="Tulis ceritamu di sini..."
                          value={typeof val === "string" ? val : ""}
                          aria-invalid={errorMsg ? "true" : "false"}
                          aria-describedby={describedBy || undefined}
                          onChange={(e) => {
                            handleFieldChange(q, e.target.value);
                            if (e.target.value.trim().length > 0) {
                              onMomoReact("SenyumMulai");
                            }
                          }}
                          onBlur={() => handleBlur(q)}
                        />
                        <p className="su-char-count">
                          {typeof val === "string" ? val.length : 0} /{" "}
                          {q.maxLength ?? 2000} karakter
                        </p>
                      </>
                    )}

                    {(q.type === "one" || q.type === "many") && q.options && (
                      <fieldset
                        className="su-q-fieldset"
                        aria-label={mainText}
                        aria-describedby={describedBy || undefined}
                        aria-invalid={errorMsg ? "true" : "false"}
                      >
                        <div className="su-opt-list">
                          {q.options.map((opt, optIdx) => {
                            const isMulti = q.type === "many";
                            const selected = isMulti
                              ? Array.isArray(val) && val.includes(opt)
                              : val === opt;
                            const optId = `${inputId}-${optIdx}`;
                            return (
                              <label
                                key={opt}
                                htmlFor={optId}
                                className={`su-opt-item${isMulti ? " is-checkbox" : ""}${selected ? " is-selected" : ""}`}
                              >
                                <input
                                  id={optId}
                                  name={q.code}
                                  type={isMulti ? "checkbox" : "radio"}
                                  className="su-visually-hidden"
                                  data-q-focus={optIdx === 0 ? q.code : undefined}
                                  value={opt}
                                  checked={selected}
                                  onChange={() => {
                                    if (isMulti) {
                                      const next = toggleMultiAnswer(
                                        val,
                                        opt,
                                        q.exclusive,
                                      );
                                      handleFieldChange(q, next);
                                      if (
                                        opt === q.exclusive &&
                                        next.includes(opt)
                                      ) {
                                        onMomoReact(
                                          "Semangat",
                                          undefined,
                                          true,
                                        );
                                      } else {
                                        onMomoReact("SenyumMulai");
                                      }
                                    } else {
                                      handleFieldChange(q, opt);
                                      onMomoReact("SenyumMulai");
                                    }
                                  }}
                                />
                                <span className="su-opt-mark" aria-hidden="true">
                                  <svg
                                    viewBox="0 0 12 12"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.4"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <path d="M2 6.4L4.7 9L10 3.2" />
                                  </svg>
                                </span>
                                <span>{opt}</span>
                              </label>
                            );
                          })}
                        </div>
                      </fieldset>
                    )}

                    {q.type === "likert" && (
                      <fieldset
                        className="su-q-fieldset"
                        aria-label={mainText}
                        aria-describedby={describedBy || undefined}
                        aria-invalid={errorMsg ? "true" : "false"}
                      >
                        <div className="su-likert-track-wrap">
                          {LIKERT_SCALE.map((label, scaleIdx) => {
                            const score = scaleIdx + 1;
                            const selected = val === score;
                            const optId = `${inputId}-${score}`;
                            return (
                              <label
                                key={score}
                                htmlFor={optId}
                                className={`su-likert-stamp${selected ? " is-selected" : ""}`}
                                data-val={score}
                                onPointerEnter={
                                  isFinePointer
                                    ? () => {
                                        const react = LIKERT_MOMO_REACT[score];
                                        if (react) onMomoReact(react.expr);
                                      }
                                    : undefined
                                }
                              >
                                <input
                                  id={optId}
                                  name={q.code}
                                  type="radio"
                                  className="su-visually-hidden"
                                  data-q-focus={score === 1 ? q.code : undefined}
                                  value={String(score)}
                                  checked={selected}
                                  onChange={() => {
                                    handleFieldChange(q, score);
                                    const react = LIKERT_MOMO_REACT[score];
                                    if (react) {
                                      onMomoReact(
                                        react.expr,
                                        undefined,
                                        react.flap,
                                      );
                                    }
                                  }}
                                />
                                <span
                                  className="su-likert-circle"
                                  aria-hidden="true"
                                >
                                  {score}
                                </span>
                                <span className="su-likert-caption">
                                  {label}
                                </span>
                              </label>
                            );
                          })}
                        </div>

                        {q.social && (
                          <div className="su-na-inline">
                            <button
                              type="button"
                              className={`su-na-toggle-btn${isNaSelected ? " is-selected" : ""}`}
                              aria-pressed={Boolean(isNaSelected)}
                              onClick={() => {
                                handleFieldChange(
                                  q,
                                  isNaSelected ? "" : SOCIAL_NA_VALUE,
                                );
                                onMomoReact("Tenang");
                              }}
                            >
                              Nggak berlaku, aku main sendiri
                            </button>
                          </div>
                        )}
                      </fieldset>
                    )}
                  </div>

                  {errorMsg && (
                    <p id={errorId} className="su-q-error-txt">
                      {errorMsg}
                    </p>
                  )}
                </div>
              );
            })}

            {submitError && (
              <div className="su-alert" role="alert">
                {submitError}
              </div>
            )}
          </div>

          <footer className="su-fp-foot">
            <button
              type="button"
              className="su-fp-nav-btn"
              aria-label={prevAria}
              disabled={isSubmitting}
              onClick={() => {
                if (isFirst) onBackToEnvelope();
                else onSelectCard(activeCard - 1);
              }}
            >
              {prevLabel}
            </button>

            <div className="su-fp-foot-right">
              {warnBadge && (
                <span className="su-fp-warn-badge is-show" role="alert">
                  {warnBadge}
                </span>
              )}
              <button
                key={shakeTick > 0 ? `shake-${shakeTick}` : "next"}
                ref={nextBtnRef}
                type="submit"
                className={`su-fp-nav-btn ${isLast ? "is-primary" : "is-next"}${!allRequiredDone ? " is-passive" : ""}${shakeTick > 0 ? " is-shake" : ""}`}
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Mengirim..."
                  : isLast
                    ? "Kirim jawaban"
                    : `Lanjut 0${activeCard + 2} →`}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </section>
  );
});
