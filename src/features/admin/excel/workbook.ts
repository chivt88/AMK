import "server-only";
import ExcelJS from "exceljs";
import { normalizeSearch } from "@/features/universities/utils";
import type { AdminUniversity } from "../types";
import { formatCell, parseCell, plainValue } from "./cells";
import { SHEET_KEYS, SHEETS, type Column, type ParsedSheets, type SheetKey } from "./columns";

const MAX_ROWS = 5000;
const GUIDE = [
  ["Hướng dẫn điền file dữ liệu trường AMK"],
  [],
  ["1. Mỗi sheet là một loại thông tin. Bạn chỉ cần điền sheet nào có thông tin mới, các sheet khác để trống."],
  ["2. Cột \"Trường\" ghi tên tiếng Việt của trường, giống hệt nhau ở mọi sheet. Vd. Đại học Hanyang"],
  ["3. Tên trường đã có trên web thì hệ thống CẬP NHẬT trường đó. Tên chưa có thì hệ thống THÊM trường mới."],
  ["4. Trường mới phải có dòng ở sheet \"Trường\", đủ các cột có dấu *."],
  ["5. Ô để trống = giữ nguyên thông tin cũ. File này không xóa được dữ liệu; muốn xóa thì mở trường đó trên trang quản trị."],
  ["6. Ô có mũi tên xổ xuống thì chọn trong danh sách. Ngày ghi dạng 15/01/2027, kỳ nhập học ghi dạng 03/2027."],
  ["7. Đừng đổi tên sheet và tên cột. Đổi thứ tự cột thì không sao."],
  ["8. Tải file lên xong, hệ thống cho xem trước mọi thay đổi. Chỉ khi bạn bấm Lưu thì web mới đổi."],
];

type Row = Record<string, unknown>;

function exportRows(universities: AdminUniversity[]): Record<SheetKey, Row[]> {
  const each = (pick: (u: AdminUniversity) => object[]) =>
    universities.flatMap((u) => pick(u).map((row) => ({ ...row, school: u.name_vi }) as Row));
  return {
    universities: each((u) => [{ ...u, ...u.campus_life }]),
    programs: each((u) => u.programs),
    majors: each((u) =>
      u.programs.flatMap((p) => p.majors.map((m) => ({ ...m, track_code: p.track_code, program: p.name_vi }))),
    ),
    intakes: each((u) => u.intakes),
    scholarships: each((u) => u.scholarships),
    campuses: each((u) => u.campuses),
  };
}

const NUMBER_FORMATS: Partial<Record<Column["kind"], string>> = {
  int: "#,##0",
  decimal: "0.0",
  date: "dd/mm/yyyy",
  month: "@",
};

