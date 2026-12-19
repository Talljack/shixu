import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://shixu-drab.vercel.app"
  ),
  title: "史绪 · 中国通史伴读志",
  description:
    "把散落的朝代、人物、典故与热播历史剧串成一条看得懂的因果长卷：106 篇通史典故、251 位人物关系图谱、14 套防剧透剧书伴读包、四千年年份时光机与 DeepSeek 共享史库。",
  openGraph: {
    title: "史绪 · 中国通史伴读志",
    description:
      "106 篇通史因果长卷 · 251 位人物关系图谱 · 14 套热剧伴读包 · 正史/演义/野史三层对照。",
    type: "website",
    locale: "zh_CN",
    siteName: "史绪 · 中国通史伴读志",
  },
  twitter: {
    card: "summary_large_image",
    title: "史绪 · 中国通史伴读志",
    description:
      "专为历史爱好者与追剧读者打造的因果通史伴读工具：一键串通四千年朝代、人物与典故。",
  },
};

const themeScript = `
(function() {
  try {
    var saved = localStorage.getItem('shixu-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning className="h-full antialiased">
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col selection:bg-cinnabar-soft selection:text-cinnabar">
        {children}
      </body>
    </html>
  );
}
