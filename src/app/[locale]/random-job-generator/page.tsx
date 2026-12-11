import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { JobGenerator } from '@/components/tools/random-job-generator/JobGenerator';
import { JobDirectoryGuide } from '@/components/tools/random-job-generator/JobDirectoryGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'jobGenerator';
const TOOL_PATH = '/random-job-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomJobGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 8 大职业领域概览表与 160 个职业服务端完整目录
      reference={<JobDirectoryGuide locale={locale} />}
    >
      <JobGenerator />
    </ToolPage>
  );
}
