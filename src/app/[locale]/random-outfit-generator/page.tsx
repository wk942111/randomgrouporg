import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomOutfitGenerator } from '@/components/tools/random-outfit-generator/RandomOutfitGenerator';
import { OutfitGuide } from '@/components/tools/random-outfit-generator/OutfitGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomOutfitGenerator';
const TOOL_PATH = '/random-outfit-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomOutfitGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<OutfitGuide locale={locale} />}>
      <RandomOutfitGenerator />
    </ToolPage>
  );
}
