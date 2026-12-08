import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FourDigitGenerator } from '@/components/tools/random-number-generator/FourDigitGenerator';
import { FOUR_DIGIT_PATH } from '@/config/tools';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'numberGenerator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.fourDigit` });
  return buildCustomMetadata({
    locale,
    path: FOUR_DIGIT_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 随机数工具的 4 位数子页面：使用自己的生成组件、标题与 FAQ */
export default async function FourDigitNumberPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.fourDigit` });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: FOUR_DIGIT_PATH,
        name: t('name'),
        title: t('title'),
        subtitle: t('subtitle'),
        description: t('metaDescription'),
        faq: t.raw('faq'),
        howTo: t.raw('howTo'),
      }}
    >
      <FourDigitGenerator />
    </ToolPage>
  );
}
