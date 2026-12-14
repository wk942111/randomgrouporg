import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomChessOpeningGenerator } from '@/components/tools/random-chess-opening-generator/RandomChessOpeningGenerator';
import { RandomChessOpeningGuide } from '@/components/tools/random-chess-opening-generator/RandomChessOpeningGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomChessOpeningGenerator';
const TOOL_PATH = '/random-chess-opening-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomChessOpeningGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<RandomChessOpeningGuide locale={locale} />}
    >
      <RandomChessOpeningGenerator />
    </ToolPage>
  );
}
