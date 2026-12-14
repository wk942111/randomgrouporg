import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FractionGenerator } from '@/components/tools/fraction-problem-generator/FractionGenerator';
import { FractionProblemGuide } from '@/components/tools/fraction-problem-generator/FractionProblemGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'fractionProblemGenerator';
const TOOL_PATH = '/fraction-problem-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FractionProblemGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<FractionProblemGuide locale={locale} />}>
      <FractionGenerator />
    </ToolPage>
  );
}
