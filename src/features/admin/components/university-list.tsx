"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";
import { normalizeSearch } from "@/features/universities/utils";
import { inputClass } from "./fields";

export interface UniversityListItem {
  slug: string;
  name_vi: string;
  name_en: string;
  name_ko: string;
  city: string;
  is_direct_partner: boolean;
  programCount: number;
  majorCount: number;
}

export function UniversityList({ items }: { items: UniversityListItem[] }) {
  const [query, setQuery] = useState("");
  const q = normalizeSearch(query);
  const shown = items.filter((u) => normalizeSearch(`${u.name_vi} ${u.name_en} ${u.name_ko} ${u.city}`).includes(q));

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Gõ tên trường hoặc thành phố để tìm"
          aria-label="Tìm trường"
          className={`${inputClass} pl-9`}
        />
      </div>
      {shown.length === 0 ? (
        <p className="rounded-xl border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
          Không có trường nào khớp. Thử gõ ngắn hơn, hoặc bấm &ldquo;Thêm trường mới&rdquo;.
        </p>
      ) : (
        <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200 bg-white">
          {shown.map((u) => (
            <li key={u.slug}>
              <Link href={`/admin/truong/${u.slug}`} className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-gray-50">
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-2">
                    <span className="font-bold text-gray-900">{u.name_vi}</span>
                    {u.is_direct_partner && (
                      <span className="rounded-full bg-brand-tint px-2 py-0.5 text-[11px] font-bold text-brand">Đối tác</span>
                    )}
                  </span>
                  <span className="block text-sm text-gray-500">
                    {u.city} · {u.programCount} chương trình · {u.majorCount} ngành
                  </span>
                </span>
                <span className="hidden text-sm font-semibold text-brand sm:inline">Sửa</span>
                <ChevronRight className="h-4 w-4 shrink-0 text-gray-400" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
