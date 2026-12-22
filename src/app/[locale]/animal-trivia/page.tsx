import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { AnimalTrivia } from '@/components/tools/animal-trivia/AnimalTrivia';
import { AnimalTriviaGuide } from '@/components/tools/animal-trivia/AnimalTriviaGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'animalTrivia';
const TOOL_PATH = '/animal-trivia';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function AnimalTriviaPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<AnimalTriviaGuide locale={locale} />}>
      <AnimalTrivia />
    </ToolPage>
  );
}
