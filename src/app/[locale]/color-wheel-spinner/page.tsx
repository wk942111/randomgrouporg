import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ColorWheelSpinner } from '@/components/tools/color-wheel-spinner/ColorWheelSpinner';
import { ColorWheelSpinnerGuide } from '@/components/tools/color-wheel-spinner/ColorWheelSpinnerGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'colorWheelSpinner';
const TOOL_PATH = '/color-wheel-spinner';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ColorWheelSpinnerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ColorWheelSpinnerGuide locale={locale} />}>
      <ColorWheelSpinner />
    </ToolPage>
  );
}
