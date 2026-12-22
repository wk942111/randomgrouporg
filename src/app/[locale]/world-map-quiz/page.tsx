import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { WorldMapQuiz } from '@/components/tools/world-map-quiz/WorldMapQuiz';
import { WorldMapQuizGuide } from '@/components/tools/world-map-quiz/WorldMapQuizGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'worldMapQuiz';
const TOOL_PATH = '/world-map-quiz';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function WorldMapQuizPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<WorldMapQuizGuide locale={locale} />}>
      <WorldMapQuiz />
    </ToolPage>
  );
}
