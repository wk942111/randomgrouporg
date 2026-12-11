import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { MathProblemGenerator } from '@/components/tools/random-math-problem-generator/MathProblemGenerator';
import { MathDifficultyGuide } from '@/components/tools/random-math-problem-generator/MathDifficultyGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'mathProblemGenerator';
const TOOL_PATH = '/random-math-problem-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function MathProblemGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<MathDifficultyGuide locale={locale} />}>
      <MathProblemGenerator />
    </ToolPage>
  );
}
