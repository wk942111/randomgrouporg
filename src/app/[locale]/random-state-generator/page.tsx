import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { StateGenerator } from '@/components/tools/random-state-generator/StateGenerator';
import { StateTable } from '@/components/tools/random-state-generator/StateTable';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'stateGenerator';
const TOOL_PATH = '/random-state-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomStateGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 50 州 + 华盛顿特区总表：服务端渲染，便于搜索引擎收录
      reference={<StateTable locale={locale} />}
    >
      <StateGenerator />
    </ToolPage>
  );
}
