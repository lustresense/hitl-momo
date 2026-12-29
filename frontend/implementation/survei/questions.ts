/**
 * Canonical 45-item MEEGA+ survey schema & pure validation helpers.
 * Mirrors backend/survei/schema.py 1:1 (1 mandatory Asal Sekolah + 44 proto items).
 */

export const STORAGE_KEY = "su_amplop_jawaban_v3";

export const GRADE_OPTIONS = ["Kelas 7", "Kelas 8", "Kelas 9"] as const;

export const GAME_FREQUENCY_OPTIONS = [
  "Nggak pernah",
  "Jarang",
  "Kadang-kadang",
  "Sering",
  "Tiap hari",
] as const;

export const COVER_MODE_OPTIONS = [
  "Pointer: Mouse atau Sentuh",
  "Kamera: Gerakan tangan",
  "Cobain dua-duanya",
] as const;

export const PROGRESS_OPTIONS = [
  "Level 1",
  "Level 2",
  "Level 3",
  "Tamat sampai Pusat Halaman",
] as const;

export const EV01_OPTIONS = [
  "Pilih mode di cover",
  "Tarik pita level",
  "Gambar & pakai 5 tools di canvas",
  "Cek & pilih tebakan Momo",
  "Drag & taruh benda di stage",
  "Gerakin Thinman",
  "Nggak ada yang ribet",
] as const;

export const EV02_OPTIONS = [
  "Pointer (Mouse / Sentuh)",
  "Kamera (Gerakan tangan)",
  "Dua-duanya nyaman",
  "Cuma pakai satu mode",
] as const;

export const EV02_DEFAULT_SINGLE_MODE = "Cuma pakai satu mode";
export const BOTH_MODES_VALUE = "Cobain dua-duanya";
export const EV01_EXCLUSIVE_OPTION = "Nggak ada yang ribet";
export const SOCIAL_NA_VALUE = "NA" as const;

export function isSocialNa(value: SurveyAnswerValue | undefined): boolean {
  return value === SOCIAL_NA_VALUE;
}

export const LIKERT_SCALE = [
  "Sangat nggak setuju",
  "Nggak setuju",
  "Netral",
  "Setuju",
  "Setuju banget",
] as const;

export const USABILITY_CODES = Array.from(
  { length: 11 },
  (_, i) => `U-${String(i + 1).padStart(2, "0")}`,
);
export const PX_CODES = Array.from(
  { length: 24 },
  (_, i) => `PX-${String(i + 1).padStart(2, "0")}`,
);
export const PR_CODES = ["PR-01", "PR-02", "PR-03", "PR-04", "PR-05"] as const;
export const EV_CODES = ["EV-01", "EV-02", "EV-03", "EV-04"] as const;

export type QuestionType = "school" | "short" | "one" | "many" | "likert" | "long";

export interface SurveyQuestion {
  code: string;
  part: "Kenalan" | "Tampilan" | "Main" | "Cerita";
  type: QuestionType;
  required: boolean;
  text: string;
  options?: readonly string[];
  row?: boolean;
  social?: boolean;
  hint?: string;
  exclusive?: string;
  maxLength?: number;
  showIf?: (answers: SurveyAnswers) => boolean;
  otherwise?: string;
}

export interface SurveyPart {
  id: string;
  pita: "Kenalan" | "Tampilan" | "Main" | "Cerita";
  title: string;
  deckTitle: string;
  deckSub: string;
  say: string;
  questions: SurveyQuestion[];
}

export interface SchoolOption {
  id: number;
  name: string;
}

export type SurveyAnswerValue = string | number | string[];
export type SurveyAnswers = Record<string, SurveyAnswerValue>;

export interface SurveySubmissionPayload {
  respondent_name: string;
  school_name: string;
  school_id: number | null;
  grade: string;
  game_frequency: string;
  cover_mode: string;
  progress_reached: string;
  answers: Record<string, number | string | string[]>;
}

