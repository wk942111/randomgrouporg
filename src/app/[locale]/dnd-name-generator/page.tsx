import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndNameGenerator } from '@/components/tools/dnd-name-generator/DndNameGenerator';
import { DndNameGuide } from '@/components/tools/dnd-name-generator/DndNameGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndNameGenerator';
const TOOL_PATH = '/dnd-name-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndNameGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DndNameGuide locale={locale} />}>
      <DndNameGenerator />
    </ToolPage>
  );
}
