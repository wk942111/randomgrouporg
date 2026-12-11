import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PictionaryWords } from '@/components/tools/pictionary-word-generator/PictionaryWords';
import { WordList } from '@/components/tools/pictionary-word-generator/WordList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'pictionaryWords';
const TOOL_PATH = '/pictionary-word-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function PictionaryWordGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 完整词表：服务端渲染，便于搜索引擎收录
      reference={<WordList locale={locale} />}
    >
      <PictionaryWords />
    </ToolPage>
  );
}
