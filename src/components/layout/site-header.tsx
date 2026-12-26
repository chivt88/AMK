"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, Phone } from "lucide-react";

const PREPARE_LINKS = [
  { href: "/#tim-truong", label: "Tìm trường phù hợp" },
  { href: "/#tu-danh-gia", label: "Đánh giá hồ sơ 1 phút" },
  { href: "/chi-phi", label: "Chi phí & Học bổng" },
  { href: "/ho-so-visa", label: "Hồ sơ & Visa theo miền" },
];

export function SiteHeader() {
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

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Điều hướng chính">
          <div className="group relative">
            <Link
              href="/#tim-truong"
              className="text-sm font-semibold text-gray-800 transition-colors hover:text-brand"
            >
              Chuẩn bị sang Hàn ▾
            </Link>
            <div className="invisible absolute left-0 top-full z-50 mt-1 w-56 rounded-xl border border-gray-200 bg-white p-2 opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100">
              {PREPARE_LINKS.map((q) => (
                <Link
                  key={q.label}
                  href={q.href}
                  className="block rounded-lg px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 hover:text-brand"
                >
                  {q.label}
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/song-o-han"
            className="text-sm font-semibold text-gray-800 transition-colors hover:text-brand"
          >
            Nhịp sống tại Hàn
          </Link>
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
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
          <nav className="flex flex-col gap-1">
            <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-gray-400">
              Chuẩn bị sang Hàn
            </span>
            {PREPARE_LINKS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-100"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href="/song-o-han"
              onClick={() => setMobileOpen(false)}
              className="mt-1 rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-100"
            >
              Nhịp sống tại Hàn (Gồm góc Phụ huynh)
            </Link>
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
