import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { GeometryQuiz } from '@/components/tools/geometry-quiz/GeometryQuiz';
import { GeometryGuide } from '@/components/tools/geometry-quiz/GeometryGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'geometryQuiz';
const TOOL_PATH = '/geometry-quiz';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function GeometryQuizPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<GeometryGuide locale={locale} />}>
      <GeometryQuiz />
    </ToolPage>
  );
}
