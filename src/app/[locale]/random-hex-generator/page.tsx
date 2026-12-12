import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { HexGenerator } from '@/components/tools/random-hex-generator/HexGenerator';
import { HexGuide } from '@/components/tools/random-hex-generator/HexGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'hexGenerator';
const TOOL_PATH = '/random-hex-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomHexGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<HexGuide locale={locale} />}>
      <HexGenerator />
    </ToolPage>
  );
}
