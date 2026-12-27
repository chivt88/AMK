import type { Campus, Intake, Program, ProgramMajor, Scholarship, University } from "./types";

type CampusLife = University["campus_life"];

/** Một dòng trường kèm các bảng con, đúng hình dạng câu select trong queries.ts trả về. */
export type UniversityRow = Omit<University, "campus_life" | "programs"> &
  Omit<CampusLife, "test_fields"> & {
    campuses: Campus[];
    programs: (Omit<Program, "majors"> & {
      program_majors: (Omit<ProgramMajor, "name_vi"> & { majors: { name_vi: string } })[];
    })[];
    intakes: Intake[];
    scholarships: Scholarship[];
  };

const TRACK_ORDER = ["D4-1", "D-2", "D4-6"];

const byTrack = (a: { track_code: string }, b: { track_code: string }) =>
  TRACK_ORDER.indexOf(a.track_code) - TRACK_ORDER.indexOf(b.track_code);

export function toUniversity(row: UniversityRow): University {
  const {
    nearest_subway,
    dormitory_available,
    dormitory_mandatory_first_term,
    avg_off_campus_rent_krw_per_month,
    avg_living_cost_krw_per_month,
    part_time_notes,
    programs,
    intakes,
    ...rest
  } = row;

  return {
    ...rest,
    campus_life: {
      nearest_subway,
      dormitory_available,
      dormitory_mandatory_first_term,
      avg_off_campus_rent_krw_per_month,
      avg_living_cost_krw_per_month,
      part_time_notes,
      test_fields: rest.test_fields,
    },
    programs: programs
      .map(({ program_majors, ...program }) => ({
        ...program,
        majors: program_majors
          .map(({ majors, ...link }) => ({ ...link, name_vi: majors.name_vi }))
          .sort((a, b) => a.name_vi.localeCompare(b.name_vi, "vi")),
      }))
      .sort((a, b) => byTrack(a, b) || a.code.localeCompare(b.code)),
    intakes: [...intakes].sort((a, b) => byTrack(a, b) || a.intake_term.localeCompare(b.intake_term)),
  };
}
