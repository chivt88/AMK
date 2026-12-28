import { normalizeSearch } from "@/features/universities/utils";
import type { AdminUniversity, Program } from "./types";

export function slugify(name: string): string {
  return normalizeSearch(name).replace(/%/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function emptyUniversity(): AdminUniversity {
  return {
    slug: "",
    country_code: "KR",
    name_vi: "",
    name_ko: "",
    name_en: "",
    region: "seoul_metro",
    city: "",
    campuses: [],
    visa_tier: null,
    is_direct_partner: false,
    website_url: "",
    admissions_url: null,
    summary_vi: "",
    fit_for: [],
    not_fit_for: [],
    campus_life: {
      nearest_subway: null,
      dormitory_available: null,
      dormitory_mandatory_first_term: null,
      avg_off_campus_rent_krw_per_month: null,
      avg_living_cost_krw_per_month: null,
      part_time_notes: null,
    },
    programs: [],
    intakes: [],
    scholarships: [],
    test_fields: [],
    source_url: "",
    verified_at: "",
    sort_order: 1000,
    updated_at: null,
    b2b_partner_notes: {
      accepts_agency_referrals: null,
      preferred_contact_channel: null,
      document_screening_level: null,
    },
  };
}

const DEFAULT_PROGRAM_NAMES: Record<string, string> = {
  "D4-1": "Hệ tiếng Hàn (Khóa chính quy 10 tuần/kỳ)",
  "D-2": "Hệ Đại học chính quy",
  "D4-6": "Hệ đào tạo nghề",
};

/** Mã chương trình là duy nhất trong một trường: "d-2", "d-2-2", "d-2-3"... */
function nextProgramCode(programs: Program[], track: string): string {
  const base = track.toLowerCase();
  const used = new Set(programs.map((p) => p.code));
  let code = base;
  for (let n = 2; used.has(code); n += 1) code = `${base}-${n}`;
  return code;
}

export function newProgram(programs: Program[], track: string, name?: string): Program {
  return {
    code: nextProgramCode(programs, track),
    track_code: track,
    name_vi: name ?? DEFAULT_PROGRAM_NAMES[track] ?? track,
    duration_months: null,
    min_gpa: null,
    max_gap_years: null,
    min_topik: null,
    tuition_per_term_krw: null,
    tuition_per_year_krw: null,
    application_fee_krw: null,
    admission_fee_krw: null,
    dorm_fee_6m_krw: null,
    insurance_per_year_krw: null,
    estimated_first_year_vnd: null,
    teaching_languages: ["ko"],
    majors: [],
    intake_term: "",
    source_url: "",
    verified_at: "",
    test_fields: [],
  };
}

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

const keepUnchanged = (fields: string[] | undefined, before: object | undefined, after: object) =>
  (fields ?? []).filter(
    (f) => before && same((before as Record<string, unknown>)[f], (after as Record<string, unknown>)[f]),
  );

/** Số nào đã được admin sửa thì không còn là số liệu tạm. */
export function clearEditedTestFields(before: AdminUniversity, after: AdminUniversity): AdminUniversity {
  return {
    ...after,
    test_fields: keepUnchanged(before.test_fields, { ...before, ...before.campus_life }, { ...after, ...after.campus_life }),
    programs: after.programs.map((p) => {
      const old = before.programs.find((o) => o.code === p.code);
      return { ...p, test_fields: keepUnchanged(old?.test_fields, old, p) };
    }),
    intakes: after.intakes.map((i) => {
      const old = before.intakes.find((o) => o.track_code === i.track_code && o.intake_term === i.intake_term);
      return { ...i, test_fields: keepUnchanged(old?.test_fields, old, i) };
    }),
  };
}

/** Dạng phẳng mà hàm SQL import_catalog nhận. */
export function toImportRow({ campus_life, updated_at: _updatedAt, ...u }: AdminUniversity) {
  const { test_fields: _testFields, ...life } = campus_life;
  return { ...u, ...life, test_fields: u.test_fields ?? [] };
}
