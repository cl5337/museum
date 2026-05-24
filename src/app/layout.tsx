import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "博物馆消防安全标准化管理系统",
  description: "基于DB 13/T 5642—2022标准的博物馆消防安全数字化管控体系",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased bg-gray-50 min-h-screen">
        {children}
      </body>
    </html>
  );
}
