import { Fragment } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, ShieldCheck } from "lucide-react";
import { HeroImages } from "@/features/site-images/components/hero-images";
import { getSiteImages } from "@/features/site-images/queries";
import { FacebookMedia } from "@/features/social/components/facebook-media";
import { PHOTO_URLS, VIDEO_URLS } from "@/features/social/facebook-video";
import { getFaqs, getTracks, getUniversities } from "@/features/universities/queries";
import { SiteFooter } from "@/components/layout/site-footer";
import { HomeInteractiveShell } from "./home-client";

const ROADMAP_STEPS = [
  {
    step: "01",
    time: "Tuần thứ 1–2",
    title: "Đánh giá & Chọn trường",
    desc: "Rà soát học bạ, tài chính, chọn 2–3 trường vừa sức & tối ưu học bổng.",
  },
  {
    step: "02",
    time: "Tháng thứ 1–2",
    title: "Học tiếng & Hoàn thiện hồ sơ",
    desc: "Luyện giao tiếp phỏng vấn, dịch thuật công chứng & xin dấu lãnh sự.",
  },
  {
    step: "03",
    time: "Tháng thứ 3",
    title: "Nộp trường & Phỏng vấn",
    desc: "Luyện phỏng vấn 1-1 cùng chuyên viên, nhận Invoice và đóng học phí.",
  },
  {
    step: "04",
    time: "Tháng thứ 4",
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

// Dùng khi trang quản trị chưa có ảnh nào
const DEFAULT_HERO_IMAGES = [
  {
    url: "/images/amk-students.png",
    caption: "Hình ảnh thực tế học viên AMK chuẩn bị xuất cảnh sang Hàn Quốc.",
  },
];

export default async function HomePage() {
  const [universities, tracks, faqs, heroImages] = await Promise.all([
    getUniversities(),
    getTracks(),
    getFaqs(),
    getSiteImages("home_hero"),
  ]);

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
              Tìm kiếm, chuẩn bị và bước chân vào ngôi trường Hàn Quốc mơ ước của bạn
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-gray-300">
              Trường, chương trình, chi phí năm đầu và checklist hồ sơ nằm ở
              cùng một nơi. Bạn tự tìm, tự so sánh lựa chọn — AMK đồng
              hành ở bước quyết định.
            </p>

            <div className="mt-6 grid grid-cols-3 gap-2 xl:flex">
              <a
                href="#tim-truong"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-1.5 py-2 text-center text-sm font-bold bg-brand text-white transition-colors hover:bg-brand-dark xl:px-3"
              >
                Tìm trường ngay
                <ArrowRight className="hidden h-4 w-4 shrink-0 xl:block" />
              </a>
              <Link
                href="/gui-ho-so"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-1.5 py-2 text-center text-sm font-bold bg-white text-brand transition-colors hover:bg-brand-tint xl:px-3"
              >
                Gửi hồ sơ cho AMK
                <ArrowRight className="hidden h-4 w-4 shrink-0 xl:block" />
              </Link>
              <a
                href="#tu-danh-gia"
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg px-1.5 py-2 text-center text-sm font-semibold border border-gray-600 bg-gray-800 text-gray-100 transition-colors hover:bg-gray-700 xl:px-3"
              >
                Tự đánh giá hồ sơ 1 phút
                <ArrowRight className="hidden h-4 w-4 shrink-0 xl:block" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroImages images={heroImages.length > 0 ? heroImages : DEFAULT_HERO_IMAGES} />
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
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-gray-900">
                    {t.name_vi.replace(/\s*\(Visa [^)]+\)/, "")}
                  </h3>
                  <span className="shrink-0 rounded-full bg-brand-tint px-3 py-1 text-xs font-bold text-brand">
                    Visa {t.track_code}
                  </span>
                </div>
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
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Lộ trình chuẩn AMK
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Quy trình minh bạch từng bước, rõ ràng thời gian và đầu việc từ lúc đánh giá hồ sơ đến khi sang Hàn Quốc.
          </p>
        </div>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-2">
          {ROADMAP_STEPS.map((s, idx) => (
            <Fragment key={s.step}>
              <div className="min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-sm lg:flex-1">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-extrabold text-brand">
                    {s.step}
                  </span>
                  <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                    {s.time}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-gray-900 lg:min-h-12">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                  {s.desc}
                </p>
              </div>
              {idx < ROADMAP_STEPS.length - 1 && (
                <div className="hidden shrink-0 items-center justify-center lg:flex">
                  <svg
                    viewBox="0 0 20 24"
                    className="h-6 w-5 text-[#9f3735]"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d="M1 6.5h8V1l10 11L9 23v-5.5H1z" />
                  </svg>
                </div>
              )}
            </Fragment>
          ))}
        </div>
      </section>

      {/* Hỏi đáp nhanh */}
      <section
        id="hoi-dap"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
          Câu hỏi thường gặp
        </h2>
        <div className="mt-3 space-y-2">
          {faqs.map((faq) => (
            <details
              key={faq.slug}
              className="group rounded-xl border border-gray-200 bg-gray-50 px-3.5 open:bg-white open:pb-3"
            >
              <summary className="flex min-h-[40px] cursor-pointer list-none items-center justify-between gap-3 py-1.5 text-sm font-semibold text-gray-900 [&::-webkit-details-marker]:hidden">
                {faq.question}
                <ChevronDown className="h-4 w-4 shrink-0 text-brand transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-1.5 text-sm font-medium text-brand">
                {faq.short_answer}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-gray-600">{faq.detail_answer}</p>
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
            title: "Hồ sơ & Visa",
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

      <FacebookMedia photos={PHOTO_URLS} videos={VIDEO_URLS} />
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
