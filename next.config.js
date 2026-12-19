const withNextIntl = require('next-intl/plugin')('./src/i18n.ts');

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  skipTrailingSlashRedirect: true,

  // 图片优化配置
  images: {
    domains: [],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    formats: ['image/webp'],
  },

  async headers() {
    return [
      {
        // Next.js 14 standalone 实测确认：
        // - 存在的 /_next/static/* 返回 200 且带 public, max-age=31536000, immutable
        // - 不存在的 /_next/static/* 落入 App Router 404，Cache-Control 会被覆写为
        //   private, no-cache, no-store, max-age=0, must-revalidate，不会污染 404
        // - HTML 页面由 layout.tsx (force-dynamic) 原生输出 max-age=0, must-revalidate，
        //   且不加通配 CDN-Cache-Control（由 Cloudflare Cache Rules 控制仅 2xx 边缘缓存 2h）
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

// 配置国际化
module.exports = withNextIntl(nextConfig);
