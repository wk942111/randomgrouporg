import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CoinFlip } from '@/components/tools/flip-a-coin/CoinFlip';
import { CoinFlipLinks } from '@/components/tools/flip-a-coin/CoinFlipLinks';
import { FiveTimesCoinGuide } from '@/components/tools/flip-a-coin/FiveTimesCoinGuide';
import { getCoinPresetPath } from '@/config/tools';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'coinFlip';
const PAGE_PATH = getCoinPresetPath(5);

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.fiveTimes` });
  return buildCustomMetadata({
    locale,
    path: PAGE_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 抛硬币工具的“抛 5 次”子页面：默认抛 5 枚硬币（支持五局三胜模式），附 32 种有序结果精确二项分布概率表与预设对比 */
export default async function FlipCoinFiveTimesPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.fiveTimes` });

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
      reference={<FiveTimesCoinGuide locale={locale} />}
    >
      <CoinFlip initialCount={5} />
      <CoinFlipLinks locale={locale} currentPath={PAGE_PATH} />
    </ToolPage>
  );
}
