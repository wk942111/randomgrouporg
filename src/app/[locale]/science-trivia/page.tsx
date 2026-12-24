import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ScienceTrivia } from '@/components/tools/science-trivia/ScienceTrivia';
import { ScienceTriviaGuide } from '@/components/tools/science-trivia/ScienceTriviaGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'scienceTrivia';
const TOOL_PATH = '/science-trivia';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ScienceTriviaPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ScienceTriviaGuide locale={locale} />}>
      <ScienceTrivia />
    </ToolPage>
  );
}
