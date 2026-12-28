import { INTAKE_STATUS_OPTIONS, LANGUAGE_OPTIONS, REGION_OPTIONS, TIER_OPTIONS, TRACK_OPTIONS } from "../options";

export type ColumnKind = "text" | "list" | "int" | "decimal" | "date" | "month" | "enum" | "flag" | "languages";

export interface Column {
  key: string;
  header: string;
  kind: ColumnKind;
  width?: number;
  required?: boolean;
  /** Các lựa chọn hiện trong ô xổ xuống của Excel: giá trị lưu → chữ hiển thị */
  options?: Record<string, string>;
}

const YES_NO = { true: "Có", false: "Không" };

/** Cột dùng để biết dòng này thuộc trường nào, có ở mọi sheet. */
export const SCHOOL_COLUMN: Column = { key: "school", header: "Trường", kind: "text", width: 32, required: true };
const TRACK: Column = { key: "track_code", header: "Hệ đào tạo", kind: "enum", options: TRACK_OPTIONS, width: 26, required: true };
const SOURCE: Column = { key: "source_url", header: "Nguồn (link)", kind: "text", width: 30 };

export const SHEETS = {
  universities: {
    name: "Trường",
    columns: [
      SCHOOL_COLUMN,
      { key: "name_en", header: "Tên tiếng Anh", kind: "text", width: 30, required: true },
      { key: "name_ko", header: "Tên tiếng Hàn", kind: "text", width: 18 },
      { key: "city", header: "Thành phố", kind: "text", width: 16, required: true },
      { key: "region", header: "Khu vực", kind: "enum", options: REGION_OPTIONS, width: 32, required: true },
      { key: "visa_tier", header: "Diện visa", kind: "enum", options: TIER_OPTIONS, width: 20 },
      { key: "is_direct_partner", header: "Đối tác AMK", kind: "flag", options: YES_NO, width: 13 },
      { key: "website_url", header: "Website", kind: "text", width: 28 },
      { key: "admissions_url", header: "Trang tuyển sinh", kind: "text", width: 28 },
      { key: "summary_vi", header: "Giới thiệu ngắn", kind: "text", width: 50 },
      { key: "fit_for", header: "Hợp với (cách nhau bằng dấu ;)", kind: "list", width: 40 },
      { key: "not_fit_for", header: "Chưa hợp với (cách nhau bằng dấu ;)", kind: "list", width: 40 },
      { key: "dormitory_available", header: "Có KTX", kind: "flag", options: YES_NO, width: 10 },
      { key: "dormitory_mandatory_first_term", header: "Bắt buộc KTX kỳ đầu", kind: "flag", options: YES_NO, width: 20 },
      { key: "nearest_subway", header: "Ga tàu gần nhất", kind: "text", width: 24 },
      { key: "avg_off_campus_rent_krw_per_month", header: "Thuê trọ 1 tháng (KRW)", kind: "int", width: 22 },
      { key: "avg_living_cost_krw_per_month", header: "Sinh hoạt phí 1 tháng (KRW)", kind: "int", width: 26 },
      { key: "part_time_notes", header: "Làm thêm", kind: "text", width: 36 },
      { key: "sort_order", header: "Thứ tự hiển thị", kind: "int", width: 15 },
      SOURCE,
      { key: "verified_at", header: "Ngày kiểm tra số liệu", kind: "date", width: 20 },
    ],
  },
  programs: {
    name: "Chương trình",
    columns: [
      SCHOOL_COLUMN,
      TRACK,
      { key: "name_vi", header: "Tên chương trình", kind: "text", width: 44 },
      { key: "teaching_languages", header: "Dạy bằng", kind: "languages", options: LANGUAGE_OPTIONS, width: 24 },
      { key: "tuition_per_term_krw", header: "Học phí 1 kỳ (KRW)", kind: "int", width: 19 },
      { key: "tuition_per_year_krw", header: "Học phí 1 năm (KRW)", kind: "int", width: 20 },
      { key: "estimated_first_year_vnd", header: "Tổng chi phí năm đầu (VND)", kind: "int", width: 26 },
      { key: "min_topik", header: "TOPIK tối thiểu (0 = không yêu cầu)", kind: "int", width: 32 },
      { key: "min_gpa", header: "GPA tối thiểu", kind: "decimal", width: 14 },
      { key: "max_gap_years", header: "Số năm trống tối đa", kind: "int", width: 19 },
      { key: "duration_months", header: "Thời gian học (tháng)", kind: "int", width: 20 },
      { key: "application_fee_krw", header: "Phí hồ sơ (KRW)", kind: "int", width: 16 },
      { key: "admission_fee_krw", header: "Phí nhập học (KRW)", kind: "int", width: 18 },
      { key: "dorm_fee_6m_krw", header: "KTX 6 tháng (KRW)", kind: "int", width: 18 },
      { key: "insurance_per_year_krw", header: "Bảo hiểm 1 năm (KRW)", kind: "int", width: 21 },
      SOURCE,
    ],
  },
  majors: {
    name: "Ngành học",
    columns: [
      SCHOOL_COLUMN,
      TRACK,
      { key: "program", header: "Tên chương trình (nếu hệ có nhiều chương trình)", kind: "text", width: 44 },
      { key: "name_vi", header: "Tên ngành", kind: "text", width: 34, required: true },
      { key: "languages", header: "Dạy bằng", kind: "languages", options: LANGUAGE_OPTIONS, width: 24 },
      { key: "min_ielts", header: "IELTS từ", kind: "decimal", width: 10 },
    ],
  },
  intakes: {
    name: "Kỳ nhập học",
    columns: [
      SCHOOL_COLUMN,
      TRACK,
      { key: "intake_term", header: "Kỳ (tháng/năm)", kind: "month", width: 16, required: true },
      { key: "is_open", header: "Trạng thái", kind: "flag", options: INTAKE_STATUS_OPTIONS, width: 18 },
      { key: "open_date", header: "Ngày mở nhận hồ sơ", kind: "date", width: 20 },
      { key: "deadline_date", header: "Hạn nộp hồ sơ", kind: "date", width: 16 },
      { key: "enrollment_date", header: "Ngày nhập học", kind: "date", width: 16 },
    ],
  },
  scholarships: {
    name: "Học bổng",
    columns: [
      SCHOOL_COLUMN,
      TRACK,
      { key: "title_vi", header: "Tên học bổng", kind: "text", width: 36, required: true },
      { key: "discount_text", header: "Mức học bổng", kind: "text", width: 36 },
      { key: "required_topik", header: "TOPIK yêu cầu", kind: "int", width: 14 },
      { key: "conditions", header: "Điều kiện", kind: "text", width: 44 },
      { key: "deadline_date", header: "Hạn nộp", kind: "date", width: 14 },
      SOURCE,
    ],
  },
  campuses: {
    name: "Cơ sở",
    columns: [
      SCHOOL_COLUMN,
      { key: "name", header: "Tên cơ sở", kind: "text", width: 26, required: true },
      { key: "address", header: "Địa chỉ", kind: "text", width: 50 },
      { key: "majors_note", header: "Khối ngành tại đây", kind: "text", width: 36 },
    ],
  },
} as const satisfies Record<string, { name: string; columns: readonly Column[] }>;

export type SheetKey = keyof typeof SHEETS;
export const SHEET_KEYS = Object.keys(SHEETS) as SheetKey[];

/** Một dòng Excel đã đổi sang kiểu dữ liệu của database. Ô trống thì không có khóa. */
export interface ParsedRow {
  row: number;
  values: Record<string, unknown>;
}
export type ParsedSheets = Record<SheetKey, ParsedRow[]>;
