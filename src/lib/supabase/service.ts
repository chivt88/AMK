import "server-only";
import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

/**
 * Client có toàn quyền (bỏ qua RLS). CHỈ dùng ở máy chủ, sau khi đã kiểm tra dữ liệu đầu vào.
 */
export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("Thiếu biến môi trường SUPABASE_SERVICE_ROLE_KEY");
  return createClient(getSupabaseEnv().url, key, { auth: { persistSession: false } });
}
