import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PowerballGenerator } from '@/components/tools/powerball-number-generator/PowerballGenerator';
import { PowerballOddsGuide } from '@/components/tools/powerball-number-generator/PowerballOddsGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'powerballNumberGenerator';
const TOOL_PATH = '/powerball-number-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function PowerballNumberGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<PowerballOddsGuide locale={locale} />}>
      <PowerballGenerator />
    </ToolPage>
  );
}
