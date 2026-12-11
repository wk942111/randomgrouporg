import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { WorkoutGenerator } from '@/components/tools/random-workout-generator/WorkoutGenerator';
import { WorkoutGuide } from '@/components/tools/random-workout-generator/WorkoutGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'workoutGenerator';
const TOOL_PATH = '/random-workout-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomWorkoutGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<WorkoutGuide locale={locale} />}
    >
      <WorkoutGenerator />
    </ToolPage>
  );
}
