import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { GeographyTrivia } from '@/components/tools/geography-trivia/GeographyTrivia';
import { GeographyTriviaGuide } from '@/components/tools/geography-trivia/GeographyTriviaGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'geographyTrivia';
const TOOL_PATH = '/geography-trivia';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function GeographyTriviaPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<GeographyTriviaGuide locale={locale} />}>
      <GeographyTrivia />
    </ToolPage>
  );
}
