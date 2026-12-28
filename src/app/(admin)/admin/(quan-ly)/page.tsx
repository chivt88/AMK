import Link from "next/link";
import { FileSpreadsheet, Plus } from "lucide-react";
import { UniversityList } from "@/features/admin/components/university-list";
import { getAdminUniversities } from "@/features/admin/queries";

export default async function AdminHomePage() {
  const universities = await getAdminUniversities();
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Danh sách trường ({universities.length})</h1>
          <p className="mt-1 text-sm text-gray-600">Bấm vào một trường để sửa thông tin, thêm ngành, thêm kỳ nhập học.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/nhap-excel"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-800 hover:border-brand hover:text-brand"
          >
            <FileSpreadsheet className="h-4 w-4" />
            Nhập từ Excel
          </Link>
          <Link
            href="/admin/truong/moi"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-4 text-sm font-bold text-white hover:bg-brand-dark"
          >
            <Plus className="h-4 w-4" />
            Thêm trường mới
          </Link>
        </div>
      </div>
      <UniversityList
        items={universities.map((u) => ({
          slug: u.slug,
          name_vi: u.name_vi,
          name_en: u.name_en,
          name_ko: u.name_ko,
          city: u.city,
          is_direct_partner: u.is_direct_partner,
          programCount: u.programs.length,
          majorCount: u.programs.reduce((n, p) => n + p.majors.length, 0),
        }))}
      />
    </div>
  );
}
