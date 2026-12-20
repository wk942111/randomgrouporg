import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomFishGenerator } from '@/components/tools/random-fish-generator/RandomFishGenerator';
import { RandomFishGuide } from '@/components/tools/random-fish-generator/RandomFishGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomFishGenerator';
const TOOL_PATH = '/random-fish-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomFishGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RandomFishGuide locale={locale} />}>
      <RandomFishGenerator />
    </ToolPage>
  );
}
