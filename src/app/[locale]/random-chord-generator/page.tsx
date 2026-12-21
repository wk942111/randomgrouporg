import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomChordGenerator } from '@/components/tools/random-chord-generator/RandomChordGenerator';
import { ChordGuide } from '@/components/tools/random-chord-generator/ChordGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomChordGenerator';
const TOOL_PATH = '/random-chord-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomChordGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ChordGuide locale={locale} />}>
      <RandomChordGenerator />
    </ToolPage>
  );
}
