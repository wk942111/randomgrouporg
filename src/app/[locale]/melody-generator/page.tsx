import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { MelodyGeneratorTool } from '@/components/tools/melody-generator/MelodyGeneratorTool';
import { MelodyReferenceGuide } from '@/components/tools/melody-generator/MelodyReferenceGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'melodyGenerator';
const TOOL_PATH = '/melody-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function MelodyGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<MelodyReferenceGuide locale={locale} />}>
      <MelodyGeneratorTool />
    </ToolPage>
  );
}
