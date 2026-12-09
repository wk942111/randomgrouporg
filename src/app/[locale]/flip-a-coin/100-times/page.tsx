import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CoinFlipLinks } from '@/components/tools/flip-a-coin/CoinFlipLinks';
import { HundredCoinFlips } from '@/components/tools/flip-a-coin/HundredCoinFlips';
import { getCoinPresetPath } from '@/config/tools';
import { buildCustomMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'coinFlip';
const PAGE_PATH = getCoinPresetPath(100);

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.hundredTimes` });
  return buildCustomMetadata({
    locale,
    path: PAGE_PATH,
    title: t('metaTitle'),
    description: t('metaDescription'),
  });
}

/** 抛硬币工具的“抛 100 次”子页面：使用自己的组件、标题、步骤与 FAQ */
export default async function FlipCoinHundredTimesPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: `tools.${TOOL_ID}.hundredTimes` });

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
        faq: t.raw('faq'),
        howTo: t.raw('howTo'),
      }}
    >
      <HundredCoinFlips />
      <CoinFlipLinks locale={locale} currentPath={PAGE_PATH} />
    </ToolPage>
  );
}
