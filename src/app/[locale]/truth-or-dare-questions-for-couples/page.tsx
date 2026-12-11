import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CouplesPromptList } from '@/components/tools/truth-or-dare-questions-for-couples/CouplesPromptList';
import { CouplesTruthOrDare } from '@/components/tools/truth-or-dare-questions-for-couples/CouplesTruthOrDare';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'truthOrDareCouples';
const TOOL_PATH = '/truth-or-dare-questions-for-couples';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function TruthOrDareCouplesPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部题目列表：服务端渲染，便于搜索引擎收录
      reference={<CouplesPromptList locale={locale} />}
    >
      <CouplesTruthOrDare />
    </ToolPage>
  );
}
