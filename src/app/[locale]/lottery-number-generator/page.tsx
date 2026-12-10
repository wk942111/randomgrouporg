import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { LotteryGenerator } from '@/components/tools/lottery-number-generator/LotteryGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'lotteryNumberGenerator';
const TOOL_PATH = '/lottery-number-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function LotteryNumberGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <LotteryGenerator />
    </ToolPage>
  );
}
