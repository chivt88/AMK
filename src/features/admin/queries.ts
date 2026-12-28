import "server-only";
import { toUniversity, type UniversityRow } from "@/features/universities/mappers";
import { UNIVERSITY_SELECT } from "@/features/universities/queries";
import { requireAdminClient } from "./auth";
import { emptyUniversity } from "./draft";
import type { AdminUniversity, PartnerNotes } from "./types";

type AdminRow = UniversityRow & {
  sort_order: number;
  updated_at: string;
  b2b_partner_notes: PartnerNotes | null;
};

const ADMIN_SELECT = `${UNIVERSITY_SELECT}, sort_order, updated_at,
  b2b_partner_notes:university_partner_notes (accepts_agency_referrals, preferred_contact_channel, document_screening_level)`;

const toAdminUniversity = (row: AdminRow): AdminUniversity => ({
  ...(toUniversity(row) as AdminUniversity),
  b2b_partner_notes: row.b2b_partner_notes ?? emptyUniversity().b2b_partner_notes,
});

/** Đọc thẳng database, không qua bộ nhớ đệm của web. */
export async function getAdminUniversities(): Promise<AdminUniversity[]> {
  const supabase = await requireAdminClient();
  const { data, error } = await supabase
    .from("universities")
    .select(ADMIN_SELECT)
    .order("sort_order")
    .order("name_vi")
    .overrideTypes<AdminRow[], { merge: false }>();
  if (error) throw new Error(`Không đọc được danh sách trường: ${error.message}`);
  return data.map(toAdminUniversity);
}

export async function getAdminUniversity(slug: string): Promise<AdminUniversity | null> {
  const supabase = await requireAdminClient();
  const { data, error } = await supabase
    .from("universities")
    .select(ADMIN_SELECT)
    .eq("slug", slug)
    .overrideTypes<AdminRow[], { merge: false }>();
  if (error) throw new Error(`Không đọc được thông tin trường: ${error.message}`);
  return data.length > 0 ? toAdminUniversity(data[0]) : null;
}

/** Tên mọi ngành đã có, để gợi ý khi gõ và tránh tạo hai ngành trùng nghĩa. */
export async function getMajorNames(): Promise<string[]> {
  const supabase = await requireAdminClient();
  const { data, error } = await supabase.from("majors").select("name_vi").order("name_vi");
  if (error) throw new Error(`Không đọc được danh sách ngành: ${error.message}`);
  return data.map((m) => String(m.name_vi));
}
