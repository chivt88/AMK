// Tạo tài khoản quản trị, hoặc đặt lại mật khẩu nếu tài khoản đã có.
// Chạy: node supabase/create-admin.mjs
import fs from "node:fs";
import readline from "node:readline/promises";
import { createClient } from "@supabase/supabase-js";

for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^([^#=]+)=(.*)$/);
  if (m) process.env[m[1].trim()] ??= m[2].trim();
}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/rest\/v1\/?$/, "");
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Thiếu NEXT_PUBLIC_SUPABASE_URL hoặc SUPABASE_SERVICE_ROLE_KEY trong .env.local");
  process.exit(1);
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const username = (await rl.question("Tên đăng nhập (Enter = admin): ")).trim().toLowerCase() || "admin";
const password = (await rl.question("Mật khẩu (ít nhất 8 ký tự): ")).trim();
rl.close();
if (password.length < 8) {
  console.error("Mật khẩu quá ngắn, chưa tạo tài khoản.");
  process.exit(1);
}

// Cùng quy tắc với toLoginEmail trong src/features/admin/auth.ts
const email = username.includes("@") ? username : `${username}@amkorea.vn`;
const { auth } = createClient(url, serviceKey, { auth: { persistSession: false } });

async function findUser() {
  for (let page = 1; ; page += 1) {
    const { data, error } = await auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const user = data.users.find((u) => u.email === email);
    if (user || data.users.length < 200) return user;
  }
}

const existing = await findUser();
const attributes = { password, email_confirm: true, app_metadata: { role: "admin" } };
const { error } = existing
  ? await auth.admin.updateUserById(existing.id, attributes)
  : await auth.admin.createUser({ email, ...attributes });
if (error) {
  console.error("Chưa tạo được tài khoản:", error.message);
  process.exit(1);
}
console.log(`${existing ? "Đã đặt lại mật khẩu cho" : "Đã tạo"} tài khoản "${username}". Đăng nhập tại /admin`);
