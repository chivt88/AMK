import { createClient } from "@supabase/supabase-js";

/**
 * Client chỉ đọc dữ liệu công khai, không dùng cookie nên trang vẫn được dựng tĩnh.
 * Cần phiên đăng nhập của người dùng thì dùng server.ts.
 */
export function createPublicClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error("Thiếu biến môi trường NEXT_PUBLIC_SUPABASE_URL hoặc NEXT_PUBLIC_SUPABASE_ANON_KEY");
  }

  return createClient(url.replace(/\/rest\/v1\/?$/, ""), anonKey, { auth: { persistSession: false } });
}
