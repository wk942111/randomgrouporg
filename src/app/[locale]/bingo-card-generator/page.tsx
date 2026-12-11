import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { BingoCardGenerator } from '@/components/tools/bingo-card-generator/BingoCardGenerator';
import { BingoCardGuide } from '@/components/tools/bingo-card-generator/BingoCardGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'bingoCardGenerator';
const TOOL_PATH = '/bingo-card-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function BingoCardGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<BingoCardGuide locale={locale} />}>
      <BingoCardGenerator />
    </ToolPage>
  );
}
