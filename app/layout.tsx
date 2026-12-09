import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { THEME_INIT_SCRIPT } from "@/features/theme";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "URL을 Markdown으로",
  description:
    "웹 페이지 주소를 넣으면 본문만 뽑아 Markdown으로 바꾸고, 복사하거나 ChatGPT·Claude로 넘길 수 있어요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // 초기 테마 스크립트가 하이드레이트 전에 class를 바꾸므로 불일치 경고를 끈다.
    <html
      lang="ko"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable)}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
