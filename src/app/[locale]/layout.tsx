import { Inter } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { notFound } from 'next/navigation';
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { NewYearTopBanner } from '@/components/promo/NewYearTopBanner';
import { NewYearFooterGallery } from '@/components/promo/NewYearFooterGallery';
import {
  BANNER_DISMISS_STORAGE_KEY,
  BANNER_DISMISS_TTL_MS,
  NEW_YEAR_PROMO_ENABLED,
  isPromoHiddenLocale,
} from '@/config/newYearPromo';
import { locales } from '@/i18n/locales';
import { pickMessages } from '@/i18n/messages';
import type { Metadata, Viewport } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { getTranslations } from 'next-intl/server';
import { GoogleAnalytics } from '@/components/analytics/GoogleAnalytics';
import { AdSenseScript } from '@/components/ads/AdSenseScript';
import { ADSENSE_CLIENT } from '@/config/ads';
import './globals.css';
import Script from 'next/script';

const inter = Inter({ subsets: ['latin'] });

// 强制使用动态渲染
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

type Props = {
  children: React.ReactNode;
  params: { locale: string };
};

export async function generateMetadata({ params: { locale }, params }: Props): Promise<Metadata> {
  // 验证语言环境
  if (!Object.keys(locales).includes(locale)) notFound();
  
  // 设置请求语言环境
  unstable_setRequestLocale(locale);

  // 获取翻译
  const t = await getTranslations({ locale, namespace: 'metadata' });
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://randomgroup.org';
  
  return {
    metadataBase: new URL(baseUrl),
    title: t('title'),
    description: t('description'),
    keywords: t('keywords'),
    openGraph: {
      title: t('ogTitle'),
      description: t('ogDescription'),
      type: 'website',
      siteName: t('siteName'),
    },
    twitter: {
      card: 'summary_large_image',
      title: t('twitterTitle'),
      description: t('twitterDescription'),
      creator: '@randomgroup',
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
    authors: [{ 
      name: t('authorName'), 
      url: locale === 'en' 
        ? `${baseUrl}/about`
        : `${baseUrl}/${locale}/about`
    }],
    category: t('category'),
  };
}

export default async function LocaleLayout({ children, params: { locale } }: Props) {
  // 验证语言环境
  if (!Object.keys(locales).includes(locale)) notFound();
  
  // 设置请求语言环境
  unstable_setRequestLocale(locale);

  let messages;
  try {
    messages = (await import(`../../messages/${locale}.json`)).default;
  } catch (error) {
    notFound();
  }

  const clientMessages = pickMessages(messages, [
    'common.nav',
    'common.toolCategoriesNav',
    'common.toolCategories',
    'common.languageSwitcher',
    'common.alert',
    'groupGenerator',
  ]);

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        {ADSENSE_CLIENT && <meta name="google-adsense-account" content={ADSENSE_CLIENT} />}
        {NEW_YEAR_PROMO_ENABLED && !isPromoHiddenLocale(locale) && (
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){try{var t=Number(localStorage.getItem('${BANNER_DISMISS_STORAGE_KEY}'));if(t&&Date.now()-t<${BANNER_DISMISS_TTL_MS}){document.documentElement.dataset.nyeBannerDismissed='1';}}catch(e){}})();`,
            }}
          />
        )}
        {/* 添加调试信息 */}
        {process.env.NODE_ENV === 'production' && (
          <>
            {/* 在生产环境中输出调试信息到控制台 */}
            <Script id="debug-info" strategy="beforeInteractive">
              {`
                
              `}
            </Script>
            <GoogleAnalytics ga_id={process.env.NEXT_PUBLIC_GA_ID || ''} />
          </>
        )}
      </head>
      <body className={inter.className}>
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          <div className="min-h-screen flex flex-col">
            <NewYearTopBanner locale={locale} />
            <Header />
            <main className="flex-grow container mx-auto px-4 py-8">
              {children}
            </main>
            <NewYearFooterGallery locale={locale} />
            <Footer />
          </div>
        </NextIntlClientProvider>
        {process.env.NODE_ENV === 'production' && ADSENSE_CLIENT && (
          <AdSenseScript client={ADSENSE_CLIENT} />
        )}
        {process.env.NODE_ENV === 'production' && (
          <>
            {/* 在生产环境中输出调试信息到控制台 */}
            <script defer data-domain="randomgroup.org" src="https://tj.xuantiku.top/js/script.hash.outbound-links.js"></script>
            
          </>
        )}
      </body>
    </html>
  );
} 