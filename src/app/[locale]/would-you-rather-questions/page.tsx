import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { WouldYouRather } from '@/components/tools/would-you-rather-questions/WouldYouRather';
import { QuestionList } from '@/components/tools/would-you-rather-questions/QuestionList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'wouldYouRather';
const TOOL_PATH = '/would-you-rather-questions';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function WouldYouRatherQuestionsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部问题列表：服务端渲染，便于搜索引擎收录
      reference={<QuestionList locale={locale} />}
    >
      <WouldYouRather />
    </ToolPage>
  );
}
