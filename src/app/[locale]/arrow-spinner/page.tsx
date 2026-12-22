import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ArrowSpinner } from '@/components/tools/arrow-spinner/ArrowSpinner';
import { ArrowSpinnerGuide } from '@/components/tools/arrow-spinner/ArrowSpinnerGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'arrowSpinner';
const TOOL_PATH = '/arrow-spinner';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ArrowSpinnerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ArrowSpinnerGuide locale={locale} />}>
      <ArrowSpinner />
    </ToolPage>
  );
}
