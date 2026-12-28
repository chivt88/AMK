export const REGION_OPTIONS = {
  seoul_metro: "Seoul & Vùng thủ đô",
  chungcheong: "Miền Trung (Daejeon / Chungcheong)",
  gyeongsang: "Miền Nam (Daegu / Busan)",
  jeolla: "Jeolla (Gwangju / Jeonju)",
  gangwon: "Gangwon",
} as const;

export const TIER_OPTIONS = {
  top_1: "Top 1%",
  top_2: "Top 2%",
  top_3_restricted: "Top 3 (hạn chế visa)",
} as const;

export const TRACK_OPTIONS = {
  "D4-1": "Hệ tiếng Hàn (D4-1)",
  "D-2": "Đại học / Sau ĐH (D-2)",
  "D4-6": "Đào tạo nghề (D4-6)",
} as const;

/** Giá trị là chuỗi ghép để dùng được trong ô chọn; "" = chưa rõ. */
export const LANGUAGE_OPTIONS = {
  ko: "Tiếng Hàn",
  en: "Tiếng Anh",
  "ko,en": "Tiếng Hàn + Tiếng Anh",
} as const;

export const INTAKE_STATUS_OPTIONS = {
  true: "Đang nhận hồ sơ",
  false: "Đã đóng",
} as const;

/** Số kỳ học trong một năm của từng hệ, dùng để tính học phí năm. */
export const TERMS_PER_YEAR: Record<string, number> = { "D4-1": 4, "D-2": 2, "D4-6": 2 };

export const joinLanguages = (languages: string[] | null) =>
  languages ? ["ko", "en"].filter((l) => languages.includes(l)).join(",") : "";

export const splitLanguages = (value: string) => (value ? value.split(",") : null);
