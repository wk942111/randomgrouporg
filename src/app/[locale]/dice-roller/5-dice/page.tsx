import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DiceRoller } from '@/components/tools/dice-roller/DiceRoller';
import { FiveDiceOdds } from '@/components/tools/dice-roller/FiveDiceOdds';
import { FIVE_DICE_PATH } from '@/config/tools';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'diceRoller';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.fiveDice` });
  return buildCustomMetadata({
    locale,
    path: FIVE_DICE_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 骰子工具的 5 颗骰子（5d6）子页面：默认选中 5 颗 d6，并提供 5d6 点数和分布与单次投掷经典牌型精确概率表 */
export default async function FiveDiceRollerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.fiveDice` });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: FIVE_DICE_PATH,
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
      reference={<FiveDiceOdds locale={locale} />}
    >
      <DiceRoller initialSides="6" initialCount={5} actionsFirst />
    </ToolPage>
  );
}
