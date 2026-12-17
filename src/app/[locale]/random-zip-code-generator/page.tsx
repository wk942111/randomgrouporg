import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ZipCodeGeneratorTool } from '@/components/tools/random-zip-code-generator/ZipCodeGeneratorTool';
import { ZipCodeReferenceGuide } from '@/components/tools/random-zip-code-generator/ZipCodeReferenceGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomZipCodeGenerator';
const TOOL_PATH = '/random-zip-code-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomZipCodeGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ZipCodeReferenceGuide locale={locale} />}>
      <ZipCodeGeneratorTool />
    </ToolPage>
  );
}
