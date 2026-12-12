import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { TaskAssigner } from '@/components/tools/random-task-assigner/TaskAssigner';
import { TaskAssignerGuide } from '@/components/tools/random-task-assigner/TaskAssignerGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'taskAssigner';
const TOOL_PATH = '/random-task-assigner';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomTaskAssignerPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<TaskAssignerGuide locale={locale} />}>
      <TaskAssigner />
    </ToolPage>
  );
}
