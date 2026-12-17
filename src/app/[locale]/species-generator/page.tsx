import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SpeciesGeneratorTool } from '@/components/tools/species-generator/SpeciesGeneratorTool';
import { SpeciesReferenceGuide } from '@/components/tools/species-generator/SpeciesReferenceGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'speciesGenerator';
const TOOL_PATH = '/species-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function SpeciesGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<SpeciesReferenceGuide locale={locale} />}>
      <SpeciesGeneratorTool />
    </ToolPage>
  );
}
