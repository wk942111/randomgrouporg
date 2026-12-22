import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomHeightGenerator } from '@/components/tools/random-height-generator/RandomHeightGenerator';
import { HeightSamplingGuide } from '@/components/tools/random-height-generator/HeightSamplingGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomHeightGenerator';
const TOOL_PATH = '/random-height-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomHeightGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<HeightSamplingGuide locale={locale} />}>
      <RandomHeightGenerator />
    </ToolPage>
  );
}
