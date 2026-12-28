import { NextResponse } from "next/server";
import { getAdminClient } from "@/features/admin/auth";
import { mergeSheets } from "@/features/admin/excel/merge";
import { buildWorkbook, readWorkbook } from "@/features/admin/excel/workbook";
import { getAdminUniversities } from "@/features/admin/queries";
import { parseUniversity } from "@/features/admin/schema";

const XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
// Vercel từ chối yêu cầu lớn hơn 4,5 MB
const MAX_BYTES = 4 * 1024 * 1024;

const refuse = (error: string, status: number) => NextResponse.json({ error }, { status });

/** Tải file mẫu trống, ?truong=<slug> một trường, ?truong=tat-ca mọi trường. */
export async function GET(request: Request) {
  if (!(await getAdminClient())) return refuse("Hãy đăng nhập lại.", 401);
  const slug = new URL(request.url).searchParams.get("truong");
  const all = slug ? await getAdminUniversities() : [];
  const universities = slug === "tat-ca" ? all : all.filter((u) => u.slug === slug);
  if (slug && universities.length === 0) return refuse("Không có trường này.", 404);

  const name = slug ? `amk-${slug === "tat-ca" ? "tat-ca-truong" : universities[0].slug}` : "amk-mau-nhap-truong";
  return new NextResponse(await buildWorkbook(universities), {
    headers: { "Content-Type": XLSX_TYPE, "Content-Disposition": `attachment; filename="${name}.xlsx"` },
  });
}

/** Đọc file Excel và trả về bản xem trước. Chưa ghi gì vào database. */
export async function POST(request: Request) {
  if (!(await getAdminClient())) return refuse("Phiên đăng nhập đã hết. Hãy đăng nhập lại.", 401);
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return refuse("Chưa chọn file.", 400);
  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    return refuse("Chỉ nhận file .xlsx. Trong Excel, chọn Lưu thành (Save As) rồi chọn Excel Workbook.", 400);
  }
  if (file.size > MAX_BYTES) return refuse("File quá 4 MB. Hãy chia thành nhiều file nhỏ hơn.", 413);

  let parsed;
  try {
    parsed = await readWorkbook(await file.arrayBuffer());
  } catch (error) {
    console.error("readWorkbook", error);
    return refuse("Không mở được file này. Có thể file bị hỏng hoặc đang đặt mật khẩu.", 422);
  }

  const { drafts, errors } = mergeSheets(parsed.sheets, await getAdminUniversities());
  return NextResponse.json({
    errors: [...parsed.errors, ...errors],
    drafts: drafts.map((d) => ({ ...d, problems: parseUniversity(d.university).errors })),
  });
}
