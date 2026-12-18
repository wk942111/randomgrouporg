import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndInitiativeTracker } from '@/components/tools/dnd-initiative-tracker/DndInitiativeTracker';
import { DndInitiativeGuide } from '@/components/tools/dnd-initiative-tracker/DndInitiativeGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndInitiativeTracker';
const TOOL_PATH = '/dnd-initiative-tracker';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndInitiativeTrackerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DndInitiativeGuide locale={locale} />}>
      <DndInitiativeTracker />
    </ToolPage>
  );
}
