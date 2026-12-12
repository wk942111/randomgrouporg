import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { MultiplicationGenerator } from '@/components/tools/multiplication-problem-generator/MultiplicationGenerator';
import { MultiplicationGuide } from '@/components/tools/multiplication-problem-generator/MultiplicationGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'multiplicationGenerator';
const TOOL_PATH = '/multiplication-problem-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function MultiplicationProblemGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<MultiplicationGuide locale={locale} />}>
      <MultiplicationGenerator />
    </ToolPage>
  );
}
