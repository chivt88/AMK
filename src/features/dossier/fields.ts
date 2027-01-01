/**
 * Danh sách thông tin và loại giấy tờ, lấy theo các mẫu đăng ký của trường Hàn đang dùng.
 * Form, kiểm tra ở máy chủ và trang quản trị cùng đọc file này: thêm trường thì chỉ sửa ở đây.
 */

export type FieldKind =
  | "text"
  | "latinName" // tự viết hoa, bỏ dấu như trên hộ chiếu
  | "code" // tự viết hoa, chỉ chữ và số
  | "phone"
  | "email"
  | "date" // năm-tháng-ngày
  | "month" // năm-tháng
  | "gpa"
  | "select"
  | "textarea";

export interface FormField {
  name: string;
  label: string;
  kind: FieldKind;
  hint?: string;
  placeholder?: string;
  options?: readonly string[];
  required?: boolean;
  /** Số cột chiếm trên lưới 12 cột ở màn hình lớn, theo độ dài nội dung cần điền. */
  cols: number;
  /** Ô ngắn: trên điện thoại xếp 2 ô một dòng. */
  half?: boolean;
}

export interface FieldGroup {
  title: string;
  note?: string;
  fields: FormField[];
}

const YES_NO = ["Không", "Có"] as const;

export const FIELD_GROUPS: FieldGroup[] = [
  {
    title: "Thông tin cơ bản",
    fields: [
      {
        name: "full_name", cols: 5,
        label: "Họ và tên (như trên hộ chiếu)",
        kind: "latinName",
        required: true,
        placeholder: "NGUYEN VAN AN",
        hint: "Tự viết hoa và bỏ dấu",
      },
      {
        name: "phone", cols: 4,
        label: "Số điện thoại",
        kind: "phone",
        required: true,
        placeholder: "0912345678",
        hint: "Số Việt Nam hoặc Hàn Quốc bạn đang dùng",
      },
      {
        name: "passport_no", cols: 3, half: true,
        label: "Số hộ chiếu",
        kind: "code",
        required: true,
        placeholder: "C1234567",
        hint: "Ở góc trên bên phải trang có ảnh",
      },
      { name: "birth_date", cols: 3, half: true, label: "Ngày sinh", kind: "date", required: true },
      { name: "gender", cols: 2, half: true, label: "Giới tính", kind: "select", options: ["Nam", "Nữ"] },
      { name: "marital_status", cols: 3, half: true, label: "Tình trạng hôn nhân", kind: "select", options: ["Độc thân", "Đã kết hôn", "Đã ly hôn"] },
      { name: "name_ko", cols: 4, label: "Tên tiếng Hàn", kind: "text", placeholder: "응우옌 반 안", hint: "Không có thì bỏ trống" },
      { name: "email", cols: 5, label: "Email", kind: "email", placeholder: "name@gmail.com" },
      { name: "messenger", cols: 4, label: "Zalo / KakaoTalk ID", kind: "text", placeholder: "Kakao: annguyen" },
      { name: "national_id", cols: 3, label: "Số CCCD", kind: "code", placeholder: "012345678901" },
    ],
  },
  {
    title: "Hộ chiếu và địa chỉ",
    fields: [
      { name: "passport_issue_date", cols: 3, half: true, label: "Ngày cấp hộ chiếu", kind: "date" },
      { name: "passport_expiry_date", cols: 3, half: true, label: "Ngày hết hạn hộ chiếu", kind: "date", hint: "Nên còn hạn trên 6 tháng" },
      { name: "birth_place", cols: 6, label: "Nơi sinh (tỉnh/thành)", kind: "text", placeholder: "Nghe An Province" },
      {
        name: "address_vn", cols: 12,
        label: "Địa chỉ thường trú ở Việt Nam",
        kind: "text",
       
        placeholder: "123 Le Loi Street, Vinh Hung Ward, Nghe An Province",
        hint: "Ghi theo CT07",
      },
    ],
  },
  {
    title: "Học vấn và ngoại ngữ",
    fields: [
      { name: "high_school", cols: 6, label: "Trường THPT", kind: "text", placeholder: "Dong Hoi High School" },
      { name: "high_school_graduation", cols: 3, half: true, label: "Tốt nghiệp THPT ", kind: "month" },
      { name: "high_school_gpa", cols: 3, half: true, label: "Điểm TB THPT (thang 10)", kind: "gpa", placeholder: "7.3" },
      { name: "university", cols: 6, label: "Trường CĐ/ĐH (nếu có)", kind: "text", placeholder: "Vinh University" },
      { name: "university_graduation", cols: 3, half: true, label: "Tốt nghiệp CĐ/ĐH ", kind: "month" },
      { name: "university_gpa", cols: 3, half: true, label: "Điểm CĐ/ĐH", kind: "text", placeholder: "2.9/4 or 7.3/10" },
      { name: "language_certificate", cols: 3, half: true, label: "Chứng chỉ ngoại ngữ", kind: "select", options: ["Chưa có", "TOPIK", "IELTS", "TOEFL", "Khác"] },
      { name: "language_score", cols: 6, half: true, label: "Cấp độ / điểm", kind: "text", placeholder: "TOPIK 3 or IELTS 6.0" },
      { name: "language_date", cols: 3, label: "Ngày đạt chứng chỉ", kind: "date" },
    ],
  },
  {
    title: "Nguyện vọng du học",
    fields: [
      {
        name: "program", cols: 4,
        label: "Hệ muốn học",
        kind: "select",
        options: ["D4-1 (học tiếng)", "D2 (đại học/cao đẳng)", "D2 (thạc sĩ/tiến sĩ)", "D4-6 (nghề)", "Chưa rõ, cần tư vấn"],
      },
      { name: "school_wish", cols: 4, label: "Trường mong muốn", kind: "text", placeholder: "Woosong University" },
      { name: "major_wish", cols: 4, label: "Ngành mong muốn", kind: "text", placeholder: "Business Administration" },
      { name: "intake", cols: 3, half: true, label: "Kỳ nhập học ", kind: "month" },
      { name: "dormitory", cols: 3, half: true, label: "Đăng ký ký túc xá", kind: "select", options: YES_NO },
      { name: "study_center", cols: 6, label: "Trung tâm du học đang theo (nếu có)", kind: "text", placeholder: "ABC Study Abroad Center" },
    ],
  },
  {
    title: "Gia đình / người bảo lãnh",
    fields: [
      { name: "father_name", cols: 5, label: "Họ tên bố", kind: "text", placeholder: "NGUYEN VAN BINH" },
      { name: "father_phone", cols: 3, half: true, label: "Số điện thoại bố", kind: "phone", placeholder: "0912345678" },
      { name: "father_job", cols: 4, half: true, label: "Nghề nghiệp bố", kind: "text", placeholder: "FARMER" },
      { name: "mother_name", cols: 5, label: "Họ tên mẹ", kind: "text", placeholder: "TRAN THI LAN" },
      { name: "mother_phone", cols: 3, half: true, label: "Số điện thoại mẹ", kind: "phone", placeholder: "0987654321" },
      { name: "mother_job", cols: 4, half: true, label: "Nghề nghiệp mẹ", kind: "text", placeholder: "TEACHER" },
    ],
  },
  {
    title: "Nếu đang ở Hàn Quốc",
    note: "Bỏ qua nếu bạn đang ở Việt Nam.",
    fields: [
      { name: "address_kr", cols: 12, label: "Địa chỉ tại Hàn Quốc", kind: "text", placeholder: "대전광역시 동구 동대전로 171" },
      { name: "arc_no", cols: 5, label: "Số đăng ký người nước ngoài (ARC)", kind: "text", placeholder: "000000-0000000" },
      { name: "visa_type", cols: 3, half: true, label: "Loại visa hiện tại", kind: "select", options: ["D4-1", "D2", "D4-6", "Khác"] },
      { name: "visa_expiry_date", cols: 4, half: true, label: "Ngày hết hạn visa", kind: "date" },
      { name: "korean_school", cols: 7, label: "Trường đang học tiếng", kind: "text", placeholder: "Woosong University" },
      { name: "korean_class", cols: 5, label: "Lớp / số giờ đã học", kind: "text", placeholder: "Class 2B, 400 hours" },
    ],
  },
  {
    title: "Thông tin thêm",
    fields: [
      { name: "korea_history", cols: 6, label: "Đã từng đến Hàn Quốc (5 năm gần đây)", kind: "textarea", placeholder: "Language study, 2024-03-01 to 2024-09-01" },
      { name: "travel_history", cols: 6, label: "Đã đến nước khác (5 năm gần đây)", kind: "textarea", placeholder: "Japan, tourism, 2023-05-01 to 2023-05-10" },
      { name: "study_plan", cols: 6, label: "Kế hoạch học tập", kind: "textarea", placeholder: "Study Korean for one year, then apply for a Business degree", hint: "Có file riêng thì tải lên ở phần giấy tờ" },
      { name: "note", cols: 6, label: "Ghi chú cho AMK", kind: "textarea", placeholder: "I want to start in the September intake" },
    ],
  },
];

