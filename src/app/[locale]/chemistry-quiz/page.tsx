import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ChemistryQuiz } from '@/components/tools/chemistry-quiz/ChemistryQuiz';
import { ChemistryGuide } from '@/components/tools/chemistry-quiz/ChemistryGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'chemistryQuiz';
const TOOL_PATH = '/chemistry-quiz';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ChemistryQuizPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ChemistryGuide locale={locale} />}>
      <ChemistryQuiz />
    </ToolPage>
  );
}
