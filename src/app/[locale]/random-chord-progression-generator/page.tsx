import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ChordProgressionGenerator } from '@/components/tools/random-chord-progression-generator/ChordProgressionGenerator';
import { ChordTheoryGuide } from '@/components/tools/random-chord-progression-generator/ChordTheoryGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'chordProgressionGenerator';
const TOOL_PATH = '/random-chord-progression-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomChordProgressionGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<ChordTheoryGuide locale={locale} />}
    >
      <ChordProgressionGenerator />
    </ToolPage>
  );
}
