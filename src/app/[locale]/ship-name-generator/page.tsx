import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ShipNameGenerator } from '@/components/tools/ship-name-generator/ShipNameGenerator';
import { ShipNameGuide } from '@/components/tools/ship-name-generator/ShipNameGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';
import { shipNameShareHash } from '@/utils/shipName';

const TOOL_ID = 'shipNameGenerator';
const TOOL_PATH = '/ship-name-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ShipNameGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: shipNameShareHash.captureScript }} />
      <ToolPage
        toolId={TOOL_ID}
        locale={locale}
        reference={<ShipNameGuide locale={locale} />}
      >
        <ShipNameGenerator />
      </ToolPage>
    </>
  );
}
