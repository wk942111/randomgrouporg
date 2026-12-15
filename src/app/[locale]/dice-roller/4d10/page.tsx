import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FourD10Roller } from '@/components/tools/dice-roller/FourD10Roller';
import { FourD10Guide } from '@/components/tools/dice-roller/FourD10Guide';
import { FOUR_D10_PATH } from '@/config/tools';
import { pickMessages } from '@/i18n/messages';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'diceRoller';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.4d10` });
  return buildCustomMetadata({
    locale,
    path: FOUR_D10_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 骰子工具的 4d10（4 颗十面骰）子页面：支持求和（4–40 + 修正值）与成功池计数，提供 10,000 种组合分段精确概率表与 4d10 vs 6d6 对比 */
export default async function FourD10DiceRollerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.4d10` });
  const messages = await getMessages({ locale });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: FOUR_D10_PATH,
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
      reference={<FourD10Guide locale={locale} />}
    >
      <NextIntlClientProvider
        locale={locale}
        messages={pickMessages(messages, [`tools.${TOOL_ID}.4d10.ui`])}
      >
        <FourD10Roller />
      </NextIntlClientProvider>
    </ToolPage>
  );
}