export interface PromptSegment {
  text: string;
  italic: boolean;
}

const likert = (
  code: string,
  part: "Tampilan" | "Main",
  text: string,
  social?: boolean,
): SurveyQuestion => ({
  code,
  part,
  type: "likert",
  required: true,
  text,
  ...(social ? { social: true } : {}),
});

export const SURVEY_PARTS: SurveyPart[] = [
  {
    id: "kenalan",
    pita: "Kenalan",
    title: "Kenalan dulu",
    deckTitle: "Kenalan Dulu, Yuk!",
    deckSub: "Isi sesuai sesi mainmu tadi ya.",
    say: "Kenalan dulu, yuk. Isi sesuai sesi mainmu tadi.",
    questions: [
      {
        code: "SCHOOL",
        part: "Kenalan",
        type: "school",
        required: true,
        maxLength: 200,
        hint: "Pilih dari daftar sekolah atau ketik langsung kalau belum ada.",
        text: "Asal sekolahmu di mana?",
      },
      {
        code: "PR-01",
        part: "Kenalan",
        type: "short",
        required: true,
        maxLength: 120,
        text: "Tulis nama panggilan yang kamu pakai di game tadi (atau kode dari kakak peneliti).",
      },
      {
        code: "PR-02",
        part: "Kenalan",
        type: "one",
        required: true,
        row: true,
        text: "Sekarang kamu kelas berapa?",
        options: GRADE_OPTIONS,
      },
      {
        code: "PR-03",
        part: "Kenalan",
        type: "one",
        required: true,
        text: "Seberapa sering kamu main game di HP, tablet, atau laptop?",
        options: GAME_FREQUENCY_OPTIONS,
      },
      {
        code: "PR-04",
        part: "Kenalan",
        type: "one",
        required: true,
        text: "Di *cover* awal tadi, kamu pilih mode main yang mana?",
        options: COVER_MODE_OPTIONS,
      },
      {
        code: "PR-05",
        part: "Kenalan",
        type: "one",
        required: true,
        text: "Tadi kamu main sampai mana?",
        options: PROGRESS_OPTIONS,
      },
    ],
  },
  {
    id: "tampilan",
    pita: "Tampilan",
    title: "Tampilan dan kontrol",
    deckTitle: "Tampilan & Kontrol",
    deckSub: "Soal tampilan dan kontrol game Sketchbook Universe.",
    say: "Sekarang soal tampilan dan kontrolnya. Jawab sesuai yang kamu rasain.",
    questions: [
      likert(
        "U-01",
        "Tampilan",
        "Visual *Sketchbook Universe* (kertas sketsa, *stage* level, Momo, dan Thinman) kelihatan keren dan menarik.",
      ),
      likert(
        "U-02",
        "Tampilan",
        "Kombinasi *font*, warna, dan *layout* di tiap layar kelihatan rapi dan nyambung.",
      ),
      likert(
        "U-03",
        "Tampilan",
        "Nggak perlu mikir lama, aku langsung ngerti cara mulai main game ini.",
      ),
      likert(
        "U-04",
        "Tampilan",
        "Alur mainnya (gambar di *canvas*, cek tebakan Momo, lempar stiker, lalu bantu Thinman) gampang dipelajari.",
      ),
      likert(
        "U-05",
        "Tampilan",
        "Menurutku, teman-teman seumuranku bakal cepet paham cara main game ini.",
      ),
      likert(
        "U-06",
        "Tampilan",
        "Kontrolnya (gambar, pilih 5 *tools* di kanan, *drag* benda, sampai gerakin Thinman) gampang dan enak dipakai.",
      ),
      likert(
        "U-07",
        "Tampilan",
        "Aturan mainnya jelas, jadi aku paham beda benda aman, hiasan yang tembus, benda bahaya, dan cara pilih tebakan AI.",
      ),
      likert(
        "U-08",
        "Tampilan",
        "Ukuran dan gaya *font* di *bubble chat* Momo, daftar tebakan AI, dan tombol gampang dibaca.",
      ),
      likert(
        "U-09",
        "Tampilan",
        "Kode warnanya jelas artinya (hijau buat aman, abu buat hiasan, merah buat bahaya, oranye buat tombol utama).",
      ),
      likert(
        "U-10",
        "Tampilan",
        "Game ini ngasih pilihan cara main (mode *Pointer* atau *Kamera*) yang bisa aku sesuaikan sama nyamanku.",
      ),
      likert(
        "U-11",
        "Tampilan",
        "Kalau salah gambar, salah taruh benda, atau Thinman kena *stuck*, aku bisa benerin lagi dengan gampang dan cepat.",
      ),
    ],
  },
  {
    id: "main",
    pita: "Main",
    title: "Main dan belajar",
    deckTitle: "Main & Belajar AI",
    deckSub: "Rasanya main dan hal baru yang kamu dapet.",
    say: "Sekarang soal rasanya main dan apa yang kamu dapet.",
    questions: [
      likert(
        "PX-01",
        "Main",
        "Pas pertama kali buka *cover* game ini, aku langsung merasa bakal bisa maininnya.",
      ),
      likert(
        "PX-02",
        "Main",
        "Susunan tantangan dari Level 1 sampai Level 3 bikin aku yakin bisa belajar lewat game ini.",
      ),
      likert(
        "PX-03",
        "Main",
        "Tingkat kesulitan tiap level terasa pas buatku, nggak kegampangan dan nggak bikin mentok.",
      ),
      likert(
        "PX-04",
        "Main",
        "Tantangan baru di tiap level (rintangan baru dan Momo yang makin ragu) muncul dengan tempo yang pas.",
      ),
      likert(
        "PX-05",
        "Main",
        "Game ini nggak kerasa monoton atau bosenin waktu aku lanjut ke level berikutnya.",
      ),
      likert(
        "PX-06",
        "Main",
        "Berhasil bantu Thinman sampai papan petunjuk dan hidup di Pusat Halaman rasanya puas banget.",
      ),
      likert(
        "PX-07",
        "Main",
        "Aku merasa bisa lolos level karena keputusan dan usahaku sendiri, bukan asal ikut tebakan pertama AI.",
      ),
      likert(
        "PX-08",
        "Main",
        "Aku puas sama hal baru tentang AI yang aku dapat dari game ini.",
      ),
      likert(
        "PX-09",
        "Main",
        "Aku bakal rekomenin game ini ke teman-temanku.",
      ),
      likert(
        "PX-10",
        "Main",
        "Selama sesi main di kelas, aku bisa ngobrol atau diskusi bareng teman soal game ini.",
        true,
      ),
      likert(
        "PX-11",
        "Main",
        "Sesi main game ini bikin aku dan teman-teman saling tukar ide atau bandingin hasil gambar.",
        true,
      ),
      likert(
        "PX-12",
        "Main",
        "Seru rasanya bisa bagi pengalaman main game ini bareng teman-teman.",
        true,
      ),
      likert(
        "PX-13",
        "Main",
        "Aku ngerasa senang dan terhibur selama main game ini.",
      ),
      likert(
        "PX-14",
        "Main",
        "Ada momen di game ini (kayak gaya bangun Momo, gerak Thinman, atau gambarku yang jatuh jadi benda nyata) yang bikin aku senyum.",
      ),
      likert(
        "PX-15",
        "Main",
        "Sejak awal dibuka (disapa nama sama Momo dan animasi *cover*), game ini langsung narik perhatianku.",
      ),
      likert(
        "PX-16",
        "Main",
        "Aku keasyikan nyelesain tantangan di game ini sampai nggak kerasa waktu cepat lewat.",
      ),
      likert(
        "PX-17",
        "Main",
        "Waktu main, fokusku penuh ke layar dan nggak gampang kedistrak suasana sekitar.",
      ),
      likert(
        "PX-18",
        "Main",
        "*Vibe* buku sketsa dan isi game ini cocok sama seleraku.",
      ),
      likert(
        "PX-19",
        "Main",
        "Aku lihat kaitan yang jelas antara game ini sama pelajaran Informatika atau cara kerja AI di dunia nyata.",
      ),
      likert(
        "PX-20",
        "Main",
        "Game ini cocok dipakai buat media belajar AI di sekolah.",
      ),
      likert(
        "PX-21",
        "Main",
        "Aku lebih suka belajar cara kerja AI lewat game kayak gini daripada cuma baca teks atau dengerin ceramah.",
      ),
      likert(
        "PX-22",
        "Main",
        "Game ini ngebantu aku paham cara kerja dasar AI waktu menebak gambar.",
      ),
      likert(
        "PX-23",
        "Main",
        "Belajar AI lewat game ini kerasa lebih ngena dibanding cara belajar biasa.",
      ),
      likert(
        "PX-24",
        "Main",
        "Game ini bikin aku sadar kalau tebakan AI (walau persennya tinggi) tetap bisa salah, jadi aku harus cek dan putusin sendiri.",
      ),
    ],
  },
  {
    id: "cerita",
    pita: "Cerita",
    title: "Cerita singkatmu",
    deckTitle: "Cerita Singkatmu",
    deckSub: "Bagian terakhir, ceritain pakai kata-katamu sendiri.",
    say: "Bagian terakhir. Ceritain pakai kata-katamu sendiri.",
    questions: [
      {
        code: "EV-01",
        part: "Cerita",
        type: "many",
        required: true,
        exclusive: EV01_EXCLUSIVE_OPTION,
        hint: "Boleh pilih lebih dari satu.",
        text: "Bagian mana yang paling bikin bingung atau ribet pas main?",
        options: EV01_OPTIONS,
      },
      {
        code: "EV-02",
        part: "Cerita",
        type: "one",
        required: true,
        showIf: (answers) => answers["PR-04"] === BOTH_MODES_VALUE,
        otherwise: EV02_DEFAULT_SINGLE_MODE,
        text: "Kalau tadi kamu cobain mode *Pointer* dan *Kamera*, mana yang lebih nyaman dipakai?",
        options: EV02_OPTIONS,
      },
      {
        code: "EV-03",
        part: "Cerita",
        type: "long",
        required: false,
        maxLength: 2000,
        text: "Bagian apa yang paling kamu suka dari *Sketchbook Universe*, dan kenapa?",
      },
      {
        code: "EV-04",
        part: "Cerita",
        type: "long",
        required: false,
        maxLength: 2000,
        text: "Menurutmu, apa yang masih perlu dibenerin (misalnya teks Momo, tombol, gambar, atau kontrol)?",
      },
    ],
  },
];

