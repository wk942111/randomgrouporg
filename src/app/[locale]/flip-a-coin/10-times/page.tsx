import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CoinFlipLinks } from '@/components/tools/flip-a-coin/CoinFlipLinks';
import { TenCoinFlips } from '@/components/tools/flip-a-coin/TenCoinFlips';
import { TenCoinOdds } from '@/components/tools/flip-a-coin/TenCoinOdds';
import { getCoinPresetPath } from '@/config/tools';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'coinFlip';
const PAGE_PATH = getCoinPresetPath(10);

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.tenTimes` });
  return buildCustomMetadata({
    locale,
    path: PAGE_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 抛硬币工具的“抛 10 次”子页面：一次抛 10 枚硬币并提供精确二项分布概率表与多组模拟对比 */
export default async function FlipCoinTenTimesPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.tenTimes` });

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      variant={{
        path: PAGE_PATH,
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
      reference={<TenCoinOdds locale={locale} />}
    >
      <TenCoinFlips />
      <CoinFlipLinks locale={locale} currentPath={PAGE_PATH} />
    </ToolPage>
  );
}
