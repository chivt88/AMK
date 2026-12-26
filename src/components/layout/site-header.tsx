"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, Phone, Bookmark } from "lucide-react";

const NAV_LINKS = [
  { href: "#chuong-trinh", label: "Chương trình" },
  { href: "#tim-truong", label: "Tìm trường" },
  { href: "#tu-danh-gia", label: "Đánh giá hồ sơ" },
  { href: "#lo-trinh", label: "Lộ trình 5 bước" },
  { href: "#hoi-dap", label: "Hỏi đáp" },
  { href: "#doi-tac", label: "Đối tác B2B" },
];

export function SiteHeader({ savedCount }: { savedCount: number }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/images/amk-logo.png"
            alt="AMK Du học Hàn Quốc"
            width={40}
            height={40}
            className="h-10 w-10 rounded-lg object-contain"
          />
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-gray-900">
              AMK <span className="text-brand">Korea</span>
            </span>
            <span className="block text-xs font-medium text-gray-500">
              Du học Hàn Quốc minh bạch
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Điều hướng chính">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-gray-700 transition-colors hover:text-brand"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a
            href="#so-sanh"
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-gray-50 px-3 py-2 text-sm font-semibold text-gray-800 transition-colors hover:border-brand hover:text-brand"
          >
            <Bookmark className="h-4 w-4 text-brand" />
            Đã lưu ({savedCount})
          </a>
          <a
            href="tel:+84984473399"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-dark"
          >
            <Phone className="h-4 w-4" />
            098 447 33 99
          </a>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-gray-200 text-gray-700 lg:hidden"
          aria-label="Mở menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-100"
              >
                {item.label}
              </a>
            ))}
            <a
              href="tel:+84984473399"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white"
            >
              <Phone className="h-4 w-4" />
              Gọi tư vấn: +84 98 447 33 99
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
