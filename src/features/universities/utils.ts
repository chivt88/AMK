import type { Intake, Program, University } from "./types";

export const UPDATING = "Đang cập nhật";

const PLACEHOLDER = /`?XYZABC`?/g;

/** Trả về null nếu chuỗi rỗng hoặc chỉ là placeholder; placeholder nằm giữa câu được thay bằng "đang cập nhật". */
export function cleanText(value: string | null | undefined): string | null {
  if (!value || !value.replace(PLACEHOLDER, "").trim()) return null;
  return value.replace(PLACEHOLDER, UPDATING.toLowerCase()).trim();
}

export function displayText(value: string | null | undefined): string {
  return cleanText(value) ?? UPDATING;
}

/** " (dữ liệu test)" nếu trường này đang dùng số liệu test, ngược lại là chuỗi rỗng. */
export function testNote(_item: { test_fields?: string[] }, _field: string): string {
  return "";
}

// webgia.com/ngoai-te/krw (26/12/2026): trung bình 19,44; giá bán chuyển khoản thấp nhất 20,05.
// Làm tròn 20 vì gia đình phải MUA KRW.
export const VND_PER_KRW = 20;

/** Riêng học phí năm đầu quy ra VND, chưa gồm sinh hoạt phí và các khoản khác. null = chưa có số liệu. */
export function firstYearTuitionVnd(p: Program): number | null {
  return p.tuition_per_year_krw == null ? null : p.tuition_per_year_krw * VND_PER_KRW;
}

/** null = chưa có dữ liệu, 0 = trường xác nhận không cần TOPIK. */
export function formatTopik(minTopik: number | null | undefined): string | null {
  if (minTopik == null) return null;
  return minTopik === 0 ? "Không cần TOPIK" : `TOPIK ${minTopik}+`;
}

export function formatProgramTopik(program: Program | undefined): string | null {
  const label = formatTopik(program?.min_topik);
  return program && label ? label + testNote(program, "min_topik") : null;
}

export function formatTuition(program: Program | undefined): string | null {
  if (program?.tuition_per_term_krw != null) {
    return `${program.tuition_per_term_krw.toLocaleString("vi-VN")} KRW / kỳ${testNote(program, "tuition_per_term_krw")}`;
  }
  if (program?.tuition_per_year_krw != null) {
    return `${program.tuition_per_year_krw.toLocaleString("vi-VN")} KRW / năm${testNote(program, "tuition_per_year_krw")}`;
  }
  return null;
}

/** "2027-03" → "Kỳ 03/2027". */
export function formatIntakeTerm(term: string | null | undefined): string | null {
  const text = cleanText(term);
  if (!text) return null;
  const match = /^(\d{4})-(\d{2})$/.exec(text);
  if (match) return `Kỳ ${match[2]}/${match[1]}`;
  return /^kỳ/i.test(text) ? text : `Kỳ ${text}`;
}

export function isIsoDate(value: string | null | undefined): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

/** "2027-01-15" → "15/01/2027". */
export function formatDate(value: string | null | undefined): string | null {
  return isIsoDate(value) ? value.split("-").reverse().join("/") : null;
}

/** Ngày hiện tại theo lịch Việt Nam (UTC+7, không có giờ mùa hè), dạng YYYY-MM-DD. */
export function vietnamToday(now: number = Date.now()): string {
  return new Date(now + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);
}

/** Đợt tuyển sinh chưa đóng, có ngày (hạn nộp hoặc nhập học) gần nhất, tính cả hôm nay. */
export function nearestIntake(
  intakes: Intake[],
  today: string,
  track = "all",
  field: "deadline_date" | "enrollment_date" = "deadline_date",
): Intake | null {
  let nearest: { intake: Intake; date: string } | null = null;
  for (const intake of intakes) {
    const date = intake[field];
    if (track !== "all" && intake.track_code !== track) continue;
    if (intake.is_open === false || !isIsoDate(date) || date < today) continue;
    if (!nearest || date < nearest.date) nearest = { intake, date };
  }
  return nearest?.intake ?? null;
}

/** Chữ thường, bỏ dấu tiếng Việt (gồm đ), bỏ dấu câu. */
export function normalizeSearch(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^\p{L}\p{N}%]+/gu, " ")
    .trim();
}

export type SearchScope = "truong" | "nganh" | "hoc_bong" | "nghe";

