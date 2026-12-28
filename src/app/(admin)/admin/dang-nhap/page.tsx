import Image from "next/image";
import { redirect } from "next/navigation";
import { getAdminClient } from "@/features/admin/auth";
import { LoginForm } from "@/features/admin/components/login-form";

export const metadata = { title: "Đăng nhập quản trị | AMK", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getAdminClient()) redirect("/admin");
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div>
          <Image src="/images/amk-logo.png" alt="AMK" width={120} height={40} className="h-8 w-auto" />
          <h1 className="mt-4 text-xl font-extrabold text-gray-900">Trang quản trị</h1>
          <p className="mt-1 text-sm text-gray-600">Dành cho nhân viên AMK cập nhật thông tin trên web.</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
