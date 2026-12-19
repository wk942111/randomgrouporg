import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomShapeGenerator } from '@/components/tools/random-shape-generator/RandomShapeGenerator';
import { ShapeGeometryGuide } from '@/components/tools/random-shape-generator/ShapeGeometryGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomShapeGenerator';
const TOOL_PATH = '/random-shape-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomShapeGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ShapeGeometryGuide locale={locale} />}>
      <RandomShapeGenerator />
    </ToolPage>
  );
}
