import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ProbabilityCalculator } from '@/components/tools/probability-calculator/ProbabilityCalculator';
import { ProbabilityGuide } from '@/components/tools/probability-calculator/ProbabilityGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'probabilityCalculator';
const TOOL_PATH = '/probability-calculator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ProbabilityCalculatorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ProbabilityGuide locale={locale} />}>
      <ProbabilityCalculator />
    </ToolPage>
  );
}
