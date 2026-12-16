import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomMealGenerator } from '@/components/tools/random-meal-generator/RandomMealGenerator';
import { MealPlanGuide } from '@/components/tools/random-meal-generator/MealPlanGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomMealGenerator';
const TOOL_PATH = '/random-meal-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomMealGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<MealPlanGuide locale={locale} />}>
      <RandomMealGenerator />
    </ToolPage>
  );
}
