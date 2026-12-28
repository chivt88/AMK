import { createClient } from "@supabase/supabase-js";
import { getSupabaseEnv } from "./env";

/**
 * Client chỉ đọc dữ liệu công khai, không dùng cookie nên trang vẫn được dựng tĩnh.
 * Cần phiên đăng nhập của người dùng thì dùng server.ts.
 */
export function createPublicClient() {
  const { url, anonKey } = getSupabaseEnv();
  return createClient(url, anonKey, { auth: { persistSession: false } });
}
