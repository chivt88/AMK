import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, Users, GraduationCap, ShieldCheck } from "lucide-react";
import universitiesData from "../../../supabase/seed/universities.json";
import tracksData from "../../../supabase/seed/tracks.json";
import faqsData from "../../../supabase/seed/faqs.json";
import { SiteFooter } from "@/components/layout/site-footer";
import { HomeInteractiveShell } from "./home-client";
import type { University, TrackInfo, FaqItem } from "@/features/universities/types";

const ROADMAP_STEPS = [
  {
    step: "01",
    time: "Tuần 1",
    title: "Đánh giá & Chọn trường",
    desc: "Rà soát học bạ, tài chính, chọn 2–3 trường vừa sức & tối ưu học bổng.",
  },
  {
    step: "02",
    time: "Tháng 1–2",
    title: "Học tiếng & Hoàn thiện hồ sơ",
    desc: "Luyện giao tiếp phỏng vấn, dịch thuật công chứng & xin dấu lãnh sự.",
  },
  {
    step: "03",
    time: "Tháng 3",
    title: "Nộp trường & Phỏng vấn",
    desc: "Luyện phỏng vấn 1-1 cùng chuyên viên, nhận Invoice và đóng học phí.",
  },
  {
    step: "04",
    time: "Tháng 4",
    title: "Xin mã code / Visa",
    desc: "Hoàn tất hồ sơ tài chính, nộp ĐSQ/LSQ và theo dõi sát kết quả visa.",
  },
  {
    step: "05",
    time: "Hoàn tất",
    title: "Xuất cảnh & Đồng hành",
    desc: "Đón sân bay, ổn định KTX, làm thẻ ARC và hỗ trợ suốt thời gian học.",
  },
];

