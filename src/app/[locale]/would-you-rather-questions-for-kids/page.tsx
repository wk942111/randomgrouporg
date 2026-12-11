import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { KidsWouldYouRather } from '@/components/tools/would-you-rather-questions-for-kids/KidsWouldYouRather';
import { KidsQuestionList } from '@/components/tools/would-you-rather-questions-for-kids/KidsQuestionList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'wouldYouRatherKids';
const TOOL_PATH = '/would-you-rather-questions-for-kids';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function WouldYouRatherKidsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部问题列表：服务端渲染，便于搜索引擎收录
      reference={<KidsQuestionList locale={locale} />}
    >
      <KidsWouldYouRather />
    </ToolPage>
  );
}
