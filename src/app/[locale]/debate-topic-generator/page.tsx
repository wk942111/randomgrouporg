import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DebateGuide } from '@/components/tools/debate-topic-generator/DebateGuide';
import { DebateTopicGenerator } from '@/components/tools/debate-topic-generator/DebateTopicGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'debateTopicGenerator';
const TOOL_PATH = '/debate-topic-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DebateTopicGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 服务端渲染的辩论赛制对照表与 60 条精选辩题目录，提升课堂实用性与搜索引擎收录
      reference={<DebateGuide locale={locale} />}
    >
      <DebateTopicGenerator />
    </ToolPage>
  );
}
