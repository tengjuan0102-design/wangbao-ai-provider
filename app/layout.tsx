import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "旺宝AI服务商",
  description: "旺宝AI服务商移动端视觉规范、组件与业务页面预览。",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
