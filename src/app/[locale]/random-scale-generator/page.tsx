import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomScaleGenerator } from '@/components/tools/random-scale-generator/RandomScaleGenerator';
import { ScaleReferenceGuide } from '@/components/tools/random-scale-generator/ScaleReferenceGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomScaleGenerator';
const TOOL_PATH = '/random-scale-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomScaleGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<ScaleReferenceGuide locale={locale} />}
    >
      <RandomScaleGenerator />
    </ToolPage>
  );
}
