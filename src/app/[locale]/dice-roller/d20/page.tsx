import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DiceRoller } from '@/components/tools/dice-roller/DiceRoller';
import { D20Guide } from '@/components/tools/dice-roller/D20Guide';
import { D20_PATH } from '@/config/tools';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'diceRoller';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.d20` });
  return buildCustomMetadata({
    locale,
    path: D20_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 骰子工具的 d20 子页面：默认选中一颗 d20，提供优势/劣势概率参考表与系统对比 */
export default async function D20DiceRollerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.d20` });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: D20_PATH,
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
      reference={<D20Guide locale={locale} />}
    >
      <DiceRoller initialSides="20" actionsFirst />
    </ToolPage>
  );
}
