import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ExpectedValueCalculator } from '@/components/tools/expected-value-calculator/ExpectedValueCalculator';
import { ExpectedValueGuide } from '@/components/tools/expected-value-calculator/ExpectedValueGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'expectedValueCalculator';
const TOOL_PATH = '/expected-value-calculator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ExpectedValueCalculatorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ExpectedValueGuide locale={locale} />}>
      <ExpectedValueCalculator />
    </ToolPage>
  );
}
