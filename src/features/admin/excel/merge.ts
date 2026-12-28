import { formatIntakeTerm, normalizeSearch } from "@/features/universities/utils";
import { emptyUniversity, newProgram, slugify } from "../draft";
import { TERMS_PER_YEAR } from "../options";
import type { AdminUniversity, Program } from "../types";
import { formatCell } from "./cells";
import { SHEETS, type Column, type ParsedSheets, type SheetKey } from "./columns";

export interface ImportDraft {
  university: AdminUniversity;
  isNew: boolean;
  /** Mỗi dòng một thay đổi, để người dùng xem trước khi lưu */
  changes: string[];
}

const LIFE_KEYS = new Set(Object.keys(emptyUniversity().campus_life));
const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

function show(column: Column, value: unknown): string {
  const cell = formatCell(column, value);
  if (cell === null) return "trống";
  if (cell instanceof Date) return String(value).split("-").reverse().join("/");
  return typeof cell === "number" ? cell.toLocaleString("vi-VN") : cell;
}

/** Ghép dữ liệu Excel vào dữ liệu đang có. Ô trống giữ nguyên, không xóa gì. */
export function mergeSheets(sheets: ParsedSheets, existing: AdminUniversity[]): { drafts: ImportDraft[]; errors: string[] } {
  const errors: string[] = [];
  const drafts = new Map<string, ImportDraft>();
  const byName = new Map<string, AdminUniversity>();
  for (const u of existing) {
    for (const name of [u.slug, u.name_en, u.name_ko, u.name_vi]) if (name) byName.set(normalizeSearch(name), u);
  }

  const open = (university: AdminUniversity, isNew: boolean): ImportDraft => {
    const draft = drafts.get(university.slug) ?? { university: structuredClone(university), isNew, changes: [] };
    drafts.set(university.slug, draft);
    byName.set(normalizeSearch(university.name_vi), university);
    return draft;
  };

  const assign = (
    draft: ImportDraft,
    sheet: SheetKey,
    target: Record<string, unknown>,
    values: Record<string, unknown>,
    prefix: string,
    silent: boolean,
  ) => {
    for (const column of SHEETS[sheet].columns as readonly Column[]) {
      const { key } = column;
      if (!(key in values) || ["school", "track_code", "program"].includes(key) || same(target[key], values[key])) continue;
      if (!silent) draft.changes.push(`${prefix}${column.header}: ${show(column, target[key])} → ${show(column, values[key])}`);
      target[key] = values[key];
    }
  };

  for (const { row, values } of sheets.universities) {
    const name = String(values.school);
    // Tìm theo cả tên tiếng Anh để không tạo trùng khi tên tiếng Việt gõ hơi khác
    const current = byName.get(normalizeSearch(name)) ?? byName.get(normalizeSearch(String(values.name_en ?? "")));
    if (!current && !values.name_en) {
      errors.push(`Sheet "Trường", dòng ${row}. Trường mới "${name}" cần có tên tiếng Anh`);
      continue;
    }
    const draft = current
      ? open(current, drafts.get(current.slug)?.isNew ?? false)
      : open({ ...emptyUniversity(), slug: slugify(String(values.name_en)), name_vi: name }, true);
    byName.set(normalizeSearch(name), draft.university);
    const life = Object.fromEntries(Object.entries(values).filter(([k]) => LIFE_KEYS.has(k)));
    const main = Object.fromEntries(Object.entries(values).filter(([k]) => !LIFE_KEYS.has(k)));
    assign(draft, "universities", draft.university as unknown as Record<string, unknown>, main, "", draft.isNew);
    assign(draft, "universities", draft.university.campus_life, life, "", draft.isNew);
  }

  const forEachRow = (sheet: SheetKey, handle: (draft: ImportDraft, values: Record<string, unknown>, where: string) => void) => {
    for (const { row, values } of sheets[sheet]) {
      const where = `Sheet "${SHEETS[sheet].name}", dòng ${row}.`;
      const current = byName.get(normalizeSearch(String(values.school)));
      const missing = (SHEETS[sheet].columns as readonly Column[]).filter((c) => c.required && !(c.key in values));
      if (!current) errors.push(`${where} Không có trường "${values.school}". Kiểm tra lại tên, hoặc thêm trường ở sheet "Trường"`);
      else if (missing.length > 0) errors.push(`${where} Thiếu: ${missing.map((c) => c.header).join(", ")}`);
      else handle(open(current, drafts.get(current.slug)?.isNew ?? false), values, where);
    }
  };

  const findPrograms = (u: AdminUniversity, track: unknown, name: unknown): Program[] =>
    u.programs.filter(
      (p) => p.track_code === track && (!name || normalizeSearch(p.name_vi) === normalizeSearch(String(name))),
    );

  forEachRow("programs", (draft, values, where) => {
    const { university: u } = draft;
    const matches = findPrograms(u, values.track_code, values.name_vi);
    if (matches.length > 1) {
      errors.push(`${where} Trường có ${matches.length} chương trình hệ ${values.track_code}, hãy ghi rõ tên chương trình`);
      return;
    }
    const isNewProgram = matches.length === 0;
    const program = matches[0] ?? newProgram(u.programs, String(values.track_code), values.name_vi as string | undefined);
    if (isNewProgram) {
      u.programs.push(program);
      draft.changes.push(`Thêm chương trình: ${program.name_vi}`);
    }
    // Chỉ đổi học phí kỳ thì học phí năm tính lại theo
    const terms = TERMS_PER_YEAR[program.track_code] ?? 2;
    const term = values.tuition_per_term_krw;
    const isAuto =
      program.tuition_per_year_krw === null || program.tuition_per_year_krw === (program.tuition_per_term_krw ?? 0) * terms;
    const withYear =
      typeof term === "number" && !("tuition_per_year_krw" in values) && isAuto
        ? { ...values, tuition_per_year_krw: term * terms }
        : values;
    assign(draft, "programs", program as unknown as Record<string, unknown>, withYear, `${program.name_vi} · `, isNewProgram);
  });

  forEachRow("majors", (draft, values, where) => {
    const matches = findPrograms(draft.university, values.track_code, values.program);
    if (matches.length !== 1) {
      errors.push(
        matches.length === 0
          ? `${where} Trường chưa có chương trình này, hãy thêm ở sheet "Chương trình" trước`
          : `${where} Trường có ${matches.length} chương trình hệ ${values.track_code}, hãy ghi rõ tên chương trình`,
      );
      return;
    }
    const [program] = matches;
    const name = String(values.name_vi);
    let major = program.majors.find((m) => normalizeSearch(m.name_vi) === normalizeSearch(name));
    const isNewMajor = !major;
    if (!major) {
      major = { name_vi: name, languages: null, min_ielts: null };
      program.majors.push(major);
      draft.changes.push(`Thêm ngành: ${name} (${program.track_code})`);
    }
    const { name_vi: _name, ...rest } = values;
    assign(draft, "majors", major as unknown as Record<string, unknown>, rest, `Ngành ${major.name_vi} · `, isNewMajor);
  });

  forEachRow("intakes", (draft, values) => {
    const { intakes } = draft.university;
    const label = `${formatIntakeTerm(String(values.intake_term))} (${values.track_code})`;
    let intake = intakes.find((i) => i.track_code === values.track_code && i.intake_term === values.intake_term);
    const isNewIntake = !intake;
    if (!intake) {
      intake = {
        track_code: String(values.track_code),
        intake_term: String(values.intake_term),
        open_date: null,
        deadline_date: null,
        enrollment_date: null,
        is_open: null,
        test_fields: [],
      };
      intakes.push(intake);
      draft.changes.push(`Thêm kỳ nhập học: ${label}`);
    }
    assign(draft, "intakes", intake as unknown as Record<string, unknown>, values, `${label} · `, isNewIntake);
  });

  forEachRow("scholarships", (draft, values) => {
    const { scholarships } = draft.university;
    const title = String(values.title_vi);
    let scholarship = scholarships.find(
      (s) => s.track_code === values.track_code && normalizeSearch(s.title_vi) === normalizeSearch(title),
    );
    const isNewScholarship = !scholarship;
    if (!scholarship) {
      scholarship = {
        title_vi: title,
        track_code: String(values.track_code),
        required_topik: null,
        discount_text: "",
        conditions: "",
        deadline_date: null,
        source_url: "",
      };
      scholarships.push(scholarship);
      draft.changes.push(`Thêm học bổng: ${title}`);
    }
    assign(draft, "scholarships", scholarship as unknown as Record<string, unknown>, values, `Học bổng ${title} · `, isNewScholarship);
  });

  forEachRow("campuses", (draft, values) => {
    const { campuses } = draft.university;
    const name = String(values.name);
    let campus = campuses.find((c) => normalizeSearch(c.name) === normalizeSearch(name));
    const isNewCampus = !campus;
    if (!campus) {
      campus = { name, address: "", majors_note: "" };
      campuses.push(campus);
      draft.changes.push(`Thêm cơ sở: ${name}`);
    }
    assign(draft, "campuses", campus as unknown as Record<string, unknown>, values, `Cơ sở ${name} · `, isNewCampus);
  });

  return { drafts: [...drafts.values()].filter((d) => d.isNew || d.changes.length > 0), errors };
}
