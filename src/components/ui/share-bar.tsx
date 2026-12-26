"use client";

import { useState } from "react";
import { Copy, Check, MessageCircle } from "lucide-react";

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
        href={`https://zalo.me/84984473399`}
        target="_blank"
        rel="noreferrer"
        title={`Gửi ${title} qua Zalo`}
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-brand px-3 py-2 text-xs font-semibold text-white hover:bg-brand-dark"
      >
        <MessageCircle className="h-3.5 w-3.5" />
        Gửi qua Zalo
      </a>
      <a
        href="/#doi-tac"
        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-gray-900 px-3 py-2 text-xs font-semibold text-white hover:bg-gray-800"
      >
        KakaoTalk
      </a>
    </div>
  );
}
