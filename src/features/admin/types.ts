import type { Intake, Program, Scholarship, University, Campus } from "@/features/universities/types";

export interface PartnerNotes {
  accepts_agency_referrals: boolean | null;
  preferred_contact_channel: string | null;
  document_screening_level: string | null;
}

/** Trường kèm những cột chỉ trang quản trị mới dùng. */
export interface AdminUniversity extends University {
  sort_order: number;
  /** Thời điểm lưu gần nhất, dùng để phát hiện hai người cùng sửa. null = trường chưa lưu lần nào */
  updated_at: string | null;
  b2b_partner_notes: PartnerNotes;
}

export type { Campus, Intake, Program, Scholarship };

export type SaveResult =
  | { ok: true; slug: string; updatedAt: string }
  | { ok: false; errors: string[] };
