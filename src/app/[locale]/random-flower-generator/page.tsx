import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FlowerGeneratorTool } from '@/components/tools/random-flower-generator/FlowerGeneratorTool';
import { FlowerReferenceGuide } from '@/components/tools/random-flower-generator/FlowerReferenceGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomFlowerGenerator';
const TOOL_PATH = '/random-flower-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomFlowerGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<FlowerReferenceGuide locale={locale} />}>
      <FlowerGeneratorTool />
    </ToolPage>
  );
}
