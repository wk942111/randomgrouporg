import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CoinFlip } from '@/components/tools/flip-a-coin/CoinFlip';
import { CoinFlipLinks } from '@/components/tools/flip-a-coin/CoinFlipLinks';
import { ThousandTimesCoinGuide } from '@/components/tools/flip-a-coin/ThousandTimesCoinGuide';
import { getCoinPresetPath } from '@/config/tools';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'coinFlip';
const PAGE_PATH = getCoinPresetPath(1000);

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.thousandTimes` });
  return buildCustomMetadata({
    locale,
    path: PAGE_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 抛硬币工具的“抛 1000 次”子页面：默认大批量 1,000 次独立试验，附 B(1000, 0.5) 置信区间表与大数定律收窄对比 */
export default async function FlipCoinThousandTimesPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.thousandTimes` });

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
      reference={<ThousandTimesCoinGuide locale={locale} />}
    >
      <CoinFlip initialCount={1000} />
      <CoinFlipLinks locale={locale} currentPath={PAGE_PATH} />
    </ToolPage>
  );
}
