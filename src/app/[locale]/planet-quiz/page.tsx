import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PlanetQuiz } from '@/components/tools/planet-quiz/PlanetQuiz';
import { PlanetQuizGuide } from '@/components/tools/planet-quiz/PlanetQuizGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'planetQuiz';
const TOOL_PATH = '/planet-quiz';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function PlanetQuizPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<PlanetQuizGuide locale={locale} />}>
      <PlanetQuiz />
    </ToolPage>
  );
}
