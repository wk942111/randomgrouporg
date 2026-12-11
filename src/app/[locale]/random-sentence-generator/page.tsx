import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SentenceGenerator } from '@/components/tools/random-sentence-generator/SentenceGenerator';
import { SentenceList } from '@/components/tools/random-sentence-generator/SentenceList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'sentenceGenerator';
const TOOL_PATH = '/random-sentence-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomSentenceGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部句子列表：服务端渲染，便于搜索引擎收录
      reference={<SentenceList locale={locale} />}
    >
      <SentenceGenerator />
    </ToolPage>
  );
}
