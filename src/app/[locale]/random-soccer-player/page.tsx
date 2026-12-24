import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomSoccerPlayer } from '@/components/tools/random-soccer-player/RandomSoccerPlayer';
import { SoccerPlayerGuide } from '@/components/tools/random-soccer-player/SoccerPlayerGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomSoccerPlayer';
const TOOL_PATH = '/random-soccer-player';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomSoccerPlayerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<SoccerPlayerGuide locale={locale} />}>
      <RandomSoccerPlayer />
    </ToolPage>
  );
}
