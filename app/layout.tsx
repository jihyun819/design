import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { SessionProvider } from "@/components/providers/SessionProvider";
import { Toaster } from "@/components/ui-base/sonner";
import { DesktopSidebarAd, AdSenseScript } from "@/components/ads";

// Pretendard - 전체 통일 폰트
const pretendard = localFont({
  src: [
    {
      path: "../public/fonts/Pretendard-Regular.subset.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/Pretendard-Medium.subset.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../public/fonts/Pretendard-SemiBold.subset.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../public/fonts/Pretendard-Bold.subset.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-pretendard",
  display: "swap",
  preload: true,
  fallback: ["-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL('https://luckberry.kr'),
  title: {
    default: '럭키베리 - AI 사주 운세 풀이',
    template: '%s | 럭키베리',
  },
  description: 'AI 기반 정밀 사주 분석으로 당신의 운세를 알아보세요. 전문 명리학자의 해석을 AI가 분석합니다. 재물운, 연애운, 건강운, 직업운 등 상세한 운세 풀이를 제공합니다.',
  keywords: ['사주', '운세', '명리학', 'AI 사주', '운세 풀이', '사주팔자', '신년운세', '2025년 운세', '재물운', '연애운', '건강운', '직업운'],
  authors: [{ name: '럭키베리', url: 'https://luckberry.kr' }],
  creator: '럭키베리',
  publisher: '럭키베리',
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    url: 'https://luckberry.kr',
    siteName: '럭키베리',
    title: '럭키베리 - AI 사주 운세 풀이',
    description: 'AI 기반 정밀 사주 분석으로 당신의 운세를 알아보세요. 전문 명리학자의 해석을 AI가 분석합니다.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: '럭키베리 - AI 사주 운세 풀이',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: '럭키베리 - AI 사주 운세 풀이',
    description: 'AI 기반 정밀 사주 분석으로 당신의 운세를 알아보세요.',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    // Google Search Console 인증 후 추가
    // google: 'google-site-verification-code',
  },
  other: {
    'naver-site-verification': 'dd1f5d5328d980894165a91da898e6b0712effbc',
  },
  alternates: {
    canonical: 'https://luckberry.kr',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="dark">
      <body
        className={`${pretendard.variable} ${geistMono.variable} antialiased`}
      >
        {/* 애드센스 스크립트 (전역 1회 로드) */}
        <AdSenseScript />
        <SessionProvider>
          {/* 데스크톱 좌측 사이드바 광고 (1024px 이상에서만 표시) */}
          <DesktopSidebarAd />
          {children}
        </SessionProvider>
        <Toaster />
      </body>
    </html>
  );
}
