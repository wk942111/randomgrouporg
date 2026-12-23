import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomCarGenerator } from '@/components/tools/random-car-generator/RandomCarGenerator';
import { RandomCarGuide } from '@/components/tools/random-car-generator/RandomCarGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomCarGenerator';
const TOOL_PATH = '/random-car-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomCarGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RandomCarGuide locale={locale} />}>
      <RandomCarGenerator />
    </ToolPage>
  );
}
