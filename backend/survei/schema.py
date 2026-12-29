"""Canonical 45-item MEEGA+ survey schema and Pydantic validators.

44 items are sourced verbatim from:
proto-8.4/survei MEEGA+/(1) survei_interaktif_sketchbook_universe.html
plus mandatory Asal Sekolah (school_name + optional school_id).
"""

from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field, field_validator, model_validator

GRADE_OPTIONS = ["Kelas 7", "Kelas 8", "Kelas 9"]
GAME_FREQUENCY_OPTIONS = [
    "Nggak pernah",
    "Jarang",
    "Kadang-kadang",
    "Sering",
    "Tiap hari",
]
COVER_MODE_OPTIONS = [
    "Pointer: Mouse atau Sentuh",
    "Kamera: Gerakan tangan",
    "Cobain dua-duanya",
]
PROGRESS_OPTIONS = [
    "Level 1",
    "Level 2",
    "Level 3",
    "Tamat sampai Pusat Halaman",
]
EV01_OPTIONS = [
    "Pilih mode di cover",
    "Tarik pita level",
    "Gambar & pakai 5 tools di canvas",
    "Cek & pilih tebakan Momo",
    "Drag & taruh benda di stage",
    "Gerakin Thinman",
    "Nggak ada yang ribet",
]
EV02_OPTIONS = [
    "Pointer (Mouse / Sentuh)",
    "Kamera (Gerakan tangan)",
    "Dua-duanya nyaman",
    "Cuma pakai satu mode",
]
EV02_DEFAULT_SINGLE_MODE = "Cuma pakai satu mode"
BOTH_MODES_VALUE = "Cobain dua-duanya"

LIKERT_SCALE = [
    "Sangat nggak setuju",
    "Nggak setuju",
    "Netral",
    "Setuju",
    "Setuju banget",
]

USABILITY_CODES = [f"U-{i:02d}" for i in range(1, 12)]
PX_CODES = [f"PX-{i:02d}" for i in range(1, 25)]
PR_CODES = ["PR-01", "PR-02", "PR-03", "PR-04", "PR-05"]
EV_CODES = ["EV-01", "EV-02", "EV-03", "EV-04"]

CSV_COLUMNS = [
    "waktu",
    "sekolah",
    *PR_CODES,
    *USABILITY_CODES,
    *PX_CODES,
    *EV_CODES,
]

