import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { QuestionGenerator } from '@/components/tools/random-question-generator/QuestionGenerator';
import { QuestionList } from '@/components/tools/random-question-generator/QuestionList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'questionGenerator';
const TOOL_PATH = '/random-question-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomQuestionGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部问题列表：服务端渲染，便于搜索引擎收录
      reference={<QuestionList locale={locale} />}
    >
      <QuestionGenerator />
    </ToolPage>
  );
}
