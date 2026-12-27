import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { ShareBar } from "@/components/ui/share-bar";

export const metadata = {
  title: "Chi phí du học Hàn Quốc & Học bổng | AMK",
  description:
    "Bảng tính chi phí du học Hàn Quốc năm đầu bằng VNĐ, tách rõ khoản bắt buộc và khoản ước tính theo từng thành phố.",
};

// Số liệu mở và đọc ngày 26/12/2026. Sửa số tại đây, mọi tổng trên trang tự tính lại.
type Range = readonly [min: number, max: number];

// webgia.com/ngoai-te/krw: trung bình 19,44; giá bán chuyển khoản thấp nhất 20,05. Làm tròn 20 vì gia đình phải MUA KRW.
const VND_PER_KRW = 20;
// webgia.com/ngoai-te/usd: trung bình 25.884
const VND_PER_USD = 25_884;

const MONTHS = 12;
const TERMS_PER_YEAR = 4; // khóa tiếng Hàn 10 tuần, 4 kỳ/năm (inukli.inu.ac.kr/inukli/6853/subview.do)

// Thẻ cư trú (ARC) 35.000 KRW từ 01/01/2025: moj.go.kr/bbs/immigration/47/590299/artclView.do
const ARC_FEE_KRW = 35_000;
// NHIS du học sinh 2026: sungshin.ac.kr/bbs/main_eng/4941/152421/artclView.do
const NHIS_MONTHLY_KRW = 79_320;
// Visa 1 lần trên 90 ngày: 50 USD (overseas.mofa.go.kr/vn-vi/wpge/m_2154/contents.do, danh sách hồ sơ LSQ Đà Nẵng)
const VISA_FEE_USD = 50;
// Phí nộp hộ KVAC: visaforkorea-vt.com/info/service
const KVAC_FEE_VND = 390_000;
// Giá "từ" khứ hồi phổ thông SGN/HAN/DAD - ICN, thấp nhất đến cao nhất trên trang: vietnamairlines.com/vi-vn/vé-máy-bay-đến-seoul
const AIRFARE_VND: Range = [6_899_000, 8_487_000];

// Đại học (D-2), bình quân cả năm công lập / tư thục: studyinkorea.go.kr/ko/plan/abroadExpenses.do
const UNDERGRAD_TUITION_KRW: Range = [4_265_842, 7_625_336];

// studyinkorea.go.kr/ko/life/livingExpense.do: đi lại 50-100 nghìn; liên lạc, bảo hiểm... 100-200 nghìn/tháng
const TRANSIT_KRW: Range = [50_000, 100_000];
const OTHER_KRW: Range = [100_000, 200_000]; // ĐÃ gồm NHIS, không cộng NHIS lần nữa
// Phần còn lại sau khi tách NHIS thành dòng riêng
const PERSONAL_KRW: Range = [OTHER_KRW[0] - NHIS_MONTHLY_KRW, OTHER_KRW[1] - NHIS_MONTHLY_KRW];

// Cả năm. Thấp: giáo trình 50.000/cấp x 4 kỳ (gogohanguk.com/en/blog/cost-of-studying-in-korea);
// cao: sách và đồ dùng 300.000/học kỳ x 2 (isa.ewha.ac.kr/oia/2264/subview.do)
const BOOKS_YEAR_KRW: Range = [200_000, 600_000];

type CityCost = {
  city: string;
  termTuition: Range;
  applicationFee: Range;
  rent: Range;
  food: Range;
  utilities: Range | null; // null = chưa có số liệu, không cộng vào tổng
};

