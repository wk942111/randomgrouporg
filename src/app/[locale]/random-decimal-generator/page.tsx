import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DecimalGenerator } from '@/components/tools/random-decimal-generator/DecimalGenerator';
import { DecimalDistributionGuide } from '@/components/tools/random-decimal-generator/DecimalDistributionGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'decimalGenerator';
const TOOL_PATH = '/random-decimal-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomDecimalGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<DecimalDistributionGuide locale={locale} />}
    >
      <DecimalGenerator />
    </ToolPage>
  );
}
