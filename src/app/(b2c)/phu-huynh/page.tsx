import Link from "next/link";
import { ChevronRight, ShieldCheck, Phone } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";

export default function PhuHuynhPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500">
          <Link href="/" className="hover:text-brand">Trang chủ</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-900">Góc phụ huynh</span>
        </nav>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">
            <ShieldCheck className="h-3.5 w-3.5" />
            Dành riêng cho Bố Mẹ & Gia đình
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-gray-900 sm:text-3xl">
            Minh bạch tài chính, an toàn & đồng hành cùng con tại Hàn Quốc
          </h1>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
              <h2 className="font-bold text-gray-900">1. Tổng chi phí rõ ràng</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                Báo rõ khoản đóng cho trường, khoản tại Việt Nam và chính sách hoàn phí nếu trượt visa (`XYZABC`).
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
              <h2 className="font-bold text-gray-900">2. Đón sân bay & Ký túc xá</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                AMK hỗ trợ đón sân bay, ổn định ký túc xá, làm thẻ cư trú (ARC) và mở tài khoản ngân hàng.
              </p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
              <h2 className="font-bold text-gray-900">3. Pháp lý & Liên hệ trực tiếp</h2>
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
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
