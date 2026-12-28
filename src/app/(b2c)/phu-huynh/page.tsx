import Link from "next/link";
import {
  ChevronRight,
  ShieldCheck,
  Phone,
  FileCheck2,
  PlaneLanding,
  MessageSquareHeart,
  MapPin,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { MouGallery } from "@/features/site-images/components/mou-gallery";

const PARENT_PILLARS = [
  {
    icon: FileCheck2,
    title: "1. Minh bạch tài chính ngay từ đầu",
    desc: "AMK bóc tách rõ ràng thành 2 nhóm: chi phí cố định (học phí + phí tư vấn du học + vé máy bay + phí visa...) và chi phí linh hoạt (chỗ ở + ăn uống + vui chơi...). Xem bảng tính chi tiết tại trang Chi phí & Học bổng.",
  },
  {
    icon: PlaneLanding,
    title: "2. Đón sân bay & Ổn định cuộc sống",
    desc: "Học sinh được hướng dẫn thủ tục nhập cảnh, đón sân bay, nhận phòng ký túc xá, làm thẻ cư trú (ARC), mở tài khoản ngân hàng và đăng ký bảo hiểm y tế quốc dân.",
  },
  {
    icon: MessageSquareHeart,
    title: "3. Đồng hành xuyên suốt cùng gia đình",
    desc: "Phụ huynh được cập nhật tiến độ hồ sơ, lịch phỏng vấn, kết quả visa và tình hình học tập của con trong giai đoạn đầu sang Hàn Quốc.",
  },
];

// Mức tổng lấy từ trang /chi-phi, sửa số ở đó thì sửa cả ở đây và faqs.json
const PARENT_FAQS = [
  {
    q: "Gia đình cần chuẩn bị tài chính ban đầu khoảng bao nhiêu?",
    a: "Tùy theo trường công lập hay tư thục và khu vực (Seoul hay tỉnh), tổng chi phí năm đầu hệ tiếng khoảng 255 – 590 triệu VNĐ. Mức này gồm học phí 4 kỳ, phí hồ sơ, 12 tháng sinh hoạt kể cả chỗ ở, sách vở, vé máy bay và phí visa; chưa gồm phí dịch vụ AMK, sổ tiết kiệm và tiền cọc phòng trọ. Cách tính nằm ở trang Chi phí & Học bổng. AMK sẽ lập bảng dự toán chi tiết theo từng trường để gia đình chủ động.",
  },
  {
    q: "Nếu chẳng may trượt visa thì chi phí xử lý như thế nào?",
    a: "Các khoản học phí đã đóng cho trường Hàn Quốc được hoàn lại theo quy định của từng trường. Chính sách hoàn phí dịch vụ tại Việt Nam được ghi rõ trong hợp đồng minh bạch trước khi gia đình ký kết.",
  },
  {
    q: "Con mới sang chưa biết tiếng Hàn nhiều thì có xoay xở được không?",
    a: "Trước khi bay, học sinh được đào tạo tiếng Hàn giao tiếp cơ bản và kỹ năng sống. Khi sang tới nơi, AMK hỗ trợ kết nối với cộng đồng du học sinh Việt Nam tại trường và hướng dẫn các thủ tục thiết yếu.",
  },
];

export default function PhuHuynhPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500">
          <Link href="/" className="hover:text-brand">
            Trang chủ
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-900">Dành cho phụ huynh</span>
        </nav>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">
            <ShieldCheck className="h-3.5 w-3.5" />
            Dành riêng cho Bố Mẹ &amp; Gia đình
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-gray-900 sm:text-3xl">
            Minh bạch tài chính, an toàn &amp; đồng hành cùng con tại Hàn Quốc
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            AMK hiểu rằng gửi con đi du học là quyết định lớn của cả gia đình. Chúng tôi đặt sự rõ ràng về chi phí, pháp lý và sự an toàn của học sinh lên hàng đầu.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {PARENT_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-gray-200 bg-gray-50 p-5"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-tint text-brand">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h2 className="mt-3 font-bold text-gray-900">{pillar.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <MouGallery />

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-gray-900">
            Câu hỏi phụ huynh thường quan tâm
          </h2>
          <div className="mt-4 space-y-4">
            {PARENT_FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-gray-200 bg-gray-50 p-4"
              >
                <h3 className="text-sm font-bold text-gray-900">{item.q}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-gray-900">
            Trao đổi trực tiếp với đội ngũ AMK
          </h2>
          <p className="mt-1.5 text-sm text-gray-600">
            Phụ huynh có thể gọi điện, nhắn Zalo hoặc ghé trực tiếp văn phòng để được tư vấn lộ trình và xem bảng chi phí mẫu.
          </p>
          <div className="mt-4 flex items-start gap-2 text-sm text-gray-700">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            <span>
              Văn phòng Hà Nội: Đại Độ, Thiên Lộc, Đông Anh
              <span className="mt-1 block">Văn phòng Seoul: Phòng 301, số 36-5 Jong-ro 51-gil, Changsin-dong, Jongno-gu</span>
            </span>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="tel:+84984473399"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
            >
              <Phone className="h-4 w-4" />
              Gọi trực tiếp: 098 447 33 99
            </a>
            <a
              href="https://zalo.me/84984473399"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 hover:border-brand hover:text-brand"
            >
              Nhắn Zalo cho Tư vấn viên
            </a>
          </div>
        </section>
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
