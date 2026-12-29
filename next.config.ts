import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH?.replace(/\/$/, "") || "";
// React dev modu eval() kullanir; CSP'de unsafe-eval sadece development'ta acilir.
const isDev = process.env.NODE_ENV === "development";

// Canlı masada kaynak, sabit ve yalnızca bu oyuna ayrılmış bir HTTPS sunucusudur.
const gameOrigin = process.env.TOMBALA_ORIGIN?.replace(/\/$/, "");
if (gameOrigin && (!gameOrigin.startsWith("https://") || new URL(gameOrigin).origin !== gameOrigin)) {
  throw new Error("TOMBALA_ORIGIN için yol içermeyen bir HTTPS adresi girin");
}
const gamePreview = !gameOrigin && (process.env.VERCEL_ENV === "preview" || process.env.TOMBALA_PREVIEW === "1");

const nextConfig: NextConfig = {
  ...(process.env.BGTS_BUILD_DIR
    ? { distDir: process.env.BGTS_BUILD_DIR }
    : {}),
  ...(basePath ? { basePath } : {}),
  images: {
    qualities: [75, 85],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
        port: '',
        pathname: '/**',
      },
    ],
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 192, 256, 384],
  },
  compress: true,
  poweredByHeader: false,
  experimental: {
    agentUpgrade: "security",
  },
  async rewrites() {
    return [
      ...(gameOrigin
        ? [
            { source: "/tombala", destination: gameOrigin + "/tombala" },
            { source: "/tombala/:path*", destination: gameOrigin + "/tombala/:path*" },
          ]
        : gamePreview ? [{ source: "/tr/tombala", destination: "/tr/tombala/index.html" }] : []),
      // Locale altından istenen manifest kök dosyaya yönlendirilir
      { source: "/tr/manifest.webmanifest", destination: "/manifest.webmanifest" },
      { source: "/eng/manifest.webmanifest", destination: "/manifest.webmanifest" },
      { source: "/tr/en/manifest.webmanifest", destination: "/manifest.webmanifest" },
    ];
  },
  async headers() {
    return [
      {
        source: gamePreview ? '/tr/tombala/:path*' : '/tombala/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin'
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://*.googletagmanager.com https://*.google-analytics.com https://vercel.live`,
              "style-src 'self' 'unsafe-inline' https://vercel.live",
              "img-src 'self' data: blob: https://*.unsplash.com https://i.pravatar.cc https://*.vidyard.com https://vercel.live https://*.vercel.com",
              "font-src 'self' data:",
              "connect-src 'self' https://*.google-analytics.com https://*.googletagmanager.com https://vercel.live wss://*.vercel.live",
              "frame-src 'self' https://*.vidyard.com https://www.youtube.com https://youtube.com https://vercel.live",
            ].join("; ")
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()'
          },
          {
            key: 'Vary',
            value: 'Accept-Encoding'
          },
        ],
      },
      {
        source: '/BGTS_logo.png',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      },
      {
        source: '/favicon.png',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      },
      {
        source: '/icon.png',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      },
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable'
          }
        ]
      },
    ]
  },
};

export default nextConfig;
