import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ChoreScheduleGuide } from '@/components/tools/chore-wheel/ChoreScheduleGuide';
import { ChoreWheel } from '@/components/tools/chore-wheel/ChoreWheel';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'choreWheel';
const TOOL_PATH = '/chore-wheel';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ChoreWheelPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ChoreScheduleGuide locale={locale} />}>
      <ChoreWheel />
    </ToolPage>
  );
}
