import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CouplesWouldYouRather } from '@/components/tools/would-you-rather-questions-for-couples/CouplesWouldYouRather';
import { CouplesQuestionList } from '@/components/tools/would-you-rather-questions-for-couples/CouplesQuestionList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'wouldYouRatherCouples';
const TOOL_PATH = '/would-you-rather-questions-for-couples';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function WouldYouRatherCouplesPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部问题列表：服务端渲染，便于搜索引擎收录
      reference={<CouplesQuestionList locale={locale} />}
    >
      <CouplesWouldYouRather />
    </ToolPage>
  );
}
