import Link from "next/link";
import { ChevronRight, ArrowLeft } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { getUniversities } from "@/features/universities/queries";
import type { University } from "@/features/universities/types";
import { isInterviewRequired } from "@/features/universities/utils";

export const metadata = {
  title: "So sánh các trường Đại học Hàn Quốc | AMK",
  description: "Bảng so sánh chi tiết học phí, điều kiện đầu vào, khu vực, diện Visa và ký túc xá giữa các trường Hàn Quốc.",
};

const REGION_LABELS: Record<string, string> = {
  seoul_metro: "Seoul & Vùng thủ đô",
  chungcheong: "Miền Trung (Daejeon / Chungcheong)",
  gyeongsang: "Miền Nam (Daegu / Busan)",
  jeolla: "Jeolla (Gwangju / Jeonju)",
  gangwon: "Gangwon",
};

export default async function SoSanhPage({
  searchParams,
}: {
  searchParams: Promise<{ schools?: string }>;
}) {
  const { schools } = await searchParams;
  const slugs = (schools ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  const allUnis = await getUniversities();
  const selected = slugs
    .map((slug) => allUnis.find((u) => u.slug === slug))
    .filter((u): u is University => Boolean(u));

  const rows: { label: string; render: (u: University) => string }[] = [
    { label: "Đối tác AMK", render: (u) => (u.is_direct_partner ? "Có (Đối tác trực tiếp)" : "Trường tham khảo") },
    { label: "Khu vực", render: (u) => REGION_LABELS[u.region] ?? u.region },
    { label: "Thành phố", render: (u) => u.city },
    { label: "Diện Visa", render: (u) => u.visa_tier ?? "Đang cập nhật" },
    {
      label: "Hệ đào tạo",
      render: (u) => u.programs.map((p) => p.track_code).join(", ") || "Đang cập nhật",
    },
    {
      label: "Học phí D4-1 / kỳ",
      render: (u) => {
        const p = u.programs.find((x) => x.track_code === "D4-1");
        return p?.tuition_per_term_krw ? `${p.tuition_per_term_krw.toLocaleString("vi-VN")} KRW` : "Đang cập nhật";
      },
    },
    {
      label: "Học phí D-2 / kỳ",
      render: (u) => {
        const p = u.programs.find((x) => x.track_code === "D-2");
        return p?.tuition_per_term_krw ? `${p.tuition_per_term_krw.toLocaleString("vi-VN")} KRW` : "Đang cập nhật";
      },
    },
    {
      label: "Tổng chi phí năm đầu",
      render: (u) => {
        const fees = u.programs
          .map((p) => p.estimated_first_year_vnd)
          .filter((v): v is number => typeof v === "number");
        return fees.length > 0 ? `~${Math.round(Math.min(...fees) / 1_000_000)} triệu VND` : "Đang cập nhật";
      },
    },
    {
      label: "GPA tối thiểu",
      render: (u) => {
        const gpas = u.programs.map((p) => p.min_gpa).filter((v): v is number => typeof v === "number");
        return gpas.length > 0 ? `${Math.min(...gpas)} / 10` : "Đang cập nhật";
      },
    },
    {
      label: "Thi / phỏng vấn",
      render: (u) => {
        const values = new Set(u.programs.map((p) => isInterviewRequired(u, p)));
        if (values.size === 0 || values.has(null)) return "Đang cập nhật";
        return values.size > 1 ? "Tùy chương trình" : values.has(true) ? "Bắt buộc" : "Không bắt buộc";
      },
    },
    {
      label: "Ngôn ngữ giảng dạy",
      render: (u) =>
        u.programs.some((p) => p.teaching_languages.includes("en")) ? "Tiếng Hàn, có ngành tiếng Anh" : "Tiếng Hàn",
    },
    {
      label: "Ký túc xá",
      render: (u) =>
        u.campus_life.dormitory_available === true
          ? u.campus_life.dormitory_mandatory_first_term
            ? "Có (Bắt buộc kỳ đầu)"
            : "Có"
          : "Đang cập nhật",
    },
    {
      label: "Tàu điện gần nhất",
      render: (u) => u.campus_life.nearest_subway ?? "Đang cập nhật",
    },
  ];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav className="flex items-center gap-1.5 text-xs text-gray-500">
            <Link href="/" className="hover:text-brand">
              Trang chủ
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href="/tim-truong" className="hover:text-brand">
              Tìm trường
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-gray-900">So sánh trường</span>
          </nav>

          <Link
            href="/tim-truong"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại chọn trường
          </Link>
        </div>

        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
            So sánh {selected.length} trường Đại học Hàn Quốc
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Đối chiếu trực tiếp các tiêu chí quan trọng theo từng hàng ngang.
          </p>
        </div>

        {selected.length < 2 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-600">
            Vui lòng chọn từ 2 đến 4 trường ở trang{" "}
            <Link href="/tim-truong" className="font-bold text-brand underline">
              Tìm trường phù hợp
            </Link>{" "}
            để so sánh.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="w-48 p-4 text-xs font-bold uppercase tracking-wider text-gray-500">
                    Tiêu chí
                  </th>
                  {selected.map((u) => (
                    <th key={u.slug} className="p-4 align-top">
                      <Link href={`/truong/${u.slug}`} className="font-extrabold text-gray-900 hover:text-brand">
                        {u.name_vi}
                      </Link>
                      <div className="mt-0.5 text-xs font-normal text-gray-500">{u.name_ko}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {rows.map((row) => (
                  <tr key={row.label} className="hover:bg-gray-50/70">
                    <td className="bg-gray-50/50 p-4 text-xs font-bold text-gray-700">
                      {row.label}
                    </td>
                    {selected.map((u) => (
                      <td key={u.slug} className="p-4 text-xs text-gray-800 sm:text-sm">
                        {row.render(u)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
