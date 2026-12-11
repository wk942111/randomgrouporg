import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { MostLikelyTo } from '@/components/tools/most-likely-to-questions/MostLikelyTo';
import { MostLikelyToGuide } from '@/components/tools/most-likely-to-questions/MostLikelyToGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'mostLikelyTo';
const TOOL_PATH = '/most-likely-to-questions';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function MostLikelyToQuestionsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 服务端渲染的玩法变体对照表与 80 条精选分类问题目录，提升聚会实用性与搜索引擎收录
      reference={<MostLikelyToGuide locale={locale} />}
    >
      <MostLikelyTo />
    </ToolPage>
  );
}
