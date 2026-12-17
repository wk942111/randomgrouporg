import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { YearGeneratorTool } from '@/components/tools/random-year-generator/YearGeneratorTool';
import { YearReferenceGuide } from '@/components/tools/random-year-generator/YearReferenceGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomYearGenerator';
const TOOL_PATH = '/random-year-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomYearGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<YearReferenceGuide locale={locale} />}>
      <YearGeneratorTool />
    </ToolPage>
  );
}
