import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DigitNumberGenerator } from '@/components/tools/random-number-generator/DigitNumberGenerator';
import { TwoDigitGuide } from '@/components/tools/random-number-generator/TwoDigitGuide';
import { TWO_DIGIT_PATH } from '@/config/tools';
import { pickMessages } from '@/i18n/messages';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'numberGenerator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.twoDigit` });
  return buildCustomMetadata({
    locale,
    path: TWO_DIGIT_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 随机数工具的 2 位数子页面：默认生成 10–99 严格两位整数，支持切换 00–99 前导零与不重复上限控制 */
export default async function TwoDigitNumberPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.twoDigit` });
  const messages = await getMessages({ locale });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: TWO_DIGIT_PATH,
        name: t('name'),
        title: t('title'),
        subtitle: t('subtitle'),
        description: t('metaDescription'),
        directAnswer: t('directAnswer'),
        quickFacts: t.raw('quickFacts'),
        features: t.raw('features'),
        howTo: t.raw('howTo'),
        faq: t.raw('faq'),
        sectionTitles: t.raw('sectionTitles'),
      }}
      reference={<TwoDigitGuide locale={locale} />}
    >
      <NextIntlClientProvider
        locale={locale}
        messages={pickMessages(messages, [
          `tools.${TOOL_ID}.ui`,
          `tools.${TOOL_ID}.twoDigit.ui`,
        ])}
      >
        <DigitNumberGenerator
          digits={2}
          currentPath={TWO_DIGIT_PATH}
          uiNamespace="tools.numberGenerator.twoDigit.ui"
          fileName="random_2_digit_numbers"
          defaultLeadingZero={false}
          maxCount={100}
        />
      </NextIntlClientProvider>
    </ToolPage>
  );
}