# Canonical 45 survey items (1 mandatory Asal Sekolah + 44 proto items).
SURVEY_ITEMS: List[Dict[str, Any]] = [
    {
        "code": "SCHOOL",
        "part": "Kenalan",
        "type": "school",
        "required": True,
        "text": "Asal sekolahmu di mana?",
    },
    {
        "code": "PR-01",
        "part": "Kenalan",
        "type": "short",
        "required": True,
        "text": "Tulis nama panggilan yang kamu pakai di game tadi (atau kode dari kakak peneliti).",
    },
    {
        "code": "PR-02",
        "part": "Kenalan",
        "type": "one",
        "required": True,
        "text": "Sekarang kamu kelas berapa?",
        "options": GRADE_OPTIONS,
        "row": True,
    },
    {
        "code": "PR-03",
        "part": "Kenalan",
        "type": "one",
        "required": True,
        "text": "Seberapa sering kamu main game di HP, tablet, atau laptop?",
        "options": GAME_FREQUENCY_OPTIONS,
    },
    {
        "code": "PR-04",
        "part": "Kenalan",
        "type": "one",
        "required": True,
        "text": "Di *cover* awal tadi, kamu pilih mode main yang mana?",
        "options": COVER_MODE_OPTIONS,
    },
    {
        "code": "PR-05",
        "part": "Kenalan",
        "type": "one",
        "required": True,
        "text": "Tadi kamu main sampai mana?",
        "options": PROGRESS_OPTIONS,
    },
    # Tampilan & Kontrol (U-01..U-11)
    {
        "code": "U-01",
        "part": "Tampilan",
        "type": "likert",
        "required": True,
        "text": "Visual *Sketchbook Universe* (kertas sketsa, *stage* level, Momo, dan Thinman) kelihatan keren dan menarik.",
    },
    {
        "code": "U-02",
        "part": "Tampilan",
        "type": "likert",
        "required": True,
        "text": "Kombinasi *font*, warna, dan *layout* di tiap layar kelihatan rapi dan nyambung.",
    },
    {
        "code": "U-03",
        "part": "Tampilan",
        "type": "likert",
        "required": True,
        "text": "Nggak perlu mikir lama, aku langsung ngerti cara mulai main game ini.",
    },
    {
        "code": "U-04",
        "part": "Tampilan",
        "type": "likert",
        "required": True,
        "text": "Alur mainnya (gambar di *canvas*, cek tebakan Momo, lempar stiker, lalu bantu Thinman) gampang dipelajari.",
    },
    {
        "code": "U-05",
        "part": "Tampilan",
        "type": "likert",
        "required": True,
        "text": "Menurutku, teman-teman seumuranku bakal cepet paham cara main game ini.",
    },
    {
        "code": "U-06",
        "part": "Tampilan",
        "type": "likert",
        "required": True,
        "text": "Kontrolnya (gambar, pilih 5 *tools* di kanan, *drag* benda, sampai gerakin Thinman) gampang dan enak dipakai.",
    },
    {
        "code": "U-07",
        "part": "Tampilan",
        "type": "likert",
        "required": True,
        "text": "Aturan mainnya jelas, jadi aku paham beda benda aman, hiasan yang tembus, benda bahaya, dan cara pilih tebakan AI.",
    },
    {
        "code": "U-08",
        "part": "Tampilan",
        "type": "likert",
        "required": True,
        "text": "Ukuran dan gaya *font* di *bubble chat* Momo, daftar tebakan AI, dan tombol gampang dibaca.",
    },
    {
        "code": "U-09",
        "part": "Tampilan",
        "type": "likert",
        "required": True,
        "text": "Kode warnanya jelas artinya (hijau buat aman, abu buat hiasan, merah buat bahaya, oranye buat tombol utama).",
    },
    {
        "code": "U-10",
        "part": "Tampilan",
        "type": "likert",
        "required": True,
        "text": "Game ini ngasih pilihan cara main (mode *Pointer* atau *Kamera*) yang bisa aku sesuaikan sama nyamanku.",
    },
    {
        "code": "U-11",
        "part": "Tampilan",
        "type": "likert",
        "required": True,
        "text": "Kalau salah gambar, salah taruh benda, atau Thinman kena *stuck*, aku bisa benerin lagi dengan gampang dan cepat.",
    },
    # Main & Belajar (PX-01..PX-24)
    {
        "code": "PX-01",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Pas pertama kali buka *cover* game ini, aku langsung merasa bakal bisa maininnya.",
    },
    {
        "code": "PX-02",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Susunan tantangan dari Level 1 sampai Level 3 bikin aku yakin bisa belajar lewat game ini.",
    },
    {
        "code": "PX-03",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Tingkat kesulitan tiap level terasa pas buatku, nggak kegampangan dan nggak bikin mentok.",
    },
    {
        "code": "PX-04",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Tantangan baru di tiap level (rintangan baru dan Momo yang makin ragu) muncul dengan tempo yang pas.",
    },
    {
        "code": "PX-05",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Game ini nggak kerasa monoton atau bosenin waktu aku lanjut ke level berikutnya.",
    },
    {
        "code": "PX-06",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Berhasil bantu Thinman sampai papan petunjuk dan hidup di Pusat Halaman rasanya puas banget.",
    },
    {
        "code": "PX-07",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Aku merasa bisa lolos level karena keputusan dan usahaku sendiri, bukan asal ikut tebakan pertama AI.",
    },
    {
        "code": "PX-08",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Aku puas sama hal baru tentang AI yang aku dapat dari game ini.",
    },
    {
        "code": "PX-09",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Aku bakal rekomenin game ini ke teman-temanku.",
    },
    {
        "code": "PX-10",
        "part": "Main",
        "type": "likert",
        "required": True,
        "social": True,
        "text": "Selama sesi main di kelas, aku bisa ngobrol atau diskusi bareng teman soal game ini.",
    },
    {
        "code": "PX-11",
        "part": "Main",
        "type": "likert",
        "required": True,
        "social": True,
        "text": "Sesi main game ini bikin aku dan teman-teman saling tukar ide atau bandingin hasil gambar.",
    },
    {
        "code": "PX-12",
        "part": "Main",
        "type": "likert",
        "required": True,
        "social": True,
        "text": "Seru rasanya bisa bagi pengalaman main game ini bareng teman-teman.",
    },
    {
        "code": "PX-13",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Aku ngerasa senang dan terhibur selama main game ini.",
    },
    {
        "code": "PX-14",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Ada momen di game ini (kayak gaya bangun Momo, gerak Thinman, atau gambarku yang jatuh jadi benda nyata) yang bikin aku senyum.",
    },
    {
        "code": "PX-15",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Sejak awal dibuka (disapa nama sama Momo dan animasi *cover*), game ini langsung narik perhatianku.",
    },
    {
        "code": "PX-16",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Aku keasyikan nyelesain tantangan di game ini sampai nggak kerasa waktu cepat lewat.",
    },
    {
        "code": "PX-17",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Waktu main, fokusku penuh ke layar dan nggak gampang kedistrak suasana sekitar.",
    },
    {
        "code": "PX-18",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "*Vibe* buku sketsa dan isi game ini cocok sama seleraku.",
    },
    {
        "code": "PX-19",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Aku lihat kaitan yang jelas antara game ini sama pelajaran Informatika atau cara kerja AI di dunia nyata.",
    },
    {
        "code": "PX-20",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Game ini cocok dipakai buat media belajar AI di sekolah.",
    },
    {
        "code": "PX-21",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Aku lebih suka belajar cara kerja AI lewat game kayak gini daripada cuma baca teks atau dengerin ceramah.",
    },
    {
        "code": "PX-22",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Game ini ngebantu aku paham cara kerja dasar AI waktu menebak gambar.",
    },
    {
        "code": "PX-23",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Belajar AI lewat game ini kerasa lebih ngena dibanding cara belajar biasa.",
    },
    {
        "code": "PX-24",
        "part": "Main",
        "type": "likert",
        "required": True,
        "text": "Game ini bikin aku sadar kalau tebakan AI (walau persennya tinggi) tetap bisa salah, jadi aku harus cek dan putusin sendiri.",
    },
    # Cerita Singkatmu (EV-01..EV-04)
    {
        "code": "EV-01",
        "part": "Cerita",
        "type": "many",
        "required": True,
        "exclusive": "Nggak ada yang ribet",
        "hint": "Boleh pilih lebih dari satu.",
        "text": "Bagian mana yang paling bikin bingung atau ribet pas main?",
        "options": EV01_OPTIONS,
    },
    {
        "code": "EV-02",
        "part": "Cerita",
        "type": "one",
        "required": True,
        "show_if": {"code": "PR-04", "equals": BOTH_MODES_VALUE},
        "otherwise": EV02_DEFAULT_SINGLE_MODE,
        "text": "Kalau tadi kamu cobain mode *Pointer* dan *Kamera*, mana yang lebih nyaman dipakai?",
        "options": EV02_OPTIONS,
    },
    {
        "code": "EV-03",
        "part": "Cerita",
        "type": "long",
        "required": False,
        "text": "Bagian apa yang paling kamu suka dari *Sketchbook Universe*, dan kenapa?",
    },
    {
        "code": "EV-04",
        "part": "Cerita",
        "type": "long",
        "required": False,
        "text": "Menurutmu, apa yang masih perlu dibenerin (misalnya teks Momo, tombol, gambar, atau kontrol)?",
    },
]

