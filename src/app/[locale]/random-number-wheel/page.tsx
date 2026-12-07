import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { NumberWheel } from '@/components/tools/random-number-wheel/NumberWheel';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'numberWheel';
const TOOL_PATH = '/random-number-wheel';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomNumberWheelPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <NumberWheel />
    </ToolPage>
  );
}
