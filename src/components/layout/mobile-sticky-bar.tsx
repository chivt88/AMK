"use client";

import Image from "next/image";

export function MobileStickyBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white/95 px-3 py-2 shadow-lg backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2">
        <a
          href="https://zalo.me/84984473399"
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-brand px-3 text-xs font-semibold text-white"
        >
          <Image src="/images/icons/zalo.png" alt="Zalo" width={18} height={18} className="h-4.5 w-4.5 rounded-sm bg-white p-0.5 object-contain" />
          Chat Zalo
        </a>
        <a
          href="/#doi-tac"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-gray-900 px-3 text-xs font-semibold text-white"
        >
          <Image src="/images/icons/kakaotalk.png" alt="KakaoTalk" width={18} height={18} className="h-4.5 w-4.5 rounded-sm bg-white p-0.5 object-contain" />
          KakaoTalk
        </a>
      </div>
    </div>
  );
}
