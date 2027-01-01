/** Logic thuần cho việc nhận ra hồ sơ đã gửi: chuẩn hóa, chọn câu hỏi xác minh, so câu trả lời. */
import { toCode, toLatinName, toPhone } from "./format";

/** +84912... và 0912... là một số (tương tự +82). Khớp với cột phone_norm trong database. */
export const normalizePhone = (value: string) => toPhone(value).replace(/^\+8[24]/, "0");

/** Thứ tự ưu tiên của câu hỏi xác minh. Cố định, không ngẫu nhiên. */
export const VERIFY_FIELDS = [
  "national_id",
  "passport_no",
  "phone",
  "mother_phone",
  "father_phone",
  "email",
  "mother_name",
] as const;

export type VerifyField = (typeof VERIFY_FIELDS)[number];

export function normalizeAnswer(field: VerifyField, value: string): string {
  if (field === "national_id" || field === "passport_no") return toCode(value);
  if (field === "email") return value.trim().toLowerCase();
  if (field === "mother_name") return toLatinName(value).trim();
  return normalizePhone(value);
}

/**
 * Chọn thông tin đã lưu mà người dùng CHƯA nhập đúng.
 * `entered` chỉ gồm các ô dùng để tra cứu, để câu hỏi không tiết lộ đoán đúng hay sai ở ô khác.
 */
export function pickQuestion(
  stored: Record<string, string>,
  entered: Partial<Record<VerifyField, string>>,
): VerifyField {
  const found = VERIFY_FIELDS.find((field) => {
    const saved = normalizeAnswer(field, stored[field] ?? "");
    return saved !== "" && saved !== normalizeAnswer(field, entered[field] ?? "");
  });
  return found ?? "passport_no";
}

export function answerMatches(field: VerifyField, stored: string, answer: string): boolean {
  const saved = normalizeAnswer(field, stored);
  return saved !== "" && saved === normalizeAnswer(field, answer);
}
