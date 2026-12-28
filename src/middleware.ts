import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

/** Gia hạn phiên đăng nhập và chặn người chưa đăng nhập vào trang quản trị. */
export async function middleware(request: NextRequest) {
  const { url, anonKey } = getSupabaseEnv();
  let response = NextResponse.next({ request });

  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data } = await supabase.auth.getUser();
  const isAdmin = data.user?.app_metadata.role === "admin";
  const { pathname } = request.nextUrl;
  if (isAdmin || pathname === "/admin/dang-nhap") return response;

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Phiên đăng nhập đã hết. Hãy đăng nhập lại." }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/admin/dang-nhap", request.url));
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };
