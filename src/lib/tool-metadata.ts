import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { localizedUrl, pageAlternates } from '@/lib/site';

interface PageMetadataOptions {
  locale: string;
  /** 站内路径，如 /random-pair-generator */
  path: string;
  /** 文案命名空间，需包含 meta.title 与 meta.description */
  namespace: string;
}

interface CustomMetadataOptions {
  locale: string;
  path: string;
  title: string;
  description: string;
}

/** 用给定的标题和描述生成 metadata（canonical 与 hreflang 在服务端输出） */
export function buildCustomMetadata({
  locale,
  path,
  title,
  description,
}: CustomMetadataOptions): Metadata {
  const url = localizedUrl(locale, path);
  return {
    title,
    description,
    alternates: pageAlternates(locale, path),
    openGraph: { title, description, url, type: 'website' },
    twitter: { card: 'summary_large_image', title, description },
  };
}

/**
 * 新增页面（工具页、工具目录页）的 metadata：从 <namespace>.meta.title / meta.description 读取。
 */
export async function buildPageMetadata({
  locale,
  path,
  namespace,
}: PageMetadataOptions): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace });
  return buildCustomMetadata({
    locale,
    path,
    title: t('meta.title'),
    description: t('meta.description'),
  });
}
