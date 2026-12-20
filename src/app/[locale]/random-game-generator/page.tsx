import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomGameGenerator } from '@/components/tools/random-game-generator/RandomGameGenerator';
import { RandomGameGuide } from '@/components/tools/random-game-generator/RandomGameGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';
import { gameShareHash } from '@/utils/gameLibraryData';

const TOOL_ID = 'randomGameGenerator';
const TOOL_PATH = '/random-game-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomGameGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      {/* Capture shared backlog hash before analytics scripts read the URL */}
      <script dangerouslySetInnerHTML={{ __html: gameShareHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<RandomGameGuide locale={locale} />}>
        <RandomGameGenerator />
      </ToolPage>
    </>
  );
}
