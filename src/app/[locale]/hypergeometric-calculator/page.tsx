import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { HypergeometricCalculator } from '@/components/tools/hypergeometric-calculator/HypergeometricCalculator';
import { HypergeometricGuide } from '@/components/tools/hypergeometric-calculator/HypergeometricGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'hypergeometricCalculator';
const TOOL_PATH = '/hypergeometric-calculator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function HypergeometricCalculatorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<HypergeometricGuide locale={locale} />}
    >
      <HypergeometricCalculator />
    </ToolPage>
  );
}
