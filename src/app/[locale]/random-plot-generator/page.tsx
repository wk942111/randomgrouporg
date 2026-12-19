import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomPlotGenerator } from '@/components/tools/random-plot-generator/RandomPlotGenerator';
import { PlotStructureGuide } from '@/components/tools/random-plot-generator/PlotStructureGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomPlotGenerator';
const TOOL_PATH = '/random-plot-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomPlotGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<PlotStructureGuide locale={locale} />}>
      <RandomPlotGenerator />
    </ToolPage>
  );
}
