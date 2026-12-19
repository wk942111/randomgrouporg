import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndStatBlockGenerator } from '@/components/tools/dnd-stat-block-generator/DndStatBlockGenerator';
import { DndStatBlockGuide } from '@/components/tools/dnd-stat-block-generator/DndStatBlockGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndStatBlockGenerator';
const TOOL_PATH = '/dnd-stat-block-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndStatBlockGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DndStatBlockGuide locale={locale} />}>
      <DndStatBlockGenerator />
    </ToolPage>
  );
}
