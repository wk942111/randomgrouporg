import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PhonicsFlashcards } from '@/components/tools/phonics-flashcards/PhonicsFlashcards';
import { PhonicsGuide } from '@/components/tools/phonics-flashcards/PhonicsGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'phonicsFlashcards';
const TOOL_PATH = '/phonics-flashcards';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function PhonicsFlashcardsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<PhonicsGuide locale={locale} />}>
      <PhonicsFlashcards />
    </ToolPage>
  );
}
