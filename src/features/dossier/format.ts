/** Chuẩn hóa và kiểm tra giá trị. Dùng chung cho form (khi gõ) và máy chủ (khi nhận). */

export function toLatinName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "D")
    .toUpperCase()
    .replace(/[^A-Z ]/g, "")
    .replace(/ {2,}/g, " ");
}

export const toCode = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]/g, "");

export const toPhone = (value: string) => value.replace(/[^\d+]/g, "");

/** Gõ liền "20070125" thành "2007-01-25" (hoặc "200701" thành "2007-01"). */
export function maskDate(value: string, kind: "date" | "month"): string {
  const digits = value.replace(/\D/g, "").slice(0, kind === "date" ? 8 : 6);
  const parts = [digits.slice(0, 4), digits.slice(4, 6), digits.slice(6, 8)];
  return parts.filter(Boolean).join("-");
}

export function isRealDate(value: string): boolean {
  if (!/^(19|20)\d{2}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export const isRealMonth = (value: string) => /^(19|20)\d{2}-(0[1-9]|1[0-2])$/.test(value);

// Giờ Việt Nam, dạng "2027-01-01 10:30:05"
const vnTime = (value: string | Date) => new Date(value).toLocaleString("sv-SE", { timeZone: "Asia/Ho_Chi_Minh" });

/** "2027-01-01 10:30" để hiện trên màn hình. */
export const vnDateTime = (value: string | Date) => vnTime(value).slice(0, 16);

/** "20270101-103005" để đặt trong tên file. */
export const vnStamp = (value: string | Date) => vnTime(value).replace(/[-:]/g, "").replace(" ", "-");
