export interface Campus {
  name: string;
  address: string;
  majors_note: string;
}

export interface ProgramMajor {
  name_vi: string;
  /** "ko" = tiếng Hàn, "en" = tiếng Anh; null = chưa xác nhận ngành này dạy bằng tiếng gì */
  languages: string[] | null;
  min_ielts?: number | null;
}

export interface Program {
  /** Mã duy nhất trong một trường, vd. "d-2", "d-2-2" */
  code: string;
  track_code: string;
  name_vi: string;
  duration_months: number | null;
  min_gpa: number | null;
  max_gap_years: number | null;
  min_topik: number | null;
  tuition_per_term_krw: number | null;
  tuition_per_year_krw: number | null;
  application_fee_krw: number | null;
  admission_fee_krw: number | null;
  dorm_fee_6m_krw: number | null;
  insurance_per_year_krw: number | null;
  estimated_first_year_vnd: number | null;
  /** "ko" = tiếng Hàn, "en" = tiếng Anh */
  teaching_languages: string[];
  majors: ProgramMajor[];
  /** Bỏ trống = theo interview_required của trường */
  interview_required?: boolean | null;
  intake_term: string;
  source_url: string;
  verified_at: string;
  /** Tên các trường đang dùng số liệu test, giao diện ghi kèm "(dữ liệu test)". Có số thật thì xóa tên khỏi đây. */
  test_fields?: string[];
}

export interface Intake {
  track_code: string;
  intake_term: string;
  open_date: string | null;
  deadline_date: string | null;
  enrollment_date: string | null;
  /** true = đang nhận, false = đã đóng, null = chưa mở hoặc chưa rõ */
  is_open: boolean | null;
  test_fields?: string[];
}

export interface Scholarship {
  title_vi: string;
  track_code: string;
  required_topik: number | null;
  discount_text: string;
  conditions: string;
  deadline_date: string | null;
  source_url: string;
}

export interface University {
  slug: string;
  country_code: string;
  name_vi: string;
  name_ko: string;
  name_en: string;
  region: string;
  city: string;
  campuses: Campus[];
  visa_tier: string | null;
  is_direct_partner: boolean;
  website_url: string;
  admissions_url: string | null;
  summary_vi: string;
  fit_for: string[];
  not_fit_for: string[];
  campus_life: {
    nearest_subway: string | null;
    dormitory_available: boolean | null;
    dormitory_mandatory_first_term: boolean | null;
    avg_off_campus_rent_krw_per_month: number | null;
    avg_living_cost_krw_per_month: number | null;
    part_time_notes: string | null;
    test_fields?: string[];
  };
  programs: Program[];
  intakes: Intake[];
  scholarships: Scholarship[];
  /** Số ngày trung bình trường ra Invoice. Chưa có số liệu thì bỏ trống. */
  invoice_days?: number | null;
  /** Bắt buộc thi hoặc phỏng vấn đầu vào, áp dụng cho chương trình không ghi riêng. null = chưa rõ. */
  interview_required?: boolean | null;
  test_fields?: string[];
  source_url: string;
  verified_at: string;
}

export interface TrackInfo {
  track_code: string;
  name_vi: string;
  target_audience: string;
  duration_text: string;
  post_study_path: string;
  risks_and_notes: string;
}

export interface FaqItem {
  slug: string;
  stage: string;
  question: string;
  short_answer: string;
  detail_answer: string;
  source_url: string;
  verified_at: string;
}
