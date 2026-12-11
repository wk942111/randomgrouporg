import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { QuestionGuide } from '@/components/tools/yes-or-no-questions/QuestionGuide';
import { QuestionList } from '@/components/tools/yes-or-no-questions/QuestionList';
import { YesNoQuestions } from '@/components/tools/yes-or-no-questions/YesNoQuestions';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'yesNoQuestions';
const TOOL_PATH = '/yes-or-no-questions';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function YesNoQuestionsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 完整题目列表与提问方法：服务端渲染，便于搜索引擎收录
      reference={
        <>
          <QuestionList locale={locale} />
          <QuestionGuide locale={locale} />
        </>
      }
    >
      <YesNoQuestions />
    </ToolPage>
  );
}
