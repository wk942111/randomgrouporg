import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { locales } from './i18n/locales';

const SUNSET_DICE_PRESET_EN_RE = /^\/(?:en\/)?dice-roller\/(?:4d10|2d10|d4|d6)\/?$/;
const SUNSET_DICE_PRESET_LOCALE_RE =
  /^\/(zh|zh-Hant|ko|ja|pt|es|de|fr|vi|ar|hu|nl|pl|it|sv|th)\/dice-roller\/(?:4d10|2d10|d4|d6)\/?$/;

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

  if (SUNSET_DICE_PRESET_EN_RE.test(pathname)) {
    return NextResponse.redirect(new URL('/dice-roller', getExternalOrigin(request)), 301);
  }

  const localeMatch = pathname.match(SUNSET_DICE_PRESET_LOCALE_RE);
  if (localeMatch) {
    const locale = localeMatch[1];
    return NextResponse.redirect(
      new URL(`/${locale}/dice-roller`, getExternalOrigin(request)),
      301
    );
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