export const ALL_QUESTIONS: SurveyQuestion[] = SURVEY_PARTS.flatMap((part) => part.questions);

export function isQuestionShown(q: SurveyQuestion, answers: SurveyAnswers): boolean {
  return !q.showIf || q.showIf(answers);
}

export function isQuestionAnswered(q: SurveyQuestion, answers: SurveyAnswers): boolean {
  const value = answers[q.code];
  if (value === undefined) return false;
  if (q.type === "likert") {
    if (q.social && value === SOCIAL_NA_VALUE) return true;
    return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 5;
  }
  if (q.type === "many") {
    return Array.isArray(value) && value.length > 0;
  }
  if (typeof value === "string") {
    return value.trim().length > 0;
  }
  return false;
}

export function getMissingQuestionsForPart(
  partIndex: number,
  answers: SurveyAnswers,
): SurveyQuestion[] {
  const part = SURVEY_PARTS[partIndex];
  if (!part) return [];
  return part.questions.filter(
    (q) => isQuestionShown(q, answers) && q.required && !isQuestionAnswered(q, answers),
  );
}

export function getFirstIncompletePartIndex(answers: SurveyAnswers): number {
  return SURVEY_PARTS.findIndex(
    (_, idx) => getMissingQuestionsForPart(idx, answers).length > 0,
  );
}

