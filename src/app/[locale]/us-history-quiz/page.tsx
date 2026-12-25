import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { UsHistoryQuiz } from '@/components/tools/us-history-quiz/UsHistoryQuiz';
import { UsHistoryGuide } from '@/components/tools/us-history-quiz/UsHistoryGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'usHistoryQuiz';
const TOOL_PATH = '/us-history-quiz';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function UsHistoryQuizPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<UsHistoryGuide locale={locale} />}>
      <UsHistoryQuiz />
    </ToolPage>
  );
}
