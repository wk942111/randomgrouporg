import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { BinomialCalculator } from '@/components/tools/binomial-distribution-calculator/BinomialCalculator';
import { BinomialGuide } from '@/components/tools/binomial-distribution-calculator/BinomialGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'binomialDistributionCalculator';
const TOOL_PATH = '/binomial-distribution-calculator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function BinomialDistributionCalculatorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<BinomialGuide locale={locale} />}
    >
      <BinomialCalculator />
    </ToolPage>
  );
}
