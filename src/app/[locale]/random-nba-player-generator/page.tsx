import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { NbaPlayerGenerator } from '@/components/tools/random-nba-player-generator/NbaPlayerGenerator';
import { NbaPlayerGuide } from '@/components/tools/random-nba-player-generator/NbaPlayerGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomNbaPlayerGenerator';
const TOOL_PATH = '/random-nba-player-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomNbaPlayerGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<NbaPlayerGuide locale={locale} />}
    >
      <NbaPlayerGenerator />
    </ToolPage>
  );
}
