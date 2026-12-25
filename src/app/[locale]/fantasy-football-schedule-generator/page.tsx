import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FantasyFootballScheduleGenerator } from '@/components/tools/fantasy-football-schedule-generator/FantasyFootballScheduleGenerator';
import { FantasyScheduleGuide } from '@/components/tools/fantasy-football-schedule-generator/FantasyScheduleGuide';
import { fantasyScheduleHash } from '@/components/tools/fantasy-football-schedule-generator/scheduleEngine';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'fantasyFootballScheduleGenerator';
const TOOL_PATH = '/fantasy-football-schedule-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FantasyFootballScheduleGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: fantasyScheduleHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<FantasyScheduleGuide locale={locale} />}>
        <FantasyFootballScheduleGenerator />
      </ToolPage>
    </>
  );
}
