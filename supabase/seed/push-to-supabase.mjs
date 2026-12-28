import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { buildPayload } from "./build-payload.mjs";

// Nạp lại từ file sẽ ghi đè mọi thứ đã sửa ở trang quản trị, nên phải nói rõ là muốn vậy
if (!process.argv.includes("--ghi-de")) {
  console.error("Lệnh này GHI ĐÈ dữ liệu đã sửa ở trang quản trị bằng file JSON cũ. Chắc chắn thì thêm --ghi-de");
  process.exit(1);
}

const env = fs.readFileSync(".env.local", "utf8");
for (const line of env.split(/\r?\n/)) {
  const m = line.match(/^([^#=]+)=(.*)$/);
  if (m) process.env[m[1].trim()] = m[2].trim();
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/rest\/v1\/?$/, "");
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, serviceKey);

const payload = buildPayload();
const { error } = await supabase.rpc("import_catalog", { payload });
if (error) throw error;
for (const [name, rows] of Object.entries(payload)) console.log(`Uploaded ${rows.length} ${name}`);
