import React from "react";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LOSTARK SKILL CODE API",
  description: "로스트아크 스킬코드 비공식 API",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <div className="min-h-[calc(100vh_-_4rem)] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 flex flex-col">{children}</div>
        <footer className="bg-transparent h-16 border-t text-white/10 py-6 text-center text-sm text-slate-400 items-center justify-center flex flex-col">
          <p className="mt-auto py-4 text-center text-xs text-slate-500">
            &copy; 2026 loskill All Rights Reserved. 본 사이트는 스마일게이트 RPG와 관련이 없습니다. & 데이터는 비공식 API를 통해 데이터를 제공합니다.
          </p>
        </footer>
      </body>
    </html>
  );
}
