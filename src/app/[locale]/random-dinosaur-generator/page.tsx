import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DinosaurGeneratorTool } from '@/components/tools/random-dinosaur-generator/DinosaurGeneratorTool';
import { DinosaurReferenceGuide } from '@/components/tools/random-dinosaur-generator/DinosaurReferenceGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomDinosaurGenerator';
const TOOL_PATH = '/random-dinosaur-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomDinosaurGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DinosaurReferenceGuide locale={locale} />}>
      <DinosaurGeneratorTool />
    </ToolPage>
  );
}
