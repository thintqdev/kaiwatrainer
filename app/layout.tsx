import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Zen_Maru_Gothic } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Header } from "@/components/Header";
import { Nav } from "@/components/Nav";
import { Scenery } from "@/components/Scenery";
import "./globals.css";

const font = Be_Vietnam_Pro({ subsets: ["vietnamese", "latin"], weight: ["400", "600", "700"], variable: "--font-vi" });
// Font Nhật được chia thành nhiều mảnh nhỏ, trình duyệt chỉ tải mảnh có chữ cần dùng.
const jaFont = Zen_Maru_Gothic({ weight: ["500", "700"], preload: false, variable: "--font-ja" });

// Đặt màu theo mùa trước khi vẽ để trang không nháy màu. Không dùng dấu nháy vì React sẽ mã hoá chúng.
const SEASON_SCRIPT = `try{var s=JSON.parse(localStorage.getItem(\`kaiwa:v1\`)||\`{}\`).season}catch(e){}document.documentElement.dataset.season=s||[\`winter\`,\`spring\`,\`summer\`,\`autumn\`][Math.floor((new Date().getMonth()+1)%12/3)]`;

export const metadata: Metadata = {
  title: { default: "Mochi Kaiwa", template: "%s | Mochi Kaiwa" },
  description: "Luyện nói tiếng Nhật theo phương pháp COPY, PASTE, EDIT, REPEAT.",
  // Mở từ màn hình chính iOS thì chạy toàn màn hình như app.
  appleWebApp: { capable: true, title: "Mochi", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  // Cần để env(safe-area-inset-*) có giá trị, tránh vạch Home đè lên menu.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#c4202f" },
    { media: "(prefers-color-scheme: dark)", color: "#a11d2b" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={`${font.variable} ${jaFont.variable}`} suppressHydrationWarning>
      <body className="bg-page font-sans text-ink">
        <script>{SEASON_SCRIPT}</script>
        <Scenery />
        <Header />
        <main className="mx-auto max-w-2xl px-4 pt-7 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:pb-12">{children}</main>
        <Nav place="bottom" />
        <Analytics />
      </body>
    </html>
  );
}
