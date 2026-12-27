import Link from "next/link";
import { ChevronRight, ArrowRight, Info } from "lucide-react";
import checklistData from "../../../../supabase/seed/checklist-items.json";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { ShareBar } from "@/components/ui/share-bar";

export const metadata = {
  title: "Hồ sơ & Visa du học Hàn Quốc | AMK",
  description:
    "Danh mục giấy tờ cơ bản nộp trường Hàn Quốc, hồ sơ xin Visa tại ĐSQ/LSQ/KVAC và quy định theo nơi cư trú.",
};

// Các trang chính thức đã mở và đọc ngày 26/12/2026.
const SOURCES = {
  hanoiStudy: "https://visaforkorea-vt.com/customercenter/notice/view/611", // hồ sơ du học, sửa 11/06/2026
  hanoiArea: "https://www.visaforkorea-vt.com/customercenter/notice/view/641", // chia khu vực, đăng 30/06/2022
  hanoiInterview: "https://visaforkorea-vt.com/customercenter/notice/view/876", // miễn phỏng vấn, 17/07/2024
  apostille: "https://visaforkorea-vt.com/customercenter/notice/view/977", // 21/09/2026
  daNangArea: "https://www.mofa.go.kr/vn-danang-vi/brd/m_22986/view.do?seq=47", // Huế, Đà Nẵng, Quảng Ngãi
  daNangStudy: "https://overseas.mofa.go.kr/vn-danang-vi/brd/m_22987/view.do?seq=55", // danh sách hồ sơ D-2, D-4
  hcmArea: "https://www.visaforkorea-hc.com/customercenter/notice/view/872?lang=vn", // từ Quảng Ngãi trở ra không thuộc TP.HCM
  hcmStudy: "https://overseas.mofa.go.kr/vn-hochiminh-vi/brd/m_3360/view.do?seq=6", // tệp D-4, D-2 ngày 05/01/2026
};

