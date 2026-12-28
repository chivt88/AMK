import { z } from "zod";
import { formatIntakeTerm, isIsoDate, normalizeSearch } from "@/features/universities/utils";
import { REGION_OPTIONS, TIER_OPTIONS, TRACK_OPTIONS } from "./options";
import type { AdminUniversity } from "./types";

const keys = <T extends object>(o: T) => Object.keys(o) as [string, ...string[]];

const required = (label: string) => z.string({ error: `Thiếu ${label}` }).trim().min(1, `Thiếu ${label}`);
/** Ô để trống được lưu là null. */
const optional = z.string().nullish().transform((v) => v?.trim() || null);
const optionalDate = (label: string) =>
  optional.refine((v) => v === null || isIsoDate(v), `${label} không phải là ngày hợp lệ`);
const optionalNumber = (label: string, max: number) =>
  z
    .number({ error: `${label} phải là số` })
    .min(0, `${label} không được âm`)
    .max(max, `${label} lớn quá mức cho phép (tối đa ${max.toLocaleString("vi-VN")})`)
    .nullish()
    .transform((v) => v ?? null);
const optionalInt = (label: string, max: number) =>
  optionalNumber(label, max).refine((v) => v === null || Number.isInteger(v), `${label} phải là số nguyên`);
const flag = z.boolean().nullish().transform((v) => v ?? null);
const textList = z.array(z.string()).transform((list) => list.map((s) => s.trim()).filter(Boolean));
const testFields = z.array(z.string()).nullish().transform((v) => v ?? []);
const track = z.enum(keys(TRACK_OPTIONS), { error: "Chưa chọn hệ đào tạo" });
const languages = z.array(z.enum(["ko", "en"])).min(1, "Chưa chọn ngôn ngữ giảng dạy");

const MONEY_KRW = 2_000_000_000;

const program = z
  .object({
    code: required("mã chương trình"),
    track_code: track,
    name_vi: required("tên chương trình"),
    duration_months: optionalInt("Thời gian học", 120),
    min_gpa: optionalNumber("GPA tối thiểu", 10),
    max_gap_years: optionalInt("Số năm trống tối đa", 50),
    min_topik: optionalInt("TOPIK tối thiểu", 6),
    tuition_per_term_krw: optionalInt("Học phí 1 kỳ", MONEY_KRW),
    tuition_per_year_krw: optionalInt("Học phí 1 năm", MONEY_KRW),
    application_fee_krw: optionalInt("Phí hồ sơ", MONEY_KRW),
    admission_fee_krw: optionalInt("Phí nhập học", MONEY_KRW),
    dorm_fee_6m_krw: optionalInt("Phí KTX 6 tháng", MONEY_KRW),
    insurance_per_year_krw: optionalInt("Bảo hiểm 1 năm", MONEY_KRW),
    estimated_first_year_vnd: optionalInt("Tổng chi phí năm đầu", 100_000_000_000),
    teaching_languages: languages,
    majors: z.array(
      z.object({
        name_vi: required("tên ngành"),
        languages: languages.nullable(),
        min_ielts: optionalNumber("IELTS tối thiểu", 9),
      }),
    ),
    intake_term: optional,
    source_url: optional,
    verified_at: optionalDate("Ngày kiểm tra"),
    test_fields: testFields,
  })
  // Có ngành dạy tiếng Anh thì chương trình cũng phải có tiếng Anh, nếu không bộ lọc trên web sẽ bỏ sót
  .transform((p) => {
    const used = new Set([...p.teaching_languages, ...p.majors.flatMap((m) => m.languages ?? [])]);
    return { ...p, teaching_languages: (["ko", "en"] as const).filter((l) => used.has(l)) };
  });

function findDuplicate(names: string[]): string | undefined {
  const seen = new Set<string>();
  return names.find((name) => {
    const key = normalizeSearch(name);
    if (seen.has(key)) return true;
    seen.add(key);
    return false;
  });
}

