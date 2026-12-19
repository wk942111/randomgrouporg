import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FantasyDraftSimulator } from '@/components/tools/fantasy-draft-simulator/FantasyDraftSimulator';
import { FantasyDraftGuide } from '@/components/tools/fantasy-draft-simulator/FantasyDraftGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'fantasyDraftSimulator';
const TOOL_PATH = '/fantasy-draft-simulator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FantasyDraftSimulatorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<FantasyDraftGuide locale={locale} />}>
      <FantasyDraftSimulator />
    </ToolPage>
  );
}
