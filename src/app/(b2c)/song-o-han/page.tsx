import Link from "next/link";
import {
  ChevronRight,
  Clock,
  Train,
  Briefcase,
  Home,
  HeartPulse,
  Phone,
  MapPin,
} from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";

const QUICK_FACTS = [
  { label: "Múi giờ", value: "GMT+9 (Nhanh hơn Việt Nam 2 tiếng)" },
  { label: "Tiền tệ", value: "Won Hàn Quốc (KRW) — 1.000 KRW ≈ 18.000 VNĐ" },
  {
    label: "Kỳ nhập học",
    value: "Tháng 3, 6, 9, 12 (Hệ tiếng) · Tháng 3, 9 (Chuyên ngành)",
  },
  {
    label: "Số khẩn cấp",
    value: "Cảnh sát: 112 · Cứu hỏa/Cấp cứu: 119 · Hỗ trợ người nước ngoài: 1345",
  },
];

const DAILY_LIFE_CARDS = [
  {
    icon: Home,
    title: "Nhà ở & Chi phí sinh hoạt",
    items: [
      "Ký túc xá (기숙사): 250.000 – 450.000 KRW/tháng (an toàn, tiện đi lại cho năm đầu).",
      "Phòng trọ One-room / Goshiwon: 350.000 – 650.000 KRW/tháng tùy khu vực Seoul hay tỉnh.",
      "Ăn uống tại canteen trường: 4.500 – 6.500 KRW/suất; tự nấu ăn giúp tiết kiệm 30–40%.",
    ],
  },
  {
    icon: Train,
    title: "Đi lại & Thẻ giao thông",
    items: [
      "Thẻ T-money hoặc Cashbee dùng chung cho tàu điện ngầm, xe buýt và cửa hàng tiện lợi.",
      "Giá vé tàu điện ngầm vùng Seoul từ 1.550 KRW/lượt (áp dụng từ 28/06/2025), miễn phí chuyển tuyến trong 30 phút. (Cập nhật: 12/2026 — link nguồn: https://www.koreajoongangdaily.com/korea/seoul-subway-prices-rising-to-1550-won-on-june-28/11965075)",
      "Cài ứng dụng Naver Map hoặc KakaoMap để tra cứu tuyến xe chính xác từng phút.",
    ],
  },
  {
    icon: Briefcase,
    title: "Quy định làm thêm (아르바이트)",
    items: [
      "Sinh viên hệ tiếng D-4-1 được phép làm thêm sau 6 tháng nhập cảnh nếu đạt tỷ lệ chuyên cần ≥ 90%.",
      "Phải xin giấy phép làm thêm tại Cục Quản lý Xuất nhập cảnh (HiKorea) trước khi đi làm.",
      "Mức lương tối thiểu tại Hàn Quốc: 10.320 KRW/giờ (năm 2026) và 10.700 KRW/giờ (năm 2027); phổ biến tại quán ăn, cửa hàng tiện lợi, kho vận. (Cập nhật: 12/2026 — link nguồn: https://asianews.network/south-korea-sets-2027-minimum-wage-at-us7-19-per-hour-up-3-7/)",
    ],
  },
  {
    icon: HeartPulse,
    title: "Bảo hiểm & Thẻ cư trú (ARC)",
    items: [
      "Đăng ký Thẻ người nước ngoài (ARC) trong vòng 90 ngày kể từ ngày nhập cảnh.",
      "Tham gia Bảo hiểm Y tế Quốc dân Hàn Quốc (NHIS) bắt buộc để được hỗ trợ 50–70% viện phí.",
      "Mở tài khoản ngân hàng (Woori, Shinhan, Hana) và sim chính chủ ngay khi có ARC.",
    ],
  },
];

const CITIES = [
  {
    name: "Seoul",
    desc: "Trung tâm kinh tế – văn hóa, nhiều trường top đầu, cơ hội việc làm thêm đa dạng nhưng chi phí sinh hoạt cao hơn.",
  },
  {
    name: "Incheon & Gyeonggi",
    desc: "Liền kề Seoul, giao thông thuận tiện bằng tàu điện ngầm, học phí và tiền nhà dễ chịu hơn nội đô Seoul.",
  },
  {
    name: "Daegu & Busan",
    desc: "Thành phố lớn miền Nam, khí hậu ấm áp, cộng đồng du học sinh Việt Nam đông đảo, chi phí sinh hoạt hợp lý.",
  },
  {
    name: "Daejeon & Gwangju",
    desc: "Môi trường học thuật yên tĩnh, nhiều học bổng từ trường công lập và tư thục, chi phí tiết kiệm.",
  },
];

export default function SongOHanPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500">
          <Link href="/" className="hover:text-brand">
            Trang chủ
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-900">Nhịp sống tại Hàn</span>
        </nav>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">
            <Clock className="h-3.5 w-3.5" />
            Cẩm nang sinh hoạt thực tế cho du học sinh
          </span>
          <h1 className="mt-3 text-2xl font-extrabold text-gray-900 sm:text-3xl">
            Nhịp sống tại Hàn Quốc
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            Tổng hợp những thông tin thiết yếu nhất về sinh hoạt, đi lại, bảo hiểm, quy định làm thêm và nhịp sống tại các thành phố học tập lớn ở Hàn Quốc.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {QUICK_FACTS.map((f) => (
              <div
                key={f.label}
                className="rounded-xl border border-gray-200 bg-gray-50 p-4"
              >
                <span className="text-xs font-semibold text-brand">{f.label}</span>
                <p className="mt-1 text-sm font-bold text-gray-900">{f.value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {DAILY_LIFE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article
                key={card.title}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-tint text-brand">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h2 className="text-base font-bold text-gray-900">
                    {card.title}
                  </h2>
                </div>
                <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-gray-600">
                  {card.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </section>

        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-brand" />
            <h2 className="text-xl font-bold text-gray-900">
              Chọn thành phố học tập phù hợp
            </h2>
          </div>
          <p className="mt-1 text-sm text-gray-600">
            Mỗi khu vực tại Hàn Quốc có đặc thù riêng về học phí, sinh hoạt phí và cơ hội việc làm.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {CITIES.map((city) => (
              <div
                key={city.name}
                className="rounded-xl border border-gray-200 bg-gray-50 p-4"
              >
                <h3 className="font-bold text-gray-900">{city.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                  {city.desc}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/#tim-truong"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
            >
              Tra cứu trường theo thành phố
            </Link>
            <Link
              href="/phu-huynh"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 hover:border-brand hover:text-brand"
            >
              Xem mục Dành cho phụ huynh
            </Link>
            <a
              href="tel:+84984473399"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-800 hover:border-brand hover:text-brand"
            >
              <Phone className="h-4 w-4 text-brand" />
              Hỏi đáp cùng AMK
            </a>
          </div>
        </section>
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