export function countAnsweredProgress(answers: SurveyAnswers): {
  answeredRequired: number;
  totalRequired: number;
} {
  let answeredRequired = 0;
  let totalRequired = 0;
  for (const q of ALL_QUESTIONS) {
    if (!isQuestionShown(q, answers) || !q.required) continue;
    totalRequired += 1;
    if (isQuestionAnswered(q, answers)) answeredRequired += 1;
  }
  return { answeredRequired, totalRequired };
}

export function toggleMultiAnswer(
  current: SurveyAnswerValue | undefined,
  option: string,
  exclusive?: string,
): string[] {
  const list = Array.isArray(current) ? [...current] : [];
  if (list.includes(option)) {
    return list.filter((item) => item !== option);
  }
  if (exclusive && option === exclusive) {
    return [option];
  }
  return list.filter((item) => item !== exclusive).concat(option);
}

/**
 * Splits parenthetical clarification into a clean subtitle note.
 */
export function splitPromptAndNote(q: SurveyQuestion): {
  mainText: string;
  subnote: string;
} {
  let mainText = q.text;
  const notes: string[] = [];
  const trailing = mainText.match(/\s*\(([^)]+)\)\s*(\.?)\s*$/);
  if (trailing && trailing.index !== undefined) {
    const inner = trailing[1] ?? "";
    mainText = `${mainText.slice(0, trailing.index).trim()}${trailing[2] ?? ""}`;
    if (inner) notes.push(inner.charAt(0).toUpperCase() + inner.slice(1));
  } else {
    const mid = mainText.match(/\s*\(([^)]{18,})\)/);
    if (mid && mid[1]) {
      mainText = mainText.replace(mid[0], "").replace(/\s+([.,?])/g, "$1").trim();
      notes.push(mid[1].charAt(0).toUpperCase() + mid[1].slice(1));
    }
  }
  if (q.hint) notes.push(q.hint);
  if (!q.required) notes.push("Opsional, boleh dikosongkan.");
  return { mainText, subnote: notes.join(" · ") };
}

