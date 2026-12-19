import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndCharacterGenerator } from '@/components/tools/dnd-character-generator/DndCharacterGenerator';
import { DndCharacterGuide } from '@/components/tools/dnd-character-generator/DndCharacterGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndCharacterGenerator';
const TOOL_PATH = '/dnd-character-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndCharacterGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DndCharacterGuide locale={locale} />}>
      <DndCharacterGenerator />
    </ToolPage>
  );
}
