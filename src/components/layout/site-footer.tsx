import Link from "next/link";
import { Lock, MapPin, Phone, Mail, MessageCircle } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-gray-800 bg-gray-900 pb-24 pt-12 text-gray-300 lg:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="text-base font-bold text-white">
              AMK — Du học Hàn Quốc
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-gray-400">
              Nền tảng tra cứu trường, học phí, học bổng và hồ sơ du học Hàn Quốc
              minh bạch cho sinh viên lẻ, trường đối tác và trung tâm du học.
            </p>
            <Link
              href="/admin"
              prefetch={false}
              className="relative mt-4 inline-flex h-[30px] items-center gap-1.5 rounded-md border border-gray-700 px-2.5 text-[10px] font-medium after:absolute after:-inset-y-2 after:inset-x-0 after:content-[''] text-gray-400 hover:border-gray-500 hover:text-white"
            >
              <Lock className="h-3 w-3" />
              Dành cho nhân viên
            </Link>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-200">
              Liên hệ trực tiếp
            </h4>
            <ul className="mt-3 space-y-2.5 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-soft" />
                <span>Hà Nội: Đại Độ, Thiên Lộc, Đông Anh</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-soft" />
                <span>
                  Seoul: Phòng 301, số 36-5 Jong-ro 51-gil, Changsin-dong, Jongno-gu
                  <span lang="ko" className="mt-0.5 block text-xs">서울특별시 종로구 종로51길 36-5, 301호 (창신동)</span>
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-brand-soft" />
                <a href="tel:+84984473399" className="hover:text-white">
                  <span className="whitespace-nowrap">+84 98 447 33 99</span>
                  <span className="block text-xs">Mr. Alex</span>
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-brand-soft" />
                <a href="mailto:amk@amkorea.vn" className="hover:text-white">
                  amk@amkorea.vn
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-200">
              Kênh chat & Mạng xã hội
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-gray-400">
              <li>
                <a
                  href="https://www.facebook.com/amkorea.vn/"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  Facebook: AMK - Du học Hàn Quốc
                </a>
              </li>
              <li>
                <a
                  href="https://m.youtube.com/@AMK-DuHochanquoc"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  YouTube: @AMK-DuHochanquoc
                </a>
              </li>
              <li>
                <a
                  href="https://www.tiktok.com/@duhocamk"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white"
                >
                  TikTok: @duhocamk
                </a>
              </li>
              <li className="flex items-center gap-2 pt-1 text-white">
                <MessageCircle className="h-4 w-4 text-brand-soft" />
                <span>Zalo & KakaoTalk: 098 447 33 99</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-200">
              Dành cho đối tác
            </h4>
            <ul className="mt-3 space-y-2 text-sm text-gray-400">
              <li>
                <a href="/doi-tac#truong-han-quoc" className="hover:text-white">
                  Trường Đại học / Học viện Hàn Quốc (B2B)
                </a>
              </li>
              <li>
                <a href="/doi-tac#trung-tam-du-hoc" className="hover:text-white">
                  Trung tâm du học đối tác (Trung gian)
                </a>
              </li>
              <li>
                <a href="/doi-tac#truong-viet-nam" className="hover:text-white">
                  Trường tại Việt Nam
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-gray-800 pt-6 text-center text-xs text-gray-500">
          <p>© 2026 AMK Study Abroad. Số liệu học phí & visa được cập nhật định kỳ theo nguồn chính thức.</p>
        </div>
      </div>
    </footer>
  );
}
