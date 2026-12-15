import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndEncounterGenerator } from '@/components/tools/dnd-encounter-generator/DndEncounterGenerator';
import { DndEncounterGuide } from '@/components/tools/dnd-encounter-generator/DndEncounterGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndEncounterGenerator';
const TOOL_PATH = '/dnd-encounter-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndEncounterGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<DndEncounterGuide locale={locale} />}
    >
      <DndEncounterGenerator />
    </ToolPage>
  );
}
