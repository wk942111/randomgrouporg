import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { WorldCupSimulator } from '@/components/tools/world-cup-simulator/WorldCupSimulator';
import { WorldCupSimulatorGuide } from '@/components/tools/world-cup-simulator/WorldCupSimulatorGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'worldCupSimulator';
const TOOL_PATH = '/world-cup-simulator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function WorldCupSimulatorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<WorldCupSimulatorGuide locale={locale} />}
    >
      <WorldCupSimulator />
    </ToolPage>
  );
}
