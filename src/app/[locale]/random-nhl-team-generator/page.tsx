import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomNhlTeamGenerator } from '@/components/tools/random-nhl-team-generator/RandomNhlTeamGenerator';
import { RandomNhlTeamGuide } from '@/components/tools/random-nhl-team-generator/RandomNhlTeamGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomNhlTeamGenerator';
const TOOL_PATH = '/random-nhl-team-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomNhlTeamGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RandomNhlTeamGuide locale={locale} />}>
      <RandomNhlTeamGenerator />
    </ToolPage>
  );
}
