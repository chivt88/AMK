"use client";

import Image from "next/image";

export function MobileStickyBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white/95 px-3 py-2 shadow-lg backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-md items-center justify-around gap-2">
        <a
          href="tel:+84984473399"
          aria-label="Gọi hotline 098 447 33 99"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white p-1.5 shadow-sm"
        >
          <Image src="/images/icons/phone.png" alt="Hotline" width={24} height={24} className="h-full w-full object-contain" />
        </a>
        <a
          href="https://zalo.me/84984473399"
          target="_blank"
          rel="noreferrer"
          aria-label="Chat Zalo"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white p-1.5 shadow-sm"
        >
          <Image src="/images/icons/zalo.png" alt="Zalo" width={24} height={24} className="h-full w-full object-contain" />
        </a>
        <a
          href="https://www.facebook.com/amkorea.vn/"
          target="_blank"
          rel="noreferrer"
          aria-label="Facebook"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white p-1.5 shadow-sm"
        >
          <Image src="/images/icons/facebook.png" alt="Facebook" width={24} height={24} className="h-full w-full object-contain" />
        </a>
        <a
          href="/doi-tac"
          aria-label="KakaoTalk"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 bg-white p-1.5 shadow-sm"
        >
          <Image src="/images/icons/kakaotalk.png" alt="KakaoTalk" width={24} height={24} className="h-full w-full object-contain" />
        </a>
      </div>
    </div>
  );
}
