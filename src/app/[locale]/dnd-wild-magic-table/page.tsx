import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndWildMagicTable } from '@/components/tools/dnd-wild-magic-table/DndWildMagicTable';
import { WildMagicGuide } from '@/components/tools/dnd-wild-magic-table/WildMagicGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndWildMagicTable';
const TOOL_PATH = '/dnd-wild-magic-table';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndWildMagicTablePage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<WildMagicGuide locale={locale} />}>
      <DndWildMagicTable />
    </ToolPage>
  );
}
