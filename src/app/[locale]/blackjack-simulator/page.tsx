import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { BlackjackSimulator } from '@/components/tools/blackjack-simulator/BlackjackSimulator';
import { BlackjackGuide } from '@/components/tools/blackjack-simulator/BlackjackGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'blackjackSimulator';
const TOOL_PATH = '/blackjack-simulator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function BlackjackSimulatorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<BlackjackGuide locale={locale} />}>
      <BlackjackSimulator />
    </ToolPage>
  );
}
