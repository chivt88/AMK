import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ArrowRight } from "lucide-react";
import { getUniversities } from "@/features/universities/queries";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { ShareBar } from "@/components/ui/share-bar";
import type { Program } from "@/features/universities/types";
import {
  UPDATING,
  cleanText,
  displayText,
  formatDate,
  formatIntakeTerm,
  formatProgramTopik,
  formatTopik,
  formatTuition,
  isInterviewRequired,
  isIsoDate,
  nearestIntake,
  testNote,
  vietnamToday,
} from "@/features/universities/utils";

// Hạn nộp gần nhất phụ thuộc ngày hiện tại nên trang phải render theo từng request
export const dynamic = "force-dynamic";


const VISA_TIER_LABELS: Record<string, string> = {
  top_1: "Ưu tiên / Chứng nhận",
  top_2: "Thông thường",
  top_3_restricted: "Hạn chế visa",
  unverified: "Đang đối chiếu",
};

function isHttpUrl(value: string | null | undefined): value is string {
  return /^https?:\/\//.test(cleanText(value) ?? "");
}

function joinTexts(values: string[]): string {
  return values.map(cleanText).filter(Boolean).join("; ") || UPDATING;
}

function formatConditions(p: Program): string | null {
  const known = [
    p.min_gpa !== null && `GPA ${p.min_gpa.toLocaleString("vi-VN")}+${testNote(p, "min_gpa")}`,
    p.max_gap_years !== null &&
      (p.max_gap_years === 0
        ? "Không nhận năm trống"
        : `Tối đa ${p.max_gap_years} năm trống`) + testNote(p, "max_gap_years"),
    formatProgramTopik(p),
  ].filter(Boolean);
  return known.length > 0 ? known.join(" · ") : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const universities = await getUniversities();
  const uni = universities.find((u) => u.slug === slug);
  if (!uni) return { title: "Không tìm thấy trường — AMK" };
  return {
    title: `${uni.name_vi} (${uni.name_ko}) — Học phí, Điều kiện & Visa | AMK`,
    description: displayText(uni.summary_vi),
  };
}