assert len(SURVEY_ITEMS) == 45, f"Expected 45 canonical items, got {len(SURVEY_ITEMS)}"


class SchoolOption(BaseModel):
    id: int
    name: str


class SurveySubmissionOut(BaseModel):
    id: int
    created_at: str


class SurveySubmissionIn(BaseModel):
    respondent_name: str = Field(min_length=1, max_length=120)
    school_name: str = Field(min_length=1, max_length=200)
    school_id: Optional[int] = Field(default=None, ge=1)
    grade: str
    game_frequency: str
    cover_mode: str
    progress_reached: str
    answers: Dict[str, Any]

    model_config = {"extra": "ignore"}

    @field_validator("respondent_name")
    @classmethod
    def _clean_respondent_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("PR-01 (nama panggilan) wajib diisi.")
        return cleaned

    @field_validator("school_name")
    @classmethod
    def _clean_school_name(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Asal sekolah wajib diisi.")
        return cleaned

    @field_validator("grade")
    @classmethod
    def _validate_grade(cls, value: str) -> str:
        cleaned = value.strip()
        if cleaned not in GRADE_OPTIONS:
            raise ValueError(f"PR-02 harus salah satu dari: {', '.join(GRADE_OPTIONS)}.")
        return cleaned

    @field_validator("game_frequency")
    @classmethod
    def _validate_game_frequency(cls, value: str) -> str:
        cleaned = value.strip()
        if cleaned not in GAME_FREQUENCY_OPTIONS:
            raise ValueError(
                f"PR-03 harus salah satu dari: {', '.join(GAME_FREQUENCY_OPTIONS)}."
            )
        return cleaned

    @field_validator("cover_mode")
    @classmethod
    def _validate_cover_mode(cls, value: str) -> str:
        cleaned = value.strip()
        if cleaned not in COVER_MODE_OPTIONS:
            raise ValueError(
                f"PR-04 harus salah satu dari: {', '.join(COVER_MODE_OPTIONS)}."
            )
        return cleaned

    @field_validator("progress_reached")
    @classmethod
    def _validate_progress_reached(cls, value: str) -> str:
        cleaned = value.strip()
        if cleaned not in PROGRESS_OPTIONS:
            raise ValueError(
                f"PR-05 harus salah satu dari: {', '.join(PROGRESS_OPTIONS)}."
            )
        return cleaned

    @model_validator(mode="after")
    def _validate_answers(self) -> "SurveySubmissionIn":
        raw = self.answers
        if not isinstance(raw, dict):
            raise ValueError("answers harus berupa objek JSON.")

        normalized: Dict[str, Any] = {}

        # Validate U-01..U-11 and PX-01..PX-24 (integers strictly 1..5, reject bool;
        # social items PX-10..PX-12 also allow "NA" when played solo).
        social_codes = {"PX-10", "PX-11", "PX-12"}
        for code in (*USABILITY_CODES, *PX_CODES):
            if code not in raw:
                raise ValueError(f"Pertanyaan {code} wajib diisi.")
            val = raw[code]
            if code in social_codes and isinstance(val, str) and val.strip().upper() == "NA":
                normalized[code] = "NA"
                continue
            if isinstance(val, bool) or not isinstance(val, int) or val < 1 or val > 5:
                raise ValueError(f"Pertanyaan {code} harus berupa bilangan bulat 1 sampai 5.")
            normalized[code] = val

        # Validate EV-01 (non-empty list of strings)
        ev01 = raw.get("EV-01")
        if not isinstance(ev01, list) or len(ev01) == 0:
            raise ValueError("Pertanyaan EV-01 wajib memilih minimal satu jawaban.")
        cleaned_ev01: List[str] = []
        seen = set()
        for entry in ev01:
            if not isinstance(entry, str):
                raise ValueError("Setiap pilihan EV-01 harus berupa teks.")
            s = entry.strip()
            if not s:
                continue
            if s not in EV01_OPTIONS:
                raise ValueError(f"Pilihan EV-01 tidak valid: {s}.")
            if s not in seen:
                seen.add(s)
                cleaned_ev01.append(s)
        if not cleaned_ev01:
            raise ValueError("Pertanyaan EV-01 wajib memilih minimal satu jawaban.")
        normalized["EV-01"] = cleaned_ev01

        # Validate EV-02 (required when cover_mode == "Cobain dua-duanya")
        if self.cover_mode == BOTH_MODES_VALUE:
            ev02 = raw.get("EV-02")
            if not isinstance(ev02, str) or not ev02.strip():
                raise ValueError("Pertanyaan EV-02 wajib diisi karena kamu mencoba dua mode.")
            ev02_clean = ev02.strip()
            if ev02_clean not in EV02_OPTIONS:
                raise ValueError(f"Pilihan EV-02 tidak valid: {ev02_clean}.")
            normalized["EV-02"] = ev02_clean
        else:
            normalized["EV-02"] = EV02_DEFAULT_SINGLE_MODE

        # Validate EV-03 and EV-04 (optional strings <= 2000 chars)
        for code in ("EV-03", "EV-04"):
            val = raw.get(code)
            if val is None:
                normalized[code] = ""
            elif not isinstance(val, str):
                raise ValueError(f"Pertanyaan {code} harus berupa teks.")
            else:
                text = val.strip()
                if len(text) > 2000:
                    raise ValueError(f"Pertanyaan {code} maksimal 2000 karakter.")
                normalized[code] = text

        self.answers = normalized
        return self
