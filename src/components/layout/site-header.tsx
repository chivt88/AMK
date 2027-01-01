"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, Phone } from "lucide-react";

const PREPARE_LINKS = [
  { href: "/tim-truong", label: "Tìm trường Hàn phù hợp" },
  { href: "/danh-gia-ho-so", label: "Đánh giá hồ sơ 1 phút" },
  { href: "/chi-phi", label: "Chi phí & Học bổng" },
  { href: "/ho-so-visa", label: "Hồ sơ & Visa" },
  { href: "/gui-ho-so", label: "Gửi hồ sơ cho AMK" },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#842c2a] bg-[#9f3735] shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 sm:gap-4">
          <Image
            src="/images/amk-logo.png"
            alt="AMK Du học Hàn Quốc"
            width={120}
            height={42}
            className="h-[28px] w-[72px] shrink-0 object-contain sm:h-[34px] sm:w-[96px] lg:h-[42px] lg:w-[120px]"
          />
          <div className="leading-tight">
            <span className="inline-block rounded-sm bg-white/95 px-1.5 py-0 text-xs font-extrabold tracking-tight shadow-sm sm:text-sm">
              <span className="text-gray-900">A</span>
              <span className="text-brand">M</span>
              <span className="text-gray-900">Korea</span>
            </span>
            <span className="mt-1 block text-[11px] font-semibold text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.85)] sm:text-xs">
              Du học Hàn Quốc - minh bạch &amp; uy tín
            </span>
          </div>
        </Link>

        <div className="ml-auto hidden items-center gap-5 lg:flex">
          <nav className="flex items-center gap-5" aria-label="Điều hướng chính">
            <Link
              href="/"
              className="text-sm font-semibold text-white transition-colors hover:text-white/80"
            >
              Trang chủ
            </Link>
            <div className="group relative">
              <Link
                href="/#tim-truong"
                className="text-sm font-semibold text-white transition-colors hover:text-white/80"
              >
                Chuẩn bị sang Hàn ▾
              </Link>
              <div className="invisible absolute left-0 top-full z-50 mt-2 w-56 rounded-xl border border-gray-200 bg-white p-2 opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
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

            <div className="group relative">
              <Link
                href="/song-o-han"
                className="text-sm font-semibold text-white transition-colors hover:text-white/80"
              >
                Nhịp sống tại Hàn ▾
              </Link>
              <div className="invisible absolute left-0 top-full z-50 mt-2 w-52 rounded-xl border border-gray-200 bg-white p-2 opacity-0 shadow-lg transition-all group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <Link
                  href="/song-o-han"
                  className="block rounded-lg px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 hover:text-brand"
                >
                  Nhịp sống tại Hàn
                </Link>
                <Link
                  href="/phu-huynh"
                  className="block rounded-lg px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-100 hover:text-brand"
                >
                  Dành cho phụ huynh
                </Link>
              </div>
            </div>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="tel:+84984473399"
              aria-label="Gọi hotline 098 447 33 99"
              title="098 447 33 99"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/80 bg-gradient-to-b from-white to-gray-100 p-1 shadow-[0_3px_0_#6b1d1b,0_4px_8px_rgba(0,0,0,0.25)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Image
                src="/images/icons/phone.png"
                alt="Hotline"
                width={28}
                height={28}
                className="h-full w-full object-contain"
              />
            </a>
            <a
              href="https://zalo.me/84984473399"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat Zalo"
              title="Zalo"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/80 bg-gradient-to-b from-white to-gray-100 p-1 shadow-[0_3px_0_#6b1d1b,0_4px_8px_rgba(0,0,0,0.25)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Image
                src="/images/icons/zalo.png"
                alt="Zalo"
                width={28}
                height={28}
                className="h-full w-full object-contain"
              />
            </a>
            <a
              href="https://www.facebook.com/amkorea.vn/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/80 bg-gradient-to-b from-white to-gray-100 p-1 shadow-[0_3px_0_#6b1d1b,0_4px_8px_rgba(0,0,0,0.25)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Image
                src="/images/icons/facebook.png"
                alt="Facebook"
                width={28}
                height={28}
                className="h-full w-full object-contain"
              />
            </a>
            <a
              href="https://www.tiktok.com/@duhocamk"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              title="TikTok"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/80 bg-gradient-to-b from-white to-gray-100 p-1 shadow-[0_3px_0_#6b1d1b,0_4px_8px_rgba(0,0,0,0.25)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Image
                src="/images/icons/tiktok.png"
                alt="TikTok"
                width={28}
                height={28}
                className="h-full w-full object-contain"
              />
            </a>
            <a
              href="/#doi-tac"
              aria-label="KakaoTalk"
              title="KakaoTalk"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/80 bg-gradient-to-b from-white to-gray-100 p-1 shadow-[0_3px_0_#6b1d1b,0_4px_8px_rgba(0,0,0,0.25)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Image
                src="/images/icons/kakaotalk.png"
                alt="KakaoTalk"
                width={28}
                height={28}
                className="h-full w-full object-contain"
              />
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/30 text-white hover:bg-white/10 lg:hidden"
          aria-label="Mở menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-gray-200 bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-100"
            >
              Trang chủ
            </Link>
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
              Nhịp sống tại Hàn
            </Link>
            <Link
              href="/phu-huynh"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-100"
            >
              Dành cho phụ huynh
            </Link>
            <a
              href="tel:+84984473399"
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white"
            >
              <Phone className="h-4 w-4" />
              Gọi tư vấn: +84 98 447 33 99
            </a>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <a
                href="https://www.facebook.com/amkorea.vn/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-800 hover:bg-gray-100"
              >
                <Image src="/images/icons/facebook.png" alt="" width={24} height={24} className="h-6 w-6 object-contain" />
                Facebook
              </a>
              <a
                href="https://www.tiktok.com/@duhocamk"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-800 hover:bg-gray-100"
              >
                <Image src="/images/icons/tiktok.png" alt="" width={24} height={24} className="h-6 w-6 object-contain" />
                TikTok
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
