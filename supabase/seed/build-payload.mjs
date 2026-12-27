import fs from "node:fs";

const read = (name) => JSON.parse(fs.readFileSync(new URL(name, import.meta.url), "utf8"));

/** Gom các file seed thành một payload cho hàm SQL import_catalog. */
export function buildPayload() {
  const universities = read("universities.json").universities.map(({ campus_life, b2b_partner_notes, ...u }, i) => {
    const { test_fields: lifeTestFields = [], ...life } = campus_life;
    return {
      ...u,
      ...life,
      sort_order: (i + 1) * 10, // cách nhau 10 để chèn trường mới vào giữa
      test_fields: [...(u.test_fields ?? []), ...lifeTestFields],
      programs: u.programs.map((p) => ({ ...p, test_fields: p.test_fields ?? [] })),
      intakes: u.intakes.map((i) => ({ ...i, test_fields: i.test_fields ?? [] })),
      // "XYZABC" là chỗ chờ điền, trong db để null
      b2b_partner_notes: Object.fromEntries(
        Object.entries(b2b_partner_notes).map(([k, v]) => [k, v === "XYZABC" ? null : v]),
      ),
    };
  });

  for (const u of universities) {
    for (const p of u.programs) {
      const extra = p.majors.flatMap((m) => m.languages ?? []).find((l) => !p.teaching_languages.includes(l));
      if (extra) throw new Error(`${u.slug}/${p.code}: có ngành dạy "${extra}" nhưng teaching_languages thiếu "${extra}"`);
    }
  }

  return { universities, tracks: read("tracks.json"), faqs: read("faqs.json").map((f, i) => ({ ...f, sort_order: i })), checklist_items: read("checklist-items.json") };
}
