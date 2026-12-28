import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const ADMIN_EMAIL_DOMAIN = "amkorea.vn";

/** Supabase đăng nhập bằng email, nên tên "admin" được hiểu là admin@amkorea.vn. */
export function toLoginEmail(username: string): string {
  const name = username.trim().toLowerCase();
  return name.includes("@") ? name : `${name}@${ADMIN_EMAIL_DOMAIN}`;
}

/** Supabase client của admin đang đăng nhập, hoặc null. Hỏi thẳng máy chủ Supabase, không tin cookie. */
export const getAdminClient = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user?.app_metadata.role === "admin" ? supabase : null;
});

export async function requireAdminClient() {
  const supabase = await getAdminClient();
  if (!supabase) redirect("/admin/dang-nhap");
  return supabase;
}
