import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SwissTournamentGenerator } from '@/components/tools/swiss-tournament-generator/SwissTournamentGenerator';
import { SwissTournamentGuide } from '@/components/tools/swiss-tournament-generator/SwissTournamentGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';
import { swissShareHash } from '@/utils/swissTournament';

const TOOL_ID = 'swissTournamentGenerator';
const TOOL_PATH = '/swiss-tournament-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function SwissTournamentGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: swissShareHash.captureScript }} />
      <ToolPage
        toolId={TOOL_ID}
        locale={locale}
        reference={<SwissTournamentGuide locale={locale} />}
      >
        <SwissTournamentGenerator />
      </ToolPage>
    </>
  );
}
