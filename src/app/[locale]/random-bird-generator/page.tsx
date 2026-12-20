import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomBirdGenerator } from '@/components/tools/random-bird-generator/RandomBirdGenerator';
import { RandomBirdGuide } from '@/components/tools/random-bird-generator/RandomBirdGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomBirdGenerator';
const TOOL_PATH = '/random-bird-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomBirdGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RandomBirdGuide locale={locale} />}>
      <RandomBirdGenerator />
    </ToolPage>
  );
}
