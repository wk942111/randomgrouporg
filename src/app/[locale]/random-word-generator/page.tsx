import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { WordGenerator } from '@/components/tools/random-word-generator/WordGenerator';
import { WordList } from '@/components/tools/random-word-generator/WordList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'wordGenerator';
const TOOL_PATH = '/random-word-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomWordGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 完整词表：服务端渲染，便于搜索引擎收录
      reference={<WordList locale={locale} />}
    >
      <WordGenerator />
    </ToolPage>
  );
}
