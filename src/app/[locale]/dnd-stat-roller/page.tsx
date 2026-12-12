import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndStatRoller } from '@/components/tools/dnd-stat-roller/DndStatRoller';
import { DndStatGuide } from '@/components/tools/dnd-stat-roller/DndStatGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndStatRoller';
const TOOL_PATH = '/dnd-stat-roller';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndStatRollerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DndStatGuide locale={locale} />}>
      <DndStatRoller />
    </ToolPage>
  );
}
