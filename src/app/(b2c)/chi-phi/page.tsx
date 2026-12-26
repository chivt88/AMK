import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { ShareBar } from "@/components/ui/share-bar";

const CITY_COSTS = [
  { city: "Seoul", rent: "450.000 – 650.000", food: "350.000 – 500.000", transit: "60.000", utilities: "70.000" },
  { city: "Incheon / Gyeonggi", rent: "350.000 – 450.000", food: "300.000 – 400.000", transit: "60.000", utilities: "60.000" },
  { city: "Daegu / Daejeon / Gwangju", rent: "250.000 – 350.000", food: "250.000 – 350.000", transit: "50.000", utilities: "50.000" },
];

const BUDGET_7_STEPS = [
  "1. Phí dịch vụ & xử lý hồ sơ tại Việt Nam (XYZABC VND)",
  "2. Phí xét hồ sơ nộp trường Hàn Quốc (~70.000 – 150.000 KRW)",
  "3. Học phí kỳ/năm đầu đóng theo Invoice của trường",
  "4. Ký túc xá 6 tháng đầu (hoặc tiền cọc thuê phòng)",
  "5. Sổ tiết kiệm chứng minh tài chính (10.000 – 20.000 USD / 20 triệu KRW)",
  "6. Vé máy bay 1 chiều + Bảo hiểm + Khám lao",
  "7. Sinh hoạt phí 2–3 tháng đầu mang theo khi mới sang",
];

export default function ChiPhiPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500">
          <Link href="/" className="hover:text-brand">Trang chủ</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-900">Chi phí & Học bổng</span>
        </nav>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                Chi phí chỉ mang tính tham khảo · Tỷ giá tạm tính: 1 KRW ≈ 18,5 VND (26/12/2026)
              </span>
              <h1 className="mt-3 text-2xl font-extrabold text-gray-900 sm:text-3xl">
                Tổng chi phí năm đầu & Bảng so sánh theo thành phố
              </h1>
              <p className="mt-1 text-sm text-gray-600">
                Tách rõ khoản bắt buộc đóng cho trường/AMK và khoản sinh hoạt ước tính để gia đình chủ động tài chính.
              </p>
            </div>
            <ShareBar title="Chi phí du học Hàn Quốc" />
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
              <h2 className="text-sm font-bold text-gray-900">Khoản bắt buộc (Đóng theo Invoice & hợp đồng)</h2>
              <ul className="mt-3 space-y-2 text-xs text-gray-700">
                <li>• Học phí năm đầu: 6.000.000 – 14.000.000 KRW (~111 – 259 triệu VND)</li>
                <li>• Ký túc xá 6 tháng: 900.000 – 2.100.000 KRW</li>
                <li>• Phí hồ sơ & dịch vụ AMK: XYZABC VND</li>
              </ul>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
              <h2 className="text-sm font-bold text-gray-900">Khoản ước tính (Sinh hoạt tự túc tại Hàn)</h2>
              <ul className="mt-3 space-y-2 text-xs text-gray-700">
                <li>• Ăn uống & đi lại: 300.000 – 550.000 KRW/tháng</li>
                <li>• Bảo hiểm y tế (NHIS) & thẻ cư trú (ARC): XYZABC KRW</li>
                <li>• Tổng dự trù năm đầu: ~160 – 280 triệu VND (tùy vùng)</li>
              </ul>
            </div>
          </div>
        </section>

        {/* #85: Bảng so sánh 4 khoản sinh hoạt theo thành phố */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-gray-900">So sánh sinh hoạt phí theo thành phố (KRW/tháng)</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
                  <th className="p-3">Thành phố</th>
                  <th className="p-3">Nhà ở</th>
                  <th className="p-3">Ăn uống</th>
                  <th className="p-3">Đi lại</th>
                  <th className="p-3">Điện nước</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {CITY_COSTS.map((c) => (
                  <tr key={c.city}>
                    <td className="p-3 font-bold text-gray-900">{c.city}</td>
                    <td className="p-3 text-gray-700">{c.rent}</td>
                    <td className="p-3 text-gray-700">{c.food}</td>
                    <td className="p-3 text-gray-700">{c.transit}</td>
                    <td className="p-3 text-gray-700">{c.utilities}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* #25: Ngân sách 7 bước */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-gray-900">7 khoản ngân sách cần chuẩn bị theo thứ tự</h2>
          <ul className="mt-4 space-y-2 text-sm text-gray-700">
            {BUDGET_7_STEPS.map((step) => (
              <li key={step} className="rounded-lg bg-gray-50 px-4 py-2.5 font-medium">
                {step}
              </li>
            ))}
          </ul>
        </section>
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
