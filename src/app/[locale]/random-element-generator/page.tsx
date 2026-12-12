import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ElementGenerator } from '@/components/tools/random-element-generator/ElementGenerator';
import { PeriodicTableGuide } from '@/components/tools/random-element-generator/PeriodicTableGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'elementGenerator';
const TOOL_PATH = '/random-element-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomElementGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<PeriodicTableGuide locale={locale} />}>
      <ElementGenerator />
    </ToolPage>
  );
}
