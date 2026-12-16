import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomNflPlayerGenerator } from '@/components/tools/random-nfl-player-generator/RandomNflPlayerGenerator';
import { NflPlayerGuide } from '@/components/tools/random-nfl-player-generator/NflPlayerGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomNflPlayerGenerator';
const TOOL_PATH = '/random-nfl-player-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomNflPlayerGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<NflPlayerGuide locale={locale} />}
    >
      <RandomNflPlayerGenerator />
    </ToolPage>
  );
}
