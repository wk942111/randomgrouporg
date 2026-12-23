import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { AfricanCountriesQuiz } from '@/components/tools/african-countries-quiz/AfricanCountriesQuiz';
import { AfricanCountriesQuizGuide } from '@/components/tools/african-countries-quiz/AfricanCountriesQuizGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'africanCountriesQuiz';
const TOOL_PATH = '/african-countries-quiz';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function AfricanCountriesQuizPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<AfricanCountriesQuizGuide locale={locale} />}
    >
      <AfricanCountriesQuiz />
    </ToolPage>
  );
}
