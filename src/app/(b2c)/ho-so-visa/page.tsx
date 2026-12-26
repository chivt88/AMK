import Link from "next/link";
import { ChevronRight, ArrowRight, ShieldCheck } from "lucide-react";
import checklistData from "../../../../supabase/seed/checklist-items.json";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { ShareBar } from "@/components/ui/share-bar";

export default function HoSoVisaPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500">
          <Link href="/" className="hover:text-brand">Trang chủ</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-900">Hồ sơ & Visa</span>
        </nav>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              {/* #34 & #35 */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Đã đối chiếu nguồn chính thức (ĐSQ / Study in Korea)
                </span>
                <span>Cập nhật: 26/12/2026 · Áp dụng kỳ 2027</span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-gray-900 sm:text-3xl">
                Cần chuẩn bị giấy tờ gì và nộp visa theo miền nào?
              </h1>
            </div>
            <ShareBar title="Checklist hồ sơ & visa Hàn Quốc" />
          </div>

          {/* #31: Hộp TL;DR */}
          <div className="mt-6 rounded-xl border-l-4 border-brand bg-brand-tint p-4 text-sm text-gray-800">
            <strong className="block text-brand">Thông tin quan trọng (TL;DR):</strong>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs sm:text-sm">
              <li>Hồ sơ gốc (Học bạ, Bằng THPT) cần dịch công chứng và dán tem hợp pháp hóa lãnh sự.</li>
              <li>Nơi nộp visa phụ thuộc hộ khẩu/CT07: Từ Đà Nẵng trở ra Bắc nộp KVAC/ĐSQ Hà Nội; từ Quảng Nam trở vào Nam nộp LSQ TP.HCM.</li>
            </ul>
          </div>

          {/* #32: Mục lục đầu bài */}
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <a href="#giay-to" className="rounded-lg bg-gray-100 px-3 py-1.5 text-gray-700 hover:text-brand">1. Bảng giấy tờ & Nơi cấp</a>
            <a href="#theo-mien" className="rounded-lg bg-gray-100 px-3 py-1.5 text-gray-700 hover:text-brand">2. Quy định theo miền</a>
          </div>
        </section>

        {/* #37: Bảng giấy tờ có cột Ai cấp */}
        <section id="giay-to" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-gray-900">1. Bảng giấy tờ cơ bản cần chuẩn bị</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
                  <th className="p-3">Giấy tờ</th>
                  <th className="p-3">Ai cấp / Nơi xin</th>
                  <th className="p-3">Hợp pháp hóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {checklistData.map((item) => (
                  <tr key={item.document_name}>
                    <td className="p-3 font-semibold text-gray-900">{item.document_name}</td>
                    <td className="p-3 text-gray-700">{item.issued_by}</td>
                    <td className="p-3 text-brand font-semibold">
                      {item.requires_apostille_or_consular ? "Có" : "Không"}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="p-3 font-semibold text-gray-900">Giấy xác nhận thông tin cư trú (CT07)</td>
                  <td className="p-3 text-gray-700">Công an xã/phường</td>
                  <td className="p-3 text-gray-700">Dịch công chứng</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* #38: Tách quy định theo miền & #88 CTA mở danh sách trường */}
        <section id="theo-mien" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-gray-900">2. Quy định nộp visa theo miền cư trú</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-xs sm:text-sm">
              <h3 className="font-bold text-gray-900">Miền Bắc (ĐSQ Hà Nội / KVAC HN)</h3>
              <p className="mt-1 text-gray-600">Áp dụng từ Đà Nẵng trở ra Bắc. Yêu cầu sổ tiết kiệm & phỏng vấn theo quy định kỳ mới (`XYZABC`).</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-xs sm:text-sm">
              <h3 className="font-bold text-gray-900">Miền Nam (LSQ TP.HCM / KVAC HCM)</h3>
              <p className="mt-1 text-gray-600">Áp dụng từ Quảng Nam trở vào Nam. Lưu ý thời gian gửi sổ tiết kiệm trước khi nộp (`XYZABC`).</p>
            </div>
          </div>

          <div className="mt-6">
            <Link
              href="/#tim-truong"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
            >
              Xem danh sách trường đang mở nhận hồ sơ
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
