import Link from "next/link";
import { ChevronRight, ShieldCheck, Phone } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";

const QUICK_FACTS = [
  { label: "Múi giờ", value: "GMT+9 (Nhanh hơn VN 2 tiếng)" },
  { label: "Tiền tệ", value: "Won Hàn Quốc (KRW)" },
  { label: "Kỳ nhập học", value: "Tháng 3, 6, 9, 12 (Hệ tiếng) · Tháng 3, 9 (Chuyên ngành)" },
  { label: "Số khẩn cấp", value: "Cảnh sát: 112 · Cứu hỏa/Cấp cứu: 119 · Hỗ trợ người nước ngoài: 1345" },
];

export default function SongOHanPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500">
          <Link href="/" className="hover:text-brand">Trang chủ</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-900">Nhịp sống tại Hàn</span>
        </nav>

        {/* #40: Bảng thông tin nhanh về Hàn Quốc */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">
            Nhịp sống tại Hàn Quốc
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Thông tin thực tế về đời sống, làm thêm, thành phố học tập và góc dành riêng cho phụ huynh.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {QUICK_FACTS.map((f) => (
              <div key={f.label} className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <span className="text-xs font-semibold text-brand">{f.label}</span>
                <p className="mt-1 text-sm font-bold text-gray-900">{f.value}</p>
              </div>
            ))}
          </div>
        </section>

        {/* #56: Góc riêng cho Phụ huynh (gộp chung vào Nhịp sống tại Hàn) */}
        <section id="phu-huynh" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">
            <ShieldCheck className="h-3.5 w-3.5" />
            Dành riêng cho Bố Mẹ & Gia đình
          </span>
          <h2 className="mt-3 text-xl font-extrabold text-gray-900 sm:text-2xl">
            Minh bạch tài chính, an toàn & đồng hành cùng con tại Hàn Quốc
          </h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
              <h3 className="font-bold text-gray-900">1. Tổng chi phí rõ ràng</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                Báo rõ khoản đóng cho trường, khoản tại Việt Nam và chính sách hoàn phí nếu trượt visa (`XYZABC`).
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
              <h3 className="font-bold text-gray-900">2. Đón sân bay & Ký túc xá</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                AMK hỗ trợ đón sân bay, ổn định ký túc xá, làm thẻ cư trú (ARC) và mở tài khoản ngân hàng.
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
              <h3 className="font-bold text-gray-900">3. Pháp lý & Liên hệ trực tiếp</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                Văn phòng tại Đại Độ, Thiên Lộc, Đông Anh, Hà Nội. Hotline: +84 98 447 33 99.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <a
              href="tel:+84984473399"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
            >
              <Phone className="h-4 w-4" />
              Gọi trực tiếp tư vấn cho Phụ huynh
            </a>
          </div>
        </section>

        {/* #83-#86: Hệ trang chuyên đề Thành phố & Ngành/Nghề */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-gray-900">Chuyên đề theo Thành phố & Ngành học</h2>
          <p className="mt-1 text-sm text-gray-600">
            Chọn thành phố hoặc nhóm ngành để xem trường phù hợp và mức sinh hoạt thực tế.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {["Seoul", "Daegu", "Daejeon", "Incheon", "Gwangju", "Kỹ thuật & IT", "Kinh doanh", "Du lịch - Khách sạn"].map(
              (tag) => (
                <Link
                  key={tag}
                  href="/#tim-truong"
                  className="rounded-lg border border-gray-300 bg-gray-50 px-3.5 py-2 text-xs font-semibold text-gray-800 hover:border-brand hover:text-brand"
                >
                  {tag}
                </Link>
              )
            )}
          </div>
        </section>
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
