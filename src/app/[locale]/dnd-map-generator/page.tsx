import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndMapGenerator } from '@/components/tools/dnd-map-generator/DndMapGenerator';
import { DndMapGuide } from '@/components/tools/dnd-map-generator/DndMapGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndMapGenerator';
const TOOL_PATH = '/dnd-map-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndMapGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DndMapGuide locale={locale} />}>
      <DndMapGenerator />
    </ToolPage>
  );
}
