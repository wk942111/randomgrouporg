import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ZodiacWheel } from '@/components/tools/zodiac-wheel/ZodiacWheel';
import { ZodiacWheelGuide } from '@/components/tools/zodiac-wheel/ZodiacWheelGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'zodiacWheel';
const TOOL_PATH = '/zodiac-wheel';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ZodiacWheelPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ZodiacWheelGuide locale={locale} />}>
      <ZodiacWheel />
    </ToolPage>
  );
}
