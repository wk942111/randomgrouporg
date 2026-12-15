import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DndShopGenerator } from '@/components/tools/dnd-shop-generator/DndShopGenerator';
import { DndShopGuide } from '@/components/tools/dnd-shop-generator/DndShopGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'dndShopGenerator';
const TOOL_PATH = '/dnd-shop-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DndShopGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DndShopGuide locale={locale} />}>
      <DndShopGenerator />
    </ToolPage>
  );
}
