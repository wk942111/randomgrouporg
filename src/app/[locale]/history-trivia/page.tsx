import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { HistoryTrivia } from '@/components/tools/history-trivia/HistoryTrivia';
import { HistoryTriviaGuide } from '@/components/tools/history-trivia/HistoryTriviaGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'historyTrivia';
const TOOL_PATH = '/history-trivia';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function HistoryTriviaPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<HistoryTriviaGuide locale={locale} />}>
      <HistoryTrivia />
    </ToolPage>
  );
}