export const universitySchema = z
  .object({
    slug: required("tên tiếng Anh của trường").regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Mã trường không hợp lệ"),
    country_code: required("quốc gia"),
    name_vi: required("tên trường tiếng Việt"),
    name_ko: z.string().trim(),
    name_en: required("tên trường tiếng Anh"),
    region: z.enum(keys(REGION_OPTIONS), { error: "Chưa chọn khu vực" }),
    city: required("thành phố"),
    visa_tier: z.enum(keys(TIER_OPTIONS), { error: "Diện visa không hợp lệ" }).nullable(),
    is_direct_partner: z.boolean(),
    website_url: optional,
    admissions_url: optional,
    summary_vi: optional,
    fit_for: textList,
    not_fit_for: textList,
    sort_order: z.number({ error: "Thứ tự hiển thị phải là số" }).int().min(0).max(32_000),
    source_url: optional,
    verified_at: optionalDate("Ngày kiểm tra số liệu"),
    test_fields: testFields,
    campus_life: z.object({
      nearest_subway: optional,
      dormitory_available: flag,
      dormitory_mandatory_first_term: flag,
      avg_off_campus_rent_krw_per_month: optionalInt("Tiền thuê trọ", MONEY_KRW),
      avg_living_cost_krw_per_month: optionalInt("Sinh hoạt phí", MONEY_KRW),
      part_time_notes: optional,
    }),
    b2b_partner_notes: z.object({
      accepts_agency_referrals: flag,
      preferred_contact_channel: optional,
      document_screening_level: optional,
    }),
    campuses: z.array(z.object({ name: required("tên cơ sở"), address: optional, majors_note: optional })),
    programs: z.array(program),
    intakes: z.array(
      z.object({
        track_code: track,
        intake_term: z.string().regex(/^20\d{2}-(0[1-9]|1[0-2])$/, "Chưa chọn đúng tháng/năm của kỳ nhập học"),
        open_date: optionalDate("Ngày mở nhận hồ sơ"),
        deadline_date: optionalDate("Hạn nộp hồ sơ"),
        enrollment_date: optionalDate("Ngày nhập học"),
        is_open: flag,
        test_fields: testFields,
      }),
    ),
    scholarships: z.array(
      z.object({
        title_vi: required("tên học bổng"),
        track_code: track,
        required_topik: optionalInt("TOPIK yêu cầu", 6),
        discount_text: optional,
        conditions: optional,
        deadline_date: optionalDate("Hạn học bổng"),
        source_url: optional,
      }),
    ),
  })
  .superRefine((u, ctx) => {
    const report = (path: (string | number)[], message: string) => ctx.addIssue({ code: "custom", path, message });

    u.programs.forEach((p, i) => {
      const major = findDuplicate(p.majors.map((m) => m.name_vi));
      if (major) report(["programs", i], `Ngành "${major}" bị nhập hai lần`);
    });
    const campus = findDuplicate(u.campuses.map((c) => c.name));
    if (campus) report(["campuses"], `"${campus}" bị nhập hai lần`);

    const terms = u.intakes.map((i) => `${i.track_code} ${i.intake_term}`);
    const index = terms.findIndex((t, i) => terms.indexOf(t) !== i);
    if (index >= 0) {
      const { track_code, intake_term } = u.intakes[index];
      report(["intakes", index], `${formatIntakeTerm(intake_term)} của hệ ${track_code} bị nhập hai lần`);
    }
  });

const SECTION_LABELS: Record<string, string> = {
  programs: "Chương trình",
  intakes: "Kỳ nhập học",
  scholarships: "Học bổng",
  campuses: "Cơ sở",
};

/** Câu báo lỗi có chỉ rõ chỗ sai, vd. "Chương trình 2: Thiếu tên ngành". */
export function describeIssues(error: z.ZodError): string[] {
  const lines = error.issues.map(({ path, message }) => {
    const label = SECTION_LABELS[String(path[0])];
    if (!label) return message;
    const major = path[2] === "majors" && typeof path[3] === "number" ? `, ngành ${path[3] + 1}` : "";
    return typeof path[1] === "number" ? `${label} ${path[1] + 1}${major}: ${message}` : `${label}: ${message}`;
  });
  return Array.from(new Set(lines));
}

/** Kiểm tra dữ liệu trước khi ghi. Kết quả đã cắt khoảng trắng và đổi ô trống thành null. */
export function parseUniversity(input: unknown): { data: AdminUniversity; errors: [] } | { data: null; errors: string[] } {
  const result = universitySchema.safeParse(input);
  if (!result.success) return { data: null, errors: describeIssues(result.error) };
  // Kiểu University coi các ô chữ là string, còn trong database ô trống là null
  return { data: { ...result.data, updated_at: null } as unknown as AdminUniversity, errors: [] };
}
