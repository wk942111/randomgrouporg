import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DigitNumberGenerator } from '@/components/tools/random-number-generator/DigitNumberGenerator';
import { ThreeDigitGuide } from '@/components/tools/random-number-generator/ThreeDigitGuide';
import { THREE_DIGIT_PATH } from '@/config/tools';
import { pickMessages } from '@/i18n/messages';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'numberGenerator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.threeDigit` });
  return buildCustomMetadata({
    locale,
    path: THREE_DIGIT_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 随机数工具的 3 位数子页面：默认生成 3 位随机数字，并提供精确组合规模与生日碰撞概率速查 */
export default async function ThreeDigitNumberPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.threeDigit` });
  const messages = await getMessages({ locale });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: THREE_DIGIT_PATH,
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
      reference={<ThreeDigitGuide locale={locale} />}
    >
      <NextIntlClientProvider
        locale={locale}
        messages={pickMessages(messages, [
          `tools.${TOOL_ID}.ui`,
          `tools.${TOOL_ID}.threeDigit.ui`,
        ])}
      >
        <DigitNumberGenerator
          digits={3}
          currentPath={THREE_DIGIT_PATH}
          uiNamespace="tools.numberGenerator.threeDigit.ui"
          fileName="random_3_digit_numbers"
        />
      </NextIntlClientProvider>
    </ToolPage>
  );
}
