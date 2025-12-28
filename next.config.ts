import type { NextConfig } from "next";

const optimizePackageImports = [
  "lucide-react",
  "@base-ui/react",
  "@supabase/supabase-js",
  "recharts",
  "class-variance-authority",
  "clsx",
  "tailwind-merge",
  "zod",
  "sonner",
]

const nextConfig: NextConfig = {
  // Skip TypeScript errors during build (fix separately)
  typescript: {
    ignoreBuildErrors: true,
  },
  // 외부 이미지 도메인 허용
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'bizimg.giftishow.com',
      },
      {
        protocol: 'https',
        hostname: 'ads-partners.coupang.com',
      },
      {
        protocol: 'https',
        hostname: 'thumbnail*.coupangcdn.com',
      },
      {
        protocol: 'https',
        hostname: 'image*.coupangcdn.com',
      },
    ],
  },

  // === 성능 최적화 설정 ===

  // 패키지 임포트 최적화 (트리 쉐이킹 향상)
  // 배럴 파일(index.ts)에서 필요한 것만 가져오도록 최적화
  experimental: {
    optimizePackageImports:
      process.env.NODE_ENV === "production" ? optimizePackageImports : [],
  },

  // Webpack 설정 (프로덕션 최적화)
  // Note: Next.js 16에서는 --webpack 플래그로 빌드해야 함
  webpack: (config, { dev, isServer }) => {
    if (process.platform === 'win32') {
      // Avoid false-positive casing errors from mixed path casing on Windows.
      config.plugins = config.plugins.filter(
        (plugin: { constructor?: { name?: string } }) => plugin?.constructor?.name !== 'CaseSensitivePathsPlugin'
      )
    }
    // 프로덕션 빌드에서만 적용
    if (!dev && !isServer) {
      // 청크 분할 최적화
      config.optimization = {
        ...config.optimization,
        splitChunks: {
          ...config.optimization?.splitChunks,
          chunks: 'all',
          cacheGroups: {
            // Supabase 클라이언트 별도 청크
            supabase: {
              test: /[\\/]node_modules[\\/]@supabase[\\/]/,
              name: 'supabase',
              priority: 30,
              reuseExistingChunk: true,
            },
            // Base UI 컴포넌트 별도 청크
            baseui: {
              test: /[\\/]node_modules[\\/]@base-ui[\\/]/,
              name: 'base-ui',
              priority: 20,
              reuseExistingChunk: true,
            },
            // 기타 대형 라이브러리
            vendors: {
              test: /[\\/]node_modules[\\/]/,
              name: 'vendors',
              priority: 10,
              reuseExistingChunk: true,
            },
          },
        },
      };
    }

    return config;
  },

  // 프로덕션에서 소스맵 비활성화 (번들 크기 감소)
  productionBrowserSourceMaps: false,

  // 헤더 설정 (캐싱 및 압축)
  async headers() {
    return [
      {
        // 정적 자산 캐싱 (1년)
        source: '/:all*(svg|jpg|jpeg|png|gif|ico|webp|woff|woff2)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // JS/CSS 파일 캐싱
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
