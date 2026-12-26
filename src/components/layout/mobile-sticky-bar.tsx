"use client";

import { Bookmark, MessageCircle } from "lucide-react";

export function MobileStickyBar({ savedCount }: { savedCount: number }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 border-t border-gray-200 bg-white/95 px-3 py-2 shadow-lg backdrop-blur lg:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2">
        <a
          href="#so-sanh"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-300 bg-gray-100 px-3 text-xs font-semibold text-gray-900"
        >
          <Bookmark className="h-4 w-4 text-brand" />
          Đã lưu ({savedCount})
        </a>
        <a
          href="https://zalo.me/84984473399"
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white"
        >
          <MessageCircle className="h-4 w-4" />
          Chat Zalo
        </a>
        <a
          href="#doi-tac"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-gray-900 px-3 text-xs font-semibold text-white"
        >
          KakaoTalk
        </a>
      </div>
    </div>
  );
}
