import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AMK — Du học Hàn Quốc | Tra cứu trường, học phí & hồ sơ minh bạch",
  description:
    "Nền tảng tra cứu trường đại học Hàn Quốc, tự đánh giá hồ sơ trong 1 phút, so sánh học phí & học bổng minh bạch dành cho sinh viên lẻ, trường đối tác và trung tâm du học.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={beVietnamPro.variable}>
      <body className="min-h-screen bg-gray-100 text-gray-900 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
