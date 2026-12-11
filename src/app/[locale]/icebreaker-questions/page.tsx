import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { IcebreakerQuestions } from '@/components/tools/icebreaker-questions/IcebreakerQuestions';
import { QuestionList } from '@/components/tools/icebreaker-questions/QuestionList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'icebreakerQuestions';
const TOOL_PATH = '/icebreaker-questions';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function IcebreakerQuestionsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 按场景分组的精选破冰问题列表：服务端渲染，便于搜索引擎收录
      reference={<QuestionList locale={locale} />}
    >
      <IcebreakerQuestions />
    </ToolPage>
  );
}
