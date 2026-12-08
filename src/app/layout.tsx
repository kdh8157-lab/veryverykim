import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '베리베리킴 (VeryVeryKim) | 통합 인쇄 · 굿즈 · 셀프 디자인',
  description: '가로·세로 자동견적, 셀프 디자인 에디터, 리셀러, 전국 실사출력 네트워크',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-slate-50 text-slate-900 min-h-screen">{children}</body>
    </html>
  );
}
