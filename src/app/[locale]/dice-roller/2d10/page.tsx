import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { TwoD10Roller } from '@/components/tools/dice-roller/TwoD10Roller';
import { TwoD10Guide } from '@/components/tools/dice-roller/TwoD10Guide';
import { TWO_D10_PATH } from '@/config/tools';
import { pickMessages } from '@/i18n/messages';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'diceRoller';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.2d10` });
  return buildCustomMetadata({
    locale,
    path: TWO_D10_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 骰子工具的 2d10（2 颗十面骰）子页面：支持常规求和（2–20 + 修正值）与百分骰 d100（1–100）一键切换，提供期望偏差、历史频次直方图与 2d10 vs 1d20 概率对照 */
export default async function TwoD10DiceRollerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.2d10` });
  const messages = await getMessages({ locale });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: TWO_D10_PATH,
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
      reference={<TwoD10Guide locale={locale} />}
    >
      <NextIntlClientProvider
        locale={locale}
        messages={pickMessages(messages, [`tools.${TOOL_ID}.2d10.ui`])}
      >
        <TwoD10Roller />
      </NextIntlClientProvider>
    </ToolPage>
  );
}
