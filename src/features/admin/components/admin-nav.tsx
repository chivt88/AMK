"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileSpreadsheet, GraduationCap, Images, Inbox } from "lucide-react";

const ITEMS = [
  { href: "/admin", label: "Trường", icon: GraduationCap, match: ["/admin/truong"] },
  { href: "/admin/nhap-excel", label: "Nhập Excel", icon: FileSpreadsheet, match: ["/admin/nhap-excel"] },
  { href: "/admin/hinh-anh", label: "Hình ảnh", icon: Images, match: ["/admin/hinh-anh"] },
  { href: "/admin/ho-so-gui", label: "Hồ sơ gửi đến", icon: Inbox, match: ["/admin/ho-so-gui"] },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Quản trị" className="flex gap-1 overflow-x-auto">
      {ITEMS.map(({ href, label, icon: Icon, match }) => {
        const active = pathname === href || match.some((m) => pathname.startsWith(m));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold sm:px-4 ${
              active ? "bg-brand-tint text-brand" : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