export const ALL_FIELDS: FormField[] = FIELD_GROUPS.flatMap((g) => g.fields);

export interface DocumentType {
  code: string;
  label: string;
  hint: string;
}

export const DOCUMENT_TYPES: DocumentType[] = [
  { code: "portrait", label: "Ảnh thẻ", hint: "3.5×4.5 cm, nền trắng, mới chụp" },
  { code: "passport", label: "Hộ chiếu", hint: "Trang ảnh, đủ 4 góc" },
  { code: "birth_certificate", label: "Giấy khai sinh", hint: "Nên là bản công chứng" },
  { code: "id_student", label: "CCCD học sinh", hint: "Cả mặt trước và mặt sau" },
  { code: "id_father", label: "CCCD của bố", hint: "Cả mặt trước và mặt sau" },
  { code: "id_mother", label: "CCCD của mẹ", hint: "Cả mặt trước và mặt sau" },
  { code: "residence_ct07", label: "Xác nhận thông tin cư trú (CT07)", hint: "Xin tại Công an xã/phường" },
  { code: "diploma", label: "Bằng tốt nghiệp THPT", hint: "Hoặc giấy tốt nghiệp tạm thời" },
  { code: "transcript", label: "Học bạ / Bảng điểm THPT", hint: "Đủ tất cả các trang" },
  { code: "attendance", label: "Bảng điểm & chứng nhận chuyên cần trường tiếng", hint: "Do trường tiếng cấp" },
  { code: "korean_completion", label: "Giấy xác nhận đang theo học & hoàn thành khóa tiếng Hàn", hint: "Do trường tiếng cấp" },
  { code: "study_plan", label: "Kế hoạch học tập", hint: "Bản viết hoặc đánh máy" },
  { code: "application_form", label: "Application form", hint: "Theo mẫu của trường" },
  { code: "finance", label: "Giấy tờ chứng minh tài chính", hint: "Sổ tiết kiệm, số dư, thu nhập" },
  { code: "language", label: "Chứng chỉ TOPIK / IELTS", hint: "Nếu có" },
  { code: "arc", label: "Thẻ cư trú ARC", hint: "Hai mặt" },
  { code: "lease_kr", label: "Hợp đồng thuê nhà tại Hàn Quốc", hint: "Đủ trang có chữ ký" },
  { code: "other", label: "Giấy tờ khác", hint: "" },
];

export const CAPTURE_TYPES = [
  { value: "photo", label: "Ảnh chụp" },
  { value: "scan", label: "Bản scan" },
  { value: "digital", label: "File mềm" },
] as const;

export type CaptureType = (typeof CAPTURE_TYPES)[number]["value"];

export const DOSSIER_BUCKET = "dossiers";
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const MAX_FILES = 40;

/** Đuôi file được nhận và kiểu nội dung tương ứng (trình duyệt thường không nhận ra HEIC). */
export const FILE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  heif: "image/heif",
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

export function fileExtension(name: string): string {
  return name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "";
}
