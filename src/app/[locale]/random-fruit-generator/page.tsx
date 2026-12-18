import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomFruitGenerator } from '@/components/tools/random-fruit-generator/RandomFruitGenerator';
import { RandomFruitGuide } from '@/components/tools/random-fruit-generator/RandomFruitGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomFruitGenerator';
const TOOL_PATH = '/random-fruit-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomFruitGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RandomFruitGuide locale={locale} />}>
      <RandomFruitGenerator />
    </ToolPage>
  );
}
