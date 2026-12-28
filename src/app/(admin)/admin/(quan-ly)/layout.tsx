import type { ReactNode } from "react";
import { ExternalLink, LogOut } from "lucide-react";
import { logout } from "@/features/admin/actions";
import { requireAdminClient } from "@/features/admin/auth";
import { AdminNav } from "@/features/admin/components/admin-nav";

export const metadata = { title: "Quản trị | AMK", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdminClient();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 px-4 py-2">
          <div className="flex min-w-0 max-w-full items-center gap-3">
            <span className="hidden shrink-0 text-sm font-extrabold text-brand sm:inline">AMK Quản trị</span>
            <AdminNav />
          </div>
          <div className="flex items-center gap-1">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
            >
              <ExternalLink className="h-4 w-4" />
              Mở web
            </a>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-gray-700 hover:bg-gray-100"
              >
                <LogOut className="h-4 w-4" />
                Đăng xuất
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
    </>
  );
}
