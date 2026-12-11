import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { NeverHaveIEver } from '@/components/tools/never-have-i-ever-questions/NeverHaveIEver';
import { QuestionList } from '@/components/tools/never-have-i-ever-questions/QuestionList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'neverHaveIEver';
const TOOL_PATH = '/never-have-i-ever-questions';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function NeverHaveIEverQuestionsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 精选分类题目列表：服务端渲染，便于搜索引擎收录
      reference={<QuestionList locale={locale} />}
    >
      <NeverHaveIEver />
    </ToolPage>
  );
}
