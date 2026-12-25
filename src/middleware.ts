import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { locales } from './i18n/locales';

const SUNSET_REDIRECTS: Array<{ re: RegExp; target: string }> = [
  {
    re: /^\/(?:(en|zh|zh-Hant|ko|ja|pt|es|de|fr|vi|ar|hu|nl|pl|it|sv|th)\/)?dice-roller\/(?:4d10|2d10|d4|d6|6-dice|d12)\/?$/,
    target: '/dice-roller',
  },
  {
    re: /^\/(?:(en|zh|zh-Hant|ko|ja|pt|es|de|fr|vi|ar|hu|nl|pl|it|sv|th)\/)?random-number-generator\/(?:1-(?:2|3|4|5|6|8|9|10|12|20|30|50|100|1000|10000)|2-digit)\/?$/,
    target: '/random-number-generator',
  },
  {
    re: /^\/(?:(en|zh|zh-Hant|ko|ja|pt|es|de|fr|vi|ar|hu|nl|pl|it|sv|th)\/)?flip-a-coin\/(?:3|5|10|100|1000)-times\/?$/,
    target: '/flip-a-coin',
  },
  {
    re: /^\/(?:(en|zh|zh-Hant|ko|ja|pt|es|de|fr|vi|ar|hu|nl|pl|it|sv|th)\/)?random-superpower-generator\/?$/,
    target: '/random-power-generator',
  },
];

function getExternalOrigin(request: NextRequest): string {
  const forwardedHost = request.headers.get('x-forwarded-host')?.split(',')[0]?.trim();
  const hostHeader = request.headers.get('host')?.trim();
  const effectiveHost = forwardedHost || hostHeader;
  const forwardedProto = request.headers.get('x-forwarded-proto')?.split(',')[0]?.trim();
  const fallbackUrl = new URL(request.url);
  const isLocalHost =
    !effectiveHost ||
    effectiveHost.startsWith('localhost') ||
    effectiveHost.startsWith('127.0.0.1') ||
    effectiveHost.startsWith('0.0.0.0');
  const proto =
    forwardedProto === 'https'
      ? 'https'
      : !isLocalHost
        ? 'https'
        : forwardedProto || fallbackUrl.protocol.replace(':', '');
  return effectiveHost ? `${proto}://${effectiveHost}` : fallbackUrl.origin;
}

// 创建中间件配置
const intlMiddleware = createMiddleware({
  // 配置所有支持的语言
  locales: Object.keys(locales),
  defaultLocale: 'en',
  localePrefix: 'as-needed',
  localeDetection: false
});

export default function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  for (const { re, target } of SUNSET_REDIRECTS) {
    const match = pathname.match(re);
    if (match) {
      const locale = match[1];
      const destination = locale && locale !== 'en' ? `/${locale}${target}` : target;
      return NextResponse.redirect(new URL(destination, getExternalOrigin(request)), 301);
    }
  }

  if (pathname.length > 1 && pathname.endsWith('/')) {
    const normalizedPath = pathname.replace(/\/+$/, '') || '/';
    return NextResponse.redirect(
      new URL(`${normalizedPath}${search}`, getExternalOrigin(request)),
      308
    );
  }

  return intlMiddleware(request);
}

// 匹配所有路由
export const config = {
  matcher: [
    // 匹配所有非静态/API路由（仅排除 /api 与 /api/*，避免误排除 /api-key-generator 等页面路由）
    '/((?!api(?:/|$)|_next|_vercel|.*\\..*).*)',
    // 匹配带有语言前缀的路由
    '/(zh|zh-Hant|ko|ja|pt|es|de|fr|vi|ar|hu|nl|pl|it|sv|th)/:path*'
  ]
};
