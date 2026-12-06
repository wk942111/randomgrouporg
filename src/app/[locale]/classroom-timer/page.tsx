import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ClassroomTimer } from '@/components/tools/classroom-timer/ClassroomTimer';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'classroomTimer';
const TOOL_PATH = '/classroom-timer';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ClassroomTimerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <ClassroomTimer />
    </ToolPage>
  );
}
