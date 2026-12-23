import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { WordLadder } from '@/components/tools/word-ladder/WordLadder';
import { WordLadderGuide } from '@/components/tools/word-ladder/WordLadderGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'wordLadder';
const TOOL_PATH = '/word-ladder';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function WordLadderPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<WordLadderGuide locale={locale} />}>
      <WordLadder />
    </ToolPage>
  );
}
