import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { BingoNumberGenerator } from '@/components/tools/bingo-number-generator/BingoNumberGenerator';
import { BingoCallerGuide } from '@/components/tools/bingo-number-generator/BingoCallerGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'bingoNumberGenerator';
const TOOL_PATH = '/bingo-number-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function BingoNumberGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<BingoCallerGuide locale={locale} />}>
      <BingoNumberGenerator />
    </ToolPage>
  );
}
