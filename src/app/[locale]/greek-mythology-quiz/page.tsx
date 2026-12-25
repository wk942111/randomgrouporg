import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { GreekMythologyQuiz } from '@/components/tools/greek-mythology-quiz/GreekMythologyQuiz';
import { GreekMythologyGuide } from '@/components/tools/greek-mythology-quiz/GreekMythologyGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'greekMythologyQuiz';
const TOOL_PATH = '/greek-mythology-quiz';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function GreekMythologyQuizPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<GreekMythologyGuide locale={locale} />}>
      <GreekMythologyQuiz />
    </ToolPage>
  );
}
