import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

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

const universitiesJson = JSON.parse(fs.readFileSync("supabase/seed/universities.json", "utf8"));
const tracksJson = JSON.parse(fs.readFileSync("supabase/seed/tracks.json", "utf8"));
const faqsJson = JSON.parse(fs.readFileSync("supabase/seed/faqs.json", "utf8"));
const checklistJson = JSON.parse(fs.readFileSync("supabase/seed/checklist-items.json", "utf8"));

const universities = universitiesJson.universities.map(
  ({ b2b_partner_notes: _internal, ...publicData }) => publicData,
);

const { error: uErr } = await supabase.from("universities").upsert(universities, { onConflict: "slug" });
if (uErr) throw uErr;
console.log(`Uploaded ${universities.length} universities`);

const { error: tErr } = await supabase.from("tracks").upsert(tracksJson, { onConflict: "track_code" });
if (tErr) throw tErr;
console.log(`Uploaded ${tracksJson.length} tracks`);

const { error: fErr } = await supabase.from("faqs").upsert(faqsJson, { onConflict: "slug" });
if (fErr) throw fErr;
console.log(`Uploaded ${faqsJson.length} faqs`);

const { error: cErr } = await supabase.from("checklist_items").upsert(checklistJson, { onConflict: "document_name" });
if (cErr) throw cErr;
console.log(`Uploaded ${checklistJson.length} checklist_items`);
