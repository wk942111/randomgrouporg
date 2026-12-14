import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomShiftScheduler } from '@/components/tools/random-shift-scheduler/RandomShiftScheduler';
import { RandomShiftSchedulerGuide } from '@/components/tools/random-shift-scheduler/RandomShiftSchedulerGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomShiftScheduler';
const TOOL_PATH = '/random-shift-scheduler';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomShiftSchedulerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<RandomShiftSchedulerGuide locale={locale} />}
    >
      <RandomShiftScheduler />
    </ToolPage>
  );
}
