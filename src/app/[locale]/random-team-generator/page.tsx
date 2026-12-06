import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { TeamGenerator } from '@/components/tools/random-team-generator/TeamGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'teamGenerator';
const TOOL_PATH = '/random-team-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomTeamGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <TeamGenerator />
    </ToolPage>
  );
}
