import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SightWordsFlashcards } from '@/components/tools/sight-words-flashcards/SightWordsFlashcards';
import { SightWordsGuide } from '@/components/tools/sight-words-flashcards/SightWordsGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'sightWordsFlashcards';
const TOOL_PATH = '/sight-words-flashcards';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function SightWordsFlashcardsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<SightWordsGuide locale={locale} />}>
      <SightWordsFlashcards />
    </ToolPage>
  );
}
