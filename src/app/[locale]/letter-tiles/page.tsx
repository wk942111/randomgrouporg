import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { LetterTiles } from '@/components/tools/letter-tiles/LetterTiles';
import { LetterTilesGuide } from '@/components/tools/letter-tiles/LetterTilesGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'letterTiles';
const TOOL_PATH = '/letter-tiles';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function LetterTilesPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<LetterTilesGuide locale={locale} />}>
      <LetterTiles />
    </ToolPage>
  );
}
