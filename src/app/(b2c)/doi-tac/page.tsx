import Link from "next/link";
import {
  ChevronRight,
  Building2,
  Handshake,
  Mail,
  Phone,
  MessageCircle,
  CheckCircle2,
  MapPin,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { MouGallery } from "@/features/site-images/components/mou-gallery";

const AMK_HIGHLIGHTS = [
  "Tuyển sinh trực tiếp và minh bạch cho hệ tiếng Hàn (D-4-1) & hệ chuyên ngành (D-2).",
  "Quy trình sàng lọc hồ sơ bài bản, kiểm soát tỷ lệ chuyên cần và chất lượng học sinh trước khi nộp trường.",
  "Đội ngũ xử lý hồ sơ song ngữ Việt – Hàn, phản hồi nhanh qua Email, KakaoTalk và Zalo.",
];

export default function DoiTacPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500">
          <Link href="/" className="hover:text-brand">
            Trang chủ
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-900">
            Hợp tác &amp; Đối tác (B2B)
          </span>
        </nav>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">
            <Handshake className="h-3.5 w-3.5" />
            Dành cho Đối tác B2B
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-gray-900 sm:text-3xl">
            Hợp tác tuyển sinh cùng AMK — Du học Hàn Quốc
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            AMK là đơn vị tư vấn và kết nối tuyển sinh du học Hàn Quốc tại Việt Nam, hướng tới sự minh bạch dữ liệu trường học, chuẩn hóa hồ sơ và đồng hành dài hạn cùng các Trường Đại học/Học viện Hàn Quốc cũng như các Trung tâm du học đối tác.
          </p>

          <ul className="mt-5 space-y-2.5 text-sm text-gray-700">
            {AMK_HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          {/* Khối 1: Trường ĐH / Học viện Hàn Quốc */}
          <article id="truong-han-quoc" className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-tint text-brand">
                  <Building2 className="h-5 w-5" />
                </span>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand">
                    Đối tác Trường học
                  </span>
                  <h2 className="text-lg font-bold text-gray-900">
                    Trường Đại học / Học viện Hàn Quốc
                  </h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-gray-600">
                AMK kết nối nguồn học sinh Việt Nam đã được sàng lọc kỹ về học lực, tài chính và động cơ học tập; hỗ trợ truyền thông thông tin tuyển sinh, học bổng chính thức của quý trường đến đúng đối tượng.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-gray-600">
                <li>• Ký kết MOU hợp tác tuyển sinh trực tiếp</li>
                <li>• Cập nhật chỉ tiêu, học phí &amp; học bổng từng kỳ</li>
                <li>• Phối hợp tổ chức phỏng vấn &amp; hội thảo tuyển sinh</li>
              </ul>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-gray-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Kênh liên hệ dành riêng cho Trường Hàn Quốc
              </p>
              <a
                href="mailto:amk@amkorea.vn?subject=H%E1%BB%A3p%20t%C3%A1c%20tuy%E1%BB%83n%20sinh%20-%20Tr%C6%B0%E1%BB%9Dng%20H%C3%A0n%20Qu%E1%BB%91c"
                className="flex min-h-[44px] items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
              >
                <Mail className="h-4 w-4" />
                Email: amk@amkorea.vn
              </a>
              <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm font-semibold text-gray-800">
                <MessageCircle className="h-4 w-4 text-brand" />
                <span>KakaoTalk: 098 447 33 99</span>
              </div>
            </div>
          </article>

          {/* Khối 2: Trung tâm du học đối tác */}
          <article id="trung-tam-du-hoc" className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-tint text-brand">
                  <Handshake className="h-5 w-5" />
                </span>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand">
                    Đối tác Trung gian
                  </span>
                  <h2 className="text-lg font-bold text-gray-900">
                    Trung tâm du học &amp; Cộng tác viên
                  </h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-gray-600">
                Hợp tác xử lý hồ sơ, xin thư mời nhập học (Invoice), hỗ trợ luyện phỏng vấn và chia sẻ quỹ trường đa dạng từ Top 1%, Top 2% đến hệ chuyên ngành D-2.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-gray-600">
                <li>• Quy trình tiếp nhận &amp; theo dõi hồ sơ minh bạch</li>
                <li>• Hướng dẫn chuẩn bị hồ sơ theo yêu cầu của từng trường</li>
                <li>• Cập nhật thông tin tuyển sinh &amp; học bổng từng kỳ</li>
              </ul>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-gray-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Kênh liên hệ dành riêng cho Trung tâm đối tác
              </p>
              <a
                href="tel:+84984473399"
                className="flex min-h-[44px] items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
              >
                <Phone className="h-4 w-4" />
                Hotline B2B: +84 98 447 33 99
              </a>
              <a
                href="https://zalo.me/84984473399"
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 hover:border-brand hover:text-brand"
              >
                <MessageCircle className="h-4 w-4 text-brand" />
                Zalo Đối tác: 098 447 33 99
              </a>
            </div>
          </article>

          {/* Khối 3: Trường Đại học / Cao đẳng tại Việt Nam */}
          <article id="truong-viet-nam" className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-tint text-brand">
                  <Building2 className="h-5 w-5" />
                </span>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand">
                    Đối tác Giáo dục VN
                  </span>
                  <h2 className="text-lg font-bold text-gray-900">
                    Trường Đại học / Cao đẳng tại Việt Nam
                  </h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-gray-600">
                Kết nối các trường Đại học, Cao đẳng tại Việt Nam với hệ thống hơn 40 trường đối tác tại Hàn Quốc để triển khai chương trình liên kết đào tạo, chuyển tiếp 2+2, 3+1 và trao đổi sinh viên.
              </p>
              <ul className="mt-4 space-y-2 text-xs text-gray-600">
                <li>• Kết nối ký kết MOU trực tiếp với trường Hàn Quốc</li>
                <li>• Tổ chức hội thảo hướng nghiệp &amp; học bổng cho sinh viên</li>
                <li>• Hỗ trợ thủ tục visa, đón sân bay &amp; quản lý sinh viên tại Hàn</li>
              </ul>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-gray-100 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                Kênh liên hệ dành riêng cho Trường tại Việt Nam
              </p>
              <a
                href="mailto:amk@amkorea.vn?subject=Hop%20tac%20lien%20ket%20Dai%20hoc%20Viet%20Nam%20-%20AMK"
                className="flex min-h-[44px] items-center gap-2 rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-gray-800"
              >
                <Mail className="h-4 w-4" />
                Email: amk@amkorea.vn
              </a>
              <a
                href="tel:+84984473399"
                className="flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-800 hover:border-brand hover:text-brand"
              >
                <Phone className="h-4 w-4 text-brand" />
                Hotline: +84 98 447 33 99
              </a>
            </div>
          </article>
        </section>

        <MouGallery />

        <section className="rounded-2xl border border-gray-200 bg-gray-50 p-6 space-y-3">
          <div className="flex items-start gap-2.5 text-sm text-gray-700">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            <div>
              <p>
                <span className="font-bold text-gray-900">Văn phòng Hà Nội:</span> Đại Độ, Thiên Lộc, Đông Anh, Hà Nội
              </p>
              <p className="mt-1">
                <span className="font-bold text-gray-900">Văn phòng Seoul:</span> Phòng 301, số 36-5 Jong-ro 51-gil, Changsin-dong, Jongno-gu, Seoul
                <span lang="ko" className="block text-xs text-gray-500">서울특별시 종로구 종로51길 36-5, 301호 (창신동)</span>
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-white p-4 text-xs text-gray-700">
            <p className="font-bold text-gray-900">Thông tin pháp lý &amp; năng lực AMK:</p>
            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
              <li>• Giấy phép hoạt động tư vấn du học: <strong>XXX</strong></li>
              <li>• Mã số doanh nghiệp: <strong>XXX</strong></li>
              <li>• Đội ngũ chuyên viên: <strong>XXX</strong></li>
              <li>• Văn phòng: <strong>Hà Nội và Seoul</strong></li>
            </ul>
          </div>
        </section>
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
