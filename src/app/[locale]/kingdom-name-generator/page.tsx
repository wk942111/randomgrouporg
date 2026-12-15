import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { KingdomNameGenerator } from '@/components/tools/kingdom-name-generator/KingdomNameGenerator';
import { KingdomNameGuide } from '@/components/tools/kingdom-name-generator/KingdomNameGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';
import { kingdomShareHash } from '@/utils/kingdomName';

const TOOL_ID = 'kingdomNameGenerator';
const TOOL_PATH = '/kingdom-name-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function KingdomNameGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: kingdomShareHash.captureScript }} />
      <ToolPage
        toolId={TOOL_ID}
        locale={locale}
        reference={<KingdomNameGuide locale={locale} />}
      >
        <KingdomNameGenerator />
      </ToolPage>
    </>
  );
}
