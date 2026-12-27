import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { ShareBar } from "@/components/ui/share-bar";
import universitiesData from "../../../../supabase/seed/universities.json";
import type { University } from "@/features/universities/types";
import { UniversityExplorer } from "@/features/universities/components/university-explorer";

export const metadata = {
  title: "Tìm trường Đại học Hàn Quốc phù hợp | AMK",
  description:
    "Tra cứu và lọc danh sách các trường Đại học Hàn Quốc theo hệ đào tạo, ngành học, TOPIK, học phí, chứng minh tài chính và kỳ nhập học.",
};

export default function TimTruongPage() {
  const universities: University[] = universitiesData.universities.map(
    ({ b2b_partner_notes: _internal, ...publicData }) => publicData,
  );

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500">
          <Link href="/" className="hover:text-brand">
            Trang chủ
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-900">Tìm trường phù hợp</span>
        </nav>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
              Tìm trường Đại học Hàn Quốc phù hợp
            </h1>
            <p className="mt-1 text-sm text-gray-600">
              Lọc nhanh danh sách trường đối tác tại Hàn Quốc theo hồ sơ, ngân sách và kỳ nhập học của bạn.
            </p>
          </div>
          <ShareBar title="Tìm trường Hàn Quốc phù hợp" />
        </div>

        <UniversityExplorer universities={universities} showQuickAssessment={false} />
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
