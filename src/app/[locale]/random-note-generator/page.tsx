import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomNoteGenerator } from '@/components/tools/random-note-generator/RandomNoteGenerator';
import { NotePracticeGuide } from '@/components/tools/random-note-generator/NotePracticeGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomNoteGenerator';
const TOOL_PATH = '/random-note-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomNoteGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<NotePracticeGuide locale={locale} />}>
      <RandomNoteGenerator />
    </ToolPage>
  );
}
