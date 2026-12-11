import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { TimeGenerator } from '@/components/tools/random-time-generator/TimeGenerator';
import { TimeReferenceGuide } from '@/components/tools/random-time-generator/TimeReferenceGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'timeGenerator';
const TOOL_PATH = '/random-time-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomTimeGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<TimeReferenceGuide locale={locale} />}>
      <TimeGenerator />
    </ToolPage>
  );
}
