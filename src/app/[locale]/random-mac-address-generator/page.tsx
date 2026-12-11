import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { MacAddressGenerator } from '@/components/tools/random-mac-address-generator/MacAddressGenerator';
import { MacAddressGuide } from '@/components/tools/random-mac-address-generator/MacAddressGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'macAddressGenerator';
const TOOL_PATH = '/random-mac-address-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomMacAddressGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<MacAddressGuide locale={locale} />}>
      <MacAddressGenerator />
    </ToolPage>
  );
}