// Tiền KTX theo học kỳ được chia cho 4 tháng (giả định của trang).
const CITY_COSTS: CityCost[] = [
  {
    city: "Seoul",
    // UOS 1,5 triệu (file.uos.ac.kr, brochure 2026); Ewha 1,85 triệu, phí hồ sơ 120.000 (elc.ewha.ac.kr, tuition 2026)
    termTuition: [1_500_000, 1_850_000],
    applicationFee: [50_000, 120_000],
    // KTX đôi Ewha 1,5 triệu/kỳ (isa.ewha.ac.kr/oia/2264/subview.do); phòng trọ TB 625.000 (segye.com/newsView/20260811519635, thứ cấp)
    rent: [375_000, 625_000],
    // thấp: studyinkorea; cao: ăn ngoài 23.539/ngày x 30 (Ewha)
    food: [200_000, 706_000],
    utilities: [0, 101_000], // 0 nếu ở KTX; ngoài KTX: Ewha
  },
  {
    city: "Incheon",
    termTuition: [1_300_000, 1_300_000], // ĐHQG Incheon: inukli.inu.ac.kr/inukli/6853/subview.do
    applicationFee: [70_000, 70_000],
    rent: [220_000, 400_000], // goshiwon: gobang.kr/contents/8215 (thứ cấp)
    food: [200_000, 328_000], // thấp: studyinkorea; cao: 3 bữa KTX ĐH Yeungnam 1.312.000/kỳ (yu.ac.kr/ic/exchange/estimated-costs.do)
    utilities: null,
  },
  {
    city: "Daegu / Daejeon / Gwangju",
    termTuition: [1_300_000, 1_400_000], // Woosong (wkli.wsu.ac.kr, 2026); Kyungpook (en.knu.ac.kr/admission/korean01.htm)
    applicationFee: [60_000, 70_000],
    rent: [230_000, 292_000], // goshiwon Gwangju: gobang.kr/contents/7571 (thứ cấp); KTX ĐH Yeungnam 1.168.000/kỳ
    food: [200_000, 328_000],
    utilities: null,
  },
];

const add = (...ranges: Range[]): Range => [
  ranges.reduce((sum, r) => sum + r[0], 0),
  ranges.reduce((sum, r) => sum + r[1], 0),
];
const times = (r: Range, n: number): Range => [r[0] * n, r[1] * n];
const span = (ranges: Range[]): Range => [
  Math.min(...ranges.map((r) => r[0])),
  Math.max(...ranges.map((r) => r[1])),
];

const VISA_COST_VND = VISA_FEE_USD * VND_PER_USD + KVAC_FEE_VND;
const VIETNAM_COSTS_VND = add(AIRFARE_VND, [VISA_COST_VND, VISA_COST_VND]);

const CITY_ROWS = CITY_COSTS.map((c) => {
  const tuition = times(c.termTuition, TERMS_PER_YEAR);
  const monthly = add(c.rent, c.food, TRANSIT_KRW, c.utilities ?? [0, 0], OTHER_KRW);
  const koreaKrw = add(tuition, c.applicationFee, [ARC_FEE_KRW, ARC_FEE_KRW], BOOKS_YEAR_KRW, times(monthly, MONTHS));
  return { ...c, tuition, monthly, totalVnd: add(times(koreaKrw, VND_PER_KRW), VIETNAM_COSTS_VND) };
});

const TUITION = span(CITY_ROWS.map((c) => c.tuition));
const APPLICATION_FEE = span(CITY_ROWS.map((c) => c.applicationFee));
const RENT = span(CITY_ROWS.map((c) => c.rent));
const FOOD = span(CITY_ROWS.map((c) => c.food));
const UTILITIES = span(CITY_ROWS.flatMap((c) => (c.utilities ? [c.utilities] : [])));
const MONTHLY = span(CITY_ROWS.map((c) => c.monthly));
const TOTAL_VND = span(CITY_ROWS.map((c) => c.totalVnd));

const num = (n: number) => Math.round(n).toLocaleString("vi-VN");
const fmt = ([min, max]: Range) => (min === max ? num(min) : `${num(min)} – ${num(max)}`);
const millions = (r: Range) => `${fmt([r[0] / 1e6, r[1] / 1e6])} triệu VND`;
const krwToMillions = (r: Range) => millions(times(r, VND_PER_KRW));

type CostItem = { label: string; amount: string; sub?: string };

const krwItem = (label: string, range: Range): CostItem => ({
  label,
  amount: `${fmt(range)} KRW`,
  sub: `~${range[1] * VND_PER_KRW < 1e7 ? `${fmt(times(range, VND_PER_KRW))} VND` : krwToMillions(range)}`,
});

const REQUIRED_ROWS: CostItem[] = [
  krwItem(`Học phí hệ tiếng (${TERMS_PER_YEAR} kỳ)`, TUITION),
  krwItem("Học phí ĐH (D-2) bình quân/năm, công lập – tư thục (để tham khảo, không cộng vào tổng hệ tiếng)", UNDERGRAD_TUITION_KRW),
  krwItem("Phí xét hồ sơ của trường", APPLICATION_FEE),
  krwItem("Thẻ cư trú (ARC)", [ARC_FEE_KRW, ARC_FEE_KRW]),
  { label: "Phí visa và phí nộp hồ sơ KVAC", amount: `${num(VISA_COST_VND)} VND` },
  { label: "Phí dịch vụ AMK (chưa cộng vào tổng)", amount: "Liên hệ báo giá" },
];

