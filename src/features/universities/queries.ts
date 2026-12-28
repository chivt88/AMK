import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { toUniversity, type UniversityRow } from "./mappers";
import type { FaqItem, TrackInfo, University } from "./types";

/** Sửa dữ liệu trên Supabase thì web cập nhật sau tối đa ngần này giây. */
const REVALIDATE_SECONDS = 300;

/** Trang quản trị gọi revalidateTag với nhãn này để web cập nhật ngay sau khi lưu. */
export const UNIVERSITIES_TAG = "universities";

export const UNIVERSITY_SELECT = `
  slug, country_code, name_vi, name_ko, name_en, region, city, visa_tier, is_direct_partner,
  website_url, admissions_url, summary_vi, fit_for, not_fit_for, nearest_subway, dormitory_available,
  dormitory_mandatory_first_term, avg_off_campus_rent_krw_per_month, avg_living_cost_krw_per_month,
  part_time_notes, test_fields, source_url, verified_at,
  campuses (name, address, majors_note),
  programs (
    code, track_code, name_vi, teaching_languages, duration_months, min_gpa,
    max_gap_years, min_topik, tuition_per_term_krw, tuition_per_year_krw, application_fee_krw,
    admission_fee_krw, dorm_fee_6m_krw, insurance_per_year_krw, estimated_first_year_vnd, intake_term,
    test_fields, source_url, verified_at,
    program_majors (languages, min_ielts, majors (name_vi))
  ),
  intakes (track_code, intake_term, open_date, deadline_date, enrollment_date, is_open, test_fields),
  scholarships (title_vi, track_code, required_topik, discount_text, conditions, deadline_date, source_url)
`;

export const getUniversities = unstable_cache(
  async (): Promise<University[]> => {
    const { data, error } = await createPublicClient()
      .from("universities")
      .select(UNIVERSITY_SELECT)
      .order("sort_order").order("name_vi")
      .overrideTypes<UniversityRow[], { merge: false }>();
    if (error) throw new Error(`Không đọc được danh sách trường từ Supabase: ${error.message}`);
    return data.map(toUniversity);
  },
  ["universities"],
  { revalidate: REVALIDATE_SECONDS, tags: [UNIVERSITIES_TAG] },
);

export const getTracks = unstable_cache(
  async (): Promise<TrackInfo[]> => {
    const { data, error } = await createPublicClient()
      .from("tracks")
      .select("track_code, name_vi, target_audience, duration_text, post_study_path, risks_and_notes")
      .overrideTypes<TrackInfo[], { merge: false }>();
    if (error) throw new Error(`Không đọc được các hệ du học từ Supabase: ${error.message}`);
    const order = ["D4-1", "D-2", "D4-6"];
    return data.sort((a, b) => order.indexOf(a.track_code) - order.indexOf(b.track_code));
  },
  ["tracks"],
  { revalidate: REVALIDATE_SECONDS },
);

export const getFaqs = unstable_cache(
  async (): Promise<FaqItem[]> => {
    const { data, error } = await createPublicClient()
      .from("faqs")
      .select("slug, stage, question, short_answer, detail_answer, source_url, verified_at")
      .order("sort_order")
      .overrideTypes<FaqItem[], { merge: false }>();
    if (error) throw new Error(`Không đọc được câu hỏi thường gặp từ Supabase: ${error.message}`);
    return data;
  },
  ["faqs"],
  { revalidate: REVALIDATE_SECONDS },
);
