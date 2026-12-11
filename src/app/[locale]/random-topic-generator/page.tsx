import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { TopicGenerator } from '@/components/tools/random-topic-generator/TopicGenerator';
import { TopicList } from '@/components/tools/random-topic-generator/TopicList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'topicGenerator';
const TOOL_PATH = '/random-topic-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomTopicGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部话题列表：服务端渲染，便于搜索引擎收录
      reference={<TopicList locale={locale} />}
    >
      <TopicGenerator />
    </ToolPage>
  );
}
