import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CoordinateGenerator } from '@/components/tools/random-coordinate-generator/CoordinateGenerator';
import { CoordinateMathGuide } from '@/components/tools/random-coordinate-generator/CoordinateMathGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'coordinateGenerator';
const TOOL_PATH = '/random-coordinate-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomCoordinateGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<CoordinateMathGuide locale={locale} />}
    >
      <CoordinateGenerator />
    </ToolPage>
  );
}
