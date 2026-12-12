import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SoccerTeamGenerator } from '@/components/tools/random-soccer-team-generator/SoccerTeamGenerator';
import { SoccerTeamGuide } from '@/components/tools/random-soccer-team-generator/SoccerTeamGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'soccerTeamGenerator';
const TOOL_PATH = '/random-soccer-team-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomSoccerTeamGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<SoccerTeamGuide locale={locale} />}>
      <SoccerTeamGenerator />
    </ToolPage>
  );
}
