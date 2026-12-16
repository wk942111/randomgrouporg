import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { TwisterSpinner } from '@/components/tools/twister-spinner/TwisterSpinner';
import { TwisterSpinnerGuide } from '@/components/tools/twister-spinner/TwisterSpinnerGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'twisterSpinner';
const TOOL_PATH = '/twister-spinner';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function TwisterSpinnerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<TwisterSpinnerGuide locale={locale} />}>
      <TwisterSpinner />
    </ToolPage>
  );
}
