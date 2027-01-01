import { z } from "zod";
import {
  ALL_FIELDS,
  CAPTURE_TYPES,
  DOCUMENT_TYPES,
  FILE_TYPES,
  MAX_FILES,
  MAX_FILE_BYTES,
  fileExtension,
  type FormField,
} from "./fields";
import { isRealDate, isRealMonth, toCode, toLatinName, toPhone } from "./format";

const PATTERNS: Partial<Record<FormField["kind"], { test: (v: string) => boolean; message: string }>> = {
  phone: { test: (v) => /^\+?\d{9,15}$/.test(v), message: "cần 9–15 chữ số" },
  email: { test: (v) => z.email().safeParse(v).success, message: "chưa đúng dạng email" },
  date: { test: isRealDate, message: "cần đúng dạng năm-tháng-ngày, ví dụ 2007-01-25" },
  month: { test: isRealMonth, message: "cần đúng dạng năm-tháng, ví dụ 2025-06" },
  gpa: { test: (v) => /^\d{1,2}([.,]\d{1,2})?$/.test(v) && Number(v.replace(",", ".")) <= 10, message: "là số từ 0 đến 10" },
};

function clean(field: FormField, value: string): string {
  if (field.kind === "latinName") return toLatinName(value).trim();
  if (field.kind === "code") return toCode(value);
  if (field.kind === "phone") return toPhone(value);
  return value.trim();
}

/** Trả về lỗi của một ô, hoặc null nếu hợp lệ. */
export function fieldError(field: FormField, raw: string): string | null {
  const value = clean(field, raw);
  if (!value) return field.required ? `Hãy nhập ${field.label.toLowerCase()}` : null;
  if (value.length > (field.kind === "textarea" ? 3000 : 200)) return `${field.label}: dài quá`;
  if (field.name === "passport_no" && !/^[A-Z0-9]{6,12}$/.test(value)) return "Số hộ chiếu gồm 6–12 chữ và số, ví dụ C1234567";
  if (field.options && !field.options.includes(value)) return `${field.label}: hãy chọn trong danh sách`;
  const pattern = PATTERNS[field.kind];
  return pattern && !pattern.test(value) ? `${field.label} ${pattern.message}` : null;
}

export function parseDetails(input: Record<string, string>): { data: Record<string, string>; errors: Record<string, string> } {
  const data: Record<string, string> = {};
  const errors: Record<string, string> = {};
  for (const field of ALL_FIELDS) {
    const raw = input[field.name] ?? "";
    const error = fieldError(field, raw);
    if (error) errors[field.name] = error;
    const value = clean(field, raw);
    if (value) data[field.name] = value;
  }
  return { data, errors };
}

const fileMeta = z.object({
  doc_type: z.enum(DOCUMENT_TYPES.map((d) => d.code) as [string, ...string[]]),
  capture_type: z.enum(CAPTURE_TYPES.map((c) => c.value)),
  is_notarized: z.boolean(),
  original_name: z
    .string()
    .min(1)
    .max(200)
    .refine((name) => fileExtension(name) in FILE_TYPES, "Định dạng file không được hỗ trợ"),
  size_bytes: z.number().int().positive().max(MAX_FILE_BYTES),
});

export const submissionInput = z.object({
  details: z.record(z.string(), z.string().max(3000)),
  files: z.array(fileMeta).max(MAX_FILES),
  kept_file_ids: z.array(z.number().int().positive()).max(MAX_FILES).optional(),
  consent: z.literal(true),
  edit_token: z.string().max(500).optional(), // có khi sửa hồ sơ cũ hoặc gửi lại sau lỗi
  website: z.string().max(0), // ô bẫy bot: người thật không thấy nên luôn rỗng
});

export type SubmissionInput = z.input<typeof submissionInput>;

/** Bốn ô dùng để nhận ra hồ sơ đã gửi. */
export const identityInput = z.object({
  full_name: z.string().max(200),
  birth_date: z.string().max(20),
  passport_no: z.string().max(50),
  phone: z.string().max(50),
});

export type Identity = z.infer<typeof identityInput>;

export const answerInput = z.object({ token: z.string().max(500), answer: z.string().max(200) });
