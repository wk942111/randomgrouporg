import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SportsTrivia } from '@/components/tools/sports-trivia/SportsTrivia';
import { SportsTriviaGuide } from '@/components/tools/sports-trivia/SportsTriviaGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'sportsTrivia';
const TOOL_PATH = '/sports-trivia';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function SportsTriviaPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<SportsTriviaGuide locale={locale} />}>
      <SportsTrivia />
    </ToolPage>
  );
}
