import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FlowerQuiz } from '@/components/tools/flower-quiz/FlowerQuiz';
import { FlowerQuizGuide } from '@/components/tools/flower-quiz/FlowerQuizGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'flowerQuiz';
const TOOL_PATH = '/flower-quiz';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FlowerQuizPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<FlowerQuizGuide locale={locale} />}>
      <FlowerQuiz />
    </ToolPage>
  );
}
