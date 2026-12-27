import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { ShareBar } from "@/components/ui/share-bar";
import { getUniversities } from "@/features/universities/queries";
import { UniversityExplorer } from "@/features/universities/components/university-explorer";

export const metadata = {
  title: "Tìm trường Đại học Hàn Quốc phù hợp | AMK",
  description:
    "Tra cứu và lọc danh sách các trường Đại học Hàn Quốc theo hệ đào tạo, ngành học, TOPIK, học phí và kỳ nhập học.",
};

// Giá trị lạ trên URL thì bỏ qua, coi như không lọc.
const pick = (value: string | string[] | undefined, allowed: string[]) =>
  typeof value === "string" && allowed.includes(value) ? value : "all";

export default async function TimTruongPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const intake = pick(params.intake, ["nearest"]);
  const interview = pick(params.interview, ["no", "yes"]);
  const lang = pick(params.lang, ["ko", "en"]);
  const invoice = pick(params.invoice, ["fastest", "1-3", "5-7", "7-14"]);
  // Link lọc nhanh theo tiêu chí khác thì không kèm mức TOPIK mặc định
  const hasOtherFilter = [intake, interview, lang, invoice].some((v) => v !== "all");
  const topik =
    typeof params.topik === "string" && ["all", "0", "3", "4"].includes(params.topik)
      ? params.topik
      : hasOtherFilter
        ? "all"
        : "3";
  const universities = await getUniversities();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav className="flex items-center gap-1.5 text-xs text-gray-500">
            <Link href="/" className="hover:text-brand">
              Trang chủ
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-gray-900">Tìm trường Hàn phù hợp</span>
          </nav>
          <ShareBar title="Tìm trường Hàn Quốc phù hợp" />
        </div>

        <UniversityExplorer
          key={`${topik}|${intake}|${invoice}|${interview}|${lang}`}
          universities={universities}
          showQuickAssessment={false}
          defaultShowList={true}
          initialTopik={topik}
          initialIntakeTerm={intake}
          initialInvoiceSpeed={invoice}
          initialInterview={interview}
          initialLanguage={lang}
        />
      </main>
      <MobileStickyBar />
      <SiteFooter />
    </>
  );
}
