import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ColorPaletteGenerator } from '@/components/tools/random-color-palette-generator/ColorPaletteGenerator';
import { ColorHarmonyGuide } from '@/components/tools/random-color-palette-generator/ColorHarmonyGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'colorPaletteGenerator';
const TOOL_PATH = '/random-color-palette-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomColorPaletteGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ColorHarmonyGuide locale={locale} />}>
      <ColorPaletteGenerator />
    </ToolPage>
  );
}
