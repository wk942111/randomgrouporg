import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndBackstoryGenerator } from '@/components/tools/dnd-backstory-generator/DndBackstoryGenerator';
import { DndBackstoryGuide } from '@/components/tools/dnd-backstory-generator/DndBackstoryGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndBackstoryGenerator';
const TOOL_PATH = '/dnd-backstory-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndBackstoryGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DndBackstoryGuide locale={locale} />}>
      <DndBackstoryGenerator />
    </ToolPage>
  );
}
