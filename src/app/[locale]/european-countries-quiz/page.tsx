import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { EuropeanCountriesQuiz } from '@/components/tools/european-countries-quiz/EuropeanCountriesQuiz';
import { EuropeanCountriesQuizGuide } from '@/components/tools/european-countries-quiz/EuropeanCountriesQuizGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'europeanCountriesQuiz';
const TOOL_PATH = '/european-countries-quiz';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function EuropeanCountriesQuizPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<EuropeanCountriesQuizGuide locale={locale} />}
    >
      <EuropeanCountriesQuiz />
    </ToolPage>
  );
}
