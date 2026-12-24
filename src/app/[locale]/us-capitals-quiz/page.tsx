import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { UsCapitalsQuiz } from '@/components/tools/us-capitals-quiz/UsCapitalsQuiz';
import { UsCapitalsGuide } from '@/components/tools/us-capitals-quiz/UsCapitalsGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'usCapitalsQuiz';
const TOOL_PATH = '/us-capitals-quiz';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function UsCapitalsQuizPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<UsCapitalsGuide locale={locale} />}>
      <UsCapitalsQuiz />
    </ToolPage>
  );
}
