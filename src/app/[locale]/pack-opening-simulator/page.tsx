import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PackOpeningSimulator } from '@/components/tools/pack-opening-simulator/PackOpeningSimulator';
import { PackOddsGuide } from '@/components/tools/pack-opening-simulator/PackOddsGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'packOpeningSimulator';
const TOOL_PATH = '/pack-opening-simulator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function PackOpeningSimulatorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<PackOddsGuide locale={locale} />}>
      <PackOpeningSimulator />
    </ToolPage>
  );
}
