import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DiceRoller } from '@/components/tools/dice-roller/DiceRoller';
import { TwoDiceOdds } from '@/components/tools/dice-roller/TwoDiceOdds';
import { TWO_DICE_PATH } from '@/config/tools';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'diceRoller';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.twoDice` });
  return buildCustomMetadata({
    locale,
    path: TWO_DICE_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 骰子工具的 2 颗骰子（2d6）子页面：默认选中 2 颗 d6，并提供 2d6 概率分布表与选型对比 */
export default async function TwoDiceRollerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.twoDice` });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: TWO_DICE_PATH,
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
      reference={<TwoDiceOdds locale={locale} />}
    >
      <DiceRoller initialSides="6" initialCount={2} actionsFirst />
    </ToolPage>
  );
}
