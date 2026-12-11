import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { ToolPage } from '@/components/tools/ToolPage';
import { CharsetReference } from '@/components/tools/random-string-generator/CharsetReference';
import { StringGenerator } from '@/components/tools/random-string-generator/StringGenerator';
import { FOUR_DIGIT_PATH } from '@/config/tools';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'stringGenerator';
const TOOL_PATH = '/random-string-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default async function RandomStringGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'tools.numberGenerator.fourDigit' });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 字符集与长度参考表：服务端渲染，便于搜索引擎收录
      reference={<CharsetReference locale={locale} />}
    >
      <StringGenerator />
      {/* 4 位数子页面入口 */}
      <p className="mt-4">
        <LocalizedLink
          href={FOUR_DIGIT_PATH}
          className="inline-block rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm text-neutral-700 transition-colors hover:border-primary-300 hover:text-primary-700"
        >
          {t('title')}
        </LocalizedLink>
      </p>
    </ToolPage>
  );
}
