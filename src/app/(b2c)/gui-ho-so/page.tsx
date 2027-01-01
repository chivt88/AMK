import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { DossierForm } from "@/features/dossier/components/dossier-form";

export const metadata = {
  title: "Gửi hồ sơ cho AMK | Du học Hàn Quốc",
  description: "Điền thông tin và gửi giấy tờ để AMK hỗ trợ làm hồ sơ du học Hàn Quốc.",
};

export default function GuiHoSoPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <nav className="flex items-center gap-1.5 text-xs text-gray-500">
          <Link href="/" className="hover:text-brand">Trang chủ</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-semibold text-gray-900">Gửi hồ sơ cho AMK</span>
        </nav>
        <header>
          <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">Gửi hồ sơ cho AMK</h1>
          <p className="mt-2 text-sm text-gray-600">
            Điền càng đủ, AMK làm hồ sơ càng nhanh. Chưa biết cần giấy gì, xem{" "}
            <Link href="/ho-so-visa" className="font-semibold text-brand underline">Hồ sơ & Visa</Link>.
          </p>
        </header>
        <DossierForm />
      </main>
      <SiteFooter />
      <MobileStickyBar />
    </>
  );
}
