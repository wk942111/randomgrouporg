import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DigitNumberGenerator } from '@/components/tools/random-number-generator/DigitNumberGenerator';
import { EightDigitGuide } from '@/components/tools/random-number-generator/EightDigitGuide';
import { EIGHT_DIGIT_PATH } from '@/config/tools';
import { pickMessages } from '@/i18n/messages';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'numberGenerator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.eightDigit` });
  return buildCustomMetadata({
    locale,
    path: EIGHT_DIGIT_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 随机数工具的 8 位数子页面：默认生成 8 位随机数字，并提供 3–8 位数规模与防碰撞选型参考 */
export default async function EightDigitNumberPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.eightDigit` });
  const messages = await getMessages({ locale });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: EIGHT_DIGIT_PATH,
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
      reference={<EightDigitGuide locale={locale} />}
    >
      <NextIntlClientProvider
        locale={locale}
        messages={pickMessages(messages, [
          `tools.${TOOL_ID}.ui`,
          `tools.${TOOL_ID}.eightDigit.ui`,
        ])}
      >
        <DigitNumberGenerator
          digits={8}
          currentPath={EIGHT_DIGIT_PATH}
          uiNamespace="tools.numberGenerator.eightDigit.ui"
          fileName="random_8_digit_numbers"
          enableGrouping
        />
      </NextIntlClientProvider>
    </ToolPage>
  );
}
