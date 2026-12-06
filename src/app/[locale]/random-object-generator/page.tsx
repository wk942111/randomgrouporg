import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ObjectGenerator } from '@/components/tools/item-generator/ObjectGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'objectGenerator';
const TOOL_PATH = '/random-object-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomObjectGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <ObjectGenerator />
    </ToolPage>
  );
}