const LIVING_ROWS: CostItem[] = [
  krwItem("Chỗ ở / tháng (tùy thành phố)", RENT),
  krwItem("Ăn uống / tháng (tự nấu đến ăn ngoài)", FOOD),
  krwItem("Giao thông cơ bản / tháng (tàu điện, xe buýt)", TRANSIT_KRW),
  krwItem("Điện nước / tháng (ở ký túc xá thường đã gồm)", UTILITIES),
  krwItem("Bảo hiểm y tế (NHIS) / tháng", [NHIS_MONTHLY_KRW, NHIS_MONTHLY_KRW]),
  krwItem("Điện thoại, internet và chi phí khác / tháng", PERSONAL_KRW),
  krwItem("Cộng sinh hoạt / tháng (6 khoản trên)", MONTHLY),
  krwItem("Sách vở, đồ dùng học tập / năm", BOOKS_YEAR_KRW),
  { label: "Vé máy bay khứ hồi Việt Nam – Hàn Quốc", amount: `${fmt(AIRFARE_VND)} VND` },
];

// Cọc phòng trọ: Ewha 10 triệu (isa.ewha.ac.kr/oia/2264/subview.do); mức phổ biến 5-10 triệu (en.uhomes.com, thứ cấp).
// Cọc KTX: Ewha không thu, ĐH Sungshin 150.000 (sungshin.ac.kr/main_eng/15315/subview.do)
const REFUNDABLE_ROWS: CostItem[] = [
  krwItem("Chứng minh tài chính hệ tiếng (D-4): sổ tiết kiệm gửi từ 6 tháng, vẫn là tiền của gia đình", [8_000_000, 10_000_000]),
  krwItem("Chứng minh tài chính hệ đại học (D-2): sổ tiết kiệm gửi từ 3 tháng", [16_000_000, 20_000_000]),
  krwItem("Phí cọc phòng trọ: nhận lại khi trả phòng, trừ tiền thuê nợ hoặc hư hỏng (goshiwon thường cọc ít hoặc không cần)", [5_000_000, 10_000_000]),
  krwItem("Phí cọc ký túc xá: tùy trường, có trường không thu", [0, 150_000]),
  { label: "Học phí đã đóng nếu trượt visa", amount: "Theo Invoice", sub: "Hoàn theo quy định từng trường, có thể trừ phí" },
  { label: "Tiền nạp thẻ giao thông T-money còn dư", amount: "Tùy số dư", sub: "Hoàn lại được, có thể trừ phí nhỏ" },
];

