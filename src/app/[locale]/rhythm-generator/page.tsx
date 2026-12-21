import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RhythmGenerator } from '@/components/tools/rhythm-generator/RhythmGenerator';
import { RhythmGuide } from '@/components/tools/rhythm-generator/RhythmGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'rhythmGenerator';
const TOOL_PATH = '/rhythm-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RhythmGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RhythmGuide locale={locale} />}>
      <RhythmGenerator />
    </ToolPage>
  );
}
