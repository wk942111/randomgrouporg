import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ScattergoriesGenerator } from '@/components/tools/scattergories-list-generator/ScattergoriesGenerator';
import { ScattergoriesGuide } from '@/components/tools/scattergories-list-generator/ScattergoriesGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'scattergoriesListGenerator';
const TOOL_PATH = '/scattergories-list-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ScattergoriesListGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<ScattergoriesGuide locale={locale} />}
    >
      <ScattergoriesGenerator />
    </ToolPage>
  );
}
