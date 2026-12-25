import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SportsTeamGenerator } from '@/components/tools/sports-team-generator/SportsTeamGenerator';
import { NbaTeamGuide } from '@/components/tools/sports-team-generator/NbaTeamGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'nbaTeamGenerator';
const TOOL_PATH = '/random-nba-team-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomNbaTeamGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<NbaTeamGuide locale={locale} />}>
      <SportsTeamGenerator league="nba" />
    </ToolPage>
  );
}