function CostBox({ title, intro, rows, tone = "gray" }: { title: string; intro?: string; rows: CostItem[]; tone?: "gray" | "green" }) {
  return (
    <div className={`rounded-xl border p-5 ${tone === "green" ? "border-emerald-200 bg-emerald-50/50" : "border-gray-200 bg-gray-50"}`}>
      <h2 className="text-sm font-bold text-gray-900">{title}</h2>
      {intro && <p className="mt-1 text-xs text-gray-600">{intro}</p>}
      <ul className="mt-3 divide-y divide-gray-200/80 text-xs text-gray-700">
        {rows.map((row) => (
          <li key={row.label} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <span>{row.label}</span>
            <div className="sm:shrink-0 sm:text-right">
              <div className="font-semibold text-gray-900">{row.amount}</div>
              {row.sub && <div className="text-[11px] text-gray-500">{row.sub}</div>}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const BUDGET_7_STEPS = [
  {
    title: "1. Phí dịch vụ & xử lý hồ sơ tại Việt Nam",
    note: "Chưa nằm trong tổng dự trù",
    amount: "Liên hệ AMK",
    vnd: "Nhận báo giá theo hồ sơ",
  },
  {
    title: "2. Phí xét hồ sơ nộp trường Hàn Quốc",
    note: "Đóng khi nộp hồ sơ",
    amount: `${fmt(APPLICATION_FEE)} KRW`,
    vnd: `~${krwToMillions(APPLICATION_FEE)}`,
  },
  {
    title: `3. Học phí năm đầu hệ tiếng (${TERMS_PER_YEAR} kỳ)`,
    note: `Đóng theo Invoice của trường. Sách vở tính riêng ~${krwToMillions(BOOKS_YEAR_KRW)}/năm, đã có trong tổng`,
    amount: `${fmt(TUITION)} KRW`,
    vnd: `~${krwToMillions(TUITION)}`,
  },
  {
    title: `4. Chỗ ở ${MONTHS} tháng`,
    note: "Ký túc xá hoặc phòng trọ (tính 1 nơi/tháng)",
    amount: `${fmt(times(RENT, MONTHS))} KRW`,
    vnd: `~${krwToMillions(times(RENT, MONTHS))}`,
  },
  {
    title: "5. Sổ tiết kiệm chứng minh tài chính",
    note: "KHÔNG phải tiền chi tiêu nên không cộng vào tổng",
    amount: "8 – 20 triệu KRW",
    vnd: "D-4: 8–10tr KRW (6 tháng) · D-2: 16–20tr KRW (3 tháng)",
  },
  {
    title: "6. Vé máy bay, visa và phí KVAC",
    note: "Chưa gồm khám lao, dịch thuật & chứng thực lãnh sự",
    amount: `${fmt(VIETNAM_COSTS_VND)} VND`,
    vnd: `~${millions(VIETNAM_COSTS_VND)}`,
  },
  {
    title: "7. Sinh hoạt phí mang theo 3 tháng đầu",
    note: `Đã nằm trong ${MONTHS} tháng sinh hoạt, không cộng thêm`,
    amount: `${fmt(times(MONTHLY, 3))} KRW`,
    vnd: `~${krwToMillions(times(MONTHLY, 3))}`,
  },
];

const SOURCES = [
  { label: "Study in Korea: sinh hoạt phí", href: "https://studyinkorea.go.kr/ko/life/livingExpense.do" },
  { label: "Study in Korea: học phí đại học", href: "https://studyinkorea.go.kr/ko/plan/abroadExpenses.do" },
  { label: "ĐH Ewha", href: "https://isa.ewha.ac.kr/oia/2264/subview.do" },
  { label: "ĐHQG Incheon", href: "https://inukli.inu.ac.kr/inukli/6853/subview.do" },
  { label: "ĐHQG Kyungpook", href: "https://en.knu.ac.kr/admission/korean01.htm" },
  { label: "ĐH Yeungnam", href: "https://www.yu.ac.kr/ic/exchange/estimated-costs.do" },
  { label: "Bảo hiểm NHIS 2026 (ĐH Sungshin)", href: "https://sungshin.ac.kr/bbs/main_eng/4941/152421/artclView.do" },
  { label: "Phí thẻ cư trú (Bộ Tư pháp Hàn Quốc)", href: "https://www.moj.go.kr/bbs/immigration/47/590299/artclView.do" },
  { label: "Tiền trọ Seoul (báo Segye)", href: "https://www.segye.com/newsView/20260811519635" },
  { label: "Giá goshiwon (Gobang)", href: "https://gobang.kr/contents/7571" },
  { label: "Giá giáo trình (Go! Go! Hanguk)", href: "https://gogohanguk.com/en/blog/cost-of-studying-in-korea/" },
  { label: "Cọc ký túc xá (ĐH Sungshin)", href: "https://www.sungshin.ac.kr/main_eng/15315/subview.do" },
  { label: "Cọc phòng trọ (uhomes)", href: "https://en.uhomes.com/blog/south-korea-student-housing-guide-for-international-students" },
  { label: "Tỷ giá (WebGia)", href: "https://webgia.com/ngoai-te/krw/" },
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
                Chi phí chỉ mang tính tham khảo · Tỷ giá tạm tính: 1 KRW ≈ {VND_PER_KRW} VND (26/12/2026)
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

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <CostBox title="Khoản bắt buộc (Đóng theo Invoice & hợp đồng)" rows={REQUIRED_ROWS} />
            <CostBox title="Khoản ước tính (Sinh hoạt tự túc tại Hàn & vé máy bay)" rows={LIVING_ROWS} />
          </div>

          <div className="mt-4 flex flex-col gap-1 rounded-xl border border-brand/20 bg-brand/5 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <span className="text-sm font-bold text-gray-900">Tổng dự trù năm đầu ({MONTHS} tháng, hệ tiếng)</span>
            <span className="text-lg font-extrabold text-brand">~{millions(TOTAL_VND)}</span>
          </div>

          <div className="mt-4">
            <CostBox
              tone="green"
              title="Các khoản chi không mất đi"
              intro="Cần có sẵn tiền nhưng được giữ lại hoặc nhận lại sau, nên không cộng vào tổng dự trù."
              rows={REFUNDABLE_ROWS}
            />
          </div>
          <p className="mt-4 text-xs leading-relaxed text-gray-600">
            <strong>Tổng gồm:</strong> học phí {TERMS_PER_YEAR} kỳ tiếng Hàn, phí xét hồ sơ, thẻ cư trú, {MONTHS} tháng sinh hoạt (kể cả chỗ ở), sách vở, vé máy bay (giá khứ hồi), phí visa và KVAC.{" "}
            <strong>Chưa gồm:</strong> phí dịch vụ AMK, sổ tiết kiệm, tiền cọc phòng trọ (phòng trọ Seoul thường khoảng 10 triệu KRW), khám lao, dịch thuật và Apostille.
          </p>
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
                  <th className="p-3">Bảo hiểm & khác</th>
                  <th className="p-3">Cộng/tháng</th>
                  <th className="p-3">Tổng năm đầu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {CITY_ROWS.map((c) => (
                  <tr key={c.city}>
                    <td className="p-3 font-bold text-gray-900">{c.city}</td>
                    <td className="p-3 text-gray-700">{fmt(c.rent)}</td>
                    <td className="p-3 text-gray-700">{fmt(c.food)}</td>
                    <td className="p-3 text-gray-700">{fmt(TRANSIT_KRW)}</td>
                    <td className="p-3 text-gray-700">{c.utilities ? fmt(c.utilities) : "Chưa có số liệu"}</td>
                    <td className="p-3 text-gray-700">{fmt(OTHER_KRW)}</td>
                    <td className="p-3 font-semibold text-gray-900">{fmt(c.monthly)}</td>
                    <td className="p-3 font-semibold text-gray-900">~{millions(c.totalVnd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-gray-600">
            Mức thấp là ở ký túc xá hoặc goshiwon (phòng trọ nhỏ) và tự nấu ăn; mức cao ở Seoul là thuê phòng trọ và ăn ngoài cả ngày. Nơi ghi “Chưa có số liệu”, tiền điện nước chưa được cộng. Tiền ký túc xá theo học kỳ được chia cho 4 tháng. Đây là ước tính từ một số trường và trang cho thuê, không phải báo giá.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-gray-500">
            Nguồn (đọc ngày 26/12/2026):{" "}
            {SOURCES.map((src, i) => (
              <span key={src.href}>
                {i > 0 && " · "}
                <a href={src.href} target="_blank" rel="noreferrer" className="underline hover:text-brand">{src.label}</a>
              </span>
            ))}
          </p>
        </section>

        {/* #25: Ngân sách 7 bước */}
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-gray-900">7 khoản ngân sách cần chuẩn bị theo thứ tự</h2>
          <ul className="mt-4 divide-y divide-gray-200 rounded-xl border border-gray-200 bg-gray-50 text-sm">
            {BUDGET_7_STEPS.map((step) => (
              <li
                key={step.title}
                className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4"
              >
                <div>
                  <div className="font-semibold text-gray-900">{step.title}</div>
                  <div className="mt-0.5 text-xs text-gray-500">{step.note}</div>
                </div>
                <div className="sm:shrink-0 sm:text-right">
                  <div className="font-bold text-gray-900">{step.amount}</div>
                  <div className="mt-0.5 text-xs text-gray-500">{step.vnd}</div>
                </div>
              </li>
            ))}
            <li className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4 rounded-b-xl bg-brand/5 px-4 py-3.5">
              <div>
                <div className="font-extrabold text-gray-900">
                  Tổng dự trù năm đầu ({MONTHS} tháng, hệ tiếng)
                </div>
                <div className="text-xs text-gray-600">
                  Không gồm phí dịch vụ AMK và sổ tiết kiệm chứng minh tài chính
                </div>
              </div>
              <div className="sm:shrink-0 sm:text-right">
                <div className="text-base font-extrabold text-brand">
                  ~{millions(TOTAL_VND)}
                </div>
                <div className="text-xs text-gray-500">Đã quy đổi VNĐ</div>
              </div>
            </li>
          </ul>
        </section>
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
