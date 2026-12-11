import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { HardWouldYouRather } from '@/components/tools/hard-would-you-rather-questions/HardWouldYouRather';
import { HardQuestionList } from '@/components/tools/hard-would-you-rather-questions/HardQuestionList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'wouldYouRatherHard';
const TOOL_PATH = '/hard-would-you-rather-questions';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function HardWouldYouRatherPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部问题列表：服务端渲染，便于搜索引擎收录
      reference={<HardQuestionList locale={locale} />}
    >
      <HardWouldYouRather />
    </ToolPage>
  );
}
