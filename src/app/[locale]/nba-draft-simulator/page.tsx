import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { NbaDraftSimulator } from '@/components/tools/nba-draft-simulator/NbaDraftSimulator';
import { NbaDraftGuide } from '@/components/tools/nba-draft-simulator/NbaDraftGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'nbaDraftSimulator';
const TOOL_PATH = '/nba-draft-simulator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function NbaDraftSimulatorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<NbaDraftGuide locale={locale} />}>
      <NbaDraftSimulator />
    </ToolPage>
  );
}
