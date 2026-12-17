import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { VinGeneratorTool } from '@/components/tools/vin-generator/VinGeneratorTool';
import { VinReferenceGuide } from '@/components/tools/vin-generator/VinReferenceGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'vinGenerator';
const TOOL_PATH = '/vin-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function VinGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<VinReferenceGuide locale={locale} />}>
      <VinGeneratorTool />
    </ToolPage>
  );
}
