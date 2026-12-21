import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndLootGenerator } from '@/components/tools/dnd-loot-generator/DndLootGenerator';
import { DndLootGuide } from '@/components/tools/dnd-loot-generator/DndLootGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndLootGenerator';
const TOOL_PATH = '/dnd-loot-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndLootGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DndLootGuide locale={locale} />}>
      <DndLootGenerator />
    </ToolPage>
  );
}
