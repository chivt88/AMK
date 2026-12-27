import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { ShareBar } from "@/components/ui/share-bar";
import universitiesData from "../../../../supabase/seed/universities.json";
import type { University } from "@/features/universities/types";
import { DetailedAssessmentClient } from "./assessment-client";

export const metadata = {
  title: "Đánh giá hồ sơ du học Hàn Quốc 1 phút | AMK",
  description:
    "Kiểm tra nhanh mức độ phù hợp của hồ sơ (GPA, năm trống, TOPIK, ngân sách, khu vực) với các trường Đại học Hàn Quốc.",
};

export default function DanhGiaHoSoPage() {
  const universities: University[] = universitiesData.universities.map(
    ({ b2b_partner_notes: _internal, ...publicData }) => publicData,
  );

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500">
          <Link href="/" className="hover:text-brand">
            Trang chủ
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-900">Đánh giá hồ sơ 1 phút</span>
        </nav>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
                Đánh giá hồ sơ du học Hàn Quốc chi tiết
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-gray-600">
                Công cụ miễn phí, không cần nhập số điện thoại. Nhập thông tin hồ sơ để xem danh sách trường phù hợp ngay, trường cần bổ sung thêm và gợi ý lộ trình tối ưu.
              </p>
            </div>
            <ShareBar title="Đánh giá hồ sơ du học Hàn Quốc" />
          </div>
        </section>

        <DetailedAssessmentClient universities={universities} />
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
