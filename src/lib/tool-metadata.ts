import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { languageAlternates, localizedUrl } from '@/lib/site';

interface PageMetadataOptions {
  locale: string;
  /** 站内路径，如 /random-pair-generator */
  path: string;
  /** 文案命名空间，需包含 meta.title 与 meta.description */
  namespace: string;
}

/**
 * 新增页面（工具页、工具目录页）的 metadata。
 * canonical 与 hreflang 在服务端输出，保证首次 HTML 中即可被搜索引擎读取。
 */
export async function buildPageMetadata({
  locale,
  path,
  namespace,
}: PageMetadataOptions): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace });
  const title = t('meta.title');
  const description = t('meta.description');
  const url = localizedUrl(locale, path);

  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: languageAlternates(path),
    },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}