function searchFields(u: University, scope: SearchScope): string[] {
  switch (scope) {
    case "truong":
      return [u.name_vi, u.name_en, u.name_ko, u.city];
    case "nganh":
      return [
        ...u.programs.flatMap((p) => [p.name_vi, ...p.majors.map((m) => m.name_vi)]),
        ...u.campuses.map((c) => c.majors_note),
        ...u.fit_for,
      ];
    case "hoc_bong":
      return u.scholarships.flatMap((s) => [s.title_vi, s.discount_text, s.conditions]);
    case "nghe":
      return [
        ...u.fit_for,
        ...u.programs.flatMap((p) => p.majors.map((m) => m.name_vi)),
        ...u.campuses.map((c) => c.majors_note),
        u.summary_vi,
      ];
  }
}

export function matchesSearch(u: University, scope: SearchScope, query: string): boolean {
  const q = normalizeSearch(query);
  if (!q) return !query.trim();
  return searchFields(u, scope).some((field) => {
    const text = normalizeSearch((field ?? "").replace(PLACEHOLDER, " "));
    // Ngoài tên trường, chỉ khớp từ đầu một từ để tránh kết quả nhiễu (vd. "y" trong "quy").
    return scope === "truong" ? text.includes(q) : ` ${text}`.includes(` ${q}`);
  });
}

/** Chỉ tính chương trình mà trường xác nhận không cần TOPIK (min_topik === 0). */
export function noTopikProgram(u: University, track = "all"): Program | undefined {
  return u.programs.find(
    (p) => p.min_topik === 0 && (track === "all" || p.track_code === track),
  );
}

export interface Profile {
  gpa: number;
  gapYears: number;
  topik: number;
  tuitionM: number;
}

export interface MatchResult {
  program: Program | null;
  unmet: string[];
  missing: string[];
  /** Tiêu chí đang so bằng dữ liệu test. */
  test: string[];
}

const CRITERIA_LABELS = ["GPA", "số năm trống", "TOPIK", "học phí năm đầu"];

const CRITERIA_FIELDS = [
  "min_gpa",
  "max_gap_years",
  "min_topik",
  "tuition_per_year_krw",
];

const formatNumber = (n: number) =>
  Number(n.toFixed(2)).toLocaleString("vi-VN");

function evaluateProgram(program: Program, profile: Profile): MatchResult {
  const { min_gpa, max_gap_years, min_topik } = program;
  const tuition = firstYearTuitionVnd(program);
  const unmet: string[] = [];

  if (min_gpa != null && profile.gpa < min_gpa) {
    unmet.push(`Thiếu ${formatNumber(min_gpa - profile.gpa)} điểm GPA`);
  }
  if (max_gap_years != null && profile.gapYears > max_gap_years) {
    unmet.push(`Vượt ${formatNumber(profile.gapYears - max_gap_years)} năm trống`);
  }
  if (min_topik != null && profile.topik < min_topik) {
    unmet.push(
      `Cần TOPIK ${min_topik} (hiện ${profile.topik ? `TOPIK ${profile.topik}` : "chưa có"})`,
    );
  }
  if (tuition !== null) {
    const shortfall = tuition - profile.tuitionM * 1_000_000;
    if (shortfall > 0) {
      unmet.push(`Học phí thiếu ~${formatNumber(Math.ceil(shortfall / 1_000_000))} triệu VND`);
    }
  }

  const values = [min_gpa, max_gap_years, min_topik, tuition];
  return {
    program,
    unmet,
    missing: CRITERIA_LABELS.filter((_, i) => values[i] == null),
    test: CRITERIA_LABELS.filter((_, i) => testNote(program, CRITERIA_FIELDS[i])),
  };
}

/** Kết quả tốt nhất trong các chương trình: ít tiêu chí chưa đạt nhất, rồi ít dữ liệu thiếu nhất. */
export function evaluateUniversity(u: University, profile: Profile): MatchResult {
  return u.programs
    .map((p) => evaluateProgram(p, profile))
    .reduce<MatchResult>(
      (best, r) =>
        !best.program ||
        r.unmet.length < best.unmet.length ||
        (r.unmet.length === best.unmet.length && r.missing.length < best.missing.length)
          ? r
          : best,
      { program: null, unmet: [], missing: CRITERIA_LABELS, test: [] },
    );
}