/** Tạo file mẫu. Có danh sách trường thì điền sẵn dữ liệu hiện tại. */
export async function buildWorkbook(universities: AdminUniversity[]): Promise<ArrayBuffer> {
  const workbook = new ExcelJS.Workbook();
  const guide = workbook.addWorksheet("Hướng dẫn");
  guide.addRows(GUIDE);
  guide.getColumn(1).width = 120;
  guide.getColumn(1).alignment = { wrapText: true, vertical: "top" };
  guide.getRow(1).font = { bold: true, size: 14 };

  const lists = workbook.addWorksheet("Danh sách", { state: "hidden" });
  const data = exportRows(universities);
  let listColumn = 0;

  for (const key of SHEET_KEYS) {
    const { name } = SHEETS[key];
    const columns: readonly Column[] = SHEETS[key].columns;
    const sheet = workbook.addWorksheet(name, { views: [{ state: "frozen", xSplit: 1, ySplit: 1 }] });
    sheet.columns = columns.map((c) => ({
      header: c.required ? `${c.header} *` : c.header,
      key: c.key,
      width: c.width ?? 18,
      style: { numFmt: NUMBER_FORMATS[c.kind], alignment: { vertical: "top", wrapText: true } },
    }));
    const header = sheet.getRow(1);
    header.font = { bold: true, color: { argb: "FFFFFFFF" } };
    header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFB42625" } };

    for (const row of data[key]) {
      sheet.addRow(Object.fromEntries(columns.map((c) => [c.key, formatCell(c, row[c.key])])));
    }

    columns.forEach((c, i) => {
      if (!c.options) return;
      // Danh sách để ở sheet ẩn vì Excel giới hạn 255 ký tự khi ghi thẳng, và nhãn có thể chứa dấu phẩy
      listColumn += 1;
      const labels = Object.values(c.options);
      labels.forEach((label, r) => {
        lists.getCell(r + 1, listColumn).value = label;
      });
      const letter = lists.getColumn(listColumn).letter;
      const formula = `'Danh sách'!$${letter}$1:$${letter}$${labels.length}`;
      const last = Math.max(300, data[key].length + 100);
      for (let r = 2; r <= last; r += 1) {
        sheet.getCell(r, i + 1).dataValidation = {
          type: "list",
          allowBlank: true,
          formulae: [formula],
          showErrorMessage: true,
          errorTitle: "Giá trị không hợp lệ",
          error: "Hãy chọn trong danh sách.",
        };
      }
    });
  }
  return (await workbook.xlsx.writeBuffer()) as ArrayBuffer;
}

/** Đọc file người dùng tải lên. Mọi ô sai được gom vào errors kèm vị trí để họ sửa một lần. */
export async function readWorkbook(file: ArrayBuffer): Promise<{ sheets: ParsedSheets; errors: string[] }> {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(file);

  const errors: string[] = [];
  const sheets = Object.fromEntries(SHEET_KEYS.map((k) => [k, []])) as unknown as ParsedSheets;
  const found = SHEET_KEYS.map((key) => ({
    key,
    sheet: workbook.worksheets.find((w) => normalizeSearch(w.name) === normalizeSearch(SHEETS[key].name)),
  }));
  if (found.every((f) => !f.sheet)) {
    return { sheets, errors: ["File này không đúng mẫu. Hãy tải file mẫu ở trên, điền vào đó rồi tải lên lại."] };
  }

  for (const { key, sheet } of found) {
    if (!sheet) continue;
    const { name } = SHEETS[key];
    const columns: readonly Column[] = SHEETS[key].columns;
    if (sheet.rowCount > MAX_ROWS) {
      errors.push(`Sheet "${name}" có quá ${MAX_ROWS} dòng`);
      continue;
    }

    const byIndex = new Map<number, Column>();
    sheet.getRow(1).eachCell((cell, index) => {
      const header = normalizeSearch(String(plainValue(cell.value) ?? ""));
      const column = columns.find((c) => normalizeSearch(c.header) === header);
      if (column) byIndex.set(index, column);
    });
    const missing = columns.filter((c) => c.required && ![...byIndex.values()].includes(c));
    if (missing.length > 0) {
      errors.push(`Sheet "${name}" thiếu cột: ${missing.map((c) => c.header).join(", ")}`);
      continue;
    }

    sheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return;
      const values: Record<string, unknown> = {};
      let hasError = false;
      for (const [index, column] of byIndex) {
        const value = plainValue(row.getCell(index).value);
        if (value === null || (typeof value === "string" && !value.trim())) continue;
        const parsed = parseCell(column, value);
        if ("error" in parsed) {
          errors.push(`Sheet "${name}", dòng ${rowNumber}. ${parsed.error}`);
          hasError = true;
        } else {
          values[column.key] = parsed.value;
        }
      }
      if (hasError || Object.keys(values).length === 0) return;
      if (!values.school) {
        errors.push(`Sheet "${name}", dòng ${rowNumber}. Thiếu tên trường`);
        return;
      }
      sheets[key].push({ row: rowNumber, values });
    });
  }
  return { sheets, errors };
}
