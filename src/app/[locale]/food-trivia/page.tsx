import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FoodTrivia } from '@/components/tools/food-trivia/FoodTrivia';
import { FoodTriviaGuide } from '@/components/tools/food-trivia/FoodTriviaGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'foodTrivia';
const TOOL_PATH = '/food-trivia';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FoodTriviaPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<FoodTriviaGuide locale={locale} />}>
      <FoodTrivia />
    </ToolPage>
  );
}
