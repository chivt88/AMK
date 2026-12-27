"use client";

import { useState } from "react";
import Image from "next/image";
import { Copy, Check } from "lucide-react";

export function ShareBar({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            Đã sao chép link
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5 text-gray-600" />
            Sao chép link
          </>
        )}
      </button>
      <a
        href="tel:+84984473399"
        aria-label="Gọi hotline 098 447 33 99"
        title="098 447 33 99"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-gradient-to-b from-white to-gray-100 p-1 shadow-[0_2px_0_#d1d5db,0_3px_6px_rgba(0,0,0,0.1)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
      >
        <Image src="/images/icons/phone.png" alt="Hotline" width={28} height={28} className="h-full w-full object-contain" />
      </a>
      <a
        href="https://zalo.me/84984473399"
        target="_blank"
        rel="noreferrer"
        aria-label={`Gửi ${title} qua Zalo`}
        title={`Gửi ${title} qua Zalo`}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-gradient-to-b from-white to-gray-100 p-1 shadow-[0_2px_0_#d1d5db,0_3px_6px_rgba(0,0,0,0.1)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
      >
        <Image src="/images/icons/zalo.png" alt="Zalo" width={28} height={28} className="h-full w-full object-contain" />
      </a>
      <a
        href="https://www.facebook.com/amkorea.vn/"
        target="_blank"
        rel="noreferrer"
        aria-label="Facebook"
        title="Facebook"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-gradient-to-b from-white to-gray-100 p-1 shadow-[0_2px_0_#d1d5db,0_3px_6px_rgba(0,0,0,0.1)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
      >
        <Image src="/images/icons/facebook.png" alt="Facebook" width={28} height={28} className="h-full w-full object-contain" />
      </a>
      <a
        href="/#doi-tac"
        aria-label="KakaoTalk"
        title="KakaoTalk"
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-gradient-to-b from-white to-gray-100 p-1 shadow-[0_2px_0_#d1d5db,0_3px_6px_rgba(0,0,0,0.1)] transition-all hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none"
      >
        <Image src="/images/icons/kakaotalk.png" alt="KakaoTalk" width={28} height={28} className="h-full w-full object-contain" />
      </a>
    </div>
  );
}
