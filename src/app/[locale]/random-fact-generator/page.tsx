import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FactGenerator } from '@/components/tools/random-fact-generator/FactGenerator';
import { FactList } from '@/components/tools/random-fact-generator/FactList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'factGenerator';
const TOOL_PATH = '/random-fact-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomFactGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部冷知识：服务端渲染，便于搜索引擎收录
      reference={<FactList locale={locale} />}
    >
      <FactGenerator />
    </ToolPage>
  );
}
