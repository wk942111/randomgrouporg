import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndNpcGenerator } from '@/components/tools/dnd-npc-generator/DndNpcGenerator';
import { DndNpcGuide } from '@/components/tools/dnd-npc-generator/DndNpcGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndNpcGenerator';
const TOOL_PATH = '/dnd-npc-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndNpcGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DndNpcGuide locale={locale} />}>
      <DndNpcGenerator />
    </ToolPage>
  );
}
