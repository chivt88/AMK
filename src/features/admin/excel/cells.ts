import type { CellValue } from "exceljs";
import { isIsoDate, normalizeSearch } from "@/features/universities/utils";
import { joinLanguages, splitLanguages } from "../options";
import type { Column } from "./columns";

/** Ô Excel có thể là chữ định dạng, link hoặc công thức: lấy ra giá trị thật bên trong. */
export function plainValue(value: CellValue): string | number | boolean | Date | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "object" || value instanceof Date) return value;
  if ("richText" in value) return value.richText.map((r) => r.text).join("");
  if ("hyperlink" in value) return typeof value.text === "string" ? value.text : value.hyperlink;
  if ("result" in value) return plainValue(value.result as CellValue);
  return null;
}

const pad = (n: string | number) => String(n).padStart(2, "0");

/** Excel lưu ngày bằng số ngày tính từ 30/12/1899. Ô bị mất định dạng ngày sẽ lộ ra con số đó. */
function fromSerial(value: string | number | boolean | Date): string | number | boolean | Date {
  const isSerial = typeof value === "number" && value >= 36_526 && value < 73_051; // năm 2000–2099
  return isSerial ? new Date(Math.round(value - 25_569) * 86_400_000) : value;
}

function toDate(input: string | number | boolean | Date): string | null {
  const value = fromSerial(input);
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  const text = String(value).trim();
  const vi = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(text);
  const iso = vi ? `${vi[3]}-${pad(vi[2])}-${pad(vi[1])}` : text;
  return isIsoDate(iso) ? iso : null;
}

function toMonth(input: string | number | boolean | Date): string | null {
  const value = fromSerial(input);
  // Excel hay tự đổi "03/2027" thành ngày 01/03/2027
  if (value instanceof Date) return value.toISOString().slice(0, 7);
  const text = String(value).trim();
  const vi = /^(?:kỳ\s*)?(\d{1,2})[/.-](\d{4})$/i.exec(text);
  const iso = vi ? `${vi[2]}-${pad(vi[1])}` : text;
  return /^20\d{2}-(0[1-9]|1[0-2])$/.test(iso) ? iso : null;
}

function toNumber(value: string | number | boolean | Date, decimal: boolean): number | null {
  if (typeof value === "number") return decimal ? Math.round(value * 10) / 10 : Math.round(value);
  const text = String(value).replace(/krw|vnd|won|₩|đ/gi, "").replace(/\s/g, "");
  if (decimal) return /^\d+([.,]\d+)?$/.test(text) ? Number(text.replace(",", ".")) : null;
  return /^\d{1,3}([.,]\d{3})+$|^\d+$/.test(text) ? Number(text.replace(/[.,]/g, "")) : null;
}

function toOption(value: string | number | boolean | Date, options: Record<string, string>): string | null {
  const text = normalizeSearch(String(value));
  const found = Object.entries(options).find(([key, label]) => normalizeSearch(label) === text || normalizeSearch(key) === text);
  return found ? found[0] : null;
}

/** Đổi một ô có dữ liệu sang giá trị lưu trong database, hoặc trả về lời báo lỗi. */
export function parseCell(column: Column, value: string | number | boolean | Date): { value: unknown } | { error: string } {
  const bad = (hint: string) => ({ error: `Cột "${column.header}": "${value instanceof Date ? value.toLocaleDateString("vi-VN") : value}" không hợp lệ. ${hint}` });
  const optionHint = `Chọn một trong: ${Object.values(column.options ?? {}).join(", ")}`;

  switch (column.kind) {
    case "text":
      return { value: value instanceof Date ? value.toLocaleDateString("vi-VN") : String(value).trim() };
    case "list":
      return { value: String(value).split(/[;\n]/).map((s) => s.trim()).filter(Boolean) };
    case "int":
    case "decimal": {
      const n = toNumber(value, column.kind === "decimal");
      return n === null ? bad("Chỉ nhập số") : { value: n };
    }
    case "date": {
      const d = toDate(value);
      return d ? { value: d } : bad("Nhập theo dạng ngày/tháng/năm, vd. 15/01/2027");
    }
    case "month": {
      const m = toMonth(value);
      return m ? { value: m } : bad("Nhập theo dạng tháng/năm, vd. 03/2027");
    }
    case "enum": {
      const o = toOption(value, column.options ?? {});
      return o ? { value: o } : bad(optionHint);
    }
    case "flag": {
      const o = toOption(value, column.options ?? {});
      return o ? { value: o === "true" } : bad(optionHint);
    }
    case "languages": {
      const o = toOption(value, column.options ?? {});
      return o ? { value: splitLanguages(o) } : bad(optionHint);
    }
  }
}

/** Chiều ngược lại: giá trị trong database thành ô Excel. */
export function formatCell(column: Column, value: unknown): string | number | Date | null {
  if (value === null || value === undefined || value === "") return null;
  switch (column.kind) {
    case "list":
      return (value as string[]).join("; ") || null;
    case "date":
      return isIsoDate(String(value)) ? new Date(`${value}T00:00:00Z`) : null;
    case "month":
      return String(value).split("-").reverse().join("/");
    case "languages":
      return column.options?.[joinLanguages(value as string[])] ?? null;
    case "enum":
    case "flag":
      return column.options?.[String(value)] ?? null;
    case "int":
    case "decimal":
      return Number(value);
    default:
      return String(value);
  }
}