/**
 * Safely parses *italic* markers into plain React-renderable segments.
 * Never returns HTML strings — completely safe against XSS.
 */
export function parseItalicSegments(text: string): PromptSegment[] {
  const segments: PromptSegment[] = [];
  const pattern = /\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = pattern.exec(text);

  while (match !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: text.slice(lastIndex, match.index), italic: false });
    }
    const italicText = match[1];
    if (italicText !== undefined && italicText.length > 0) {
      segments.push({ text: italicText, italic: true });
    }
    lastIndex = pattern.lastIndex;
    match = pattern.exec(text);
  }

  if (lastIndex < text.length) {
    segments.push({ text: text.slice(lastIndex), italic: false });
  }

  return segments.length > 0 ? segments : [{ text, italic: false }];
}

export function resolveSchoolId(
  schoolName: string,
  schools: readonly SchoolOption[],
): number | null {
  const normalized = schoolName.trim().toLowerCase();
  if (!normalized) return null;
  const exact = schools.find((s) => s.name.trim().toLowerCase() === normalized);
  return exact ? exact.id : null;
}

export function validateQuestionField(
  q: SurveyQuestion,
  answers: SurveyAnswers,
): string | null {
  if (!isQuestionShown(q, answers)) return null;
  const raw = answers[q.code];

  if (q.required && !isQuestionAnswered(q, answers)) {
    if (q.code === "SCHOOL") return "Asal sekolah wajib diisi.";
    if (q.code === "PR-01") return "Nama panggilan atau kode wajib diisi.";
    if (q.type === "many") return "Pilih minimal satu jawaban ya.";
    if (q.type === "likert") return "Pilih skala 1 sampai 5 ya.";
    return "Pertanyaan ini wajib diisi.";
  }

  if (typeof raw === "string" && q.maxLength && raw.trim().length > q.maxLength) {
    return `Maksimal ${q.maxLength} karakter.`;
  }

  if (q.code === "SCHOOL" && typeof raw === "string" && raw.trim().length > 200) {
    return "Nama sekolah maksimal 200 karakter.";
  }

  return null;
}

