import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { TriviaGenerator } from '@/components/tools/random-trivia-generator/TriviaGenerator';
import { TriviaList } from '@/components/tools/random-trivia-generator/TriviaList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'triviaGenerator';
const TOOL_PATH = '/random-trivia-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomTriviaGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部题目与答案：服务端渲染，便于搜索引擎收录
      reference={<TriviaList locale={locale} />}
    >
      <TriviaGenerator />
    </ToolPage>
  );
}
