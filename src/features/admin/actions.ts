"use server";

import { revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { SITE_IMAGES_TAG } from "@/features/site-images/queries";
import { IMAGE_BUCKET, PLACEMENTS } from "@/features/site-images/types";
import { UNIVERSITIES_TAG } from "@/features/universities/queries";
import { createClient } from "@/lib/supabase/server";
import { getAdminClient, toLoginEmail } from "./auth";
import { clearEditedTestFields, slugify, toImportRow } from "./draft";
import { getAdminUniversity } from "./queries";
import { parseUniversity } from "./schema";
import type { SaveResult } from "./types";

const SESSION_EXPIRED = "Phiên đăng nhập đã hết. Hãy mở tab mới, đăng nhập lại rồi bấm Lưu lần nữa.";

type ActionResult = { ok: true } | { ok: false; error: string };
const fail = (error: string): ActionResult => ({ ok: false, error });

export async function login(_prev: string | null, form: FormData): Promise<string | null> {
  const parsed = z
    .object({ username: z.string().trim().min(1), password: z.string().min(1) })
    .safeParse({ username: form.get("username"), password: form.get("password") });
  if (!parsed.success) return "Hãy nhập tên đăng nhập và mật khẩu.";

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: toLoginEmail(parsed.data.username),
    password: parsed.data.password,
  });
  if (error) {
    if (error.status === 429) return "Bạn thử sai quá nhiều lần. Hãy đợi vài phút rồi thử lại.";
    if (error.code === "invalid_credentials") return "Sai tên đăng nhập hoặc mật khẩu.";
    return "Chưa kết nối được máy chủ đăng nhập. Hãy thử lại sau.";
  }
  if (data.user.app_metadata.role !== "admin") {
    await supabase.auth.signOut();
    return "Tài khoản này không có quyền quản trị.";
  }
  redirect("/admin");
}

export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/admin/dang-nhap");
}

/** Lưu trọn một trường kèm chương trình, ngành, kỳ nhập học... trong một giao dịch. */
export async function saveUniversity(input: unknown, expectedUpdatedAt: string | null): Promise<SaveResult> {
  const supabase = await getAdminClient();
  if (!supabase) return { ok: false, errors: [SESSION_EXPIRED] };

  const isNew = expectedUpdatedAt === null;
  const raw = z.looseObject({ slug: z.string(), name_en: z.string() }).safeParse(input);
  if (!raw.success) return { ok: false, errors: ["Dữ liệu gửi lên không đúng định dạng"] };

  // Mã trường tạo từ tên tiếng Anh, nên thiếu tên thì báo một lỗi này là đủ
  if (isNew && !slugify(raw.data.name_en)) return { ok: false, errors: ["Thiếu tên tiếng Anh của trường"] };

  const { data, errors } = parseUniversity(isNew ? { ...raw.data, slug: slugify(raw.data.name_en) } : raw.data);
  if (!data) return { ok: false, errors };

  const current = await getAdminUniversity(data.slug);
  if (isNew && current) {
    return { ok: false, errors: [`Trường này đã có trong danh sách với tên "${current.name_vi}". Hãy mở trường đó để sửa.`] };
  }
  if (!isNew && !current) return { ok: false, errors: ["Trường này vừa bị người khác xóa."] };
  if (current && current.updated_at !== expectedUpdatedAt) {
    return {
      ok: false,
      errors: ["Người khác vừa sửa trường này. Hãy tải lại trang để lấy bản mới nhất rồi sửa lại, tránh ghi đè lên nhau."],
    };
  }

  const row = toImportRow(current ? clearEditedTestFields(current, data) : data);
  const { error } = await supabase.rpc("import_catalog", { payload: { universities: [row] } });
  if (error) {
    console.error("import_catalog", error);
    return { ok: false, errors: ["Chưa lưu được vào database. Dữ liệu cũ vẫn giữ nguyên, hãy thử lại sau."] };
  }

  revalidateTag(UNIVERSITIES_TAG);
  const saved = await getAdminUniversity(data.slug);
  return { ok: true, slug: data.slug, updatedAt: saved?.updated_at ?? "" };
}

export async function deleteUniversity(slug: string): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return fail(SESSION_EXPIRED);
  const { error } = await supabase.from("universities").delete().eq("slug", z.string().min(1).parse(slug));
  if (error) return fail("Chưa xóa được trường, hãy thử lại sau.");
  revalidateTag(UNIVERSITIES_TAG);
  return { ok: true };
}

const imageInput = z.object({
  placement: z.enum(PLACEMENTS),
  path: z.string().regex(/^[a-z_]+\/[\w-]+\.(webp|jpg|png)$/),
  caption: z.string().trim().max(200),
  sort_order: z.number().int().min(0).max(32_000),
});

/** Ghi nhận ảnh mà trình duyệt đã tải lên kho Supabase. */
export async function addSiteImage(input: z.input<typeof imageInput>): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return fail(SESSION_EXPIRED);
  const parsed = imageInput.safeParse(input);
  if (!parsed.success) return fail("Thông tin ảnh không hợp lệ.");
  const { error } = await supabase.from("site_images").insert(parsed.data);
  if (error) return fail("Chưa lưu được ảnh, hãy thử lại sau.");
  revalidateTag(SITE_IMAGES_TAG);
  return { ok: true };
}

const imageUpdates = z
  .array(z.object({ id: z.number().int(), caption: z.string().trim().max(200), sort_order: z.number().int().min(0) }))
  .max(200);

export async function updateSiteImages(input: z.input<typeof imageUpdates>): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return fail(SESSION_EXPIRED);
  const parsed = imageUpdates.safeParse(input);
  if (!parsed.success) return fail("Chú thích ảnh dài quá 200 ký tự.");
  const results = await Promise.all(
    parsed.data.map(({ id, ...values }) => supabase.from("site_images").update(values).eq("id", id)),
  );
  revalidateTag(SITE_IMAGES_TAG);
  return results.some((r) => r.error) ? fail("Có ảnh chưa lưu được, hãy thử lại.") : { ok: true };
}

export async function deleteSiteImage(id: number): Promise<ActionResult> {
  const supabase = await getAdminClient();
  if (!supabase) return fail(SESSION_EXPIRED);
  const { data, error } = await supabase
    .from("site_images")
    .delete()
    .eq("id", z.number().int().parse(id))
    .select("path");
  if (error) return fail("Chưa xóa được ảnh, hãy thử lại sau.");
  if (data.length > 0) {
    const removed = await supabase.storage.from(IMAGE_BUCKET).remove(data.map((d) => String(d.path)));
    if (removed.error) console.error("storage.remove", removed.error);
  }
  revalidateTag(SITE_IMAGES_TAG);
  return { ok: true };
}