function SourceLink({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-xs text-gray-500 underline hover:text-brand">
      {children}
    </a>
  );
}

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
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">
                  <Info className="h-3.5 w-3.5 shrink-0" />
                  Thông tin tham khảo – cần kiểm tra lại trước khi nộp
                </span>
                <span>Đọc nguồn ngày 26/12/2026</span>
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-gray-900 sm:text-3xl">
                Hồ sơ & Visa
              </h1>
            </div>
            <ShareBar title="Checklist hồ sơ & visa Hàn Quốc" />
          </div>

          {/* #31: Hộp TL;DR */}
          <div className="mt-6 rounded-xl border-l-4 border-brand bg-brand-tint p-4 text-sm text-gray-800">
            <strong className="block text-brand">Thông tin quan trọng (TL;DR):</strong>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs sm:text-sm">
              <li>Từ 11/09/2026, giấy tờ công của Việt Nam nộp cho Hàn Quốc chỉ cần chứng nhận Apostille của Bộ Ngoại giao Việt Nam. Riêng bằng và học bạ phổ thông có thể còn được chọn hợp pháp hóa lãnh sự. Hãy hỏi trường và nơi nộp visa muốn nhận loại nào. <SourceLink href={SOURCES.apostille}>Nguồn: KVAC Hà Nội</SourceLink></li>
              <li>Nơi nộp visa phụ thuộc địa chỉ thường trú (CT07): Huế, Đà Nẵng (gồm Quảng Nam cũ) và Quảng Ngãi nộp Tổng Lãnh sự quán tại Đà Nẵng; các tỉnh phía Bắc nộp KVAC Hà Nội; các tỉnh phía Nam nộp KVAC TP.HCM.</li>
              <li>Sổ tiết kiệm: D-4 tối thiểu 10 triệu KRW (trường ở vùng thủ đô) hoặc 8 triệu KRW (vùng khác), gửi từ 6 tháng; D-2 tối thiểu 20 triệu hoặc 16 triệu KRW, gửi từ 3 tháng.</li>
            </ul>
          </div>

          {/* #32: Mục lục đầu bài */}
          <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold">
            <a href="#giay-to" className="rounded-lg bg-gray-100 px-3 py-1.5 text-gray-700 hover:text-brand">1. Bảng giấy tờ & Nơi cấp</a>
            <a href="#theo-mien" className="rounded-lg bg-gray-100 px-3 py-1.5 text-gray-700 hover:text-brand">2. Quy định theo miền</a>
          </div>
        </section>

        {/* #37: Bảng giấy tờ cơ bản nộp trường Hàn Quốc */}
        <section id="giay-to" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-gray-900">1. Bảng giấy tờ cơ bản cần chuẩn bị (Nộp trường Hàn Quốc)</h2>
          <p className="mt-1 text-xs text-gray-600 sm:text-sm">
            Danh mục giấy tờ phổ biến theo yêu cầu chung của các trường Đại học Hàn Quốc.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
                  <th className="p-3">Giấy tờ</th>
                  <th className="p-3">Bắt buộc</th>
                  <th className="p-3">Loại</th>
                  <th className="p-3">Ghi chú</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {[
                  { name: "Hộ chiếu (còn hạn trên 6 tháng)", req: "Có", type: "Bản gốc + Bản photo", note: "Bắt buộc có khi nộp hồ sơ" },
                  { name: "Ảnh thẻ (3.5×4.5cm nền trắng)", req: "Có", type: "Bản gốc (ảnh in + file mềm)", note: "Chụp trong 6 tháng gần nhất" },
                  { name: "CCCD của học sinh", req: "Có", type: "Bản dịch công chứng", note: "Tùy yêu cầu của trường" },
                  { name: "CCCD của bố và mẹ (hoặc người bảo lãnh)", req: "Có", type: "Bản dịch công chứng", note: "Tùy yêu cầu của trường" },
                  { name: "Giấy khai sinh", req: "Có", type: "Bản dịch công chứng / Chứng thực lãnh sự", note: "Chứng minh quan hệ gia đình" },
                  { name: "Giấy xác nhận thông tin cư trú (CT07)", req: "Có", type: "Bản dịch công chứng", note: "Xin tại Công an xã/phường" },
                  { name: "Bằng tốt nghiệp THPT / Đại học", req: "Có", type: "Bản dịch công chứng + Chứng thực lãnh sự (Apostille)", note: "Có thể dùng Giấy CNTN tạm thời nếu mới tốt nghiệp" },
                  { name: "Học bạ THPT / Bảng điểm Đại học", req: "Có", type: "Bản dịch công chứng + Chứng thực lãnh sự (Apostille)", note: "Đủ điểm các kỳ học" },
                  { name: "Kế hoạch học tập & Giới thiệu bản thân", req: "Có", type: "Bản viết tay hoặc đánh máy (tiếng Hàn/Anh)", note: "Tùy yêu cầu của trường" },
                  { name: "Giấy xác nhận nghề nghiệp & thu nhập bố mẹ", req: "Có", type: "Bản dịch công chứng", note: "Tùy yêu cầu của trường (HĐLĐ, GPKD, xác nhận lương)" },
                  { name: "Sổ tiết kiệm chứng minh tài chính", req: "Có", type: "Bản gốc + Giấy xác nhận số dư ngân hàng", note: "D-4: 8–10 triệu KRW; D-2: 16–20 triệu KRW" },
                  { name: "Chứng chỉ TOPIK / IELTS", req: "Không", type: "Bản sao công chứng / Bản in kết quả", note: "Tùy yêu cầu của trường (bắt buộc nếu vào thẳng D-2)" },
                ].map((row) => (
                  <tr key={row.name}>
                    <td className="p-3 font-semibold text-gray-900">{row.name}</td>
                    <td className={`p-3 font-semibold ${row.req === "Có" ? "text-brand" : "text-gray-500"}`}>
                      {row.req}
                    </td>
                    <td className="p-3 text-gray-700">{row.type}</td>
                    <td className="p-3 text-gray-600">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* #38: Tách quy định theo miền & Giấy tờ xin Visa */}
        <section id="theo-mien" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-gray-900">2. Quy định &amp; Hồ sơ nộp xin Visa theo nơi cư trú</h2>
          <div className="mt-4 overflow-x-auto">
            <h3 className="mb-2 text-sm font-bold text-gray-900">Giấy tờ cần cung cấp khi xin Visa (ĐSQ / LSQ / KVAC)</h3>
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50 text-gray-700">
                  <th className="p-3">Giấy tờ xin Visa</th>
                  <th className="p-3">Bắt buộc</th>
                  <th className="p-3">Loại</th>
                  <th className="p-3">Ghi chú</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {[
                  { name: "Đơn xin cấp Visa du học", req: "Có", type: "Bản khai theo mẫu ĐSQ/LSQ", note: "Khai đầy đủ, dán ảnh thẻ 3.5×4.5cm" },
                  { name: "Hộ chiếu gốc", req: "Có", type: "Bản gốc", note: "Còn hạn tối thiểu 6 tháng" },
                  { name: "Thư mời nhập học / Mã code Visa", req: "Có", type: "Bản gốc từ trường Hàn Quốc", note: "Kèm giấy xác nhận đã đóng học phí (Invoice)" },
                  { name: "Giấy khám sức khỏe (Khám lao phổi)", req: "Có", type: "Bản gốc (bệnh viện chỉ định)", note: "Chỉ định theo danh sách của ĐSQ/LSQ" },
                  { name: "Bằng cấp & Học bạ đã chứng thực", req: "Có", type: "Bản dịch công chứng + Chứng thực lãnh sự", note: "Trường top 1% có thể được miễn giảm theo quy định" },
                  { name: "Hồ sơ chứng minh tài chính & nhân thân", req: "Có", type: "Bản gốc + Bản dịch công chứng", note: "Sổ tiết kiệm, CT07, giấy khai sinh, thu nhập bố mẹ" },
                ].map((row) => (
                  <tr key={row.name}>
                    <td className="p-3 font-semibold text-gray-900">{row.name}</td>
                    <td className="p-3 font-semibold text-brand">{row.req}</td>
                    <td className="p-3 text-gray-700">{row.type}</td>
                    <td className="p-3 text-gray-600">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-xs sm:text-sm">
              <h3 className="font-bold text-gray-900">Miền Bắc (ĐSQ / KVAC Hà Nội)</h3>
              <p className="mt-1 text-gray-600">Các tỉnh phía Bắc, không gồm Huế, Đà Nẵng và Quảng Ngãi. Về nguyên tắc nộp ở khu vực nơi tốt nghiệp bậc học cuối; đổi địa chỉ chỉ để xin visa có thể bị từ chối. Diện D-4-1, D-2-1, D-2-2, D-2-3 có thể phải phỏng vấn; một số trường hợp được miễn, như có TOPIK 2 (D-4-1) hoặc TOPIK 3 (D-2).</p>
              <p className="mt-2"><SourceLink href={SOURCES.hanoiStudy}>Hồ sơ du học</SourceLink> · <SourceLink href={SOURCES.hanoiArea}>Khu vực</SourceLink> · <SourceLink href={SOURCES.hanoiInterview}>Phỏng vấn</SourceLink></p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-xs sm:text-sm">
              <h3 className="font-bold text-gray-900">Miền Trung (Tổng Lãnh sự quán Đà Nẵng)</h3>
              <p className="mt-1 text-gray-600">Huế, Đà Nẵng, Quảng Ngãi. Nhận hồ sơ D-2 và D-4 trực tiếp, bắt buộc đặt lịch hẹn. Người thường trú nơi khác cần tạm trú trong khu vực từ 6 tháng, ghi rõ trên CT07.</p>
              <p className="mt-2"><SourceLink href={SOURCES.daNangArea}>Khu vực</SourceLink> · <SourceLink href={SOURCES.daNangStudy}>Hồ sơ du học</SourceLink></p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-xs sm:text-sm">
              <h3 className="font-bold text-gray-900">Miền Nam (Tổng Lãnh sự quán / KVAC TP.HCM)</h3>
              <p className="mt-1 text-gray-600">Các tỉnh phía nam Quảng Ngãi. Trong lúc xét hồ sơ, học sinh có thể được yêu cầu phỏng vấn. Người thường trú từ Quảng Ngãi trở ra cần hỏi KVAC về quy định tạm trú cho từng loại visa.</p>
              <p className="mt-2"><SourceLink href={SOURCES.hcmArea}>Khu vực</SourceLink> · <SourceLink href={SOURCES.hcmStudy}>Hồ sơ du học</SourceLink></p>
            </div>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-gray-600">
            Mức sổ tiết kiệm nêu ở đầu trang giống nhau trong hướng dẫn của cả ba nơi; trường thuộc diện tư vấn (consulting) cần gửi từ 6 tháng kể cả D-2, theo KVAC Hà Nội. Thông báo chia khu vực của KVAC Hà Nội vẫn dùng tên tỉnh trước sáp nhập 01/07/2025. Chúng tôi chưa tìm thấy thông báo riêng cho khu vực Kon Tum cũ (nay thuộc Quảng Ngãi), nên hãy gọi hỏi trước khi nộp.
          </p>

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
