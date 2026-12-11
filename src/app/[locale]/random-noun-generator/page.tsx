import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { NounGenerator } from '@/components/tools/random-noun-generator/NounGenerator';
import { NounList } from '@/components/tools/random-noun-generator/NounList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'nounGenerator';
const TOOL_PATH = '/random-noun-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomNounGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部名词：服务端渲染，便于搜索引擎收录
      reference={<NounList locale={locale} />}
    >
      <NounGenerator />
    </ToolPage>
  );
}