export function validateSubmissionAnswers(answers: SurveyAnswers): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  for (const q of ALL_QUESTIONS) {
    const err = validateQuestionField(q, answers);
    if (err) errors[q.code] = err;
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function buildSubmissionPayload(
  answers: SurveyAnswers,
  schools: readonly SchoolOption[] = [],
): SurveySubmissionPayload {
  const respondentName = String(answers["PR-01"] ?? "").trim();
  const schoolName = String(answers["SCHOOL"] ?? "").trim();
  const grade = String(answers["PR-02"] ?? "").trim();
  const gameFrequency = String(answers["PR-03"] ?? "").trim();
  const coverMode = String(answers["PR-04"] ?? "").trim();
  const progressReached = String(answers["PR-05"] ?? "").trim();

  const normalizedAnswers: Record<string, number | string | string[]> = {};

  for (const code of [...USABILITY_CODES, ...PX_CODES]) {
    const value = answers[code];
    const q = ALL_QUESTIONS.find((item) => item.code === code);
    if (q?.social && value === SOCIAL_NA_VALUE) {
      normalizedAnswers[code] = SOCIAL_NA_VALUE;
    } else {
      normalizedAnswers[code] = typeof value === "number" ? value : Number(value);
    }
  }

  const ev01Raw = answers["EV-01"];
  normalizedAnswers["EV-01"] = Array.isArray(ev01Raw)
    ? ev01Raw.map((item) => item.trim()).filter(Boolean)
    : [];

  normalizedAnswers["EV-02"] =
    coverMode === BOTH_MODES_VALUE
      ? String(answers["EV-02"] ?? "").trim()
      : EV02_DEFAULT_SINGLE_MODE;

  normalizedAnswers["EV-03"] = String(answers["EV-03"] ?? "").trim().slice(0, 2000);
  normalizedAnswers["EV-04"] = String(answers["EV-04"] ?? "").trim().slice(0, 2000);

  return {
    respondent_name: respondentName,
    school_name: schoolName,
    school_id: resolveSchoolId(schoolName, schools),
    grade,
    game_frequency: gameFrequency,
    cover_mode: coverMode,
    progress_reached: progressReached,
    answers: normalizedAnswers,
  };
}

function sanitizeCsvCell(value: string | number | string[]): string {
  const text = Array.isArray(value) ? value.join("; ") : String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildSurveyCsv(answers: SurveyAnswers): string {
  const headers = ["waktu", "sekolah", ...PR_CODES, ...USABILITY_CODES, ...PX_CODES, ...EV_CODES];
  const row: Array<string | number | string[]> = [
    new Date().toISOString(),
    String(answers["SCHOOL"] ?? "").trim(),
    ...PR_CODES.map((code) => answers[code] ?? ""),
    ...USABILITY_CODES.map((code) => answers[code] ?? ""),
    ...PX_CODES.map((code) => answers[code] ?? ""),
    answers["EV-01"] ?? [],
    answers["PR-04"] === BOTH_MODES_VALUE
      ? answers["EV-02"] ?? ""
      : EV02_DEFAULT_SINGLE_MODE,
    answers["EV-03"] ?? "",
    answers["EV-04"] ?? "",
  ];
  return `\ufeff${headers.join(",")}\r\n${row.map(sanitizeCsvCell).join(",")}`;
}
