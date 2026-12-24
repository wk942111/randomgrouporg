import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FantasyMapMaker } from '@/components/tools/fantasy-map-maker/FantasyMapMaker';
import { FantasyMapGuide } from '@/components/tools/fantasy-map-maker/FantasyMapGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';
import { fantasyMapShareHash } from '@/utils/fantasyMap';

const TOOL_ID = 'fantasyMapMaker';
const TOOL_PATH = '/fantasy-map-maker';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FantasyMapMakerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: fantasyMapShareHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<FantasyMapGuide locale={locale} />}>
        <FantasyMapMaker />
      </ToolPage>
    </>
  );
}
