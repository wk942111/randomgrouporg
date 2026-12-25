import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SixDigitGenerator } from '@/components/tools/random-number-generator/SixDigitGenerator';
import { SixDigitGuide } from '@/components/tools/random-number-generator/SixDigitGuide';
import { SIX_DIGIT_PATH } from '@/config/tools';
import { pickMessages } from '@/i18n/messages';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'numberGenerator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.sixDigit` });
  return buildCustomMetadata({
    locale,
    path: SIX_DIGIT_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 随机数工具的 6 位数子页面：默认生成 6 位随机数字，并提供精确组合规模与生日碰撞概率速查 */
export default async function SixDigitNumberPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.sixDigit` });
  const messages = await getMessages({ locale });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: SIX_DIGIT_PATH,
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
      reference={<SixDigitGuide locale={locale} />}
    >
      <NextIntlClientProvider
        locale={locale}
        messages={pickMessages(messages, [
          `tools.${TOOL_ID}.ui`,
          `tools.${TOOL_ID}.sixDigit.ui`,
        ])}
      >
        <SixDigitGenerator />
      </NextIntlClientProvider>
    </ToolPage>
  );
}
