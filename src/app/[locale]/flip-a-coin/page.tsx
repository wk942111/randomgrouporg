import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CoinFlip } from '@/components/tools/flip-a-coin/CoinFlip';
import { CoinFlipLinks } from '@/components/tools/flip-a-coin/CoinFlipLinks';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'coinFlip';
const TOOL_PATH = '/flip-a-coin';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FlipACoinPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <CoinFlip />
      {/* 抛 3 次、抛 100 次子页面入口 */}
      <CoinFlipLinks locale={locale} />
    </ToolPage>
  );
}
