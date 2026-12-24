import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DogBreedQuiz } from '@/components/tools/dog-breed-quiz/DogBreedQuiz';
import { DogBreedQuizGuide } from '@/components/tools/dog-breed-quiz/DogBreedQuizGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dogBreedQuiz';
const TOOL_PATH = '/dog-breed-quiz';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DogBreedQuizPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DogBreedQuizGuide locale={locale} />}>
      <DogBreedQuiz />
    </ToolPage>
  );
}