export default function HomePage() {
  const universities = universitiesData.universities as University[];
  const tracks = tracksData as TrackInfo[];
  const faqs = faqsData as FaqItem[];

  const topSection = (
    <>
      {/* Hero Section */}
      <section className="overflow-hidden rounded-2xl bg-gray-900 text-white shadow-md">
        <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/20 px-3.5 py-1 text-xs font-semibold text-brand-soft">
              <ShieldCheck className="h-4 w-4 text-brand-soft" />
              AMK — Tuyển sinh du học Hàn Quốc tại Việt Nam & Hàn Quốc
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
              Tìm đúng trường Hàn Quốc phù hợp hồ sơ & ngân sách của bạn
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-300">
              Trường, chương trình, chi phí năm đầu và checklist hồ sơ nằm ở
              cùng một nơi. Bạn tự tìm, tự so sánh, lưu lại lựa chọn — AMK đồng
              hành ở bước quyết định.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#tim-truong"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
              >
                Tìm trường ngay
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#tu-danh-gia"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-600 bg-gray-800 px-5 py-3 text-sm font-semibold text-gray-100 transition-colors hover:bg-gray-700"
              >
                Tự đánh giá hồ sơ 1 phút
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-xl border border-gray-700 bg-gray-800">
              <Image
                src="/images/amk-students.png"
                alt="Học viên du học Hàn Quốc AMK"
                width={640}
                height={420}
                className="h-64 w-full object-cover sm:h-72"
                priority
              />
              <div className="bg-gray-900/90 px-4 py-3 text-xs text-gray-300">
                Hình ảnh thực tế học viên AMK chuẩn bị xuất cảnh sang Hàn Quốc.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Hệ Du Học */}
      <section id="chuong-trinh" className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Ba hệ du học, chọn theo điểm xuất phát của bạn
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Rõ thời gian học, yêu cầu tiếng Hàn và lộ trình chuyển tiếp.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {tracks.map((t) => (
            <div
              key={t.track_code}
              className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div>
                <span className="inline-block rounded-md bg-brand-tint px-2.5 py-1 text-xs font-bold text-brand">
                  {t.track_code}
                </span>
                <h3 className="mt-3 text-lg font-bold text-gray-900">
                  {t.name_vi}
                </h3>
                <p className="mt-2 text-sm text-gray-600">{t.target_audience}</p>
              </div>
              <dl className="mt-4 space-y-1.5 border-t border-gray-100 pt-3 text-xs">
                <div className="flex justify-between">
                  <dt className="text-gray-500">Thời gian:</dt>
                  <dd className="font-semibold text-gray-900">
                    {t.duration_text}
                  </dd>
                </div>
                <div className="pt-1 text-gray-600">
                  <strong className="text-gray-800">Sau khi học:</strong>{" "}
                  {t.post_study_path}
                </div>
              </dl>
            </div>
          ))}
        </div>
      </section>
    </>
  );

  const bottomSection = (
    <>
      {/* Lộ trình 5 bước */}
      <section id="lo-trinh" className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand">
            Quy trình minh bạch
          </span>
          <h2 className="mt-1 text-2xl font-bold text-gray-900 sm:text-3xl">
            Lộ trình chuẩn AMK
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ROADMAP_STEPS.map((s) => (
            <div
              key={s.step}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl font-extrabold text-brand">
                  {s.step}
                </span>
                <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                  {s.time}
                </span>
              </div>
              <h3 className="mt-3 text-base font-bold text-gray-900">
                {s.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Hỏi đáp nhanh */}
      <section
        id="hoi-dap"
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <h2 className="text-2xl font-bold text-gray-900">
          Câu hỏi học viên hay hỏi nhất
        </h2>
        <div className="mt-5 space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq.slug}
              className="group rounded-xl border border-gray-200 bg-gray-50 p-4 open:bg-white"
            >
              <summary className="cursor-pointer list-none font-semibold text-gray-900">
                {faq.question}
              </summary>
              <p className="mt-2 text-sm font-medium text-brand">
                {faq.short_answer}
              </p>
              <p className="mt-1 text-sm text-gray-600">{faq.detail_answer}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Khối tóm tắt dẫn sang các trang chuyên sâu (không nhồi nhét ở trang chủ) */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            href: "/chi-phi",
            title: "Chi phí & Học bổng",
            desc: "Tổng năm đầu bằng VND, tách phí bắt buộc vs ước tính, so sánh sinh hoạt các thành phố.",
          },
          {
            href: "/ho-so-visa",
            title: "Hồ sơ & Visa theo miền",
            desc: "Bảng giấy tờ có cột Ai cấp, quy định nộp ĐSQ Hà Nội vs LSQ TP.HCM.",
          },
          {
            href: "/song-o-han",
            title: "Sống ở Hàn & Chuyên đề",
            desc: "Thông tin nhanh Hàn Quốc, cẩm nang theo thành phố & nhóm ngành.",
          },
          {
            href: "/phu-huynh",
            title: "Góc riêng cho Phụ huynh",
            desc: "Minh bạch tài chính, đón sân bay, KTX và pháp lý AMK.",
          },
        ].map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-colors hover:border-brand"
          >
            <div>
              <h3 className="text-base font-bold text-gray-900">{card.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-600">{card.desc}</p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand">
              Xem chi tiết <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>
        ))}
      </section>

      {/* Khu vực Đối tác B2B (Trường Hàn & Trung tâm du học) */}
      <section id="doi-tac" className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-tint text-brand">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Dành cho Trường Đại học / Học viện Hàn Quốc
              </h3>
              <p className="text-xs text-gray-500">Hợp tác tuyển sinh (B2B)</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-gray-600">
            AMK sàng lọc kỹ hồ sơ học lực, tài chính và định hướng học tập trước
            khi gửi sang trường, giúp tối ưu tỷ lệ đỗ visa và giảm tỷ lệ bỏ học.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href="mailto:amk@amkorea.vn"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-gray-900 px-4 text-xs font-semibold text-white hover:bg-gray-800"
            >
              Liên hệ hợp tác MOU (Email)
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-100 text-gray-800">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900">
                Dành cho Trung tâm du học đối tác (Trung gian)
              </h3>
              <p className="text-xs text-gray-500">
                AMK làm đầu mối xử lý hồ sơ (B2B2C)
              </p>
            </div>
          </div>
          <p className="mt-3 text-sm text-gray-600">
            Tra cứu danh sách trường đối tác, lịch hạn nộp từng kỳ và gửi hồ sơ
            nhanh qua Zalo hoặc KakaoTalk để nhận chính sách hợp tác (`XYZABC`).
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a
              href="https://zalo.me/84984473399"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-brand px-4 text-xs font-semibold text-white hover:bg-brand-dark"
            >
              <Building2 className="h-4 w-4" />
              Kết nối Zalo Đối tác
            </a>
          </div>
        </div>
      </section>
    </>
  );

  return (
    <>
      <HomeInteractiveShell
        universities={universities}
        childrenTop={topSection}
        childrenBottom={bottomSection}
      />
      <SiteFooter />
    </>
  );
}
