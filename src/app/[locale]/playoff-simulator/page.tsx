import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PlayoffSimulator } from '@/components/tools/playoff-simulator/PlayoffSimulator';
import { PlayoffGuide } from '@/components/tools/playoff-simulator/PlayoffGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'playoffSimulator';
const TOOL_PATH = '/playoff-simulator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function PlayoffSimulatorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<PlayoffGuide locale={locale} />}>
      <PlayoffSimulator />
    </ToolPage>
  );
}
