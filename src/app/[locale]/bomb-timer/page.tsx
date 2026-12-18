import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { BombTimer } from '@/components/tools/bomb-timer/BombTimer';
import { BombTimerGuide } from '@/components/tools/bomb-timer/BombTimerGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'bombTimer';
const TOOL_PATH = '/bomb-timer';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function BombTimerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<BombTimerGuide locale={locale} />}>
      <BombTimer />
    </ToolPage>
  );
}