export default async function UniversityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const universities = await getUniversities();
  const uni = universities.find((u) => u.slug === slug);
  if (!uni) notFound();

  // Mỗi chương trình một dòng; có nhiều chương trình cùng hệ thì ghi rõ tên (bỏ phần trong ngoặc)
  const programLabel = (p: Program) =>
    uni.programs.filter((other) => other.track_code === p.track_code).length > 1
      ? `${displayText(p.track_code)} – ${displayText(p.name_vi.split(" (")[0])}`
      : displayText(p.track_code);
  const perProgram = (format: (p: Program) => string | null): string[] =>
    uni.programs.some((p) => format(p) !== null)
      ? uni.programs.map((p) => `${programLabel(p)}: ${format(p) ?? UPDATING}`)
      : [UPDATING];

  const today = vietnamToday();
  const deadlineIntake = nearestIntake(uni.intakes, today);
  const enrollmentIntake =
    deadlineIntake ?? nearestIntake(uni.intakes, today, "all", "enrollment_date");
  const intakeName = [
    formatIntakeTerm(enrollmentIntake?.intake_term),
    cleanText(enrollmentIntake?.track_code),
  ]
    .filter(Boolean)
    .join(" · ");
  const withIntake = (date: string) => (intakeName ? `${date} (${intakeName})` : date);
  const enrollmentDate = formatDate(enrollmentIntake?.enrollment_date);

  // Nguồn học phí lấy theo chương trình có số liệu, không có thì dùng nguồn chung của trường
  const pricedPrograms = uni.programs.filter(
    (p) => formatTuition(p) && cleanText(p.source_url),
  );
  const tuitionSources = pricedPrograms.length > 0 ? pricedPrograms : [uni];
  const sourceText = [
    ...new Set(
      tuitionSources.map(
        (s) => `${displayText(s.source_url)} · Cập nhật: ${displayText(s.verified_at)}`,
      ),
    ),
  ].join("; ");

  const similar = universities
    .filter((u) => u.slug !== uni.slug)
    .slice(0, 3);

  const keyMetrics: { label: string; values: string[] }[] = [
    { label: "Học phí tham khảo", values: perProgram(formatTuition) },
    {
      label: "Thời gian học",
      values: perProgram((p) =>
        p.duration_months !== null ? `${p.duration_months} tháng${testNote(p, "duration_months")}` : null,
      ),
    },
    {
      label: "Hạn nộp gần nhất",
      values: [
        deadlineIntake
          ? withIntake(formatDate(deadlineIntake.deadline_date) ?? UPDATING) +
            testNote(deadlineIntake, "deadline_date")
          : UPDATING,
      ],
    },
    {
      label: "Ngày nhập học",
      values: [
        enrollmentIntake && enrollmentDate
          ? withIntake(enrollmentDate) + testNote(enrollmentIntake, "enrollment_date")
          : intakeName || UPDATING,
      ],
    },
    { label: "Địa điểm", values: [displayText(uni.city)] },
    {
      label: "Tiếng Hàn đầu vào",
      values: perProgram(formatProgramTopik),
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
              <p className="mt-2 text-sm text-gray-600">{displayText(uni.summary_vi)}</p>
            </div>
            <ShareBar title={uni.name_vi} />
          </div>

          {/* #11: Dải 6 ô thông tin chính */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {keyMetrics.map((m) => (
              <div key={m.label} className="rounded-xl border border-gray-200 bg-gray-50 p-3">
                <span className="block text-[11px] font-medium text-gray-500">{m.label}</span>
                {m.values.map((value, i) => (
                  <span key={i} className="mt-1 block text-xs font-bold text-gray-900">{value}</span>
                ))}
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
          {perProgram(formatConditions).map((line, i) => (
            <p key={i} className="mt-2 text-2xl font-extrabold text-brand">{line}</p>
          ))}
          <h3 className="mt-5 text-sm font-bold text-gray-900">Ngành học, ngôn ngữ giảng dạy &amp; phỏng vấn</h3>
          <ul className="mt-2 divide-y divide-gray-100">
            {uni.programs.map((p) => {
              const interview = isInterviewRequired(uni, p);
              const hasEnglish = p.teaching_languages.includes("en");
              return (
                <li key={p.code} className="py-3 text-sm text-gray-600">
                  <p className="font-semibold text-gray-900">{p.track_code}: {displayText(p.name_vi)}</p>
                  <p className="mt-1">
                    Dạy bằng: {hasEnglish ? "tiếng Hàn và tiếng Anh" : "tiếng Hàn"} · Thi/phỏng vấn:{" "}
                    {interview === null ? "đang cập nhật" : interview ? "bắt buộc" : "không bắt buộc"}
                  </p>
                  {p.majors.length > 0 && (
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {p.majors.map((m) => (
                        <li key={m.name_vi} className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs text-gray-700">
                          {m.name_vi}
                          {m.languages?.includes("en") && (
                            <span className="ml-1.5 font-bold text-brand">
                              {m.languages.includes("ko") ? "Hàn + Anh" : "Tiếng Anh"}
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  {hasEnglish && p.majors.some((m) => m.languages === null) && (
                    <p className="mt-2 text-xs text-gray-500">
                      Ngành không ghi ngôn ngữ là ngành AMK đang xác nhận có lớp tiếng Anh hay không.
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="mt-1 text-sm text-gray-600">
            Hợp với bạn: {joinTexts(uni.fit_for)}.
          </p>
        </section>

        <section id="hoc-phi" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">2. Chi phí & Học phí</h2>
          {perProgram(formatTuition).map((line, i) => (
            <p key={i} className="mt-2 text-2xl font-extrabold text-brand">{line}</p>
          ))}
          <p className="mt-1 text-xs text-gray-500 [overflow-wrap:anywhere]">
            Nguồn: {sourceText} · Chi phí mang tính tham khảo.
          </p>
        </section>

        <section id="hoc-bong" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">3. Học bổng</h2>
          {uni.scholarships.length === 0 && (
            <p className="mt-2 text-sm text-gray-600">{UPDATING}</p>
          )}
          {uni.scholarships.map((s, i) => (
            <div key={i} className="mt-4 first-of-type:mt-2">
              <p className="text-sm font-semibold text-gray-900">
                {[cleanText(s.track_code), displayText(s.title_vi)].filter(Boolean).join(" · ")}
              </p>
              <p className="mt-1 text-2xl font-extrabold text-brand">{displayText(s.discount_text)}</p>
              <p className="mt-1 text-sm text-gray-600">Điều kiện: {displayText(s.conditions)}</p>
              <p className="mt-1 text-sm text-gray-600">
                {[
                  s.required_topik !== null && `Yêu cầu: ${formatTopik(s.required_topik)}`,
                  isIsoDate(s.deadline_date) &&
                    `Hạn nộp: ${formatDate(s.deadline_date)}${s.deadline_date < today ? " (đã hết hạn)" : ""}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {isHttpUrl(s.source_url) ? (
                <a
                  href={s.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                >
                  Xem nguồn học bổng
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              ) : (
                <p className="mt-1 text-xs text-gray-500">Nguồn: {UPDATING}</p>
              )}
            </div>
          ))}
        </section>

        <section id="noi-o" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">4. Nơi ở & Khu vực xung quanh</h2>
          <p className="mt-2 text-xl font-bold text-gray-900">
            {displayText(uni.campus_life.nearest_subway)}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Ký túc xá: {uni.campus_life.dormitory_available === null
              ? UPDATING
              : uni.campus_life.dormitory_available
                ? "Có ký túc xá"
                : "Không có ký túc xá"}
            . Làm thêm: {displayText(uni.campus_life.part_time_notes)}
            {testNote(uni.campus_life, "part_time_notes")}
          </p>
        </section>

        <section id="visa" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900">5. Diện Visa & Hồ sơ</h2>
          <p className="mt-2 text-xl font-bold text-gray-900">
            Diện trường: {VISA_TIER_LABELS[uni.visa_tier ?? "unverified"] ?? VISA_TIER_LABELS.unverified}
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
            Đang cập nhật câu chuyện & đánh giá thực tế từ học viên AMK.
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
