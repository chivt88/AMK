import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ArrowRight } from "lucide-react";
import universitiesData from "../../../../../supabase/seed/universities.json";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { ShareBar } from "@/components/ui/share-bar";
import type { University } from "@/features/universities/types";

const universities = universitiesData.universities as University[];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const uni = universities.find((u) => u.slug === slug);
  if (!uni) return { title: "Không tìm thấy trường — AMK" };
  return {
    title: `${uni.name_vi} (${uni.name_ko}) — Học phí, Điều kiện & Visa | AMK`,
    description: uni.summary_vi,
  };
}

export default async function UniversityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const uni = universities.find((u) => u.slug === slug);
  if (!uni) notFound();

  const prog = uni.programs[0];
  const similar = universities
    .filter((u) => u.slug !== uni.slug)
    .slice(0, 3);

  const keyMetrics = [
    {
      label: "Học phí tham khảo",
      value: prog?.tuition_per_term_krw
        ? `${prog.tuition_per_term_krw.toLocaleString("vi-VN")} KRW/kỳ`
        : "XYZABC",
    },
    {
      label: "Thời gian học",
      value: prog?.duration_months ? `${prog.duration_months} tháng` : "1–4 năm",
    },
    { label: "Hạn nộp gần nhất", value: "Kỳ 03/2027 (XYZABC)" },
    { label: "Ngày nhập học", value: "Tháng 03 / 09" },
    { label: "Địa điểm", value: uni.city },
    {
      label: "Tiếng Hàn đầu vào",
      value: prog?.min_topik !== null && prog?.min_topik !== undefined
        ? `TOPIK ${prog.min_topik}+`
        : "Tùy hệ (D4-1 / D-2)",
    },
  ];

  const anchors = [
    { id: "#dieu-kien", label: "Điều kiện" },
    { id: "#hoc-phi", label: "Chi phí" },
    { id: "#hoc-bong", label: "Học bổng" },
    { id: "#noi-o", label: "Nơi ở" },
    { id: "#visa", label: "Visa" },
    { id: "#hoc-vien", label: "Học viên" },
  ];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* #89: Breadcrumb đầy đủ */}
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
          <Link href="/" className="hover:text-brand">Trang chủ</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href="/#tim-truong" className="hover:text-brand">Tìm trường</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span>{uni.city}</span>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-900">{uni.name_vi}</span>
        </nav>

        {/* Header trường + #95 ShareBar */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <p className="text-sm font-semibold text-brand">{uni.name_ko} · {uni.name_en}</p>
              <h1 className="mt-1 text-2xl font-extrabold text-gray-900 sm:text-3xl">
                {uni.name_vi}
              </h1>
              <p className="mt-2 text-sm text-gray-600">{uni.summary_vi}</p>
            </div>
            <ShareBar title={uni.name_vi} />
          </div>

          {/* #11: Dải 6 ô thông tin chính */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {keyMetrics.map((m) => (
              <div key={m.label} className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                <span className="block text-[11px] font-medium text-gray-500">{m.label}</span>
                <span className="mt-1 block text-xs font-bold text-gray-900">{m.value}</span>
              </div>
            ))}
          </div>

          {/* #12: Hàng nút nhảy mục */}
          <div className="mt-6 flex gap-2 overflow-x-auto border-t border-gray-100 pt-4">
            {anchors.map((a) => (
              <a
                key={a.id}
                href={a.id}
                className="shrink-0 rounded-full border border-gray-200 bg-gray-50 px-3.5 py-1.5 text-xs font-semibold text-gray-700 hover:border-brand hover:text-brand"
              >
                {a.label}
              </a>
            ))}
          </div>
        </section>

        {/* #81-#82 & #13: Khuôn mẫu cố định, mỗi mục mở đầu bằng con số cốt lõi */}
        <section id="dieu-kien" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">1. Điều kiện đầu vào</h2>
          <p className="mt-2 text-2xl font-extrabold text-brand">
            GPA {prog?.min_gpa ?? "6.5+"} · TOPIK {prog?.min_topik ?? "0+"}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Hợp với bạn: {uni.fit_for.join("; ")}.
          </p>
        </section>

        <section id="hoc-phi" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">2. Chi phí & Học phí</h2>
          <p className="mt-2 text-2xl font-extrabold text-brand">
            {prog?.tuition_per_term_krw
              ? `${prog.tuition_per_term_krw.toLocaleString("vi-VN")} KRW / kỳ`
              : "XYZABC KRW / kỳ"}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            Nguồn: {uni.source_url} · Cập nhật: {uni.verified_at} · Chi phí mang tính tham khảo.
          </p>
        </section>

        <section id="hoc-bong" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">3. Học bổng</h2>
          <p className="mt-2 text-2xl font-extrabold text-brand">30% – 100% (tùy TOPIK)</p>
          <p className="mt-1 text-sm text-gray-600">
            Áp dụng cho hệ chuyên ngành D-2 theo mức TOPIK và GPA đầu vào (`XYZABC`).
          </p>
        </section>

        <section id="noi-o" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">4. Nơi ở & Khu vực xung quanh</h2>
          <p className="mt-2 text-xl font-bold text-gray-900">
            {uni.campus_life.nearest_subway}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Ký túc xá: {uni.campus_life.dormitory_available ? "Có ký túc xá" : "XYZABC"}.{" "}
            {uni.campus_life.part_time_notes}
          </p>
        </section>

        <section id="visa" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">5. Diện Visa & Hồ sơ</h2>
          <p className="mt-2 text-xl font-bold text-gray-900">
            Diện trường: {uni.visa_tier === "unverified" ? "Đang đối chiếu (XYZABC)" : uni.visa_tier}
          </p>
          <Link
            href="/ho-so-visa"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
          >
            Xem checklist hồ sơ chi tiết theo miền nộp
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>

        <section id="hoc-vien" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">6. Học viên AMK tại trường</h2>
          <p className="mt-2 text-sm text-gray-600">
            Đang cập nhật câu chuyện & đánh giá thực tế từ học viên AMK (`XYZABC`).
          </p>
        </section>

        {/* #87: Gợi ý 3 trường tương tự */}
        <section className="space-y-4 pt-2">
          <h2 className="text-xl font-bold text-gray-900">Trường tương tự bạn có thể xem thêm</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {similar.map((s) => (
              <Link
                key={s.slug}
                href={`/truong/${s.slug}`}
                className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm hover:border-brand"
              >
                <p className="text-xs text-gray-500">{s.city}</p>
                <h3 className="mt-1 font-bold text-gray-900">{s.name_vi}</h3>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-brand">
                  Xem chi tiết <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
